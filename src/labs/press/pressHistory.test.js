import { it, expect } from 'vitest';
import { pressHistory } from './pressHistory';
import { exampleDraft } from './pressHtml';
it('restores bio, contact, photograph and style through history', () => {
  const first = { past: [], present: exampleDraft(), future: [] };
  const value = {
    ...first.present,
    bio: 'New biography',
    photo: 'data:image/png;base64,test',
    theme: 'light',
    contact: { ...first.present.contact, booking: 'artist@example.com' },
  };
  const edited = pressHistory(first, { type: 'edit', value });
  const undone = pressHistory(edited, { type: 'undo' });
  expect(undone.present).toEqual(first.present);
  expect(pressHistory(undone, { type: 'redo' }).present).toEqual(value);
});
