import { fft } from 'demucs-web/fft';
import { SectionMotion } from './sectionMotion.js';
// Sparse nonnegative regression on a per-frame semitone amplitude histogram.
const partials = [
  [1, 0.56, 0.32, 0.21, 0.14, 0.09],
  [1, 0.06, 0.65, 0.03, 0.25, 0.02],
  [1, 0.14, 0.04],
];
const dictionary = [];
for (let n = 29; n <= 92; n++)
  for (const h of partials) {
    const weights = [],
      notes = [];
    for (let j = 0; j < h.length; j++) {
      const note = n + Math.round(12 * Math.log2(j + 1));
      if (note > 105) break;
      notes.push(note);
      weights.push(h[j]);
    }
    const norm = Math.hypot(...weights);
    dictionary.push({ n, notes, w: weights.map((x) => x / norm) });
  }
export function solve(hist) {
  const r = Float64Array.from(hist),
    x = new Float64Array(dictionary.length);
  const high = Math.max(...hist);
  if (high < 1e-6) return new Float64Array(106);
  for (let pass = 0; pass < 6; pass++) {
    let max = 0;
    for (let a = 0; a < dictionary.length; a++) {
      const j = pass % 2 ? dictionary.length - a - 1 : a;
      const { n, notes, w } = dictionary[j];
      if (hist[n] < high * 0.045) continue;
      let grad = -0.08 * high;
      for (let i = 0; i < w.length; i++) grad += w[i] * r[notes[i]];
      const delta = Math.max(-x[j], grad);
      if (!delta) continue;
      x[j] += delta;
      max = Math.max(max, Math.abs(delta));
      for (let i = 0; i < w.length; i++) r[notes[i]] -= delta * w[i];
    }
    if (max < 0.002 * high) break;
  }
  const v = new Float64Array(106);
  for (let j = 0; j < x.length; j++) v[dictionary[j].n] += x[j];
  return v;
}

// Half-overlapped 512 ms windows yield the same cadence as SectionMotion.
// Average input samples into an 8 kHz buffer. Retain only one window.
const N = 4096;
const w = Float32Array.from({ length: N }, (_, j) => 0.5 - 0.5 * Math.cos((2 * Math.PI * j) / N));
export function harmonicVote(left, right, rate, channel, grid) {
  if (rate < 8000 || left.length < rate * 74) return null;
  const { weight, cosine, sine } = grid;
  const tune =
    Math.hypot(cosine, sine) > weight * 0.18 ? Math.atan2(sine, cosine) / (2 * Math.PI) : 0;
  const arr = () => new Float32Array(N),
    re = arr(),
    im = arr(),
    frame = arr(),
    power = arr(),
    pcm = arr();
  const motion = new SectionMotion();
  const count = Math.floor((8000 * left.length) / rate);
  let at = 0;
  for (let start = 0; start + N <= count; start += N / 2) {
    if (start) pcm.copyWithin(0, N / 2);
    for (let j = start ? N / 2 : 0; j < N; j++) {
      const end = Math.min(left.length, Math.round(((start + j + 1) * rate) / 8000)),
        begin = at;
      let sum = 0;
      while (at < end) {
        sum +=
          channel === 0
            ? left[at]
            : channel === 1
              ? right[at]
              : Math.fround((left[at] + right[at]) / 2);
        at++;
      }
      pcm[j] = sum / (at - begin);
    }
    for (let i = 0; i < N; i++) frame[i] = pcm[i] * w[i];
    fft(re, im, frame, N);
    let high = 0;
    for (let i = 0; i < N / 2; i++) {
      power[i] = Math.hypot(re[i], im[i]);
      high = Math.max(high, power[i]);
    }
    const peaks = [];
    for (let i = 22; i < 1800; i++) {
      const y = power[i],
        a = power[i - 1],
        b = power[i + 1];
      if (y <= a || y < b || y < Math.max(0.01, high * 0.045)) continue;
      const f = ((i + (0.5 * (a - b)) / (a + b - 2 * y)) * 8000) / N;
      const pitch = 69 + 12 * Math.log2(f / 440),
        strength = y / high;

      peaks.push([pitch, strength]);
    }
    const hist = new Float64Array(106);
    for (const [q, y] of peaks) {
      const x = q - tune,
        n = Math.round(x);
      if (n >= 29 && n <= 105) hist[n] += y * Math.cos(Math.PI * (x - n)) ** 2;
    }
    const v = solve(hist),
      b = Array(12).fill(0),
      p = Array(12).fill(0);
    for (let n = 29; n <= 92; n++) {
      const i = (n + 3) % 12;
      if (n < 54) b[i] += v[n];
      if (n >= 39) p[i] += v[n] ** 0.72;
    }
    const quant = (a) => a.map((x) => Math.round(x * 1000) / 1000);
    motion.observe(quant(b), quant(p));
  }
  return motion.winner();
}
// Robust local background outside the central Hann lobe. Suppress only,
// preserve isolated peaks, and avoid dividing by very low floor estimates.
export function whiten(peaks, spectrum, binHz) {
  let kept = 0;
  for (const peak of peaks) {
    const k = Math.round(peak.frequency / binHz);
    const side = [];
    for (let n = 3; n <= 6; n++) side.push(spectrum[k - n], spectrum[k + n]);
    side.sort((a, b) => a - b);
    const floor = (side[3] + side[4]) / 2;
    const excess = Math.max(0, peak.magnitude - floor);
    peak.magnitude = excess / Math.sqrt(1 + floor / Math.max(0.0001, excess));
    if (peak.magnitude > 0.0001) peaks[kept++] = peak;
  }
  peaks.length = kept;
}
