import { expect, it } from 'vitest';
import { SectionMotion } from './sectionMotion.js';
it('distinguishes IV and V7 from secondary dominant harmony in every major key', () => {
  for (let i = 0; i < 12; i++) {
    const test = (...chords) => {
      const s = new SectionMotion();
      for (const [root, notes] of chords) {
        const b = Array(12).fill(0),
          p = Array(12).fill(0.03);
        b[(i + root) % 12] = 1;
        for (const n of notes) p[(i + n) % 12] = 1;
        for (let j = 0; j < 8; j++) s.observe(b, p);
      }
      expect(s.retainMajor(i, i)).toBe(false);
      expect(s.retainMajor(i + 12, (i + 7) % 12)).toBe(false);
      return s.retainMajor(i, (i + 7) % 12);
    };
    const iv = [5, [5, 9, 0]],
      dominant = [7, [7, 11, 2, 5]],
      secondary = [2, [2, 6, 9]];
    expect(test(iv)).toBe(true);
    expect(test(dominant)).toBe(true);
    expect(test(secondary)).toBe(false);
    expect(test(secondary, iv)).toBe(false);
    expect(test([0, [0, 4, 7]])).toBe(false);
    expect(test()).toBe(false);
  }
});
