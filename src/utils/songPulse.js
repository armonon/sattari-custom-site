import { fft } from 'demucs-web/fft';

// Positive spectral changes capture percussion even on compressed mixes with
// little level variation. Downsample while reading, retaining only one onset per hop.
const SIZE = 256;
const hann = Float32Array.from(
  { length: SIZE },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE)
);
function onsets(left, right, rate, channel) {
  const stride = Math.max(1, Math.floor(rate / 8000));
  const hop = Math.max(1, Math.round(rate / 100));
  const signal = new Float32Array(Math.floor((left.length - stride * SIZE) / hop) + 1);
  const sample = channel === 0 ? left : channel === 1 ? right : null;
  const input = new Float32Array(SIZE),
    re = new Float32Array(SIZE),
    im = new Float32Array(SIZE);
  const last = new Float32Array(SIZE / 2);
  for (let i = 0; i < signal.length; i++) {
    let j = i * hop;
    for (let k = 0; k < SIZE; k++) {
      let value = 0;
      for (let s = 0; s < stride; s++, j++)
        value += sample ? sample[j] : (left[j] + right[j]) * 0.5;
      input[k] = (value * hann[k]) / stride;
    }
    fft(re, im, input, SIZE);
    let rise = 0;
    for (let k = 1; k < SIZE / 2; k++) {
      const level = Math.log1p(10 * Math.sqrt(re[k] * re[k] + im[k] * im[k]));
      rise += Math.max(0, level - last[k]);
      last[k] = level;
    }
    if (i) signal[i] = rise;
  }
  return { signal, fps: rate / hop };
}

// Search periodicities at the resolution of the recording, not integer BPM.
// A pulse and its subdivisions must collectively stand out above the background.
function rank(signal, fps) {
  const n = 2 ** Math.ceil(Math.log2(signal.length * 4));
  const input = new Float32Array(n),
    re = new Float32Array(n),
    im = new Float32Array(n);
  const mean = signal.reduce((a, b) => a + b, 0) / signal.length;
  for (let i = 0; i < signal.length; i++) input[i] = signal[i] - mean;
  fft(re, im, input, n);
  const binBpm = (60 * fps) / n;
  const candidates = [];
  const power = (i) => Math.hypot(re[i], im[i]);
  for (let i = Math.ceil(55 / binBpm); i * binBpm <= 200; i++) {
    const bpm = i * binBpm;
    let score = 0;
    for (let h = 1; h <= 4; h++) score += power(i * h) / Math.sqrt(h);
    candidates.push({ bpm, score });
  }
  const byBin = candidates.map((c) => c.score);
  const startBin = Math.ceil(55 / binBpm);
  candidates.sort((a, b) => b.score - a.score);
  const floor = candidates[Math.floor(candidates.length / 2)].score;
  const peaks = [];

  for (const c of candidates) {
    if (peaks.every((p) => Math.abs(p.bpm - c.bpm) > 2)) {
      // Fit the peak between FFT bins to limit drift on long files.
      const i = Math.round(c.bpm / binBpm) - startBin;
      const a = byBin[i - 1],
        b = byBin[i + 1];
      const curvature = 2 * c.score - a - b;
      const delta = curvature > 0 ? Math.max(-0.5, Math.min(0.5, (b - a) / (2 * curvature))) : 0;
      peaks.push({ ...c, bpm: c.bpm + delta * binBpm, strength: c.score / (floor || 1) });
    }
    if (peaks.length === 6) break;
  }
  return peaks;
}
// Harmonics of an isolated beat can be as strong as the beat itself. Check
// whether successive attacks actually recur at the proposed spacing.
function recurrence(signal, lag) {
  const mean = signal.reduce((a, b) => a + b, 0) / signal.length;
  let best = 0;
  for (let offset = -1; offset <= 1; offset++) {
    const delay = Math.round(lag) + offset;
    let sum = 0,
      energy = 0;
    for (let i = delay; i < signal.length; i++) {
      const x = signal[i] - mean,
        y = signal[i - delay] - mean;
      sum += x * y;
      energy += x * x + y * y;
    }
    if (energy > 0) best = Math.max(best, (2 * sum) / energy);
  }
  return best;
}

