import { MIX_PROFILES } from './songKeyProfiles.js';

const bins = () => new Float64Array(12);
const TWO_PI = 2 * Math.PI;
const STEPS = 12; // sub-bins per semitone
const wrap = (n) => ((n % 12) + 12) % 12;

// Triads relative to the tonic. Quality occupies blocks of 12 starting
// with major, minor and diminished. Minor allows a raised leading tone.
const majorTriads = [0, 14, 16, 5, 7, 21, 35];
const minorTriads = [12, 26, 3, 17, 19, 7, 8, 10, 35];

function normalize(values) {
  const mean = values.reduce((sum, v) => sum + v, 0) / 12;
  const delta = values.map((v) => v - mean);
  const length = Math.hypot(...delta);
  return length > 1e-9 ? delta.map((v) => v / length) : bins();
}

// Aggregate only. No per-frame history, audio or track metadata is retained.
export class SongMixKey {
  bands = Array.from({ length: 3 }, () => new Float64Array(12 * STEPS));
  major = bins();
  minor = bins();
  pitch = bins();
  bass = bins();
  cosine = 0;
  sine = 0;
  weight = 0;
  tuningFrames = 0;
  stableWindows = 0;
  windowCos = 0;
  windowSin = 0;
  previousGrid = [0, 0, 0];

  stableTuning() {
    return (
      this.stableWindows >= 4 &&
      this.stableWindows * 64 >= this.tuningFrames &&
      Math.hypot(this.windowCos, this.windowSin) >= 0.9 * this.stableWindows
    );
  }

  finishGrid() {
    if (++this.tuningFrames % 32) return;
    const [x, y, w] = this.previousGrid;
    this.previousGrid = [this.cosine, this.sine, this.weight];
    const dx = this.cosine - x,
      dy = this.sine - y;
    const magnitude = Math.hypot(dx, dy);
    if (!(magnitude > 0 && magnitude >= (this.weight - w) * 0.2)) return;
    this.windowCos += dx / magnitude;
    this.windowSin += dy / magnitude;
    this.stableWindows++;
  }
  chordTones = bins();
  cadences = new Uint32Array(24);
  arrivals = new Uint32Array(36);
  minorDominant = bins();
  subtonic = bins();
  prepared = new Uint32Array(24);
  precedingChord = -1;
  previousChord = -1;
  activeChord = -1;
  gap = 0;
  heldFrames = 0;
  ending = -1;
  resolvedTo = -1;

  // Require a full second on the final chord after a major dominant.
  // A new chord or an extended gap invalidates the ending.
  endsOnResolution(index) {
    return index >= 0 && this.ending === index;
  }

  // An unresolved dominant can still define a key. Require a recurring
  // tonic, major dominant and predominant. Reject conflicting triads or
  // multiple explanations instead of resolving ties by pitch order.
  harmonicCenter(melody = false) {
    const recurring = [];
    for (let i = 0; i < this.arrivals.length; i++) {
      if (this.arrivals[i] >= 3) recurring.push(i);
    }
    if (recurring.length < 3) return null;
    // A single pitched instrument's overtones can resemble major triads.
    // To challenge a melodic classification require four independent
    // chord roots and at least one recurring minor or diminished quality.
    if (
      melody &&
      (!recurring.some((i) => i >= 12) || new Set(recurring.map((i) => i % 12)).size < 4)
    )
      return null;
    let center = null;
    for (const tonic of recurring) {
      if (tonic >= 24) continue;
      const minor = tonic >= 12;
      const degrees = recurring.map((chord) => chord - (chord % 12) + wrap(chord - tonic));
      if (!degrees.includes(7)) continue;
      if (!degrees.includes(minor ? 17 : 5) && !degrees.includes(minor ? 26 : 14)) continue;
      const allowed = minor ? minorTriads : majorTriads;
      if (!degrees.every((degree) => allowed.includes(degree))) continue;
      if (center !== null) return null;
      center = tonic;
    }
    return center;
  }

  // Natural minor can resolve from v or the major subtonic without a raised
  // leading note. Require both routes repeatedly to avoid mistaking a single
  // deceptive cadence in major for a change of tonic.
  relativeMinor(major) {
    if (major >= 12 || this.cadences[major] > 0) return null;
    const tonic = wrap(major - 3);
    const dominant = this.minorDominant[tonic];
    const subtonic = this.subtonic[tonic];
    if (dominant < 2 || subtonic < 2) return null;
    if (3 * (dominant + subtonic) < 2 * this.arrivals[tonic + 12]) return null;
    if (this.arrivals[tonic] >= 2 || this.arrivals[tonic + 12] < this.arrivals[major]) return null;
    return tonic + 12;
  }

  // Require unanimous resolutions before going outside the top two.
  // Require IV or ii in major, iv or ii° in minor, before the dominant.
  preparedTonic() {
    const index = this.prepared.findIndex((count) => count >= 3);
    if (index < 0 || this.cadences.some((count, i) => i !== index && count > 0)) return null;
    return index;
  }

