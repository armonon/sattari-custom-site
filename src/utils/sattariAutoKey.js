import { periodMode } from './periodMode.js';
import { harmonicVote, whiten } from './harmonicVote.js';
import { CadenceWindows, background } from './cadenceWindows.js';
import { SectionMotion } from './sectionMotion.js';
import { ResolutionMotion } from './resolutionMotion.js';
import { VocalMotion } from './vocalMotion.js';
import { ChordMotion } from './chordMotion.js';
import { fft } from 'demucs-web/fft';
import { TemporalKey } from './temporalKey.js';
import { SongMixKey } from './songMixKey.js';

// Browser port of SattariSongKeyEstimator.h, the current Auto Pitch file AutoKey
// path. Keep its A-indexed PCP, profiles, resampling and raw correlation margin.
// Source fingerprint and adapter differences: docs/STEM_SEPARATOR.md.
export const AUTO_KEY_ENGINE = 'sattari-autokey';
export const AUTO_KEY_MIN_MARGIN = 0.1;
const RATE = 16000;
const SIZE = 4096;
const BINS = SIZE / 2 + 1;
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const MAJOR = [1, 0, 0.42, 0, 0.53, 0.37, 0, 0.77, 0, 0.38, 0.21, 0.3];
const MINOR = [1, 0, 0.36, 0.39, 0, 0.38, 0, 0.74, 0.27, 0, 0.42, 0.23];
const HARMONICS = [
  [0, 3],
  [12 * Math.log2(3) - 12, 1],
  [12 * Math.log2(5) - 24, 1 / Math.max(1, 0.5 * Math.log2(5))],
];
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const wrap = (value) => ((value % 12) + 12) % 12;
const window = Float32Array.from(
  { length: SIZE },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (SIZE - 1))
);
const areaScale = Math.fround(2 / window.reduce((sum, value) => sum + value, 0));
for (let i = 0; i < SIZE; i++) window[i] *= areaScale;

function correlation(pcp, profile, shift) {
  const pcpMean = pcp.reduce((sum, value) => sum + value, 0) / 12;
  const profileMean = profile.reduce((sum, value) => sum + value, 0) / 12;
  let numerator = 0,
    pcpEnergy = 0,
    profileEnergy = 0;
  for (let i = 0; i < 12; i++) {
    const a = pcp[i] - pcpMean;
    const b = profile[wrap(i - shift)] - profileMean;
    numerator += a * b;
    pcpEnergy += a * a;
    profileEnergy += b * b;
  }
  const denominator = Math.sqrt(pcpEnergy * profileEnergy);
  return denominator > 1e-30 ? numerator / denominator : -1;
}

function candidate(index) {
  const root = ((index % 12) + 9) % 12;
  const minor = index >= 12;
  return { root, minor, key: `${NOTES[root]} ${minor ? 'minor' : 'major'}` };
}

// Krumhansl-Kessler profiles provide a second reading from directly observed
// fundamentals when the scored whole-file key disagrees with local sections.
const DIRECT_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const DIRECT_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function decide(pcp, major = MAJOR, minor = MINOR) {
  const scores = Array(24).fill(-1);
  let majorIndex = 0,
    minorIndex = 12;
  for (let shift = 0; shift < 12; shift++) {
    scores[shift] = correlation(pcp, major, shift);
    scores[shift + 12] = correlation(pcp, minor, shift);
    if (scores[shift] > scores[majorIndex]) majorIndex = shift;
    if (scores[shift + 12] > scores[minorIndex]) minorIndex = shift + 12;
  }
  const winner = scores[minorIndex] >= scores[majorIndex] ? minorIndex : majorIndex;
  if (!Number.isFinite(scores[winner]) || scores[winner] <= -1)
    return { valid: false, key: null, confidence: 0, alternative: null };
  let alternative = -1;
  for (let i = 0; i < scores.length; i++) {
    if (i !== winner && (alternative < 0 || scores[i] > scores[alternative])) alternative = i;
  }
  return {
    valid: true,
    ...candidate(winner),
    confidence: clamp(scores[winner] - scores[alternative], 0, 1),
    alternative: { ...candidate(alternative), score: scores[alternative] },
  };
}

