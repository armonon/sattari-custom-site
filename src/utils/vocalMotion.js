// Bass, voice and harmony features for a synthetic accompaniment model.
import weights from './vocalWeights.json';
const bins = () => Array(12).fill(0);
function norm(x) {
  const mean = x.reduce((a, b) => a + b, 0) / 12;
  const delta = x.map((v) => v - mean);
  const length = Math.hypot(...delta) || 1;
  return delta.map((v) => v / length);
}
export class VocalMotion {
  fields = Array.from({ length: 11 }, bins);
  previous = bins();
  memory = bins();
  count = 0;
  tail = [];
  observe(b, p) {
    const B = Math.max(0.35, ...b),
      P = Math.max(...p);
    if (P <= 0.08) return;
    const [bass, high, maj, min, both, lead, vToI, open, close, attack, held] = this.fields;
    const x = b.map((t) => t / B),
      y = p.map((t) => t / P);
    const old = this.tail.length === 16 ? this.tail.shift() : bins(),
      current = bins();
    const { previous, memory } = this;
    for (let i = 0; i < 12; i++) {
      const rise = Math.max(0, y[i] - previous[i]);
      const power = 0.65 * x[i] + 0.35 * y[i];
      const fifth = 0.35 + 0.65 * y[(i + 7) % 12];
      bass[i] += x[i] * x[i];
      high[i] += y[i] * y[i];
      both[i] += x[i] * y[i];
      lead[i] += y[i] ** 5;
      held[i] += Math.min(previous[i], y[i]) ** 2;
      attack[i] += rise;
      vToI[i] += memory[(i + 7) % 12] * rise * power;
      maj[i] += power * fifth * y[(i + 4) % 12];
      min[i] += power * fifth * y[(i + 3) % 12];
      current[i] = power + y[i];
      if (this.count < 16) open[i] += current[i];
      close[i] += current[i] - old[i];
    }
    this.count++;
    this.tail.push(current);
    this.memory = memory.map((v, i) => 0.75 * v + 0.25 * (x[i] + y[i]));
    this.previous = y;
  }
  winner() {
    if (this.count < 100) return null;
    const x = this.fields.map(norm);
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
