// @vitest-environment node
import { expect, it } from 'vitest';
import { SongMixKey } from './songMixKey';
import { tuningCorrection, analyzeAutoKey } from './sattariAutoKey';
function grid(cents, coherence = 1) {
  const theta = (cents * Math.PI) / 50;
  return { weight: 1, cosine: coherence * Math.cos(theta), sine: coherence * Math.sin(theta) };
}
it('corrects stable pitch drift in either direction without moving a semitone', () => {
  for (const cents of [-43, -32, 27, 43])
    expect(tuningCorrection(grid(cents))).toBeCloseTo(2 ** (-cents / 1200), 12);
});
it('leaves weak, already tuned and ambiguous grids alone', () => {
  for (const cents of [-49, -5, 0, 12, 48]) expect(tuningCorrection(grid(cents))).toBe(1);
  expect(tuningCorrection(grid(31, 0.1))).toBe(1);
  expect(tuningCorrection({ weight: 0, cosine: 0, sine: 0 })).toBe(1);
});
it('keeps raw native outputs on an off-pitch single note and withholds its song key', () => {
  const pcm = Float32Array.from(
    { length: 16000 * 27 },
    (_, i) => 0.4 * Math.sin((2 * Math.PI * 448 * i) / 16000)
  );
  const { reviewed, ...raw } = analyzeAutoKey(pcm, pcm, 16000, 0, true);
  expect(reviewed).toBeNull();
  expect(raw).toEqual(analyzeAutoKey(pcm, pcm, 16000, 0, false));
});

function observeWindows(offsets) {
  const mix = new SongMixKey();
  for (const cents of offsets) {
    // A quarter of the peaks agree and the other three cancel around the circle.
    const peaks =
      cents === null
        ? []
        : [0, 0, 100 / 3, -100 / 3].map((shift, i) => ({
            magnitude: 1,
            frequency: 220 * 2 ** ((i * 3 + (cents + shift) / 100) / 12),
          }));
    for (let n = 0; n < 32; n++) mix.observe(peaks);
  }
  return mix;
}
it('accepts weaker tuning evidence only when it repeats over time', () => {
  for (const cents of [-34, 28]) {
    expect(tuningCorrection(observeWindows(Array(3).fill(cents)))).toBe(1);
    expect(tuningCorrection(observeWindows(Array(4).fill(cents)))).toBeCloseTo(
      2 ** (-cents / 1200),
      10
    );
  }
});
it('rejects inconsistent or sparse windows and ambiguous half steps', () => {
  for (const offsets of [
    [24, 44, 24, 44],
    [30, 30, 30, 30, null, null, null, null, null],
    [48, 48, 48, 48],
  ]) {
    expect(tuningCorrection(observeWindows(offsets))).toBe(1);
  }
});
