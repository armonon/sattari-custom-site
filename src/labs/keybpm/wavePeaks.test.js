import { expect, it } from 'vitest';
import { wavePeaks } from './wavePeaks';

it('retains impulses and opposite-polarity stereo peaks through the final sample', () => {
  expect(wavePeaks({ left: [1, 0, 0, 0, 0], right: [-1, 0, 0, 0, -0.25] }, 2)).toEqual([100, 50]);
});
it('keeps silence flat without dividing by zero', () => {
  expect(wavePeaks({ left: new Float32Array(512) })).toEqual(Array(200).fill(0));
  expect(wavePeaks({ left: [] })).toBeNull();
});