// A second pass for full mixes. Retain the ungated spectrum and give
// fundamentals one quarter of the weight after normalizing both contours.
// Emphasize the minor third over the raised seventh for natural minor.
const NATURAL_MINOR = [1, 0, 0.36, 0.56, 0, 0.38, 0, 0.74, 0.27, 0, 0.42, 0.1];
function centered(pitches) {
  const mean = pitches.reduce((a, b) => a + b, 0) / 12;
  const delta = pitches.map((v) => v - mean);
  const scale = Math.hypot(...delta) || 1;
  return delta.map((v) => v / scale);
}

function gated(pcp) {
  const peak = Math.max(...pcp);
  return Array.from(pcp, (value) => (peak > 1e-30 && value >= peak * 0.2 ? value / peak : 0));
}

const majorScale = [0, 2, 4, 5, 7, 9, 11];
const minorScale = [0, 2, 3, 5, 7, 8, 10];

// In an incomplete melody the most prominent pitch need not be the tonic.
// Compare all transpositions and both modes using only recurring leaders.
// An explicit root and third take precedence over an implied root.
function fragmentKey(leads, voiced) {
  const recurring = [];
  for (let pitch = 0; pitch < 12; pitch++) {
    if (leads[pitch] >= Math.max(3, 0.07 * voiced)) recurring.push(pitch);
  }
  if (recurring.length < 3) return null;
  let best = 0;
  let winner = null;
  for (let index = 0; index < 24; index++) {
    const scale = index < 12 ? majorScale : minorScale;
    const degrees = recurring.map((pitch) => wrap(pitch - index));
    if (!degrees.every((d) => scale.includes(d)) || !degrees.includes(scale[2])) continue;
    const coverage = scale.reduce((n, d) => n + leads[wrap(index + d)], 0);
    if (coverage < 0.9 * voiced) continue;
    const score = (degrees.includes(0) ? 2 : 0) + (degrees.includes(7) ? 1 : 0);
    if (score > best) {
      best = score;
      winner = index;
    } else if (score === best) winner = null;
  }
  return winner === null ? null : candidate(winner);
}

// Keep the native whole-file verdict intact. The web song analyzer can also
// check independent notes, a sustained ending and section-to-section agreement.
class SongEvidence {
  windows = new CadenceWindows();
  mix = new SongMixKey();
  temporal = new TemporalKey();
  motion = new ChordMotion();
  vocal = new VocalMotion();
  sectionMotion = new SectionMotion();
  resolution = new ResolutionMotion();
  anchored = false;
  notes = new Float64Array(12);
  leaders = [];
  leadFrames = new Uint32Array(12);
  triads = new Uint32Array(24);
  opening = new Uint8Array(24);
  sustainedOpening = -1;
  single = 0;
  voiced = 0;
  section = new Float64Array(12);
  votes = new Map();
  directSection = new Float64Array(12);
  directVotes = new Map();
  count = 0;

  observe(peaks, framePcp) {
    this.mix.observe(peaks);
    this.windows.observe(this.mix.pitch, this.mix.bass);
    this.motion.observe(this.mix.bass, this.mix.pitch);
    this.vocal.observe(this.mix.bass, this.mix.pitch);
    this.sectionMotion.observe(this.mix.bass, this.mix.pitch);
    this.resolution.observe(this.mix.bass, this.mix.pitch);
    this.temporal.observe(this.mix.bass, this.mix.chordTones);
    // Keep sustained root-position evidence even if overtone filtering
    // removes a chord tone from the independent-note mask.
    if (this.voiced < 6 && this.mix.heldFrames === 4 && this.sustainedOpening < 0)
      this.sustainedOpening = this.mix.activeChord;
    const fundamentals = [];
    let mask = 0,
      openingMask = 0;
    for (const { frequency, magnitude } of peaks) {
      if (magnitude < Math.max(0.0001, peaks[0].magnitude * 0.17)) break;
      if (frequency < 45 || frequency > 1500) continue;
      // Keep the opening chord's fifth even when it coincides with
      // the bass's third harmonic. Require the third as well below.
      if (this.voiced <= 6) openingMask |= 1 << wrap(Math.round(12 * Math.log2(frequency / 440)));
      // Avoid interpreting an overtone of a louder lower note as a new note.
      if (fundamentals.some((hz) => Math.abs(frequency / hz - Math.round(frequency / hz)) < 0.035))
        continue;
      const pos = 12 * Math.log2(frequency / 440);
      const index = wrap(Math.round(pos));
      const strength =
        (magnitude / peaks[0].magnitude) * Math.cos(Math.PI * (pos - Math.round(pos)));
      if (strength > 0.15) mask |= 1 << index;
      this.notes[index] += strength;
      this.directSection[index] += strength;
      if (!fundamentals.length) {
        this.leadFrames[index]++;
        this.leaders.push(index);
        if (this.leaders.length > 3) this.leaders.shift();
        this.voiced++;
      }
      fundamentals.push(frequency);
    }
    if (fundamentals.length === 1) this.single++;
    if (fundamentals.length >= 2) {
      const bass = wrap(Math.round(12 * Math.log2(Math.min(...fundamentals) / 440)));
      for (let i = 0; i < 24; i++) {
        const triad = (1 << wrap(i)) | (1 << wrap(i + (i < 12 ? 4 : 3))) | (1 << wrap(i + 7));
        if (mask === triad) this.triads[i]++;
        if (this.voiced <= 6 && bass === wrap(i) && (openingMask & triad) === triad)
          this.opening[i]++;
      }
    }
    for (let i = 0; i < 12; i++) this.section[i] += framePcp[i];
    if (++this.count === 60) this.finishSection();
  }

