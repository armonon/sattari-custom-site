// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { analyzeAutoKey, SattariAutoKey } from './sattariAutoKey';

// Same signal as core/tests/song_key_estimator_contract.cpp in the plugin suite.
function progression(root, minor, sampleRate) {
  const chordSamples = Math.round(1.25 * sampleRate);
  const roots = [
    root,
    (root + 5) % 12,
    (root + 7) % 12,
    root,
    root,
    (root + 5) % 12,
    (root + 7) % 12,
    root,
  ];
  const audio = new Float32Array(chordSamples * 8);
  for (let chord = 0; chord < 8; chord++) {
    const third = (chord === 2 ? false : minor) ? 3 : 4;
    const notes = [roots[chord], (roots[chord] + third) % 12, (roots[chord] + 7) % 12];
    const frequencies = notes.map(
      (note) => 440 * 2 ** ((12 * ((note < 5 ? 4 : 3) + 1) + note - 69) / 12)
    );
    for (let i = 0; i < chordSamples; i++) {
      const time = i / sampleRate;
      const edge = Math.min(1, i / 256, (chordSamples - 1 - i) / 256);
      let sample = 0;
      for (const frequency of frequencies) {
        sample += 0.2 * Math.sin(2 * Math.PI * frequency * time);
        sample += 0.05 * Math.sin(4 * Math.PI * frequency * time);
      }
      audio[chord * chordSamples + i] = edge * sample;
    }
  }
  return audio;
}

function analyse(audio, rate, chunk = audio.length) {
  const estimator = new SattariAutoKey(rate, audio.length);
  for (let from = 0; from < audio.length; from += chunk)
    estimator.addSamples(audio.subarray(from, from + chunk));
  estimator.finalise();
  return estimator.result();
}

describe('Sattari AutoKey native song-key contract', () => {
  it.each([44100, 48000])(
    'recognises all 24 keys at %s Hz',
    (rate) => {
      for (let root = 0; root < 12; root++) {
        for (const minor of [false, true]) {
          const result = analyse(progression(root, minor, rate), rate, 16384);
          expect(result, `${root} ${minor ? 'minor' : 'major'}`).toMatchObject({
            valid: true,
            root,
            minor,
          });
          expect(result.confidence).toBeGreaterThanOrEqual(0);
          expect(result.confidence).toBeLessThanOrEqual(1);
          expect(result.alternative.key).not.toBe(result.key);
          expect(result.frames).toBe(Math.ceil((10 * 16000) / 4096));
        }
      }
    },
    30000
  );

  it.each([8000, 11025, 16000, 44100, 48000, 96000])('is chunk-independent at %s Hz', (rate) => {
    const audio = progression(9, true, rate);
    const whole = analyse(audio, rate);
    expect(analyse(audio, rate, 257)).toEqual(whole);
    expect(whole).toMatchObject({ valid: true, root: 9, minor: true });
  });

  it('keeps the tonic with 27.5 Hz boundary sub-bass, matching the native regression', () => {
    const audio = progression(9, false, 44100);
    for (let i = 0; i < audio.length; i++)
      audio[i] += Math.fround(0.12 * Math.sin((2 * Math.PI * 27.5 * i) / 44100));
    expect(analyse(audio, 44100, 4096)).toMatchObject({ valid: true, root: 9, minor: false });
  });

  it('returns no key for silence and sanitises nonfinite samples', () => {
    const silence = new Float32Array(44100);
    expect(analyse(silence, 44100)).toMatchObject({ valid: false, key: null, confidence: 0 });
    silence[0] = NaN;
    silence[100] = Infinity;
    expect(analyse(silence, 44100)).toMatchObject({ valid: false, key: null });
  });

  it('finalises once and ignores samples after finalisation', () => {
    const audio = progression(2, false, 44100);
    const estimator = new SattariAutoKey(44100, audio.length);
    estimator.addSamples(audio);
    estimator.finalise();
    const result = estimator.result();
    estimator.finalise();
    estimator.addSamples(audio);
    expect(estimator.result()).toEqual(result);
  });

  it('adapts stereo without mutating source samples and can preserve antiphase audio', () => {
    const audio = progression(0, false, 44100);
    const inverse = audio.map((value) => -value);
    const original = audio.slice();
    expect(analyzeAutoKey(audio, inverse, 44100).valid).toBe(false);
    expect(analyzeAutoKey(audio, inverse, 44100, 0)).toEqual(analyse(audio, 44100));
    expect(audio.every((sample, i) => sample === original[i])).toBe(true);
  });
});

