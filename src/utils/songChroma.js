const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export function normalize(values) {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);
  if (!total) return values.map(() => 0);
  return values.map((value) => Math.max(0, value) / total);
}

function goertzelPower(frame, coefficient) {
  let previous = 0;
  let previousPrevious = 0;

  for (let index = 0; index < frame.length; index += 1) {
    const current = frame[index] + coefficient * previous - previousPrevious;
    previousPrevious = previous;
    previous = current;
  }

  return Math.max(
    0,
    previousPrevious ** 2 + previous ** 2 - coefficient * previous * previousPrevious
  );
}

export function chromaForRange(
  samples,
  sampleRate,
  startRatio = 0,
  endRatio = 1,
  windowCount = 12
) {
  if (!samples.length) return Array.from({ length: 12 }, () => 0);
  const frameSize = Math.min(
    samples.length,
    4096,
    2 ** Math.floor(Math.log2(Math.max(32, samples.length / 4)))
  );
  const startSample = Math.floor(samples.length * startRatio);
  const endSample = Math.max(startSample + frameSize, Math.floor(samples.length * endRatio));
  const available = Math.max(0, endSample - startSample - frameSize);
  const chroma = Array.from({ length: 12 }, () => 0);
  // Previously the same Hann cosine and sample multiplication ran once per
  // pitch, per frame (~10 million cosines per analysis). Reuse double-precision
  // windowed samples without changing the Goertzel recurrence or its inputs.
  const hann = Float64Array.from({ length: frameSize }, (_, i) =>
    frameSize === 1 ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (frameSize - 1))
  );
  const frame = new Float64Array(frameSize);
  const pitches = Array.from({ length: 48 }, (_, index) => {
    const midi = index + 36,
      frequency = 440 * 2 ** ((midi - 69) / 12);
    return { midi, frequency, coefficient: 2 * Math.cos((2 * Math.PI * frequency) / sampleRate) };
  }).filter((pitch) => pitch.frequency < sampleRate / 2);

  for (let windowIndex = 0; windowIndex < windowCount; windowIndex += 1) {
    const positionRatio = windowCount === 1 ? 0.5 : (windowIndex + 0.5) / windowCount;
    const frameStart = clamp(
      Math.floor(startSample + available * positionRatio),
      0,
      samples.length - frameSize
    );
    const frameChroma = Array.from({ length: 12 }, () => 0);
    for (let i = 0; i < frameSize; i++) frame[i] = samples[frameStart + i] * hann[i];
    for (const { midi, coefficient } of pitches)
      frameChroma[midi % 12] += Math.sqrt(goertzelPower(frame, coefficient));

    const normalizedFrame = normalize(frameChroma);
    normalizedFrame.forEach((value, index) => {
      chroma[index] += value;
    });
  }

  return normalize(chroma);
}
