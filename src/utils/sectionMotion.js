import weights from './sectionWeights.json';
const bins = () => Array(12).fill(0);
function norm(x) {
  const mean = x.reduce((a, b) => a + b, 0) / 12;
  const delta = x.map((v) => v - mean);
  const length = Math.hypot(...delta) || 1;
  return delta.map((v) => v / length);
}

export class SectionMotion {
  fields = Array.from({ length: 11 }, bins);
  hist = [];
  block = bins();
  count = 0;
  prior = bins();
  naturalFourth = bins();
  raisedFourth = bins();

  // IV and V7 expose the natural fourth. A major II or Vmaj7 exposes
  // the raised fourth, which would support moving to the dominant key.
  observeFourths(b, p, peak) {
    const low = Math.max(...b);
    if (low < 0.08) return;
    for (let i = 0; i < 12; i++) {
      const natural = p[(i + 5) % 12],
        raised = p[(i + 6) % 12];
      const sixth = p[(i + 9) % 12] > 0.25 * peak;
      const dominant = b[(i + 7) % 12] === low && p[(i + 11) % 12] > 0.25 * peak;
      if (
        natural > 0.5 * peak &&
        natural > 2 * raised &&
        (dominant || (sixth && b[(i + 5) % 12] === low))
      )
        this.naturalFourth[i]++;
      if (
        raised > 0.5 * peak &&
        raised > 2 * natural &&
        (dominant || (sixth && b[(i + 2) % 12] === low))
      )
        this.raisedFourth[i]++;
    }
  }

  retainMajor(prior, proposed) {
    if (prior < 0 || prior >= 12 || proposed !== (prior + 7) % 12) return false;
    return (
      this.naturalFourth[prior] >= 6 && this.naturalFourth[prior] > 2 * this.raisedFourth[prior]
    );
  }

  observe(b, p) {
    const { fields, hist, block, prior } = this;
    const [major, minor, dom, plagal, relative, repeat, opening, closing, stable, blue, move] =
      fields;
    let peak = Math.max(...p);
    if (peak < 0.08) return;
    this.observeFourths(b, p, peak);
    const floor = p.reduce((a, v) => a + v, 0) / 12;
    const scale = Math.max(0.65, ...b);
    for (let i = 0; i < 12; i++)
      block[i] += Math.max(0, p[i] - floor) / peak + (0.2 * b[i]) / scale;
    if (++this.count % 6) return;
    const x = norm(block);
    this.block = bins();
    const chord = bins();
    for (let i = 0; i < 12; i++) {
      const at = (n) => x[(i + n) % 12];
      const root = at(0) + 0.7 * at(7);
      const M = Math.max(0, root + 0.75 * at(4) - 0.45 * at(3)) ** 2;
      const m = Math.max(0, root + 0.75 * at(3) - 0.45 * at(4)) ** 2;
      major[i] += M;
      minor[i] += m;
      chord[i] = Math.max(M, m);
      if (this.count <= 24) opening[i] += chord[i];
      closing[i] = 0.8 * closing[i] + chord[i];
      stable[i] += Math.max(0, Math.min(at(0), prior[i]));
      blue[i] += chord[i] * at(10);
      move[i] += chord[i] * (prior[(i + 11) % 12] - at(11));
      for (let j = 0; j < hist.length; j++) {
        const old = hist[j];
        if (j < 3) {
          dom[i] += chord[i] * old[(i + 7) % 12];
          plagal[i] += chord[i] * old[(i + 5) % 12];
          relative[i] += chord[i] * old[(i + 3) % 12];
        }
        if (j >= 4) repeat[i] += chord[i] * old[i];
      }
    }
    this.prior = x;
    hist.unshift(chord);
    if (hist.length > 16) hist.pop();
  }
  winner() {
    // Require three full 16-block histories before inferring section recurrence.
    if (this.count < 3 * 16 * 6) return null;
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