describe('song review', () => {
  it('reads all 24 sustained triads as tentative and produces serializable results', () => {
    const rate = 16000;
    for (let root = 0; root < 12; root++) {
      for (const minor of [true, false]) {
        const pitches = [0, minor ? 3 : 4, 7].map(
          (interval) => 220 * 2 ** ((root + interval) / 12)
        );
        const audio = Float32Array.from({ length: 4 * rate }, (_, i) =>
          pitches.reduce((s, hz) => s + 0.15 * Math.sin((2 * Math.PI * hz * i) / rate), 0)
        );
        const result = analyzeAutoKey(audio, audio, rate, null, true);
        expect(JSON.parse(JSON.stringify(result)).reviewed).toMatchObject({
          root: (root + 9) % 12,
          minor,
          tentative: true,
        });
      }
    }
  }, 15000);
});

describe('full mix review', () => {
  it.each([false, true])(
    'keeps the tonic of long transposed progressions (minor %s)',
    (minor) => {
      const rate = 16000;
      for (let root = 0; root < 12; root++) {
        const part = progression(root, minor, rate);
        const audio = new Float32Array(part.length * 4);
        for (let repeat = 0; repeat < 4; repeat++) audio.set(part, repeat * part.length);
        const result = analyzeAutoKey(audio, audio, rate, null, true);
        expect(result.reviewed).toMatchObject({ root, minor });
        expect(result.reviewed.alternative.key).not.toBe(result.reviewed.key);
        if (result.reviewed.alternative.key !== result.alternative.key) {
          expect(result.reviewed.confidence).toBeNull();
        }
      }
    },
    30000
  );
});

describe('short relative-key decisions', () => {
  // A weak chromatic partial can reduce total scale coverage even when
  // every lead note belongs to the scale. Transpose both hypotheses.
  function review(root, minor, sustained) {
    const names = 'C C# D D# E F F# G G# A A# B'.split(' ');
    const key = (n, m) => ({ root: n, minor: m, key: names[n] + (m ? ' minor' : ' major') });
    const other = key(root, minor);
    const prior = key((root + (minor ? 3 : 9)) % 12, !minor);
    const ev = new SattariAutoKey(16000, 13 * 4096, true).evidence;
    const third = minor ? 3 : 4;
    const melody = [2, third, 7, 2, third, 7, 2, third, 7, sustained ? 0 : 7, 0, 0, 0];
    const hz = (interval) => 220 * 2 ** ((root + 3 + interval) / 12);
    for (const [i, interval] of melody.entries()) {
      const peaks = [{ frequency: hz(interval), magnitude: 1 }];
      if (i < 6) peaks.push({ frequency: hz(1), magnitude: 0.4 });
      ev.observe(peaks, new Float64Array(12));
    }
    return ev.review(
      { ...prior, valid: true, frames: melody.length, alternative: other, confidence: 0.15 },
      new Float64Array(12)
    );
  }
  it.each([true, false])(
    'requires a sustained relative tonic with a unique lead across all roots, minor %s',
    (minor) => {
      for (let root = 0; root < 12; root++) {
        expect(review(root, minor, true)).toMatchObject({
          root,
          minor,
          tentative: true,
          confidence: null,
        });
        expect(review(root, minor, false).minor).toBe(!minor);
      }
    }
  );
});

describe('incomplete melody review', () => {
  function phrase(root, intervals, confidence = 0.02) {
    const frames = intervals.length * 4;
    const evidence = new SattariAutoKey(16000, frames * 4096, true).evidence;
    const pitches = new Float64Array(12);
    for (let i = 0; i < frames; i++) {
      const pitch = (root + 3 + intervals[i % intervals.length]) % 12;
      evidence.observe([{ frequency: 220 * 2 ** (pitch / 12), magnitude: 1 }], pitches);
    }
    const native = {
      valid: true,
      key: 'prior',
      frames,
      root: (root + 1) % 12,
      minor: false,
      confidence,
    };
    return evidence.review(native, pitches);
  }

  it.each([false, true])('uses the same evidence in all transpositions, minor %s', (minor) => {
    const third = minor ? 3 : 4;
    for (let root = 0; root < 12; root++) {
      for (const intervals of [
        [0, 5, third, 7, 2],
        [7, 2, 0, 5, third],
      ]) {
        expect(phrase(root, intervals)).toMatchObject({
          root,
          minor,
          tentative: true,
          confidence: null,
          alternative: { key: 'prior' },
        });
      }
    }
  });

  it('allows an implied tonic only as a tentative reading', () => {
    // The tritone rules out the major dominant as the parent key.
    for (let root = 0; root < 12; root++)
      expect(phrase(root, [2, 5, 11, 4, 7])).toMatchObject({ root, minor: false, tentative: true });
  });

  it('leaves ties, chromatic conflicts and clear prior readings alone', () => {
    for (let root = 0; root < 12; root++) {
      expect(phrase(root, [0, 2, 4, 5, 7, 9, 11]).key).toBe('prior');
      expect(phrase(root, [0, 1, 2, 3, 4]).key).toBe('prior');
      expect(phrase(root, [0, 2, 4, 5, 7], 0.2).key).toBe('prior');
      expect(phrase(root, [0, 7])).toBeNull();
    }
  });
});
