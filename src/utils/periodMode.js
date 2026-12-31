// Windowed-sinc resampler. Tabulate 64 fractional positions once per pass.
// Attenuate out-of-band partials before they alias into the pitch range.
function resampler(left, right, rate, channel) {
  const ratio = rate / 4000;
  const radius = Math.ceil(8 * ratio),
    cutoff = 0.9 / ratio;
  const phases = Array.from({ length: 65 }, (_, i) => {
    const weights = Float64Array.from({ length: 2 * radius + 1 }, (_, j) => {
      const t = j - radius - i / 64;
      if (Math.abs(t) >= radius) return 0;
      const a = (Math.PI * t) / radius;
      const window = 0.42 + 0.5 * Math.cos(a) + 0.08 * Math.cos(2 * a);
      return window * (t === 0 ? cutoff : Math.sin(Math.PI * cutoff * t) / (Math.PI * t));
    });
    const sum = weights.reduce((a, b) => a + b);
    return weights.map((x) => x / sum);
  });
  return (index) => {
    const pos = index * ratio,
      base = Math.floor(pos),
      offset = base - radius;
    const weights = phases[Math.round(64 * (pos - base))];
    let sum = 0;
    const stop = Math.min(weights.length, left.length - offset);
    for (let j = Math.max(0, -offset); j < stop; j++) {
      const k = offset + j;
      sum +=
        weights[j] *
        (channel === 0 ? left[k] : channel === 1 ? right[k] : (left[k] + right[k]) / 2);
    }
    return sum;
  };
}
// 4kHz mono waveform. Search normalized autocorrelation peaks at 66-800Hz.
export function pitch(x, start) {
  const c = new Float64Array(63);
  let high = 0;
  for (let lag = 1; lag <= 62; lag++) {
    let cross = 0,
      energy = 0;
    for (let i = start; i < start + 320; i++) {
      const a = x[i],
        b = x[i + lag];
      cross += a * b;
      energy += a * a + b * b;
    }
    c[lag] = energy > 0.001 ? (2 * cross) / energy : 0;
    if (lag >= 5) high = Math.max(high, c[lag]);
  }
  if (high < 0.82) return null;
  for (let i = 5; i <= 61; i++) {
    const a = c[i - 1],
      b = c[i],
      d = c[i + 1];
    if (b < high * 0.93 || a >= b || d > b) continue;
    const f = 4000 / (i + (0.5 * (a - d)) / (a + d - 2 * b));
    return 69 + 12 * Math.log2(f / 440);
  }
  return null;
}
// Retain just one analysis window. Require repeated third and sixth
// observations to agree on mode, with a recurring tonic.
export function periodMode(left, right, rate, channel, root) {
  if (rate < 4000 || left.length < rate * 30) return null;
  const x = new Float32Array(382);
  const length = Math.floor((left.length * 4000) / rate);
  const sample = resampler(left, right, rate, channel);
  const count = Array(12).fill(0);
  let prev = null,
    run = 0,
    last = null,
    gap = 0;
  for (let i = 0; i + 382 <= length; i += 160) {
    if (i) x.copyWithin(0, 160);
    for (let j = i ? 222 : 0; j < 382; j++) {
      x[j] = sample(i + j);
    }
    const note = pitch(x, 0);
    if (note === null || Math.abs(note - Math.round(note)) > 0.28) {
      if (++gap >= 3) last = null;
      prev = null;
      run = 0;
      continue;
    }
    gap = 0;
    const n = Math.round(note);
    run = prev === n ? run + 1 : 1;
    prev = n;
    if (run === 2 && last !== n) {
      count[(n + 12 - root) % 12]++;
      last = n;
    }
  }
  const supports = (i, j) => count[i] >= 4 && count[i] > 3 * count[j];
  const major = supports(4, 3) && supports(9, 8),
    minor = supports(3, 4) && supports(8, 9);
  return count[0] < 4 ? null : major ? false : minor ? true : null;
}
