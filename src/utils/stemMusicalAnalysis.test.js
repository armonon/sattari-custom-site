// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  analyzeStemAudio,
  musicalAnalysisWindows,
  safeAnalyzeStemAudio,
} from './stemMusicalAnalysis';

// The separator decodes both song and stem PCM at this working sample rate.
const rate = 44100;
function chord(root = 60, minor = false, seconds = 8) {
  return Float32Array.from({ length: seconds * rate }, (_, i) =>
    [0, minor ? 3 : 4, 7].reduce(
      (sum, interval) =>
        sum + 0.15 * Math.sin((2 * Math.PI * 440 * 2 ** ((root + interval - 69) / 12) * i) / rate),
      0
    )
  );
}
function clicks(bpm = 120, seconds = 10) {
  const samples = new Float32Array(seconds * rate);
  for (let t = 0.2; t < seconds; t += 60 / bpm) {
    for (let i = 0; i < 2000; i++) {
      const at = Math.floor(t * rate) + i;
      if (at < samples.length) samples[at] += 0.8 * Math.exp(-i / 240) * Math.sin(i * 0.225);
    }
  }
  return samples;
}

describe('bounded musical analysis', () => {
  it('never invents a default key or BPM for silence, quiet signals, or short audio', () => {
    for (const samples of [
      new Float32Array(rate * 4),
      chord().map((value) => value * 0.00001),
      chord(60, false, 1),
    ]) {
      const result = analyzeStemAudio(samples, samples, rate);
      expect(result.key).toBeNull();
      expect(result.bpm).toBeNull();
    }
    const silence = new Float32Array(rate * 4);
    expect(analyzeStemAudio(silence, silence, rate)).toMatchObject({ peakDb: null, rmsDb: null });
  });
  it.each([
    [60, false, 'C major'],
    [62, false, 'D major'],
  ])('identifies a sustained %s triad without inventing rhythm', (root, minor, key) => {
    const samples = chord(root, minor);
    const result = analyzeStemAudio(samples, samples, rate);
    expect(result.key).toBe(key);
    expect(result.keyEngine).toBe('sattari-autokey');
    expect(result.keyAnalyzedSeconds).toBe(8);
    expect(result.keyConfidence).toBeGreaterThanOrEqual(0.1);
    expect(result.keyAlternative).not.toBe(result.key);
    expect(result.prominentNotes).toHaveLength(3);
    expect(result.bpm).toBeNull();
  });
  it('uses the observed minor third and keeps the conflicting native reading', () => {
    const samples = chord(57, true);
    const result = analyzeStemAudio(samples, samples, rate);
    expect(result).toMatchObject({
      keyEngine: 'sattari-autokey',
      key: 'A minor',
      keyAlternative: 'A major',
      keyEvidence: 'tentative',
    });
    expect(result.keyConfidence).toBeNull();
    expect(result.prominentNotes).toEqual(expect.arrayContaining(['A', 'C', 'E']));
  });
  it.each([90, 120, 150])('detects a %s BPM pulse but does not assign a key to drums', (bpm) => {
    const samples = clicks(bpm);
    const result = analyzeStemAudio(samples, samples, rate, { stem: 'drums' });
    expect(result.bpm).toBeCloseTo(bpm, -1);
    expect(result.key).toBeNull();
    expect(result.keyReason).toBe('percussion');
    expect(result.prominentNotes).toEqual([]);
  });
  it('preserves antiphase tonal content and measures levels across both channels', () => {
    const samples = chord();
    const inverse = samples.map((value) => -value);
    const result = analyzeStemAudio(samples, inverse, rate);
    expect(result.key).toBe('C major');
    expect(result.rmsDb).toBeCloseTo(20 * Math.log10(Math.sqrt((3 * 0.15 ** 2) / 2)), 1);
    expect(result.peakDb).toBeLessThan(0);
  });
  it('keeps pitch classes without asserting a full key for a single note', () => {
    const samples = Float32Array.from(
      { length: rate * 8 },
      (_, i) => 0.5 * Math.sin((2 * Math.PI * 220 * i) / rate)
    );
    const result = analyzeStemAudio(samples, samples, rate, { stem: 'bass' });
    expect(result.key).toBeNull();
    expect(result.prominentNotes).toContain('A');
  });
  it('finds song harmony outside all three note-summary windows', () => {
    const samples = new Float32Array(rate * 100);
    samples.set(chord(), rate * 25);
    const result = analyzeStemAudio(samples, samples, rate);
    expect(result).toMatchObject({
      prominentNotes: [],
      key: 'C major',
      keyEngine: 'sattari-autokey',
      keyAnalyzedSeconds: 100,
    });
    expect(result.keyAlternative).toBeTruthy();
  });
  it.each([[220], [220, 330]])(
    'withholds a song key for sparse exercises starting at %i Hz',
    (...tones) => {
      const samples = Float32Array.from({ length: rate * 4 }, (_, i) =>
        tones.reduce((sum, hz) => sum + 0.2 * Math.sin((2 * Math.PI * hz * i) / rate), 0)
      );
      expect(analyzeStemAudio(samples, samples, rate).key).toBeNull();
    }
  );
  it('spreads bounded excerpts across long tracks and measures the entire signal', () => {
    expect(musicalAnalysisWindows(600)).toEqual([
      { start: 0, end: 20 },
      { start: 290, end: 310 },
      { start: 580, end: 600 },
    ]);
    const samples = new Float32Array(rate * 100);
    samples.fill(0.8, rate * 30, rate * 30 + 4);
    const result = analyzeStemAudio(samples, samples, rate);
    expect(result.analyzedSeconds).toBe(60);
    expect(result.peakDb).toBe(-1.9);
    expect(result.key).toBeNull();
    expect(result.bpm).toBeNull();
    expect(result.duration).toBe(100);
  });
  it('does not mutate PCM and tolerates analysis failures independently of separation', () => {
    const samples = clicks();
    const original = samples.slice();
    analyzeStemAudio(samples, samples, rate);
    expect(samples.every((sample, i) => sample === original[i])).toBe(true);
    expect(safeAnalyzeStemAudio(new Float32Array([NaN]), new Float32Array(1), rate)).toEqual({
      version: 1,
      status: 'unavailable',
    });
    expect(safeAnalyzeStemAudio([], [], rate).status).toBe('unavailable');
  });
  it('withholds a global BPM when sampled sections have conflicting pulses', () => {
    const samples = new Float32Array(rate * 70);
    samples.set(clicks(90, 20), 0);
    samples.set(clicks(120, 20), rate * 25);
    samples.set(clicks(150, 20), rate * 50);
    expect(analyzeStemAudio(samples, samples, rate, { stem: 'drums' })).toMatchObject({
      bpm: null,
      tempoReason: 'variable',
    });
  });
  it('does not report a key or beat for steady broadband noise', () => {
    let state = 42;
    const samples = Float32Array.from({ length: rate * 8 }, () => {
      state = (Math.imul(state, 1664525) + 1013904223) | 0;
      return (state / 2147483648) * 0.2;
    });
    expect(analyzeStemAudio(samples, samples, rate)).toMatchObject({ key: null, bpm: null });
  });
});