  finishSection() {
    this.temporal.finishSection();
    if (this.count >= 12) {
      for (const [verdict, votes] of [
        [decide(gated(this.section)), this.votes],
        [decide(this.directSection, DIRECT_MAJOR, DIRECT_MINOR), this.directVotes],
      ]) {
        if (!verdict.valid) continue;
        const weight = (Math.max(0.01, verdict.confidence) * this.count) / 60;
        votes.set(verdict.key, (votes.get(verdict.key) || 0) + weight);
      }
    }
    this.directSection.fill(0);
    this.section.fill(0);
    this.count = 0;
  }

  review(global, spectrum) {
    const sum = this.notes.reduce((a, b) => a + b, 0);
    if (!global.valid || !sum) return null;
    const notes = this.notes.map((v) => v / sum);
    const melody = this.single > 0.6 * this.voiced;
    if (melody && notes.filter((v) => v >= 0.07).length < 3) return null;

    // A persistent isolated triad identifies its quality, but cannot establish
    // the key of a larger work. Require simultaneous pitches, not an arpeggio.
    const chord = this.triads.findIndex((frames) => frames >= 6 && frames >= this.voiced * 0.8);
    if (chord >= 0) {
      const tonic = candidate(chord);
      return tonic.key === global.key
        ? { ...global, tentative: true }
        : { ...tonic, alternative: global, confidence: null, tentative: true };
    }

    // For short loops only, a repeated root-position opening chord can
    // break a close tie or distinguish the relative major and minor.
    const other = global.alternative;
    const relative =
      other &&
      global.minor !== other.minor &&
      (global.minor ? wrap(global.root + 3) === other.root : wrap(other.root + 3) === global.root);
    if (global.frames <= 100 && other) {
      const index = wrap(other.root - 9) + (other.minor ? 12 : 0);
      if (this.opening[index] >= 3 && (relative || global.confidence < AUTO_KEY_MIN_MARGIN))
        return { ...other, alternative: global, confidence: null, tentative: true };
    }

    // Check recurring triads before the melodic ending heuristic. A bass
    // line can dominate individual frames even in a polyphonic recording.
    const center = global.frames > 100 ? this.mix.harmonicCenter(melody) : null;
    const anchored =
      center !== null &&
      (this.opening[center] >= 2 ||
        this.sustainedOpening === center ||
        this.mix.endsOnResolution(center));

    this.anchored = anchored;

    // A melody ending on a sustained tonic can disambiguate relative keys.
    // Only use this cue when both the third and fifth occur in the recording.
    const ending = this.leaders[0];
    if (
      !anchored &&
      this.single > 0.3 * this.voiced &&
      this.leaders.length === 3 &&
      this.leaders.every((i) => i === ending)
    ) {
      const at = (interval) => notes[wrap(ending + interval)];
      const minor = at(3) > at(4);
      const third = minor ? 3 : 4;
      const scale = minor ? minorScale : majorScale;
      const coverage = scale.reduce((total, i) => total + at(i), 0);
      const tonic = candidate(ending + (minor ? 12 : 0));
      // A short phrase can end on either relative tonic. Require a unique
      // lead across the phrase and a clear triad, not just the final note.
      const relativeEnding =
        global.frames <= 100 &&
        relative &&
        other.key === tonic.key &&
        this.leadFrames.every((count, i) => i === ending || count < this.leadFrames[ending]) &&
        scale.reduce((sum, step) => sum + this.leadFrames[wrap(ending + step)], 0) >=
          0.9 * this.voiced;
      if (
        (coverage >= 0.9 || relativeEnding) &&
        at(0) >= 0.12 &&
        at(third) >= 0.07 &&
        at(7) >= 0.07 &&
        tonic.key !== global.key
      ) {
        return { ...tonic, alternative: global, confidence: null, tentative: true };
      }
    }

    if (melody && global.frames <= 100 && global.confidence < AUTO_KEY_MIN_MARGIN) {
      const fragment = fragmentKey(this.leadFrames, this.voiced);
      if (fragment && fragment.key !== global.key) {
        return { ...fragment, alternative: global, confidence: null, tentative: true };
      }
    }

    const prior = this.sectionReview(global, spectrum, notes);
    // Isolated chords and short exercises retain the dedicated checks above.
    if (global.frames <= 100 || (melody && !anchored)) return prior;
    const index = wrap(prior.root - 9) + (prior.minor ? 12 : 0);
    const features = this.mix.features(spectrum);
    const ranked = this.mix.rank(spectrum, index, features);
    const [first, second] = ranked;
    if (anchored && center !== first.index) {
      return {
        ...candidate(center),
        alternative: candidate(first.index),
        confidence: null,
        tentative: true,
      };
    }
    // Otherwise keep the prepared cadence and runner-up checks.
    const target = this.mix.preparedTonic() ?? second.index;
    const resolutions = this.mix.cadences[target];
    if (
      !anchored &&
      target !== first.index &&
      (this.opening[target] >= 2 || this.mix.endsOnResolution(target)) &&
      resolutions >= 3 &&
      resolutions >= 0.75 * this.mix.cadences.reduce((a, b) => a + b, 0)
    ) {
      return {
        ...candidate(target),
        alternative: candidate(first.index),
        confidence: null,
        tentative: true,
      };
    }
    // Independent bass and chord returns can challenge a tentative ranking.
    // Keep established harmonic anchors and require a plausible runner-up or
    // a correction of mode on the same root. Never increase confidence.
    const temporal = this.temporal.winner();
    if (
      !anchored &&
      temporal !== null &&
      temporal !== first.index &&
      (temporal === second.index || temporal % 12 === first.index % 12) &&
      (prior.tentative ||
        prior.confidence === null ||
        prior.confidence < AUTO_KEY_MIN_MARGIN ||
        first.score - second.score < 1.5)
    ) {
      return {
        ...candidate(temporal),
        alternative: candidate(first.index),
        confidence: null,
        tentative: true,
      };
    }
    // Recheck a close call against both register consensus and independent
    // sections. Neither override can turn an uncertain key into a supported one.
    const native = wrap(global.root - 9) + (global.minor ? 12 : 0);
    const consensus = this.mix.consensus(features);
    const top = candidate(first.index);
    const weight = this.votes.get(global.key) || 0;
    const competing = this.votes.get(top.key) || 0;
    const total = [...this.votes.values()].reduce((a, b) => a + b, 0);
    if (
      !anchored &&
      first.score - second.score < 1.5 &&
      consensus !== null &&
      consensus % 12 !== native % 12 &&
      consensus !== first.index
    ) {
      return { ...candidate(consensus), alternative: top, confidence: null, tentative: true };
    }
    if (
      !anchored &&
      first.index !== native &&
      weight >= 0.75 &&
      weight >= total * 0.25 &&
      weight > 1.5 * competing &&
      first.score - ranked.find((item) => item.index === native).score < 1.5
    ) {
      return { ...candidate(native), alternative: top, confidence: null, tentative: true };
    }
    const agreed = first.index === index;
    const clear = first.score - second.score >= 1.5;
    if (agreed && clear && !prior.tentative && prior.confidence >= AUTO_KEY_MIN_MARGIN)
      return prior;
    const alternative = candidate(second.index);
    const unchanged = agreed && alternative.key === prior.alternative?.key;
    return {
      ...candidate(first.index),
      alternative,
      confidence: unchanged ? prior.confidence : null,
      tentative: true,
    };
  }

