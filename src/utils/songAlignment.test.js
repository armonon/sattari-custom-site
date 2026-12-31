// @vitest-environment node
import { expect, it } from 'vitest';
import { analyzeAutoKey } from './sattariAutoKey.js';
it('aligns song reviews across exact silence and keeps the full raw result', () => {
  const rate = 16000;
  const signal = Float32Array.from({ length: rate * 5 }, (_, i) =>
    [220, 261.63, 329.63].reduce((s, f) => s + 0.1 * Math.cos((2 * Math.PI * f * i) / rate), 0)
  );
  const ref = analyzeAutoKey(signal, signal, rate, null, true).reviewed;
  expect(ref).toBeTruthy();
  for (const pad of [1, 1024, 2048, 3072, 4096, 17031]) {
    const x = new Float32Array(signal.length + pad);
    x.set(signal, pad);
    const { reviewed, ...raw } = analyzeAutoKey(x, x, rate, null, true);
    expect(reviewed).toEqual(ref);
    expect(raw).toEqual(analyzeAutoKey(x, x, rate));
  }
});
it('aligns to the selected channel despite signal in the other channel', () => {
  const x = Float32Array.from({ length: 48000 }, (_, i) => Math.cos(i * 0.15));
  const y = new Float32Array(x.length);
  y.set(x.subarray(0, 42000), 6000);
  for (const channel of [0, 1]) {
    const a = analyzeAutoKey(channel ? x : y, channel ? y : x, 16000, channel, true);
    const b = analyzeAutoKey(y.subarray(6000), y.subarray(6000), 16000, channel, true);
    expect(a.reviewed).toEqual(b.reviewed);
  }
});
it('leaves silent inputs unclassified', () => {
  const x = new Float32Array(65536);
  const result = analyzeAutoKey(x, x, 16000, null, true);
  expect(result.valid).toBe(false);
  expect(result.reviewed).toBeFalsy();
});
