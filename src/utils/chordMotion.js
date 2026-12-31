import weights from './motionWeights.json';

const bins = () => Array(12).fill(0);
function normalize(x) {
  const m = x.reduce((a, b) => a + b) / 12,
    d = x.map((v) => v - m),
    s = Math.hypot(...d) || 1;
  return d.map((v) => v / s);
}

// A-indexed chroma. Keep only eight active frame summaries for the ending.
export class ChordMotion {
  channels = Array.from({ length: 8 }, bins);
  last = bins();
  prev = bins();
  count = 0;
  tail = [];
  observe(bassInput, highInput) {
    const B = Math.max(...bassInput) || 1,
      P = Math.max(...highInput);
    if (P <= 0.08) return;
    const b = bassInput.map((v) => v / B),
      p = highInput.map((v) => v / P);
    const [bass, high, major, minor, attacks, move, start, end] = this.channels;
    const current = bins(),
      old = this.tail.length === 8 ? this.tail.shift() : bins();
    for (let i = 0; i < 12; i++) {
      const hit = Math.max(0, b[i] - this.last[i]);
      bass[i] += b[i];
      high[i] += p[i];
      attacks[i] += Math.max(0, p[i] - this.prev[i]);
      const base = (0.7 * b[i] + 0.3 * p[i]) * (0.4 + p[(i + 7) % 12]);
      major[i] += base * p[(i + 4) % 12];
      minor[i] += base * p[(i + 3) % 12];
      move[i] += hit * this.last[(i + 7) % 12];
      current[i] = b[i] + p[i];
      if (this.count < 8) start[i] += current[i];
      end[i] += current[i] - old[i];
    }
    this.count++;
    this.last = b;
    this.prev = p;
    this.tail.push(current);
  }
  winner() {
    if (this.count < 100) return null;
    const x = this.channels.map(normalize);
    let best = -Infinity,
      second = -Infinity,
      choice = null;
    for (let j = 0; j < 24; j++) {
      const w = weights[+(j >= 12)];
      let score = 0;
      for (let f = 0; f < x.length; f++)
        for (let n = 0; n < 12; n++) score += w[f * 12 + n] * x[f][(n + j) % 12];
      if (score > best) {
        second = best;
        best = score;
        choice = j;
      } else if (score > second) second = score;
    }
    return best - second > 3 ? choice : null;
  }
}