  sectionReview(global, spectrum, notes) {
    if (global.frames > 100) {
      const direct = centered(notes);
      const combined = centered(spectrum).map((v, i) => 0.75 * v + 0.25 * direct[i]);
      const check = decide(combined, MAJOR, NATURAL_MINOR);
      if (check.valid && check.key !== global.key) {
        if (global.confidence < AUTO_KEY_MIN_MARGIN && check.confidence > 0.025)
          return { ...check, alternative: global, confidence: null, tentative: true };
        return { ...global, alternative: check, confidence: null, tentative: true };
      }
      if (check.confidence < 0.08) global = { ...global, tentative: true };
    }
    const weight = [...this.votes.values()].reduce((a, b) => a + b, 0);
    const agreement = weight ? (this.votes.get(global.key) || 0) / weight : 1;
    if (global.frames >= 180 && agreement < 0.5) {
      const direct = decide(notes, DIRECT_MAJOR, DIRECT_MINOR);
      const support = (this.votes.get(direct.key) || 0) / weight;
      const directWeight = [...this.directVotes.values()].reduce((a, b) => a + b, 0);
      const directSupport = (this.directVotes.get(direct.key) || 0) / (directWeight || 1);
      const directAgreement = (this.directVotes.get(global.key) || 0) / (directWeight || 1);
      // Require corroboration before reversing a close decision. Keep a
      // competing reading visible even when the vote is too split to switch.
      if (direct.valid && direct.key !== global.key) {
        if (
          global.confidence < AUTO_KEY_MIN_MARGIN &&
          directSupport >= 0.3 &&
          support + directSupport > agreement + directAgreement &&
          (support >= 0.2 || directSupport >= 0.5)
        ) {
          return { ...direct, alternative: global, confidence: null, tentative: true };
        }
        if (support >= 0.2 || directSupport >= 0.3 || agreement < 0.1)
          return { ...global, alternative: direct, confidence: null, tentative: true };
      }
      return { ...global, tentative: true };
    }
    return global;
  }
}

