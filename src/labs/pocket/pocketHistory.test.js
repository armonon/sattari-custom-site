import { it, expect } from 'vitest';
import { pocketHistory } from './pocketHistory';
import { starterPattern } from './pocketPattern';
it('restores independent drum, bass and mix edits and branches cleanly', () => {
  const first = { past: [], present: starterPattern(), future: [] };
  const edited = pocketHistory(first, {
    type: 'edit',
    value: (p) => ({
      ...p,
      bpm: 120,
      bass: p.bass.map(() => null),
      muted: { ...p.muted, kick: true },
    }),
  });
  const undone = pocketHistory(edited, { type: 'undo' });
  expect(undone.present).toEqual(first.present);
  expect(pocketHistory(undone, { type: 'redo' }).present).toEqual(edited.present);
  expect(
    pocketHistory(undone, { type: 'edit', value: (p) => ({ ...p, bpm: 130 }) }).future
  ).toEqual([]);
});
it('starts restored drafts with no undo history', () => {
  const first = { past: [{}], present: starterPattern(), future: [{}] };
  expect(pocketHistory(first, { type: 'reset', value: starterPattern() }).past).toEqual([]);
});
