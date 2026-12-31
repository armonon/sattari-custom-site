// Standard guitar tuning, strings 6 to 1. -1 is muted, 0 is open.
export const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FLATS = { 'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb' };
export const TUNING = [40, 45, 50, 55, 59, 64];
export const CHORD_TYPES = [
  ['', 'Major', [0, 4, 7]],
  ['m', 'Minor', [0, 3, 7]],
  ['5', 'Power', [0, 7]],
  ['dim', 'Diminished', [0, 3, 6]],
  ['aug', 'Augmented', [0, 4, 8]],
  ['sus2', 'Suspended second', [0, 2, 7]],
  ['sus4', 'Suspended fourth', [0, 5, 7]],
  ['6', 'Major sixth', [0, 4, 7, 9]],
  ['m6', 'Minor sixth', [0, 3, 7, 9]],
  ['7', 'Dominant seventh', [0, 4, 7, 10]],
  ['maj7', 'Major seventh', [0, 4, 7, 11]],
  ['m7', 'Minor seventh', [0, 3, 7, 10]],
  ['m7b5', 'Half diminished', [0, 3, 6, 10]],
  ['dim7', 'Diminished seventh', [0, 3, 6, 9]],
  ['add9', 'Add ninth', [0, 2, 4, 7]],
  ['madd9', 'Minor add ninth', [0, 2, 3, 7]],
  ['9', 'Dominant ninth (no 5)', [0, 2, 4, 10]],
  ['maj9', 'Major ninth (no 5)', [0, 2, 4, 11]],
  ['m9', 'Minor ninth (no 5)', [0, 2, 3, 10]],
  ['11', 'Eleventh (no 3, 5)', [0, 2, 5, 10]],
  ['13', 'Thirteenth (no 5, 9, 11)', [0, 4, 9, 10]],
];

// Prefer familiar open chords where possible. Other shapes are generated with
// four or fewer fretted strings, a four-fret window and exact pitch classes.
const OPEN = {
  C: [-1, 3, 2, 0, 1, 0],
  D: [-1, -1, 0, 2, 3, 2],
  Dm: [-1, -1, 0, 2, 3, 1],
  E: [0, 2, 2, 1, 0, 0],
  Em: [0, 2, 2, 0, 0, 0],
  G: [3, 2, 0, 0, 0, 3],
  A: [-1, 0, 2, 2, 2, 0],
  Am: [-1, 0, 2, 2, 1, 0],
  Cmaj7: [-1, 3, 2, 0, 0, 0],
  A7: [-1, 0, 2, 0, 2, 0],
  Am7: [-1, 0, 2, 0, 1, 0],
  E7: [0, 2, 0, 1, 0, 0],
  Em7: [0, 2, 0, 0, 0, 0],
  D7: [-1, -1, 0, 2, 1, 2],
  Dsus2: [-1, -1, 0, 2, 3, 0],
  Dsus4: [-1, -1, 0, 2, 3, 3],
};
const maskFor = (notes) => notes.reduce((mask, note) => mask | (1 << (note % 12)), 0);

function voicings(root, intervals, name) {
  const target = maskFor(intervals.map((i) => root + i));
  const all = new Map();
  for (let start = 1; start <= 12; start++) {
    const options = TUNING.map((midi) => [
      -1,
      ...[0, start, start + 1, start + 2, start + 3].filter(
        (fret) => target & (1 << ((midi + fret) % 12))
      ),
    ]);
    function visit(s, frets, mask, count, held) {
      if (held > 4) return;
      if (s === 6) {
        if (mask !== target || count < 3) return;
        const first = frets.findIndex((fret) => fret >= 0);
        const last = frets.findLastIndex((fret) => fret >= 0);
        if (frets.slice(first, last + 1).includes(-1)) return;
        const positive = frets.filter((fret) => fret > 0);
        const min = positive.length ? Math.min(...positive) : 1;
        const max = positive.length ? Math.max(...positive) : 0;
        const open = count - held;
        const notes = frets.flatMap((fret, i) => (fret < 0 ? [] : [TUNING[i] + fret]));
        const bass = Math.min(...notes) % 12;
        const ascending = notes.every((note, i) => !i || note > notes[i - 1]);
        const score =
          (ascending ? 0 : 30) +
          (bass === root ? 0 : 10) +
          min * 0.65 +
          (max - min) * 0.8 +
          held * 0.45 -
          count * 0.8 -
          open * 0.6;
        all.set(frets.join(','), { frets, score, position: min });
        return;
      }
      for (const fret of options[s]) {
        // Once a sounding block ends, all remaining strings must be muted.
        if (count && frets[s - 1] < 0 && fret >= 0) continue;
        visit(
          s + 1,
          [...frets, fret],
          fret < 0 ? mask : mask | (1 << ((TUNING[s] + fret) % 12)),
          count + Number(fret >= 0),
          held + Number(fret > 0)
        );
      }
    }
    visit(0, [], 0, 0, 0);
  }
  const preferred = OPEN[name];
  if (preferred && all.has(preferred.join(','))) all.get(preferred.join(',')).score = -100;
  const sorted = [...all.values()].sort(
    (a, b) =>
      a.score - b.score ||
      a.position - b.position ||
      a.frets.join(',').localeCompare(b.frets.join(','))
  );
  const selected = [];
  for (const shape of sorted) {
    if (selected.length < 3 && !selected.some((v) => Math.abs(v.position - shape.position) < 3))
      selected.push(shape);
  }
  for (const shape of sorted) {
    if (selected.length < 3 && !selected.includes(shape)) selected.push(shape);
  }
  return selected.map(({ frets, position }) => ({ frets, position }));
}

export function buildChordIndex() {
  return ROOTS.flatMap((root, index) =>
    CHORD_TYPES.map(([suffix, label, intervals]) => ({
      root,
      suffix,
      name: root + suffix,
      label,
      intervals,
      shapes: voicings(index, intervals, root + suffix),
    }))
  ).filter((group) => group.shapes.length);
}

export function chordMatches(group, query) {
  const normalize = (text) => text.toLowerCase().replaceAll('♭', 'b').replaceAll('♯', '#').trim();
  const term = normalize(query);
  if (!term) return true;
  const roots = [group.root, FLATS[group.root]].filter(Boolean).map(normalize);
  if (/^[a-g][#b]?$/.test(term)) return roots.includes(term);
  const label = normalize(group.label);
  const compact = term.replaceAll(' ', '');
  const symbols = CHORD_TYPES.map(([suffix]) => suffix);
  const exact = /^([a-g][#b]?)(.*)$/.exec(compact);
  if (exact && symbols.includes(exact[2])) {
    return roots.includes(exact[1]) && group.suffix === exact[2];
  }
  return (
    label.includes(term) ||
    group.suffix === term ||
    roots.some(
      (root) => (root + group.suffix).startsWith(compact) || (root + ' ' + label).startsWith(term)
    )
  );
}
