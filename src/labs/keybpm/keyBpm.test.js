// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { analyzeStemAudio } from '../../utils/stemMusicalAnalysis';
import {
  camelot,
  csvCell,
  keyParts,
  resultRow,
  resultsCsv,
  roughTempo,
  isDuplicateTrack,
} from './keyBpm';

const rate = 44100;

// C major triad plus a 120 BPM click, like a minimal loop.
function loop(seconds = 12, bpm = 120) {
  const samples = new Float32Array(seconds * rate);
  for (let i = 0; i < samples.length; i++)
    samples[i] = [60, 64, 67].reduce(
      (sum, midi) => sum + 0.1 * Math.sin((2 * Math.PI * 440 * 2 ** ((midi - 69) / 12) * i) / rate),
      0
    );
  for (let t = 0.2; t < seconds; t += 60 / bpm)
    for (let i = 0; i < 2000; i++) {
      const at = Math.floor(t * rate) + i;
      if (at < samples.length) samples[at] += 0.8 * Math.exp(-i / 240) * Math.sin(i * 0.225);
    }
  return samples;
}

describe('Camelot codes', () => {
  it.each([
    ['C major', '8B'],
    ['A minor', '8A'],
    ['G major', '9B'],
    ['E minor', '9A'],
    ['F major', '7B'],
    ['B major', '1B'],
    ['G# minor', '1A'],
    ['B♭ major', '6B'],
    ['C♯ minor', '12A'],
  ])('%s is %s', (key, code) => {
    expect(camelot(key)).toBe(code);
  });

  it('ignores unknown keys', () => {
    expect(camelot('')).toBe('');
    expect(camelot(null)).toBe('');
    expect(keyParts('H major')).toBeNull();
  });
});

