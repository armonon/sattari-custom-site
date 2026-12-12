// Dependency-free focused checks; does not replace Vitest or browser audio QA.
// Usage: node scripts/timing-regression.mjs /absolute/original-120bpm-A440.wav
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = new URL('../src/utils/', import.meta.url);
const dataUrl = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const tempoUrl = dataUrl(await readFile(new URL('tempoMap.js', root), 'utf8'));
const load = async (name) =>
  import(
    dataUrl(
      (await readFile(new URL(name, root), 'utf8')).replace(
        "'./tempoMap'",
        JSON.stringify(tempoUrl)
      )
    )
  );
const { estimateTempo, analyzeDecodedAudio } = await load('audioAnalysis.js');
const { SyncClock, sourceBeat, sourceTime, beatSyncCorrection } = await load('syncClock.js');
const { alignedBeatPosition } = await load('beatGrid.js');
const results = [];
const check = (name, run) => {
  const metrics = run();
  results.push({ name, status: 'PASS', ...metrics });
};
for (const rate of [11025, 44100, 48000]) {
  for (const [bpm, expected] of [
    [60, 120],
    [75, 75],
    [100, 100],
    [120, 120],
    [240, 120],
  ]) {
    check(`pulse-${bpm}-${rate}`, () => {
      const samples = new Float32Array(rate * 12);
      for (let t = 0; t < 12; t += 60 / bpm) {
        for (let j = 0; j < (120 * rate) / 11025; j++) {
          const index = Math.floor(t * rate) + j;
          if (index < samples.length) samples[index] = (1 - j / ((120 * rate) / 11025)) * 0.9;
        }
      }
      const actual = estimateTempo(samples, rate).bpm;
      assert.equal(actual, expected);
      return { sourceBpm: bpm, detectedBpm: actual, octaveAmbiguous: bpm !== expected };
    });
  }
}
check('constant-clock-2-hours', () => {
  const clock = new SyncClock(120);
  const errorBeats = Math.abs(clock.beatAt(7200) - 14400);
  assert.ok(errorBeats < 1e-9);
  clock.setTempo(90, 7200);
  assert.equal(clock.beatAt(7201), 14401.5);
  return { errorBeats };
});
check('manual-grid-beat-and-bar-alignment', () => {
  let maxErrorBeats = 0;
  for (const quantum of [1, 4])
    for (const bpm of [60, 120, 240]) {
      const position = alignedBeatPosition(9.17, bpm, 0.13, 7.31, 100, 0.21, quantum);
      const phase =
        sourceBeat(position, { bpm, beatOffset: 0.13 }) -
        sourceBeat(7.31, { bpm: 100, beatOffset: 0.21 });
      const error = Math.abs(phase - Math.round(phase / quantum) * quantum);
      maxErrorBeats = Math.max(maxErrorBeats, error);
      assert.ok(error < 1e-10);
    }
  return { maxErrorBeats };
});
for (const mapped of [false, true])
  check(`follower-simulation-${mapped ? 'mapped' : 'fixed'}`, () => {
    const grid = {
      bpm: 100,
      followTempoMap: mapped,
      analysis: { tempoMap: { beats: [0, 0.6, 1.2, 1.8].map((time) => ({ time })) } },
    };
    let position = -0.06;
    let maximumRate = 0;
    for (let i = 0; i < 6000; i++) {
      const { rate } = beatSyncCorrection({ position, grid, target: i * 0.1 * 2, leaderBpm: 120 });
      maximumRate = Math.max(maximumRate, rate);
      position += rate * 0.1;
    }
    const errorBeats = Math.abs(sourceBeat(position, grid) - 1200);
    assert.ok(errorBeats < 1e-8);
    assert.ok(maximumRate <= 1.224 + 1e-12);
    assert.ok(Math.abs(sourceTime(sourceBeat(position, grid), grid) - position) < 1e-9);
    return {
      durationSeconds: 600,
      errorBeats,
      maximumRate,
      scope: 'controller simulation, not rendered audio',
    };
  });
if (process.argv[2]) {
  const bytes = await readFile(process.argv[2]);
  let rate, samples;
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WAVE');
  for (let offset = 12; offset + 8 <= bytes.length; ) {
    const size = bytes.readUInt32LE(offset + 4);
    const id = bytes.toString('ascii', offset, offset + 4);
    if (id === 'fmt ') {
      assert.equal(bytes.readUInt16LE(offset + 8), 1);
      assert.equal(bytes.readUInt16LE(offset + 10), 1);
      assert.equal(bytes.readUInt16LE(offset + 22), 16);
      rate = bytes.readUInt32LE(offset + 12);
    }
    if (id === 'data')
      samples = Float32Array.from(
        { length: size / 2 },
        (_, i) => bytes.readInt16LE(offset + 8 + i * 2) / 32768
      );
    offset += 8 + size + (size % 2);
  }
  check('exact-audit-fixture-import-analysis', () => {
    const result = analyzeDecodedAudio({
      numberOfChannels: 1,
      length: samples.length,
      duration: samples.length / rate,
      sampleRate: rate,
      getChannelData: () => samples,
    });
    assert.equal(result.bpm, 120);
    return {
      detectedBpm: result.bpm,
      sampleRate: rate,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    };
  });
} else
  results.push({
    name: 'exact-audit-fixture-import-analysis',
    status: 'UNRUN',
    reason: 'Supply the audit WAV path',
  });
console.log(JSON.stringify({ results }, null, 2));
