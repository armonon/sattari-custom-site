// Accumulate pitch-class evidence across broken chords. Contrast the weakest
// chord tone with the strongest unrelated pitch, so a single note cannot vote.
function support(x, i, third) {
  const t = (i + third) % 12,
    f = (i + 7) % 12;
  let other = 0;
  for (let k = 0; k < 12; k++) if (k !== i && k !== t && k !== f) other = Math.max(other, x[k]);
  return Math.max(0, Math.min(x[i], x[t], x[f]) - other);
}
function winner(events, lo, hi) {
  const scores = events.map((e) => {
    const peaks = [];
    for (const t of e
      .filter((x) => x.w >= lo && x.w <= hi)
      .sort((a, b) => b.value - a.value || a.w - b.w)) {
      if (peaks.every((p) => Math.abs(t.j - p.j) >= p.w + t.w)) peaks.push(t);
    }
    return peaks.length >= 2 ? peaks.reduce((s, p) => s + p.value, 0) : 0;
  });
  const best = scores.indexOf(Math.max(...scores));
  scores.sort((a, b) => b - a);
  return scores[0] > 1.5 * scores[1] ? best : null;
}
export class CadenceWindows {
  constructor() {
    this.events = Array.from({ length: 24 }, () => []);
    this.sums = [Array(12).fill(0)];
    this.count = 0;
    this.frames = [];
    this.overflow = false;
  }
  observe(p, b = p) {
    // Cap history and abstain if the complete context cannot be retained.
    if (this.frames.length >= 16384) this.overflow = true;
    if (this.overflow) return;
    this.frames.push({ p: [...p], b: [...b] });
    const xs = this.sums,
      hi = Math.max(...p) || 1;
    xs.push(xs.at(-1).map((x, i) => x + p[i] / hi));
    if (xs.length > 27) xs.shift();
    this.count++;
    for (const w of [3, 5, 8, 13]) {
      const end = xs.length - 1;
      if (end < 2 * w) continue;
      const a = xs[end - w].map((v, i) => (v - xs[end - 2 * w][i]) / w);
      const b = xs[end].map((v, i) => (v - xs[end - w][i]) / w);
      for (let i = 0; i < 12; i++) {
        const dom = support(a, (i + 7) % 12, 4);
        if (!dom) continue;
        for (const k of [i, i + 12]) {
          const ton = support(b, i, k >= 12 ? 3 : 4);
          if (!ton) continue;
          // Bound work and abstain on overflow instead of truncating a recording.
          if (this.events[k].length >= 512) {
            this.overflow = true;
            return;
          }
          this.events[k].push({ j: this.count - w, w, value: Math.sqrt(dom * ton) });
        }
      }
    }
  }
  winner() {
    if (this.overflow) return null;
    const a = winner(this.events, 3, 5);
    return a !== null && a === winner(this.events, 8, 13) && a === winner(this.events, 3, 13)
      ? a
      : null;
  }
}
const scale = (k) =>
  new Set((k >= 12 ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map((n) => (n + k) % 12));

// A resolution can be temporary. Require the rest of the music to support
// the change. Relative keys share their scale, so compare bass roots instead.
export function background(detector, current, alt) {
  const frames = detector.frames;
  const exclude = new Set();
  for (const { j, w } of detector.events[alt]) for (let i = j - w; i < j + w; i++) exclude.add(i);
  const old = scale(current),
    proposed = scale(alt);
  const relative = [...old].every((x) => proposed.has(x));
  let wins = 0,
    losses = 0;
  for (let j = 0; j < frames.length; j += 16) {
    let score = 0,
      count = 0;
    for (let i = j; i < Math.min(j + 16, frames.length); i++) {
      if (exclude.has(i)) continue;
      const x = relative ? frames[i].b : frames[i].p;
      const mass = x.reduce((s, a) => s + a, 0);
      if (!mass) continue;
      count++;
      if (relative) score += (x[alt % 12] - x[current % 12]) / mass;
      else
        for (let n = 0; n < 12; n++)
          score += (x[n] * (Number(proposed.has(n)) - Number(old.has(n)))) / mass;
    }
    if (count < 8) continue;
    if (score > 0) wins++;
    if (score < 0) losses++;
  }
  return wins >= 2 && wins > losses;
}
