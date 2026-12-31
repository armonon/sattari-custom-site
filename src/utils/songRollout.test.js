// @vitest-environment node
import { expect, it } from 'vitest';
import { analyzeDecodedAudio } from './audioAnalysis';
import { analyzeStemAudio } from './stemMusicalAnalysis';
import { analyzeSong } from '../loop/analyze';
import { keyProgression } from '../../scripts/loop-analysis-fixtures.mjs';
it.each([
  [0, false],
  [6, true],
])(
  'shares song decisions across imports for root %i',
  (root, minor) => {
    const sampleRate = 16000,
      audio = keyProgression(root, minor, sampleRate);
    const expected = analyzeStemAudio(audio, audio, sampleRate, { channels: 1 });
    const studio = analyzeDecodedAudio({
      numberOfChannels: 1,
      length: audio.length,
      sampleRate,
      duration: audio.length / sampleRate,
      getChannelData: () => audio,
    });
    const loop = analyzeSong(audio, sampleRate, () => {}, { notes: [] });
    expect(expected.key).toBeTruthy();
    expect(studio.keyEngineVersion).toBe(10);
    expect(studio.key).toBe(expected.key);
    expect(loop.keyAnalysis.version).toBe(10);
    expect(loop.keyAnalysis.root).toBe(root);
    expect(loop.keyAnalysis.minor).toBe(minor);
    if (expected.bpm) {
      expect(studio.bpm).toBe(expected.bpm);
      expect(loop.bpm).toBe(expected.bpm);
    }
  },
  30000
);