  // Count only sustained dominant-to-tonic resolutions. A gap of more
  // than one second breaks the sequence, including between song sections.
  observeChord(root) {
    const at = (interval) => this.chordTones[wrap(root + interval)];
    const third = at(3) > at(4) ? 3 : 4;
    // Indices 24–35 are diminished preparations only, never key candidates.
    let chord = -1;
    if (root >= 0 && at(third) >= 0.1) {
      if (at(7) >= 0.08) chord = root + (third === 3 ? 12 : 0);
      else if (third === 3 && at(6) >= 0.08) chord = root + 24;
    }
    if (++this.gap > 4) {
      this.activeChord = -1;
      this.precedingChord = -1;
      this.ending = -1;
      this.resolvedTo = -1;
    }
    this.heldFrames = chord >= 0 && chord === this.previousChord ? this.heldFrames + 1 : 1;
    if (chord >= 0 && chord === this.previousChord) {
      if (this.activeChord !== chord) {
        this.arrivals[chord]++;
        if (chord >= 12 && chord < 24) {
          const tonic = chord - 12;
          if (this.activeChord === wrap(tonic + 7) + 12) this.minorDominant[tonic]++;
          if (this.activeChord === wrap(tonic + 10)) this.subtonic[tonic]++;
        }
        this.ending = -1;
        this.resolvedTo = chord < 24 && this.activeChord === wrap(chord + 7) ? chord : -1;
        if (this.resolvedTo >= 0) {
          this.cadences[chord]++;
          const subdominant = wrap(chord + 5) + (chord >= 12 ? 12 : 0);
          const supertonic = wrap(chord + 2) + (chord >= 12 ? 24 : 12);
          if (this.precedingChord === subdominant || this.precedingChord === supertonic)
            this.prepared[chord]++;
        }
        this.precedingChord = this.activeChord;
      }
      if (this.heldFrames >= 4) this.ending = this.resolvedTo;
      this.activeChord = chord;
      this.gap = 0;
    }
    this.previousChord = chord;
  }

  observe(peaks) {
    const { pitch, bass } = this;
    let bassRoot = -1;
    this.chordTones.fill(0);
    pitch.fill(0);
    bass.fill(0);
    for (let j = 0; j < Math.min(40, peaks.length); j++) {
      const { frequency: f, magnitude } = peaks[j];
      if (f < 35 || f > 2400) continue;
      const pos = 12 * Math.log2(f / 440);
      const relative = magnitude / peaks[0].magnitude;
      const strength = relative ** 0.7;
      // Estimate common tuning from the midrange. Low-frequency percussion
      // and upper partials are less reliable indicators of tuning.
      if (f > 95 && f < 1300) {
        this.cosine += strength * Math.cos(TWO_PI * pos);
        this.sine += strength * Math.sin(TWO_PI * pos);
        this.weight += strength;
      }
      const index = (Math.round(pos * STEPS) + 12 * STEPS * 4) % (12 * STEPS);
      this.bands[f < 150 ? 0 : f < 500 ? 1 : 2][index] += strength;
      const note = wrap(Math.round(pos));
      const tuned = Math.cos(Math.PI * (pos - Math.round(pos)));
      if (f > 40 && f < 220 && bassRoot < 0) bassRoot = note;
      if (f > 90) this.chordTones[note] = Math.max(this.chordTones[note], relative * tuned);
      if (f < 180) bass[note] += relative * tuned;
      if (f > 75) pitch[note] += strength * tuned;
    }
    this.finishGrid();
    this.observeChord(bassRoot);
    // A third and fifth sounding with a bass root provide different
    // evidence from the same pitch classes occurring at separate times.
    const high = Math.max(...pitch) || 1,
      low = Math.max(...bass) || 1;
    for (let i = 0; i < 12; i++) {
      const root = (0.5 * bass[i]) / low + pitch[i] / high;
      const fifth = 0.3 + pitch[(i + 7) % 12] / high;
      this.major[i] += root * (pitch[(i + 4) % 12] / high) * fifth;
      this.minor[i] += root * (pitch[(i + 3) % 12] / high) * fifth;
    }
  }

  features(spectrum) {
    const detune =
      Math.hypot(this.sine, this.cosine) > 0.08 * this.weight
        ? Math.atan2(this.sine, this.cosine) / TWO_PI
        : 0;
    const corrected = this.bands.map((hist) => {
      const folded = bins();
      for (let i = 0; i < hist.length; i++) {
        const pos = i / STEPS - detune;
        folded[wrap(Math.round(pos))] += hist[i] * Math.cos(Math.PI * (pos - Math.round(pos)));
      }
      return folded;
    });
    const channels = [spectrum, this.major, this.minor, ...corrected].map(normalize);
    // Co-occurrence across registers helps distinguish a bass root from
    // a prominent overtone. Normalize products independently of input gain.
    const [global, major, minor, low, mid, high] = channels;
    const pair = (a, b) => normalize(a.map((v, i) => v * b[i]));
    return [
      ...channels,
      pair(global, major),
      pair(global, minor),
      pair(low, major),
      pair(low, minor),
      pair(global, low),
      pair(low, mid),
      pair(low, high),
      pair(global, high),
      pair(global, mid),
    ];
  }

  consensus(features) {
    const [global, major, minor, low, , high] = features;
    const peak = (x) => {
      const max = Math.max(...x);
      const index = x.indexOf(max);
      return max > 0 && index === x.lastIndexOf(max) ? index : -1;
    };
    const root = peak(low);
    const chord = peak([...major, ...minor]);
    return root >= 0 && peak(global) === root && peak(high) === root && chord % 12 === root
      ? chord
      : null;
  }

  rank(spectrum, prior, features = this.features(spectrum)) {
    const scores = Array.from({ length: 24 }, (_, index) => {
      // Neutralize the excess of minor labels in the development set.
      // Keep the section-aware AutoKey reading as a small tie-breaker.
      let score = (index < 12 ? 0.25 : 0) + (index === prior ? 0.25 : 0);
      const profiles = MIX_PROFILES[Number(index >= 12)];
      for (let f = 0; f < features.length; f++) {
        for (let j = 0; j < 12; j++) score += features[f][(index + j) % 12] * profiles[f][j];
      }
      return { index, score };
    });
    return scores.sort((a, b) => b.score - a.score);
  }
}
