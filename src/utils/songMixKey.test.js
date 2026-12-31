// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { SongMixKey } from './songMixKey';

const blank = () => new Float64Array(12);

describe('whole mix features', () => {
  it.each([-0.36, 0, 0.36])('aligns all registers with the common tuning offset %s', (offset) => {
    const mix = new SongMixKey();
    mix.observe(
      [110, 261.625565, 659.255114].map((f) => ({
        frequency: f * 2 ** (offset / 12),
        magnitude: 0.5,
      }))
    );
    const features = mix.features(blank());
    for (const [band, note] of [
      [3, 0],
      [4, 3],
      [5, 7],
    ]) {
      expect(features[band].indexOf(Math.max(...features[band]))).toBe(note);
    }
    expect(mix.features(blank())).toEqual(features);
  });
  it('keeps joint chord evidence separate from sequential pitches', () => {
    const mix = new SongMixKey(),
      arp = new SongMixKey();
    const peaks = [110, 261.625565, 329.627557].map((frequency) => ({ frequency, magnitude: 0.8 }));
    mix.observe(peaks);
    for (const peak of peaks) arp.observe([peak]);
    expect(mix.features(blank())[2][0]).toBeGreaterThan(0.8);
    expect(arp.features(blank())[2]).toEqual(blank());
  });
  it('keeps scoring finite for unvoiced frames and uses every major and minor tonic once', () => {
    const mix = new SongMixKey();
    mix.observe([]);
    const scores = mix.rank(blank(), 0);
    expect(new Set(scores.map((item) => item.index)).size).toBe(24);
    expect(scores.every((item) => Number.isFinite(item.score))).toBe(true);
  });
});

it('counts sustained dominant resolutions once and forgets a chord across silence', () => {
  const mix = new SongMixKey();
  const sound = (hz, third) =>
    [hz, 2 * hz * 2 ** (third / 12), 2 * hz * 2 ** (7 / 12)].map((frequency, i) => ({
      frequency,
      magnitude: 1 / (i + 1),
    }));
  const dominant = sound(164.81378, 4),
    tonic = sound(110, 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) mix.observe(dominant);
    for (let j = 0; j < 3; j++) mix.observe(tonic);
  }
  expect(mix.cadences[12]).toBe(3);
  mix.observe(dominant);
  mix.observe(dominant);
  for (let j = 0; j < 8; j++) mix.observe([]);
  mix.observe(tonic);
  mix.observe(tonic);
  expect(mix.cadences[12]).toBe(3);
});

describe('register agreement', () => {
  it('requires unique peaks in the bass, upper register, chord evidence and overall spectrum', () => {
    const mix = new SongMixKey();
    const features = mix.features(blank());
    expect(features).toHaveLength(15);
    expect(mix.consensus(features)).toBeNull();
    for (const band of [0, 2, 3, 5]) features[band][4] = 1;
    expect(mix.consensus(features)).toBe(16);
    features[5][5] = 1;
    expect(mix.consensus(features)).toBeNull();
    features[5][5] = 2;
    expect(mix.consensus(features)).toBeNull();
  });

  it('keeps the nine interactions finite and invariant to overall gain', () => {
    const features = (gain) => {
      const mix = new SongMixKey();
      mix.observe(
        [110, 261.6, 329.6, 660].map((frequency, i) => ({ frequency, magnitude: gain / (i + 1) }))
      );
      const spectrum = blank();
      spectrum[0] = gain;
      return mix.features(spectrum).slice(6);
    };
    const quieter = features(0.125);
    expect(quieter).toEqual(features(1));
    for (const channel of quieter) expect(channel.every(Number.isFinite)).toBe(true);
  });
});

it.each([0, 12])('requires a sustained authentic cadence for ending %i', (index) => {
  const mix = new SongMixKey();
  const play = (chord, frames) => {
    mix.chordTones.fill(0);
    mix.chordTones[(chord + (chord < 12 ? 4 : 3)) % 12] = 1;
    mix.chordTones[(chord + 7) % 12] = 1;
    for (let n = 0; n < frames; n++) mix.observeChord(chord % 12);
  };
  play(19, 4);
  play(index, 5);
  expect(mix.endsOnResolution(index)).toBe(false);
  play(7, 3);
  play(index, 3);
  expect(mix.endsOnResolution(index)).toBe(false);
  play(index, 8);
  expect(mix.endsOnResolution(index)).toBe(true);
  expect(mix.cadences[index]).toBe(1);
  mix.observe([]);
  expect(mix.endsOnResolution(index)).toBe(true);
  play(5, 2);
  expect(mix.endsOnResolution(index)).toBe(false);
  play(7, 3);
  play(index, 4);
  for (let i = 0; i < 5; i++) mix.observe([]);
  expect(mix.endsOnResolution(index)).toBe(false);
});

