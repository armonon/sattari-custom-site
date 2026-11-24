import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the actual player keydown listener without rendering JSX, fetching
// models, or requiring a dependency installation. The minimal targets model
// closest() and event cancellation; this is not a physical-browser input test.
// Home belongs to a focused slider and must retain its default action:
// https://www.w3.org/WAI/ARIA/apg/patterns/slider/#keyboardinteraction
const source = readFileSync(
  new URL('../../src/components/stems/StemPlayer.jsx', import.meta.url),
  'utf8'
);
const start = source.indexOf('const onKey = (event) => {');
const end = source.indexOf("window.addEventListener('keydown', onKey);", start);
assert.ok(start >= 0 && end > start, 'The actual StemPlayer keydown listener must be tested.');
const listenerDeclaration = source.slice(start, end);

function element(tagName, { type = '', parentElement = null, contentEditable = false } = {}) {
  const target = {
    tagName: tagName.toUpperCase(),
    type,
    parentElement,
    isContentEditable: contentEditable,
    matches(selector) {
      return selector.split(',').some((part) => {
        const rule = part.trim();
        if (rule === 'input:not([type="range"])')
          return tagName === 'input' && type !== 'range';
        if (rule === '[contenteditable="true"]') return contentEditable;
        return rule.toLowerCase() === tagName;
      });
    },
    closest(selector) {
      if (this.matches(selector)) return this;
      return this.parentElement?.closest(selector) || null;
    },
  };
  return target;
}

function dispatch(key, target, extra = {}) {
  const actions = [];
  const handlers = Object.fromEntries(
    ['restart', 'toggle', 'seekBy', 'setA', 'setB', 'clearLoop', 'toggleClick', 'go'].map(
      (name) => [name, (...args) => actions.push({ name, args })]
    )
  );
  const listener = runInNewContext(`${listenerDeclaration}\nonKey;`, {
    keys: { current: handlers },
  });
  const event = {
    key,
    code: key === ' ' ? 'Space' : key,
    target,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    ...extra,
  };
  listener(event);
  return { defaultPrevented: event.defaultPrevented, actions };
}

test('Home on a focused native range preserves its default behavior and does not restart', () => {
  // Playback speed, playback position and gain controls all use native ranges.
  const result = dispatch('Home', element('input', { type: 'range' }));
  assert.equal(result.defaultPrevented, false, 'The slider must receive its native Home action.');
  assert.deepEqual(result.actions, [], 'Moving a focused slider must not restart the song.');
});

test('Home on a descendant of a native control does not restart the player', () => {
  const result = dispatch('Home', element('span', { parentElement: element('button') }));
  assert.equal(result.defaultPrevented, false);
  assert.deepEqual(result.actions, []);
});

for (const key of ['Home', '0']) {
  test(`${key} on the page background retains the documented restart shortcut`, () => {
    const result = dispatch(key, element('body'));
    assert.equal(result.defaultPrevented, true);
    assert.deepEqual(result.actions, [{ name: 'restart', args: [] }]);
  });
}

test('Home remains available while editing a saved-loop name', () => {
  const result = dispatch('Home', element('input', { type: 'text' }));
  assert.equal(result.defaultPrevented, false);
  assert.deepEqual(result.actions, []);
});

test('arrow keys and Space retain native control behavior', () => {
  for (const key of ['ArrowLeft', 'ArrowRight', ' ']) {
    const result = dispatch(key, element('input', { type: 'range' }));
    assert.equal(result.defaultPrevented, false);
    assert.deepEqual(result.actions, []);
  }
});

test('page-level Space and arrow shortcuts still work', () => {
  assert.deepEqual(dispatch(' ', element('body')).actions, [{ name: 'toggle', args: [] }]);
  assert.deepEqual(dispatch('ArrowLeft', element('body')).actions, [{ name: 'seekBy', args: [-5] }]);
  assert.deepEqual(dispatch('ArrowRight', element('body')).actions, [{ name: 'seekBy', args: [5] }]);
});

test('modified Home does not hijack system or browser shortcuts', () => {
  for (const modifier of ['ctrlKey', 'metaKey', 'altKey']) {
    const result = dispatch('Home', element('body'), { [modifier]: true });
    assert.equal(result.defaultPrevented, false);
    assert.deepEqual(result.actions, []);
  }
});