export class SattariAutoKey {
  constructor(sampleRate, totalSamples, reviewSong = false) {
    this.evidence = reviewSong ? new SongEvidence() : null;
    if (
      !Number.isFinite(sampleRate) ||
      sampleRate <= 0 ||
      !Number.isSafeInteger(totalSamples) ||
      totalSamples <= 0
    )
      throw new Error('AutoKey requires a sample rate and a complete audio length.');
    this.ratio = sampleRate / RATE;
    this.target = Math.round(totalSamples / this.ratio);
    this.inputSamples = 0;
    this.outputSamples = 0;
    this.nextBoundary = this.boundary(1);
    this.bucketSum = 0;
    this.bucketCount = 0;
    this.lastInput = 0;
    this.frameFill = 0;
    this.frames = 0;
    this.finalised = false;
    this.frame = new Float32Array(SIZE);
    this.windowed = new Float32Array(SIZE);
    this.real = new Float32Array(SIZE);
    this.imaginary = new Float32Array(SIZE);
    this.spectrum = new Float32Array(BINS);
    this.pcp = new Float64Array(12);
    this.peakFrames = new Uint32Array(12);
  }

  boundary(count) {
    return Math.max(1, Math.round(count * this.ratio));
  }

  addSamples(samples) {
    if (this.finalised) return;
    for (const value of samples) {
      const sample = Number.isFinite(value) ? Math.fround(value) : 0;
      this.lastInput = sample;
      this.bucketSum += sample;
      this.bucketCount++;
      this.inputSamples++;
      while (this.inputSamples >= this.nextBoundary && this.outputSamples < this.target) {
        this.emit(this.bucketCount ? this.bucketSum / this.bucketCount : this.lastInput);
        this.bucketSum = 0;
        this.bucketCount = 0;
        this.nextBoundary = this.boundary(this.outputSamples + 1);
      }
    }
  }

  emit(sample) {
    this.frame[this.frameFill++] = sample;
    this.outputSamples++;
    if (this.frameFill === SIZE) {
      this.analyseFrame();
      this.frameFill = 0;
    }
  }

  finalise() {
    if (this.finalised) return;
    while (this.outputSamples < this.target) {
      this.emit(this.bucketCount ? this.bucketSum / this.bucketCount : this.lastInput);
      this.bucketSum = 0;
      this.bucketCount = 0;
    }
    if (this.frameFill) {
      this.frame.fill(0, this.frameFill);
      this.analyseFrame();
      this.frameFill = 0;
    }
    this.evidence?.finishSection();
    this.finalised = true;
  }

  frequencyScale = 1;