// Require a common grid across the recording. A double or half pulse in one
// quarter supports the same grid, but a strong isolated loop is insufficient.
export function songPulse(left, right, rate, channel, excerpts = []) {
  const { signal, fps } = onsets(left, right, rate, channel);
  const peaks = rank(signal, fps);
  const [first, next] = peaks;
  const short = left.length < 40 * rate;
  let best = first;
  // Isolated attacks also produce peaks at double and triple the pulse.
  // Only move down if attacks actually repeat at the slower interval.
  for (const p of peaks.slice(1)) {
    if (
      p.score < first.score * 0.75 ||
      ![2, 3].some((factor) => Math.abs(factor * p.bpm - first.bpm) < (short ? 2 : 1))
    )
      continue;
    if (recurrence(signal, (60 * fps) / p.bpm) > recurrence(signal, (60 * fps) / best.bpm) + 0.3)
      best = p;
  }
  if (best.strength < (short ? 4 : 5) || (best.bpm * signal.length) / fps < 60 * 8) return null;
  // Alternating accents can make recurrence favor every second beat.
  // Subdivisions can do the reverse. Only switch between competing peaks
  // when independent excerpt trackers agree on the same metrical level.
  // Choose before section validation so click phase and period stay paired.
  const original = best;
  if (!short && excerpts.length >= 2) {
    const alternative = peaks.find(
      (peak) =>
        peak.score >= first.score * 0.75 &&
        peak.strength >= 5 &&
        [0.5, 2].some((factor) => Math.abs(peak.bpm / (factor * best.bpm) - 1) < 0.02) &&
        excerpts.every(({ bpm }) => Math.abs(bpm / peak.bpm - 1) < 0.02)
    );
    if (alternative) best = alternative;
  }
  const sections = short ? 1 : 4;
  let matches = 0;
  const anchors = [];
  const period = 60 / best.bpm;
  const lag = period * fps;
  for (let i = 0; i < sections; i++) {
    const start = Math.floor((signal.length * i) / sections);
    const part = signal.subarray(start, (signal.length * (i + 1)) / sections);
    const local = short ? best : rank(part, fps)[0];
    if (
      local.strength < 3 ||
      (![0.5, 1, 2].some((scale) => Math.abs(local.bpm / (best.bpm * scale) - 1) < 0.02) &&
        !(Math.abs(local.bpm / best.bpm - 3) < 0.05 && recurrence(part, lag) > 0.5))
    )
      continue;
    matches++;
    // Measure phase independently so an edit between sections cannot shift every click.
    let strongest = 0,
      offset = 0;
    for (let phase = 0; phase < lag; phase++) {
      let score = 0;
      for (let j = phase; j < part.length; j += lag) score += part[Math.floor(j)];
      if (score > strongest) {
        strongest = score;
        offset = phase;
      }
    }
    const centre = (SIZE * Math.max(1, Math.floor(rate / 8000))) / (2 * rate);
    // Anchor near the middle of the measured section so nearest-window
    // playback switches grids at the boundary, preserving the measured phase.
    const cycles = Math.round((part.length / 2 - offset) / lag);
    anchors.push({ time: (start + offset + cycles * lag) / fps + centre, period });
  }
  if (!short && matches < 3) return null;
  return {
    bpm: best.bpm,
    anchors,
    supported:
      best === original &&
      best === first &&
      matches === 4 &&
      best.strength >= 8 &&
      best.score > 1.2 * next.score,
  };
}

