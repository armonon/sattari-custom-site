// Focused local UI regression. Run only in the coordinator's serialized browser slot.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { releaseProjectFixture } from './studio-ui-fixture.mjs';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:4193');
assert.ok(
  ['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname),
  'Use an isolated local origin'
);
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href
    : 'playwright'
);
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
});

async function reachable(locator, touch) {
  const box = await locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    let left = 0,
      right = innerWidth,
      top = 0,
      bottom = innerHeight;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent),
        bounds = parent.getBoundingClientRect();
      if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) {
        left = Math.max(left, bounds.left);
        right = Math.min(right, bounds.right);
      }
      if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) {
        top = Math.max(top, bounds.top);
        bottom = Math.min(bottom, bounds.bottom);
      }
    }
    return {
      fits:
        rect.left >= left - 1 &&
        rect.right <= right + 1 &&
        rect.top >= top - 1 &&
        rect.bottom <= bottom + 1,
      width: rect.width,
      height: rect.height,
    };
  });
  assert.ok(box.fits, `${await locator.textContent()} is clipped`);
  if (touch) assert.ok(box.width >= 44 && box.height >= 44, 'Touch target is at least 44px');
}

try {
  for (const width of [320, 390, 615, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    try {
      await context.route('**/api/inventory', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: '{"stock":{}}' })
      );
      const page = await context.newPage();
      await page.goto(new URL('/studio', origin).href);
      await page.getByText('Local session', { exact: true }).waitFor({ state: 'attached' });
      const fixture = releaseProjectFixture();
      fixture.arranger.captures = [{ id: 'qa-take', assetId: 'qa-tone', events: [], duration: 8 }];
      await page.locator('input[accept="application/json,.json,.sattari"]').setInputFiles({
        name: 'reachability.sattari',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(fixture)),
      });
      await page
        .getByText('Session Integrity QA', { exact: true })
        .first()
        .waitFor({ state: 'attached' });
      for (const view of ['Perform', 'Arrange', 'Library', 'Perform']) {
        await page
          .getByRole('navigation', { name: 'STEMDECK workspaces' })
          .getByRole('button', { name: view, exact: true })
          .click();
        const actions = page.getByRole('group', { name: 'Workspace actions', exact: true });
        await actions.getByRole('button', { name: /Open performance/ }).waitFor();
        const controls = actions.locator(':scope > button, :scope > details > summary');
        for (const control of await controls.all()) await reachable(control, width <= 800);
        const importButton = actions.getByRole('button', {
          name: view === 'Library' ? 'Import songs' : 'Import audio',
          exact: true,
        });
        const saveButton = actions.getByRole('button', { name: 'Save project file', exact: true });
        await importButton.focus();
        await page.keyboard.press('Tab');
        assert.ok(
          await saveButton.evaluate((element) => element === document.activeElement),
          'Tab reaches Save after Import'
        );
        assert.ok(
          await saveButton.evaluate((element) => getComputedStyle(element).outlineStyle !== 'none'),
          'Focused Save has an outline'
        );
        // Escape closes the layout menu and restores focus before continuing navigation.
        const menu = actions.locator('details');
        if (await menu.count()) {
          await menu.locator('summary').click();
          await page.keyboard.press('Escape');
          assert.equal(await menu.evaluate((element) => element.open), false);
          assert.ok(
            await menu.locator('summary').evaluate((element) => element === document.activeElement)
          );
        }
        if (width === 1440 && view === 'Perform') {
          const decks = page.locator('.sd-deck-overview-grid > *');
          assert.equal(await decks.count(), 4);
          for (const deck of await decks.all()) await reachable(deck, false);
        }
      }
      console.log(`PASS workspace reachability ${width}px`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