  analyseFrame() {
    for (let i = 0; i < SIZE; i++) this.windowed[i] = this.frame[i] * window[i];
    fft(this.real, this.imaginary, this.windowed, SIZE);
    const spectrum = this.spectrum;
    for (let i = 0; i < BINS; i++)
      spectrum[i] = Math.sqrt(this.real[i] ** 2 + this.imaginary[i] ** 2);
    const binHz = RATE / SIZE;
    const firstBin = Math.ceil(25 / binHz);
    const lastBin = Math.min(BINS - 2, Math.floor(3500 / binHz));
    const peaks = [];
    if (spectrum[firstBin] > spectrum[firstBin + 1] && spectrum[firstBin] > Math.fround(0.0001))
      peaks.push({ magnitude: spectrum[firstBin], frequency: firstBin * binHz });
    for (let bin = firstBin + 1; bin <= lastBin; bin++) {
      const left = spectrum[bin - 1],
        middle = spectrum[bin],
        right = spectrum[bin + 1];
      if (!(middle > left && middle >= right && middle > 0.0001)) continue;
      const denominator = left - 2 * middle + right;
      const delta = Math.abs(denominator) > 1e-30 ? (0.5 * (left - right)) / denominator : 0;
      peaks.push({
        magnitude: middle - 0.25 * (left - right) * delta,
        frequency: (bin + delta) * binHz,
      });
    }
    if (this.suppressNoise) whiten(peaks, spectrum, binHz);
    peaks.sort((a, b) => b.magnitude - a.magnitude || a.frequency - b.frequency);
    peaks.length = Math.min(60, peaks.length);

    if (this.frequencyScale !== 1) for (const peak of peaks) peak.frequency *= this.frequencyScale;

    // Count recurring observed pitches separately from the subharmonics used
    // to score keys. A single tone can light up several bins in the scored PCP.
    let observed = 0;
    for (const { magnitude, frequency } of peaks) {
      if (magnitude < peaks[0].magnitude * 0.1) break;
      observed |= 1 << wrap(Math.round(12 * Math.log2(frequency / 440)));
    }
    for (let i = 0; i < 12; i++) if (observed & (1 << i)) this.peakFrames[i]++;

    const envelope = new Float64Array(43);
    for (let point = 0; point < 43; point++) {
      const frequency = point * 100;
      const beginHz = frequency - Math.max(50, frequency * 0.34);
      const endHz = frequency + Math.max(50, frequency * 0.58);
      const begin = clamp(Math.floor((beginHz / 8000) * (BINS - 1) + 0.5), 0, BINS - 1);
      const end = clamp(Math.floor((endHz / 8000) * (BINS - 1) + 0.5), begin + 1, BINS);
      const centre = 0.5 * (begin + end);
      const halfLength = end - centre;
      let numerator = 0,
        denominator = 0;
      for (let bin = begin; bin < end; bin++) {
        const shape = (1 - Math.abs(bin - centre) / halfLength) ** 4;
        const energy = spectrum[bin] ** 2;
        const weight = shape * energy;
        numerator += energy * weight;
        denominator += weight;
      }
      const power = denominator > 0 ? numerator / denominator : 0;
      envelope[point] = power > 1e-30 ? 10 * Math.log10(power) : -300;
    }
    envelope[42] = envelope[41];
    const framePcp = new Float64Array(12);
    for (const { magnitude, frequency } of peaks) {
      const peakDb = 20 * Math.log10(Math.max(magnitude, 1e-30));
      const position = clamp(frequency / 100, 0, 42);
      const low = Math.floor(position),
        high = Math.min(42, low + 1);
      const localEnvelope = envelope[low] + (position - low) * (envelope[high] - envelope[low]);
      let whitenedDb = -200;
      if (peakDb > localEnvelope) whitenedDb = 0;
      else if (peakDb > localEnvelope - 30) whitenedDb = peakDb - localEnvelope;
      whitenedDb -= (20 * frequency) / 4000;
      const whitenedMagnitude = 10 ** (whitenedDb / 20);
      for (const [semitones, strength] of HARMONICS) {
        const pitch = frequency * 2 ** (-semitones / 12);
        const binPosition = 12 * Math.log2(pitch / 440);
        const energy = whitenedMagnitude ** 2 * strength ** 2;
        for (let bin = Math.ceil(binPosition - 0.5); bin <= Math.floor(binPosition + 0.5); bin++)
          framePcp[wrap(bin)] += Math.cos(Math.PI * Math.abs(binPosition - bin)) * energy;
      }
    }
    for (let i = 0; i < 12; i++) this.pcp[i] += framePcp[i];
    this.evidence?.observe(peaks, framePcp);
    this.frames++;
  }