// Spectral flux can give a brief, quiet hi-hat the same weight as a
// full beat. Check the actual waveform around the proposed clicks.
// Four pairs per anchor bound the extra work even on long recordings.
export function resolveSubdivisions(grid, left, right, rate, channel) {
  if (!grid || grid.bpm < 110 || grid.anchors.length < 3) return grid;
  const sample = channel === 0 ? left : channel === 1 ? right : null;
  const width = Math.round(rate * 0.04);
  const measure = (start) => {
    let attack = 0,
      body = 0,
      change = 0,
      previous = 0;
    for (let i = start; i < start + 2 * width; i++) {
      const x = sample ? sample[i] : (left[i] + right[i]) / 2;
      if (i < start + width) {
        attack += x * x;
        if (i > start) change += (x - previous) ** 2;
        previous = x;
      } else body += x * x;
    }
    return { attack, body, change };
  };
  // A subdivision must be quieter both at the attack (12 dB) and
  // afterward (18 dB). Compare rapid attack changes relative to sustain
  // so simply turning down every other identical beat cannot qualify.
  const subdivision = (beat, weak) =>
    beat.attack > 16 * weak.attack &&
    beat.body > 64 * weak.body &&
    weak.attack > weak.body &&
    weak.change * beat.body > 4 * beat.change * weak.body;
  const anchors = [];
  for (const { time, period } of grid.anchors) {
    const votes = [0, 0];
    for (let beat = -4; beat < 4; beat += 2) {
      const a = Math.round((time + beat * period - 0.01) * rate);
      const b = a + Math.round(period * rate);
      if (a < 0 || b + 2 * width > left.length) continue;
      const first = measure(a),
        second = measure(b);
      if (subdivision(first, second)) votes[0]++;
      if (subdivision(second, first)) votes[1]++;
    }
    if (Math.max(...votes) < 3) return grid;
    // Each section may start on a different parity after an edit.
    anchors.push({ time: votes[1] > votes[0] ? time + period : time, period: period * 2 });
  }
  return { bpm: grid.bpm / 2, anchors, supported: false };
}

// A short exercise may have too few attacks for the spectral grid. Infer
// a slow regular pulse only when every attack fits, allowing a single rest.
export function sparsePulse(samples, rate) {
  if (rate < 8000 || samples.length > 20 * rate) return null;
  const hop = Math.round(rate / 100);
  const levels = new Float32Array(Math.floor(samples.length / hop));
  let peak = 0;
  for (let i = 0; i < levels.length; i++) {
    let sum = 0;
    for (let j = i * hop; j < (i + 1) * hop; j++) sum += samples[j] ** 2;
    levels[i] = Math.sqrt(sum / hop);
    peak = Math.max(peak, levels[i]);
  }
  const attacks = [];
  for (let i = 0; i < levels.length; i++) {
    if (levels[i] < 0.15 * peak || levels[i] - (levels[i - 3] || 0) <= 0.1 * peak) continue;
    attacks.push((i * hop) / rate);
    i += Math.round((0.18 * rate) / hop);
  }
  if (attacks.length < 4 || attacks.at(-1) - attacks[0] < samples.length / (2 * rate)) return null;
  const gaps = attacks
    .slice(1)
    .map((time, i) => time - attacks[i])
    .sort((a, b) => a - b);
  const interval = gaps[Math.floor(gaps.length / 2)];
  // Only fill the gap below the existing 55 BPM range. Half notes
  // and very slow beats sound alike, so keep the grid tentative.
  if (interval <= 60 / 55 || interval > 120 / 55) return null;
  const steps = gaps.reduce((n, gap) => n + Math.round(gap / interval), 0);
  if (steps < gaps.length || steps > gaps.length + 1) return null;
  const spacing = (attacks.at(-1) - attacks[0]) / steps;
  if (spacing <= 60 / 55 || spacing > 120 / 55) return null;
  let last = -1;
  for (const time of attacks) {
    const step = Math.round((time - attacks[0]) / spacing);
    if (step <= last || Math.abs(time - attacks[0] - step * spacing) > 0.04) return null;
    last = step;
  }
  const period = spacing / 2;
  return { bpm: 60 / period, supported: false, anchors: [{ time: attacks[0], period }] };
}
