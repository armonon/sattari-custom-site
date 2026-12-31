import { MAJOR_TONICS, MINOR_TONICS, parseTonic } from '../../utils/noteSpelling';
import { keyParts } from './keyBpm';

export function relatedReading(batch, analysis) {
  if (analysis?.status !== 'ready') return null;
  const { key, keyEvidence, keyReason, prominentNotes } = analysis;
  const parts = keyParts(key);
  if (parts && ['supported', 'tentative'].includes(keyEvidence)) {
    const { minor, root } = parts;
    return {
      batch,
      key: minor ? MINOR_TONICS[root] + ' minor' : MAJOR_TONICS[root] + ' major',
      supported: keyEvidence === 'supported',
    };
  }
  if (
    key ||
    keyReason !== 'limited-harmony' ||
    !prominentNotes?.length ||
    prominentNotes.length > 2
  )
    return null;
  const pitches = prominentNotes.map((note) => parseTonic(note)?.pitchClass);
  return pitches.every(Number.isInteger) ? { batch, pitches } : null;
}

// Never feed suggestions back into the vote. Require a majority both overall
// and among supported detections, then check the target's observed notes.
export function relatedHints(rows) {
  const batches = new Map();
  for (const row of rows) {
    const reading = row.related;
    if (!reading?.batch || row.fromReport || row.user?.key || row.status !== 'done') continue;
    if (!batches.has(reading.batch)) batches.set(reading.batch, []);
    batches.get(reading.batch).push(row);
  }
  const hints = new Map();
  for (const group of batches.values()) {
    const votes = group.map((row) => row.related).filter((r) => r.key);
    const strong = votes.filter((r) => r.supported);
    const counts = new Map();
    for (const { key } of votes) counts.set(key, (counts.get(key) || 0) + 1);
    for (const [key, count] of counts) {
      if (count < 3 || count * 2 <= votes.length) continue;
      const confirmed = strong.filter((r) => r.key === key).length;
      if (confirmed < 2 || confirmed * 2 <= strong.length) continue;
      const { root, minor } = keyParts(key);
      const scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
      for (const row of group) {
        if (row.related.pitches?.every((p) => scale.includes((p - root + 12) % 12))) {
          hints.set(row, { key, count, total: votes.length });
        }
      }
    }
  }
  return hints;
}