  result() {
    const chroma = gated(this.pcp);
    const recurringPitches = this.peakFrames.filter((frames) => frames >= 3).length;
    const result = { ...decide(chroma), chroma, frames: this.frames, recurringPitches };
    if (this.evidence) result.reviewed = this.evidence.review({ ...result }, this.pcp);
    return result;
  }
}

// Bounded mono scratch space avoids another full-track allocation in the worker.
function estimate(left, right, sampleRate, useChannel, reviewSong, scale, suppressNoise = false) {
  const estimator = new SattariAutoKey(sampleRate, left.length, reviewSong);
  estimator.frequencyScale = scale;
  estimator.suppressNoise = suppressNoise;
  const mono = new Float32Array(Math.min(16384, left.length));
  for (let start = 0; start < left.length; start += mono.length) {
    const length = Math.min(mono.length, left.length - start);
    for (let i = 0; i < length; i++) {
      const at = start + i;
      mono[i] =
        useChannel === 0 ? left[at] : useChannel === 1 ? right[at] : (left[at] + right[at]) / 2;
    }
    estimator.addSamples(mono.subarray(0, length));
  }
  estimator.finalise();
  return estimator;
}

// A narrow pitch grid between neighboring semitones can corrupt chord votes.
// Re-read just the uncertain song decisions on a centered grid. Audio, timing
// and the returned native estimate are unchanged.
export function tuningCorrection(grid) {
  const { cosine, sine, weight } = grid;
  const coherence = Math.hypot(cosine, sine);
  if (!(weight > 0) || coherence < weight * 0.15) return 1;
  if (coherence < weight * 0.3 && !grid.stableTuning?.()) return 1;
  const offset = Math.atan2(sine, cosine) / (2 * Math.PI);
  if (Math.abs(offset) < 0.22 || Math.abs(offset) > 0.46) return 1;
  return 2 ** (-offset / 12);
}

export function analyzeAutoKey(left, right, sampleRate, useChannel = null, reviewSong = false) {
  // Align song review to the first nonzero sample. A silent prefix can
  // otherwise shift every analysis window. Preserve the raw full-input result.
  if (reviewSong) {
    let start = 0;
    while (
      start < left.length &&
      (useChannel === 1 || left[start] === 0) &&
      (useChannel === 0 || right[start] === 0)
    )
      start++;
    if (start > 0 && start < left.length) {
      const raw = estimate(left, right, sampleRate, useChannel, false, 1).result();
      const song = analyzeAligned(
        left.subarray(start),
        right.subarray(start),
        sampleRate,
        useChannel,
        true
      );
      return { ...raw, reviewed: song.reviewed };
    }
  }
  return analyzeAligned(left, right, sampleRate, useChannel, reviewSong);
}

