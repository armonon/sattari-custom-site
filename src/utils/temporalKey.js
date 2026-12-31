// Like SongMixKey, chord indices start on A, with minor in the second octave.
// Track separate returns to a tonic, not the length or loudness of one chord.
const wrap = (n) => (n + 12) % 12;
const counts = () => new Uint32Array(24);
export class TemporalKey {
  visits = counts();
  dominant = counts();
  plagal = counts();
  sections = counts();
  seen = new Set();
  last = -1;
  pending = -1;
  run = 0;
  gap = 0;

  observe(bass, tones) {
    // Reject a weak or split bass. Require simultaneous, unambiguous thirds.
    const level = Math.max(...bass);
    const root = bass.indexOf(level);
    const at = (interval) => tones[wrap(root + interval)];
    const minor = at(3) > at(4);
    const third = at(minor ? 3 : 4);
    const chord =
      level >= 0.15 &&
      bass.every((v, i) => i === root || v < level * 0.75) &&
      third >= 0.12 &&
      third > 2 * at(minor ? 4 : 3) &&
      at(7) >= 0.09
        ? root + (minor ? 12 : 0)
        : -1;
    this.run = chord === this.pending ? this.run + 1 : 1;
    this.pending = chord;
    if (++this.gap > 6) this.last = -1;
    if (chord < 0 || this.run < 3) return;
    this.gap = 0;
    if (chord === this.last) return;
    this.visits[chord]++;
    if (this.last === wrap(root + 7)) {
      this.dominant[chord]++;
      this.seen.add(chord);
    }
    if (this.last === wrap(root + 5) + (minor ? 12 : 0)) this.plagal[chord]++;
    this.last = chord;
  }

  finishSection() {
    for (const chord of this.seen) this.sections[chord]++;
    this.seen.clear();
  }

  winner() {
    let best = null;
    const total = this.dominant.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 24; i++) {
      // I to IV is also V to I in the subdominant. Count its paired
      // return only once when testing for competing centers.
      const sub = wrap(i + 5) + (i >= 12 ? 12 : 0);
      const paired = i < 12 ? Math.min(this.dominant[sub], this.plagal[i]) : 0;
      if (
        this.sections[i] < 2 ||
        this.dominant[i] < 3 ||
        this.dominant[i] * 4 < (total - paired) * 3
      )
        continue;
      const parallel = (i + 12) % 24;
      if (this.visits[i] < 3 * (1 + this.visits[parallel]) || this.visits[sub] < 2) continue;
      // A second route home helps reject local secondary dominants.
      if (this.plagal[i] < 2) continue;
      if (best !== null) return null;
      best = i;
    }
    return best;
  }
}
