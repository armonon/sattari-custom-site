// @vitest-environment node
import { expect, it } from 'vitest';
import { SectionMotion } from './sectionMotion';

it('rejects silence and flat spectra', () => {
  const m = new SectionMotion();
  for (let i = 0; i < 320; i++) m.observe(new Float64Array(12), new Float64Array(12));
  expect(m.count).toBe(0);
  for (let i = 0; i < 320; i++)
    m.observe(new Float64Array(12).fill(1), new Float64Array(12).fill(1));
  expect(m.winner()).toBeNull();
});

it('transposes dominant returns and both modes across the circle', () => {
  for (let key = 0; key < 24; key++) {
    const m = new SectionMotion();
    for (let n = 0; n < 12; n++)
      for (const step of [0, 5, 7, 0]) {
        const root = (key + step) % 12,
          third = key >= 12 && step !== 7 ? 3 : 4;
        const b = new Float64Array(12),
          p = b.slice();
        b[root] = 1;
        p[root] = 1;
        p[(root + third) % 12] = 0.9;
        p[(root + 7) % 12] = 0.7;
        for (let frame = 0; frame < 6; frame++) m.observe(b, p);
        if (m.count < 288) expect(m.winner()).toBeNull();
      }
    expect(m.hist.length).toBe(16);
    expect(m.winner()).toBe(key);
  }
});