function analyzeAligned(left, right, sampleRate, useChannel, reviewSong) {
  const original = estimate(left, right, sampleRate, useChannel, reviewSong, 1);
  const result = reviewSongKey(original, left, right, sampleRate, useChannel, reviewSong);
  const prior = result.reviewed;
  if (!reviewSong || !prior?.tentative || !prior.alternative) return result;

  // A dominant can outrank its tonic before section voting. Reverse that
  // order only when both passes find the tonic's IV or V7 evidence and
  // no competing cadence or anchor supports the initial ranking.
  const evidence = original.evidence;
  const alt = prior.alternative;
  if (!prior.minor && !alt.minor && !evidence.anchored) {
    const tonic = wrap(alt.root - 9);
    const dominant = wrap(prior.root - 9);
    const sections = evidence.sectionMotion;
    if (
      sections.retainMajor(tonic, dominant) &&
      sections.winner() === dominant &&
      evidence.motion.winner() === null &&
      evidence.vocal.winner() === null &&
      evidence.resolution.winner() === null
    ) {
      const clean = estimate(left, right, sampleRate, useChannel, true, 1, true);
      const other = clean.result().reviewed;
      if (
        (other?.key === alt.key || other?.alternative?.key === alt.key) &&
        clean.evidence.sectionMotion.retainMajor(tonic, dominant)
      ) {
        result.reviewed = {
          ...alt,
          alternative: { root: prior.root, minor: false, key: prior.key },
          confidence: null,
          tentative: true,
        };
        return result;
      }
    }
  }

  if (prior.root === prior.alternative.root && prior.minor !== prior.alternative.minor) {
    const minor = periodMode(left, right, sampleRate, useChannel, prior.root);
    if (minor === prior.alternative.minor) {
      result.reviewed = {
        ...prior.alternative,
        alternative: { root: prior.root, minor: prior.minor, key: prior.key },
        confidence: null,
        tentative: true,
      };
      return result;
    }
  }

  // Require two independent checks before replacing an uncertain first choice.
  // Only run the noise-suppressed pass when the harmonic fit favors the runner-up.
  const vote = harmonicVote(left, right, sampleRate, useChannel, original.evidence.mix);
  if (vote === null || candidate(vote).key !== prior.alternative.key) return result;
  const filtered = estimate(left, right, sampleRate, useChannel, true, 1, true);
  const check = reviewSongKey(filtered, left, right, sampleRate, useChannel, true).reviewed;
  // The final harmonic check also uses the recurring-chord model.
  // Respect its fourth-degree evidence when both passes favor the dominant.
  const sections = original.evidence.sectionMotion;
  if (
    !prior.minor &&
    sections.winner() === vote &&
    sections.retainMajor(wrap(prior.root - 9), vote)
  )
    return result;
  if (check?.key === prior.alternative.key) {
    result.reviewed = {
      ...candidate(vote),
      alternative: { root: prior.root, minor: prior.minor, key: prior.key },
      confidence: null,
      tentative: true,
    };
  }
  return result;
}
function reviewSongKey(original, left, right, sampleRate, useChannel, reviewSong) {
  const result = reviewKey(original, left, right, sampleRate, useChannel, reviewSong);
  const prior = result.reviewed;
  if (!reviewSong || !prior?.tentative || !prior.alternative) return result;
  const vote = original.evidence.windows.winner();
  const current = wrap(prior.root - 9) + (prior.minor ? 12 : 0);
  if (
    vote !== null &&
    candidate(vote).key === prior.alternative.key &&
    background(original.evidence.windows, current, vote)
  ) {
    result.reviewed = {
      ...candidate(vote),
      alternative: { root: prior.root, minor: prior.minor, key: prior.key },
      confidence: null,
      tentative: true,
    };
  }
  return result;
}
function reviewKey(original, left, right, sampleRate, useChannel, reviewSong) {
  const result = original.result();
  const prior = result.reviewed;
  if (
    !reviewSong ||
    !prior ||
    result.frames <= 100 ||
    (!prior.tentative && prior.confidence >= AUTO_KEY_MIN_MARGIN)
  )
    return result;
  let motion = original.evidence.motion.winner() ?? original.evidence.vocal.winner();
  // A voice-leading vote can break a tie between existing alternatives.
  // It cannot introduce a third choice or displace a recurring tonic anchor.
  if (motion === null && !original.evidence.anchored && prior.alternative) {
    const resolution = original.evidence.resolution.winner();
    if (resolution !== null && candidate(resolution).key === prior.alternative.key)
      motion = resolution;
  }
  if (motion === null && !original.evidence.anchored) {
    const sections = original.evidence.sectionMotion;
    motion = sections.winner();
    if (!prior.minor && sections.retainMajor(wrap(prior.root - 9), motion)) motion = null;
  }
  const proposed = motion ?? wrap(prior.root - 9) + (prior.minor ? 12 : 0);
  const natural = original.evidence.mix.relativeMinor(proposed);
  if (
    natural !== null &&
    (motion === null ||
      prior.key === candidate(proposed).key ||
      prior.key === candidate(natural).key)
  )
    motion = natural;
  if (motion !== null && candidate(motion).key !== prior.key) {
    result.reviewed = {
      ...candidate(motion),
      alternative: { root: prior.root, minor: prior.minor, key: prior.key },
      confidence: null,
      tentative: true,
    };
    return result;
  }
  const scale = tuningCorrection(original.evidence.mix);
  if (scale === 1) return result;
  const corrected = estimate(
    left,
    right,
    sampleRate,
    useChannel,
    true,
    scale,
    original.suppressNoise
  ).result();
  const pick = corrected.reviewed;
  if (
    pick &&
    pick.key !== prior.key &&
    (pick.key === corrected.key || pick.key === prior.alternative?.key)
  ) {
    result.reviewed = {
      ...pick,
      alternative: { root: prior.root, minor: prior.minor, key: prior.key },
      confidence: null,
      tentative: true,
    };
  }
  return result;
}
