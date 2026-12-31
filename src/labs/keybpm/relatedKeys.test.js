// @vitest-environment node
import { expect, it } from 'vitest';
import { relatedHints, relatedReading } from './relatedKeys';
import { rowRecord } from './keyBpmStore';
import { MAJOR_TONICS, MINOR_TONICS } from '../../utils/noteSpelling';

const read = (analysis, batch = 'one') => ({
  status: 'done',
  related: relatedReading(batch, { status: 'ready', ...analysis }),
});
const vote = (key = 'D major', keyEvidence = 'supported', batch) =>
  read({ key, keyEvidence }, batch);
const sparse = (...prominentNotes) => read({ keyReason: 'limited-harmony', prominentNotes });
it('works in every major and minor key and excludes out-of-scale notes', () => {
  for (const minor of [false, true])
    for (let root = 0; root < 12; root++) {
      const names = minor ? MINOR_TONICS : MAJOR_TONICS;
      const key = names[root] + (minor ? ' minor' : ' major');
      const target = sparse(names[root], names[(root + (minor ? 3 : 4)) % 12]);
      const other = sparse(names[(root + 1) % 12]);
      const rows = [vote(key), vote(key), vote(key, 'tentative'), target, other];
      for (const scan of [rows, [...rows].reverse()]) {
        const hints = relatedHints(scan);
        expect(hints.size).toBe(1);
        expect(hints.get(target)).toEqual({ key, count: 3, total: 3 });
      }
    }
});
it('requires both majorities and independent votes', () => {
  const t = sparse('D');
  const a = vote(),
    b = vote(),
    c = vote('D major', 'tentative'),
    d = vote('G major');
  for (const group of [
    [a, b],
    [a, c, c],
    [a, b, c, d, d],
    [a, b, c, d, d, d],
    [
      a,
      b,
      c,
      vote('E major', 'tentative'),
      vote('E major', 'tentative'),
      vote('E major', 'tentative'),
    ],
  ]) {
    expect(relatedHints([...group, t, sparse('F#')]).size).toBe(0);
  }
});
it('never pools separate scans, corrections, imports or failed analyses', () => {
  const t = sparse('A');
  for (const extra of [
    vote('D major', 'supported', 'two'),
    { ...vote(), user: { key: 'D major' } },
    { ...vote(), fromReport: true },
    { ...vote(), status: 'error' },
  ]) {
    expect(relatedHints([vote(), vote(), extra, t]).size).toBe(0);
  }
});
it('keeps hints ephemeral and excludes malformed, weak or already answered readings', () => {
  const target = { ...sparse('C#'), file: { name: 'sample.wav' } };
  const rows = [
    vote(),
    vote(),
    vote(),
    target,
    sparse(),
    sparse('?'),
    sparse('D', 'E', 'A'),
    read({ keyReason: 'silence', prominentNotes: ['D'] }),
    { ...target, user: { key: 'E minor' } },
  ];
  const before = structuredClone(rows);
  expect([...relatedHints(rows).keys()]).toEqual([target]);
  expect(rows).toEqual(before);
  expect(rowRecord(target, 0, false)).not.toHaveProperty('related');
});
