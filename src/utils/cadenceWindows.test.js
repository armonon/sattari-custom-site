// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { CadenceWindows, background } from './cadenceWindows';

function phrase(root, third, repeats, length = 12) {
  const detector = new CadenceWindows();
  for (let j = 0; j < repeats; j++) {
    for (const pitches of [[7, 11, 2], [0, third, 7], []]) {
      for (let t = 0; t < length; t++) {
        const p = Array(12).fill(0);
        for (const n of pitches) p[(root + n) % 12] = 1;
        detector.observe(p);
      }
    }
  }
  return detector;
}
describe('cadence windows', () => {
  it('requires independent resolutions at both time scales', () => {
    expect(phrase(0, 4, 1).winner()).toBeNull();
    expect(phrase(0, 4, 4, 2).winner()).toBeNull();
    expect(phrase(0, 7, 4).winner()).toBeNull();
  });
  it('transposes the tonic while preserving mode', () => {
    for (let i = 0; i < 12; i++) {
      expect(phrase(i, 4, 3).winner()).toBe(i);
      expect(phrase(i, 3, 3).winner()).toBe(i + 12);
    }
  });
  it('abstains instead of using a partial vote on overflow', () => {
    const detector = phrase(5, 3, 600);
    expect(detector.overflow).toBe(true);
    expect(detector.winner()).toBeNull();
  });
});
it('requires support outside the resolution and uses bass for relative keys', () => {
  const x = new CadenceWindows();
  const add = (n) => {
    for (let i = 0; i < 32; i++) {
      const a = Array(12).fill(0);
      a[n] = 1;
      x.observe(a);
    }
  };
  add(4);
  expect(background(x, 12, 0)).toBe(true);
  expect(background(x, 0, 12)).toBe(false);
  expect(background(x, 21, 0)).toBe(false);
  add(0);
  expect(background(x, 21, 0)).toBe(true);
  x.events[0].push({ j: 48, w: 16 });
  expect(background(x, 21, 0)).toBe(false);
});
