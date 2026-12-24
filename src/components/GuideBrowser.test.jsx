import { existsSync } from 'node:fs';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import GuideBrowser from './GuideBrowser';
import { guideGroups, guideInstruments, guideTasks, guideThumbnail } from '../data/guideIndex';
import { guideCollections, musicGuides } from '../data/musicGuides';

const listed = guideGroups.flatMap((group) => group.guides);
const open = (path = '/guides') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <GuideBrowser />
    </MemoryRouter>
  );
const button = (name) => screen.getByRole('button', { name });
const matches = () =>
  within(screen.getByRole('region', { name: /:|^Oud$|^Tune$|^Cello$/ }))
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'));

afterEach(() => window.history.replaceState(null, '', '/'));

it('lists every guide exactly once with its own thumbnail and known labels', () => {
  expect(listed.map((guide) => guide.slug).sort()).toEqual(
    musicGuides.map((guide) => guide.slug).sort()
  );
  expect(new Set(listed.map((guide) => guide.photo)).size).toBe(listed.length);
  for (const guide of listed) {
    expect(existsSync('public' + guideThumbnail(guide.slug)), guide.slug).toBe(true);
    expect(guideTasks.map((task) => task.id)).toContain(guide.task);
    for (const id of guide.instruments) {
      expect(guideInstruments.map((item) => item.id)).toContain(id);
    }
  }
});

it('keeps every older section link working', () => {
  const { container } = open();
  for (const { id } of guideCollections) expect(container.querySelector('#' + id), id).toBeTruthy();
});

it('shows a few guides in each group until asked for the rest', () => {
  open();
  const guitar = screen.getByRole('region', { name: 'Guitar' });
  expect(within(guitar).getAllByRole('link')).toHaveLength(4);
  fireEvent.click(within(guitar).getByRole('button', { name: /Show all 11/ }));
  expect(within(guitar).getAllByRole('link')).toHaveLength(11);
});

it('filters by instrument and task, and remembers the choice in the address', () => {
  open();
  fireEvent.click(button('Oud'));
  fireEvent.click(button('Tune'));
  expect(button('Oud')).toHaveAttribute('aria-pressed', 'true');
  expect(matches()).toContain('/guides/how-to-tune-an-oud');
  expect(matches()).not.toContain('/guides/how-to-tune-a-guitar');
  expect(window.location.search).toBe('?for=oud&to=tuning');
  expect(screen.queryByRole('region', { name: 'Guitar' })).not.toBeInTheDocument();
  fireEvent.click(button('Show all guides'));
  expect(window.location.search).toBe('');
  expect(screen.getByRole('region', { name: 'Guitar' })).toBeInTheDocument();
});

it('opens from a remembered choice and from a task link', () => {
  window.history.replaceState(null, '', '/guides?for=cello');
  const first = open();
  expect(matches()).toContain('/guides/how-to-change-a-cello-string');
  first.unmount();
  window.history.replaceState(null, '', '/guides');
  open('/guides#tuning');
  expect(button('Tune')).toHaveAttribute('aria-pressed', 'true');
});

it('never leads to an empty answer', () => {
  open();
  for (const { id, label } of guideInstruments) {
    fireEvent.click(button(label));
    for (const task of guideTasks) {
      const has = listed.some((item) => item.instruments.includes(id) && item.task === task.id);
      expect(Boolean(screen.queryByRole('button', { name: task.label })), label + task.id).toBe(
        has
      );
    }
  }
  // Viola has a guide for this, the cello does not: the task is dropped.
  fireEvent.click(button('Viola'));
  fireEvent.click(button('Choose'));
  fireEvent.click(button('Cello'));
  expect(button('Everything')).toHaveAttribute('aria-pressed', 'true');
  expect(matches().length).toBeGreaterThan(0);
});

it('moves focus to the first new guide after Show all', () => {
  open();
  const drums = screen.getByRole('region', { name: 'Drums' });
  fireEvent.click(within(drums).getByRole('button', { name: /Show all 5/ }));
  expect(within(drums).getAllByRole('link')[4]).toHaveFocus();
});
