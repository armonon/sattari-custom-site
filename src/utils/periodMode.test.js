// @vitest-environment node
import { expect, it } from 'vitest';
import { periodMode, pitch } from './periodMode.js';
function exercise(root, steps, rate = 4000, offset = 0) {
  const x = new Float32Array(31 * rate);
  for (let k = 0; k < 40; k++) {
    const hz = offset + 440 * 2 ** ((root + steps[k % steps.length] - 21) / 12);
    for (let i = 0; i < rate * 0.22; i++) {
      const a = (2 * Math.PI * i * hz) / rate;
      x[Math.round(k * rate * 0.256) + i] =
        Math.exp((-i * 7) / rate) *
        (0.25 * Math.sin(a) + 0.13 * Math.sin(2 * a) + 0.06 * Math.sin(3 * a));
    }
  }
  return x;
}
it('uses recurring thirds and sixths in all transpositions', () => {
  for (let root = 0; root < 12; root++)
    for (const minor of [false, true]) {
      const x = exercise(root, minor ? [0, 3, 7, 8] : [0, 4, 7, 9]);
      expect(periodMode(x, x, 4000, null, root)).toBe(minor);
    }
});
it('abstains for open fifths, modal mixture, silence and short clips', () => {
  for (const steps of [
    [0, 7],
    [0, 3, 7, 8, 0, 4, 7, 9],
    [0, 3, 7],
    [0, 4, 7, 8],
  ]) {
    const x = exercise(0, steps);
    expect(periodMode(x, x, 4000, 0, 0)).toBeNull();
  }
  const x = new Float32Array(500);
  expect(pitch(x, 0)).toBeNull();
  expect(periodMode(x, x, 4000, null, 0)).toBeNull();
});
it('uses the chosen channel at a fractional resampling ratio', () => {
  const x = exercise(7, [0, 3, 7, 8], 44100),
    silent = new Float32Array(x.length);
  expect(periodMode(silent, x, 44100, 1, 7)).toBe(true);
  expect(periodMode(silent, x, 44100, 0, 7)).toBeNull();
});

it('rejects high tones that fold onto a minor triad and sixth at 4 kHz', () => {
  const x = exercise(0, [0, 3, 7, 8], 44100, 4000);
  expect(periodMode(x, x, 44100, null, 0)).toBeNull();
});
