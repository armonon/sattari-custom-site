import { expect, it } from 'vitest';
import { solve, harmonicVote, whiten } from './harmonicVote.js';
it('separates simultaneous fundamentals with overlapping harmonics', () => {
  for (let root = 36; root < 60; root++)
    for (const third of [3, 4]) {
      const hist = new Float64Array(106),
        notes = [root, root + third, root + 7];
      for (const n of notes)
        [1, 0.8, 0.52, 0.27, 0.21, 0.17].forEach((a, i) => {
          hist[n + Math.round(12 * Math.log2(i + 1))] += a;
        });
      const x = solve(hist);
      const best = Array.from(x.keys())
        .sort((a, b) => x[b] - x[a])
        .slice(0, 3);
      expect(new Set(best)).toEqual(new Set(notes));
    }
});
it('abstains on silence and short fragments', () => {
  expect(solve(new Float64Array(106)).every((x) => x === 0)).toBe(true);
  const x = new Float32Array(8000);
  expect(harmonicVote(x, x, 8000, null, {})).toBeNull();
});

it('suppresses noise without changing peak positions or boosting weak peaks', () => {
  for (const bin of [7, 12, 36, 128, 896])
    for (const floor of [0, 0.0001, 0.004, 0.1, 1]) {
      const bins = new Float64Array(2049).fill(floor);
      bins[bin + 3] = 100;
      const frequency = ((bin + 0.25) * 16000) / 4096;
      const peaks = [{ magnitude: 0.1, frequency }];
      whiten(peaks, bins, 16000 / 4096);
      if (floor >= 0.1) {
        expect(peaks).toHaveLength(0);
        continue;
      }
      expect(peaks[0].frequency).toBe(frequency);
      expect(peaks[0].magnitude).toBeLessThanOrEqual(0.1);
      if (floor === 0) expect(peaks[0].magnitude).toBe(0.1);
    }
});
