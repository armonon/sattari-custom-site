import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import HomeInstruments from './HomeInstruments';

const stage = vi.hoisted(() => ({
  options: null,
  calls: {
    select: vi.fn(),
    setSound: vi.fn(),
    press: vi.fn(),
    release: vi.fn(),
    releaseAll: vi.fn(),
    strike: vi.fn(),
    setLock: vi.fn(),
    setMetal: vi.fn(),
    setVolume: vi.fn(),
    setVisible: vi.fn(),
    dispose: vi.fn(),
  },
  fail: false,
}));
vi.mock('../instruments/createInstrumentStage', () => ({
  createInstrumentStage: async (options) => {
    if (stage.fail) throw new Error('No WebGL');
    stage.options = options;
    options.onReady({
      sounds: [
        { name: 'Triple Glide', kind: 'Lead' },
        { name: 'Boogie Bass', kind: 'Bass' },
      ],
    });
    return stage.calls;
  },
}));

let observers;
const arrive = (isIntersecting = true) =>
  act(async () => observers.forEach((notify) => notify([{ isIntersecting }])));

beforeEach(() => {
  observers = [];
  stage.fail = false;
  Object.values(stage.calls).forEach((call) => call.mockClear());
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(notify) {
        observers.push(notify);
      }
      observe() {}
      disconnect() {}
    }
  );
});
afterEach(() => vi.unstubAllGlobals());

const open = async () => {
  const view = render(<HomeInstruments />);
  await arrive();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Next sound' })).toBeEnabled());
  return view;
};

it('offers both instruments without loading them until the section is near', () => {
  render(<HomeInstruments />);
  expect(screen.getByRole('button', { name: /G Funk/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /Sound Bowl/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Next sound' })).toBeDisabled();
  expect(screen.getByRole('link', { name: /Full version/ })).toHaveAttribute(
    'href',
    'https://thecreatingco.com/music/g-funk/'
  );
});

it('plays letter keys only after the visitor has used the section', async () => {
  await open();
  fireEvent.keyDown(window, { key: 'a' });
  expect(stage.calls.press).not.toHaveBeenCalled();
  fireEvent.pointerDown(document.querySelector('.home-play'));
  fireEvent.keyDown(window, { key: 'a' });
  expect(stage.calls.press).toHaveBeenCalledWith(48, 'typed');
  fireEvent.keyUp(window, { key: 'a' });
  expect(stage.calls.release).toHaveBeenCalledWith(48, 'typed');
  await arrive(false);
  stage.calls.press.mockClear();
  fireEvent.keyDown(window, { key: 'a' });
  expect(stage.calls.press).not.toHaveBeenCalled();
});

it('changes sounds, switches to the bowl and strikes it', async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Next sound' }));
  expect(stage.calls.setSound).toHaveBeenCalledWith(1);
  fireEvent.click(screen.getByRole('button', { name: /Sound Bowl/ }));
  expect(stage.calls.select).toHaveBeenCalledWith('bowl');
  fireEvent.click(screen.getByRole('button', { name: 'Strike' }));
  expect(stage.calls.strike).toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Silver' }));
  expect(stage.calls.setMetal).toHaveBeenCalledWith('silver');
});

it('links to the full instrument when 3D is unavailable', async () => {
  stage.fail = true;
  render(<HomeInstruments />);
  await arrive();
  expect(await screen.findByRole('link', { name: 'Open G Funk on its own page' })).toHaveAttribute(
    'href',
    'https://thecreatingco.com/music/g-funk/'
  );
});

it('frees the stage when the page changes', async () => {
  const { unmount } = await open();
  await waitFor(() => expect(stage.calls.setVisible).toHaveBeenCalled());
  unmount();
  expect(stage.calls.dispose).toHaveBeenCalled();
});
