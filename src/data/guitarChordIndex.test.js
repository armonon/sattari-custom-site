import { describe, expect, it } from 'vitest';
import { buildChordIndex, chordMatches, ROOTS, TUNING } from './guitarChordIndex';

const index = buildChordIndex();
describe('guitar chord diagrams', () => {
  it('provides three distinct shapes for every one of 252 chords', () => {
    expect(index).toHaveLength(252);
    expect(index.reduce((n, chord) => n + chord.shapes.length, 0)).toBe(756);
    for (const chord of index) {
      expect(new Set(chord.shapes.map((shape) => shape.frets.join(','))).size).toBe(3);
      for (const { frets, position } of chord.shapes) {
        expect(frets).toHaveLength(6);
        const root = ROOTS.indexOf(chord.root);
        const actual = [
          ...new Set(
            frets.flatMap((fret, string) =>
              fret < 0 ? [] : [(TUNING[string] + fret - root + 12) % 12]
            )
          ),
        ].sort((a, b) => a - b);
        expect(actual).toEqual(chord.intervals);
        const held = frets.filter((fret) => fret > 0);
        expect(held.length).toBeLessThanOrEqual(4);
        expect(held.every((fret) => fret >= position && fret <= position + 3)).toBe(true);
      }
    }
  });
  it('distinguishes exact symbols, root queries and descriptive names', () => {
    const matches = (term) => index.filter((group) => chordMatches(group, term));
    expect(matches('C')).toHaveLength(21);
    expect(matches('B♭')).toHaveLength(21);
    expect(matches('Am').map((group) => group.name)).toEqual(['Am']);
    expect(matches('F♯ major seventh')[0].name).toBe('F#maj7');
  });
  it('prioritizes the familiar open C chord and matches flat/Unicode names', () => {
    expect(index.find((chord) => chord.name === 'C').shapes[0].frets).toEqual([-1, 3, 2, 0, 1, 0]);
    expect(
      chordMatches(
        index.find((chord) => chord.name === 'A#maj7'),
        'B♭maj7'
      )
    ).toBe(true);
  });
});
