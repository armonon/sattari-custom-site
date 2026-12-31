// @vitest-environment node
import { expect, it } from 'vitest';
import { TemporalKey } from './temporalKey';

function chord(e, root, minor, length = 4) {
  const bass = new Float64Array(12),
    tones = bass.slice();
  bass[root % 12] = 1;
  tones[(root + (minor ? 3 : 4)) % 12] = 0.6;
  tones[(root + 7) % 12] = 0.5;
  for (let i = 0; i < length; i++) e.observe(bass, tones);
}
function phrase(e, root, minor, length) {
  chord(e, root + 7, false, length);
  chord(e, root, minor, length);
  chord(e, root + 5, minor, length);
  chord(e, root, minor, length);
}
it('requires repeated dominant and plagal returns across sections in all keys', () => {
  for (let i = 0; i < 24; i++) {
    const e = new TemporalKey();
    for (let n = 0; n < 3; n++) phrase(e, i, i >= 12);
    e.finishSection();
    expect(e.winner()).toBeNull();
    phrase(e, i, i >= 12);
    e.finishSection();
    expect(e.winner()).toBe(i);
  }
});
it('rejects transients and competing tonal centers', () => {
  for (const length of [1, 4]) {
    const e = new TemporalKey();
    for (const root of [2, 2, 2, 2, 7, 7, 7, 7]) {
      phrase(e, root, false, length);
      e.finishSection();
    }
    expect(e.winner()).toBeNull();
  }
});