describe('CSV export', () => {
  it('quotes cells and neutralises spreadsheet formulas', () => {
    expect(csvCell('plain')).toBe('"plain"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell(null)).toBe('""');
  });

  it('writes a header and one line per result', () => {
    const csv = resultsCsv([
      { file: 'a.wav', status: 'done', duration: 10, key: 'C major', camelot: '8B', bpm: 120 },
      { file: 'b.mp3', status: 'error', note: 'Could not decode' },
    ]);
    const lines = csv.trim().split('\r\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toMatch(/^"File","Duration \(s\)","Key","Camelot"/);
    expect(lines[1]).toContain('"a.wav","10.0","C major","8B"');
    expect(lines[1]).toContain('"120"');
    expect(lines[2]).toContain('"error","Could not decode"');
  });
});

describe('result rows', () => {
  it('measures key and tempo of a synthetic loop with the shared analyzer', () => {
    const samples = loop();
    const row = resultRow('loop.wav', analyzeStemAudio(samples, samples, rate));
    expect(row).toMatchObject({ status: 'done', key: 'C major', camelot: '8B', bpm: 120 });
    expect(row.note).toBe('');
  });

  it('labels a rough tempo and missing key honestly', () => {
    const row = resultRow(
      'pad.wav',
      {
        status: 'ready',
        duration: 30,
        key: null,
        keyReason: 'limited-harmony',
        bpm: null,
        tempoReason: 'variable',
        rmsDb: -20,
        peakDb: -3,
      },
      97
    );
    expect(row).toMatchObject({ key: '', camelot: '', bpm: 97, tempoEvidence: 'rough' });
    expect(row.note).toMatch(/Not enough tonal evidence/);
    expect(row.note).toMatch(/rough value shown/);
    expect(resultRow('x', { status: 'unavailable' })).toMatchObject({ status: 'error' });
  });
});

describe('rough tempo', () => {
  it('reports a folded estimate for a 100 BPM loop the strict estimator declines', () => {
    const samples = loop(14, 100);
    expect(roughTempo(samples, samples, rate)).toBe(100);
  });

  it('preserves the pulse when the stereo channels cancel in a mono downmix', () => {
    const left = loop(14, 100);
    const right = left.map((sample) => -sample);
    expect(roughTempo(left, right, rate)).toBe(100);
  });

  it('declines silence', () => {
    const silence = new Float32Array(rate * 10);
    expect(roughTempo(silence, silence, rate)).toBeNull();
  });
});

describe('track identity', () => {
  it('accepts different audio with the same filename and byte length', async () => {
    const a = new File(['abcd'], 'mix.wav'),
      b = new File(['wxyz'], 'mix.wav');
    expect(await isDuplicateTrack(b, [a])).toBe(false);
    expect(await isDuplicateTrack(new File(['abcd'], 'mix.wav'), [a])).toBe(true);
  });
  it('does not turn a failed read into a duplicate or permanently cache it', async () => {
    const existing = new File(['abcd'], 'mix.wav');
    let reads = 0;
    const file = {
      name: 'mix.wav',
      size: 4,
      arrayBuffer: async () => {
        if (++reads === 1) throw Error('denied');
        return new TextEncoder().encode('abcd').buffer;
      },
    };
    await expect(isDuplicateTrack(file, [existing])).rejects.toThrow('denied');
    expect(await isDuplicateTrack(file, [existing])).toBe(true);
  });
});

it('places all 24 keys on the official Camelot wheel, including enharmonic aliases', () => {
  const pairs = [
    ['B', 'G#'],
    ['Gb', 'Eb'],
    ['Db', 'Bb'],
    ['Ab', 'F'],
    ['Eb', 'C'],
    ['Bb', 'G'],
    ['F', 'D'],
    ['C', 'A'],
    ['G', 'E'],
    ['D', 'B'],
    ['A', 'F#'],
    ['E', 'C#'],
  ];
  pairs.forEach(([major, minor], index) => {
    expect(camelot(major + ' major')).toBe(index + 1 + 'B');
    expect(camelot(minor + ' minor')).toBe(index + 1 + 'A');
  });
  expect(camelot('Cb major')).toBe(camelot('B major'));
  expect(camelot('E♯ minor')).toBe(camelot('F minor'));
});

it('presents pitch-class estimates with conventional key signatures', () => {
  expect(
    resultRow('a', { status: 'ready', key: 'A# major', keyAlternative: 'D# major' })
  ).toMatchObject({
    key: 'Bb major',
    alternative: 'Eb major',
    camelot: '6B',
  });
});

describe('click grid', () => {
  const result = {
    bpm: 120,
    beatAnchors: [
      { time: 0.26, period: 0.5 },
      { time: 40.01, period: 0.5 },
    ],
  };
  it('follows measured beats and scales for half and double time', async () => {
    const { clickGrid, gridBeatsBetween } = await import('./keyBpm');
    const grid = clickGrid(result, null);
    expect(gridBeatsBetween(grid, 0, 1.3)).toEqual([0.26, 0.76, 1.26]);
    // Near the second window its own anchor is used.
    expect(gridBeatsBetween(grid, 39.9, 40.6)).toEqual([40.01, 40.51]);
    const half = clickGrid(result, { bpm: 60, bpmChoice: 'half' });
    expect(half.anchors[0].period).toBe(1);
    expect(gridBeatsBetween(half, 0, 2.3)).toEqual([0.26, 1.26, 2.26]);
    expect(clickGrid(result, { bpm: 240, bpmChoice: 'double' }).anchors[0].period).toBe(0.25);
  });
  it('has no grid for a tapped or typed tempo, or without measured beats', async () => {
    const { clickGrid, gridBeatsBetween } = await import('./keyBpm');
    expect(clickGrid(result, { bpm: 118, bpmChoice: 'tap' })).toBeNull();
    expect(clickGrid({ bpm: 120, beatAnchors: [] }, null)).toBeNull();
    expect(clickGrid({ bpm: 120 }, null)).toBeNull();
    expect(gridBeatsBetween(null, 0, 1)).toEqual([]);
  });
});

it('schedules the same beats across grid changes regardless of playback chunk size', async () => {
  const { gridBeatsBetween } = await import('./keyBpm');
  const grid = {
    anchors: [
      { time: 1, period: 0.5 },
      { time: 3.1, period: 0.5 },
    ],
  };
  const beats = gridBeatsBetween(grid, 0, 4);
  expect(beats).toEqual([0.5, 1, 1.5, 2, 2.6, 3.1, 3.6]);
  expect([...gridBeatsBetween(grid, 0, 2.05), ...gridBeatsBetween(grid, 2.05, 4)]).toEqual(beats);
});
