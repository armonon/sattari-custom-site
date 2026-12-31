import weights from './resolutionWeights.json';
const bins = () => Array(12).fill(0);
function norm(x) {
  const mean = x.reduce((a, b) => a + b, 0) / 12;
  const delta = x.map((v) => v - mean);
  const length = Math.hypot(...delta) || 1;
  return delta.map((v) => v / length);
}
export class ResolutionMotion {
  fields = Array.from({ length: 13 }, bins);
  prev = bins();
  base = bins();
  count = 0;
  tail = [];
  observe(inputB, inputP) {
    const { fields, prev, base, tail, count: n } = this;
    const [
      melody,
      stable,
      major,
      minor,
      opening,
      final,
      chromatic,
      whole,
      rMajor,
      rMinor,
      bassMove,
      anchor,
      decay,
    ] = fields;
    const peak = Math.max(...inputP);
    if (peak < 0.08) return;
    const cutoff = Math.max(...inputB, 0.65);
    const b = inputB.map((x) => x / cutoff);
    const p = inputP.map((x) => Math.max(0, x / peak - 0.2) / 0.8);
    const sim =
      prev.reduce((a, v, i) => a + p[i] * v, 0) / (Math.hypot(...prev) * Math.hypot(...p) || 1);
    const weight = 1.25 - sim;
    const curr = bins(),
      old = tail.length >= 12 ? tail.shift() : bins();
    for (let i = 0; i < 12; i++) {
      const at = (n) => (i + n) % 12;
      const e = 0.8 * p[i] + 0.2 * b[i];
      const rise = Math.max(0, p[i] - prev[i]);
      const near = Math.max(0, prev[at(11)] - p[at(11)]);
      const fourth = Math.max(0, prev[at(5)] - p[at(5)]);
      const tension = (0.5 * near + 0.5 * fourth) * (0.35 + prev[at(7)]) * (rise + 0.2 * e);
      melody[i] += p[i] ** 2 * weight;
      stable[i] += b[i] * base[i] * p[i];
      major[i] += e * p[at(4)] * (0.35 + p[at(7)]);
      minor[i] += e * p[at(3)] * (0.35 + p[at(7)]);
      chromatic[i] += rise * near;
      whole[i] += rise * Math.max(0, prev[at(2)] - p[at(2)]);
      rMajor[i] += tension * p[at(4)];
      rMinor[i] += tension * p[at(3)];
      bassMove[i] += base[at(7)] * Math.max(0, b[i] - base[i]) * e;
      anchor[i] += Math.min(p[i], prev[i]) ** 2;
      decay[i] += Math.max(0, prev[i] - p[i]);
      curr[i] = e * e;
      if (n < 12) opening[i] += curr[i];
      final[i] += curr[i] - old[i];
    }
    tail.push(curr);
    this.count++;
    this.prev = p;
    this.base = b;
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