describe('fine tempo and beat position', () => {
  // The tracker's 20 ms frames can only express some tempos (128 reads as 130).
  it.each([
    [128, 0.11],
    [174, 0.2],
  ])('reads %i BPM exactly and anchors the grid on the beats', (bpm, first) => {
    const rate = 22050,
      seconds = 30,
      period = 60 / bpm;
    const left = new Float32Array(rate * seconds);
    let seed = 7;
    const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (let time = first; time < seconds; time += period) {
      const at = Math.round(time * rate);
      for (let i = 0; i < 2000 && at + i < left.length; i++)
        left[at + i] +=
          (Math.sin((2 * Math.PI * 70 * i) / rate) * 0.7 + noise() * 0.3) * Math.exp(-i / 350);
    }
    for (let i = 0; i < left.length; i++)
      for (const pitch of [220, 261.63, 329.63])
        left[i] += Math.sin((2 * Math.PI * pitch * i) / rate) * 0.04;
    const result = analyzeStemAudio(left, left.slice(), rate, { channels: 2 });
    expect(result.bpm).toBe(bpm);
    expect(result.beatAnchors.length).toBeGreaterThan(0);
    for (const anchor of result.beatAnchors) {
      const phase = (((anchor.time - first) % period) + period) % period;
      expect(Math.min(phase, period - phase)).toBeLessThan(0.015);
      expect(Math.abs(anchor.period - period) / period).toBeLessThan(0.001);
    }
  });
});

describe('whole-song cross-checks', () => {
  it.each([88, 120, 174])(
    'keeps the %i BPM beat instead of a harmonic',
    (bpm) => {
      const hz = 11025;
      const samples = new Float32Array(hz * 60);
      for (let t = 0.21; t < 60; t += 60 / bpm) {
        const start = Math.round(t * hz);
        for (let j = 0; j < 1400 && start + j < samples.length; j++)
          samples[start + j] += 0.7 * Math.sin(j * 0.24) * Math.exp(-j / 200);
      }
      const result = analyzeStemAudio(samples, samples, hz);
      expect(result.bpm).toBe(bpm);
      expect(result.beatAnchors.length).toBeGreaterThanOrEqual(3);
      for (const anchor of result.beatAnchors) {
        expect(Math.abs(anchor.period - 60 / bpm)).toBeLessThan(0.002);
      }
    },
    15000
  );

  it('does not turn spectral leakage from a sustained chord into beats', () => {
    const samples = chord(60, false, 44);
    expect(analyzeStemAudio(samples, samples, rate).bpm).toBeNull();
  }, 15000);

  it('rejects a pitch pair with prominent upper harmonics', () => {
    const samples = Float32Array.from({ length: rate * 12 }, (_, i) => {
      const frequency = Math.floor(i / rate) % 2 ? 330 : 349.23;
      const phase = (2 * Math.PI * frequency * i) / rate;
      return 0.38 * Math.sin(phase) + 0.16 * Math.sin(phase * 3) + 0.1 * Math.sin(phase * 5);
    });
    expect(analyzeStemAudio(samples, samples, rate).key).toBeNull();
  });

  it('marks conflicting sections tentative even with a clear global winner', () => {
    const samples = new Float32Array(rate * 64);
    for (let part = 0; part < 4; part++)
      samples.set(chord(part % 2 ? 66 : 60, false, 16), rate * part * 16);
    const result = analyzeStemAudio(samples, samples, rate);
    expect(result.keyEvidence).toBe('tentative');
    expect(result.keyAlternative).toBeTruthy();
  }, 15000);
});