describe('prepared cadences', () => {
  function play(mix, sequence) {
    for (const chord of sequence) {
      if (chord < 0) {
        for (let frame = 0; frame < 6; frame++) mix.observe([]);
        continue;
      }
      mix.chordTones.fill(0);
      mix.chordTones[(chord + (chord < 12 ? 4 : 3)) % 12] = 1;
      mix.chordTones[(chord + (chord >= 24 ? 6 : 7)) % 12] = 1;
      for (let frame = 0; frame < 6; frame++) mix.observeChord(chord % 12);
    }
  }

  it.each([
    [5, 0],
    [17, 12],
    [14, 0],
    [26, 12],
  ])(
    'recognises preparation %i for tonic %i only after three independent arrivals',
    (preparation, tonic) => {
      const mix = new SongMixKey();
      const phrase = [-1, preparation, 7, tonic];
      play(mix, [...phrase, ...phrase]);
      expect(mix.preparedTonic()).toBeNull();
      play(mix, phrase);
      expect(mix.preparedTonic()).toBe(tonic);
      play(mix, [2, 7]); // V/V to V contradicts unanimity
      expect(mix.preparedTonic()).toBeNull();
    }
  );

  it('never treats a diminished triad as a tonic or dominant', () => {
    const mix = new SongMixKey();
    play(mix, [7, 24, 5, 31, 12]);
    expect(mix.cadences.some(Boolean)).toBe(false);
    expect(mix.endsOnResolution(12)).toBe(false);
  });

  it('treats I to IV across a continuous loop as a competing resolution', () => {
    const mix = new SongMixKey();
    for (let i = 0; i < 3; i++) play(mix, [5, 7, 0]);
    expect(mix.prepared[0]).toBe(3);
    expect(mix.cadences[5]).toBe(2);
    expect(mix.preparedTonic()).toBeNull();
  });

  it('rejects a mode mismatch, stale preparation and unprepared repetition', () => {
    const mix = new SongMixKey();
    for (let i = 0; i < 4; i++) play(mix, [17, 7, 0, 5, -1, 7, 0, 7, 0]);
    expect(mix.cadences[0]).toBe(12);
    expect(mix.preparedTonic()).toBeNull();
  });
});

describe('recurring triad evidence', () => {
  it('requires separate arrivals, not a single long chord or a brief dropout', () => {
    const mix = new SongMixKey();
    mix.chordTones[4] = mix.chordTones[7] = 1;
    for (let frame = 0; frame < 80; frame++) mix.observeChord(0);
    mix.observeChord(-1);
    mix.observeChord(0);
    mix.observeChord(0);
    expect(mix.arrivals[0]).toBe(1);
    expect(mix.harmonicCenter()).toBeNull();
  });

  it('identifies dominant and predominant functions in every transposition', () => {
    for (let root = 0; root < 12; root++) {
      for (const minor of [false, true]) {
        const mix = new SongMixKey();
        const tonic = root + (minor ? 12 : 0);
        const predominant = ((root + 2) % 12) + (minor ? 24 : 12);
        const dominant = (root + 7) % 12;
        mix.arrivals[tonic] = mix.arrivals[dominant] = 3;
        mix.arrivals[predominant] = 2;
        expect(mix.harmonicCenter()).toBeNull();
        mix.arrivals[predominant]++;
        expect(mix.harmonicCenter()).toBe(tonic);
        mix.arrivals[(root + 1) % 12] = 3;
        expect(mix.harmonicCenter()).toBeNull();
      }
    }
  });

  it('protects melody readings from major overtones and repeated roots', () => {
    const mix = new SongMixKey();
    mix.arrivals[0] = mix.arrivals[5] = mix.arrivals[7] = 4;
    expect(mix.harmonicCenter()).toBe(0);
    expect(mix.harmonicCenter(true)).toBeNull();
    mix.arrivals[21] = 3;
    expect(mix.harmonicCenter(true)).toBe(0);
  });

  it('declines a recurring parallel-mode conflict and an isolated relative pair', () => {
    const mix = new SongMixKey();
    mix.arrivals[0] = mix.arrivals[21] = 4;
    expect(mix.harmonicCenter()).toBeNull();
    mix.arrivals[5] = mix.arrivals[7] = mix.arrivals[12] = 4;
    expect(mix.harmonicCenter()).toBeNull();
  });
});

describe('natural minor returns', () => {
  function play(mix, root, minor) {
    mix.chordTones.fill(0);
    mix.chordTones[root] = 1;
    mix.chordTones[(root + (minor ? 3 : 4)) % 12] = 0.6;
    mix.chordTones[(root + 7) % 12] = 0.5;
    for (let n = 0; n < 4; n++) mix.observeChord(root);
  }

  it('requires returns from both the minor dominant and major subtonic at every pitch', () => {
    for (let tonic = 0; tonic < 12; tonic++) {
      const mix = new SongMixKey(),
        major = (tonic + 3) % 12;
      for (let n = 0; n < 3; n++) {
        play(mix, (tonic + 10) % 12, false);
        play(mix, tonic, true);
      }
      expect(mix.relativeMinor(major)).toBeNull();
      for (let n = 0; n < 3; n++) {
        play(mix, (tonic + 7) % 12, true);
        play(mix, tonic, true);
      }
      expect(mix.relativeMinor(major)).toBe(tonic + 12);
      expect(mix.relativeMinor(tonic + 12)).toBeNull();
      play(mix, (major + 7) % 12, false);
      play(mix, major, false);
      expect(mix.relativeMinor(major)).toBeNull();
    }
  });

  it('respects competing parallel harmony or more arrivals on the major tonic', () => {
    const mix = new SongMixKey();
    mix.minorDominant[0] = mix.subtonic[0] = 2;
    mix.arrivals[12] = 4;
    expect(mix.relativeMinor(3)).toBe(12);
    mix.arrivals[0] = 2;
    expect(mix.relativeMinor(3)).toBeNull();
    mix.arrivals[0] = 0;
    mix.arrivals[3] = 5;
    expect(mix.relativeMinor(3)).toBeNull();
  });
});
