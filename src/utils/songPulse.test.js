// @vitest-environment node
import { expect, it } from 'vitest';
import { analyzeStemAudio } from './stemMusicalAnalysis';
import { resolveSubdivisions, songPulse, sparsePulse } from './songPulse';

it.each([
  [56, 12],
  [59, 60],
  [88, 25],
  [197, 60],
])(
  'tracks %i BPM over %i seconds without locking to a harmonic',
  (bpm, seconds) => {
    const rate = 11025;
    const samples = new Float32Array(seconds * rate);
    const period = 60 / bpm;
    for (let t = 0.21; t < seconds; t += period) {
      const start = Math.round(t * rate);
      for (let i = 0; i < 1400 && start + i < samples.length; i++)
        samples[start + i] = 0.7 * Math.sin(i * 0.24) * Math.exp(-i / 200);
    }
    const result = songPulse(samples, samples, rate, 0);
    expect(Math.round(result.bpm)).toBe(bpm);
    expect(result.anchors.length).toBeGreaterThan(0);
    for (const anchor of result.anchors) {
      const position = (anchor.time - 0.21) / period;
      expect(Math.abs(position - Math.round(position)) * period).toBeLessThan(0.025);
    }
  },
  15000
);

// Alternating kick and snare, a bass attack on each beat and quieter
// eighth notes. The full-track detector alone picks the wrong octave.
function percussion(bpm) {
  const rate = 12000;
  const pcm = new Float32Array(54 * rate);
  let seed = 17;
  for (let n = 0; (n * 30) / bpm + 0.17 < 54; n++) {
    const start = Math.round((0.17 + (n * 30) / bpm) * rate);
    for (let i = 0; i < rate / 4 && start + i < pcm.length; i++) {
      const t = i / rate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2 ** 31 - 1;
      pcm[start + i] +=
        n % 2
          ? 0.025 * noise * Math.exp(-90 * t)
          : (n % 4
              ? 0.31 * noise * Math.exp(-25 * t)
              : 0.52 * Math.sin(2 * Math.PI * 71 * t) * Math.exp(-16 * t)) +
            0.36 * Math.sin(2 * Math.PI * 112 * t) * Math.exp(-6 * t);
    }
  }
  return { rate, pcm };
}

it.each([
  [84, 168],
  [164, 82],
])(
  'reconciles %i BPM with a competing %i BPM grid before measuring phase',
  (bpm, competing) => {
    const { rate, pcm } = percussion(bpm);
    const raw = songPulse(pcm, pcm, rate, 0);
    expect(Math.round(raw.bpm)).toBe(competing);
    const result = analyzeStemAudio(pcm, pcm, rate);
    expect(result.bpm).toBe(bpm);
    expect(result.tempoEvidence).toBe('tentative');
    expect(result.beatAnchors).toHaveLength(4);
    const period = 60 / bpm;
    for (const anchor of result.beatAnchors) {
      expect(Math.abs(anchor.period - period)).toBeLessThan(0.001);
      const beats = (anchor.time - 0.17) / period;
      expect(Math.abs(beats - Math.round(beats)) * period).toBeLessThan(0.025);
    }
  },
  30000
);

it('requires independent agreement and a matching harmonic peak', () => {
  const { rate, pcm } = percussion(84);
  const original = songPulse(pcm, pcm, rate, 0);
  for (const estimates of [[84], [84, 168, 84], [126, 126, 126]]) {
    const excerpts = estimates.map((bpm) => ({ bpm }));
    expect(songPulse(pcm, pcm, rate, 0, excerpts)).toEqual(original);
  }
}, 30000);

it('keeps the short recording fallback independent of excerpt votes', () => {
  const { rate, pcm } = percussion(84);
  const clip = pcm.subarray(0, rate * 20);
  const raw = songPulse(clip, clip, rate, 0);
  expect(raw).not.toBeNull();
  const bpm = raw.bpm > 100 ? raw.bpm / 2 : raw.bpm * 2;
  expect(songPulse(clip, clip, rate, 0, [{ bpm }, { bpm }])).toEqual(raw);
});

it('finds the stronger beat when independent trackers follow eighth notes', () => {
  const { rate, pcm } = percussion(68);
  const result = analyzeStemAudio(pcm, pcm, rate);
  expect(result.bpm).toBe(68);
  expect(result.tempoEvidence).toBe('tentative');
  expect(result.beatAnchors).toHaveLength(4);
  for (const anchor of result.beatAnchors) {
    const beats = ((anchor.time - 0.17) * 68) / 60;
    expect((Math.abs(beats - Math.round(beats)) * 60) / 68).toBeLessThan(0.025);
    expect(Math.abs(anchor.period - 60 / 68)).toBeLessThan(0.001);
  }
}, 30000);

const grid = {
  bpm: 150,
  supported: true,
  anchors: [5, 15, 25, 35].map((time) => ({ time, period: 0.4 })),
};
function alternating(weak) {
  const rate = 10000;
  const pcm = new Float32Array(40 * rate);
  for (const { time, period } of grid.anchors) {
    for (let n = -4; n < 4; n++) {
      const start = Math.round(rate * (time + n * period));
      for (let j = 0; j < 700; j++) {
        const tone = Math.sin(j * 0.1) * Math.exp(-j / 400);
        pcm[start + j] = n % 2 ? weak(j, tone, time) : tone;
      }
    }
  }
  return resolveSubdivisions(grid, pcm, pcm, rate, 0);
}

it('keeps a fast pulse with identical timbre and large accent differences', () => {
  expect(alternating((_, tone) => tone / 20)).toBe(grid);
});

it('ignores empty subdivisions and requires agreement from every measured section', () => {
  expect(alternating(() => 0)).toBe(grid);
  const hat = (j) => Math.sin(j * 1.7) * 0.08 * Math.exp(-j / 50);
  expect(alternating(hat).bpm).toBe(75);
  expect(alternating((j, tone, time) => (time === 25 ? tone : hat(j)))).toBe(grid);
});

function isolatedAttacks(times, duration) {
  const rate = 12000;
  const samples = new Float32Array(rate * duration);
  for (const time of times) {
    const start = Math.round(time * rate);
    for (let i = 0; i < 1200; i++) samples[start + i] = Math.sin(i * 0.2) * Math.exp(-i / 500);
  }
  return sparsePulse(samples, rate);
}

it.each([59, 72, 88, 103])('estimates a tentative %i BPM subdivision despite a rest', (bpm) => {
  const times = [0, 1, 2, 4, 5].map((step) => 0.23 + (step * 120) / bpm);
  const result = isolatedAttacks(times, times.at(-1) + 1);
  expect(Math.round(result.bpm)).toBe(bpm);
  expect(result.supported).toBe(false);
  expect(result.anchors[0].time).toBeCloseTo(0.23, 2);
  expect(result.anchors[0].period).toBeCloseTo(60 / bpm, 2);
});

it('rejects too few attacks, changes of pulse, repeated rests and long silence', () => {
  expect(isolatedAttacks([0, 1.5, 3], 5)).toBeNull();
  expect(isolatedAttacks([0, 1.5, 3.3, 4.5], 6)).toBeNull();
  expect(isolatedAttacks([0, 1.5, 4.5, 6, 9, 10.5], 12)).toBeNull();
  expect(isolatedAttacks([0, 1.5, 3, 4.5], 18)).toBeNull();
  expect(isolatedAttacks([0, 0.75, 1.5, 2.25], 3)).toBeNull();
});
