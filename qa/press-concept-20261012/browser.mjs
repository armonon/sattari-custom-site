import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const out = new URL('./', import.meta.url).pathname,
  browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
      viewport: { width: 1440, height: 950 },
      serviceWorkers: 'block',
    }),
    page = await context.newPage(),
    errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto((process.env.TEST_URL || 'http://127.0.0.1:4210') + '/press');
  const name = page.getByRole('textbox', { name: 'Artist or band name', exact: true });
  await name.fill('Evening Atlas');
  await page.getByRole('button', { name: 'Undo edit', exact: true }).click();
  assert.equal(await name.inputValue(), 'Artist Name');
  await page.getByRole('button', { name: 'Redo edit', exact: true }).click();
  assert.equal(await name.inputValue(), 'Evening Atlas');
  await page
    .getByRole('textbox', { name: 'Bio (blank line between paragraphs)', exact: true })
    .fill('Independent sound, art and motion.\n\nOur new EP arrives this winter.');
  await page
    .getByLabel('Artist photo', { exact: true })
    .setInputFiles(new URL('../canvas-concept-20261012/still.png', import.meta.url).pathname);
  await page.locator('.press-photo img').waitFor();
  await page.getByRole('button', { name: 'Style', exact: true }).click();
  await page.getByRole('button', { name: 'Light', exact: true }).click();
  const [draft] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Save draft file', exact: true }).click(),
  ]);
  await draft.saveAs(out + 'draft.json');
  assert.equal(JSON.parse(readFileSync(await draft.path(), 'utf8')).name, 'Evening Atlas');
  const [html] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download HTML', exact: true }).click(),
  ]);
  await html.saveAs(out + 'press-kit.html');
  const output = readFileSync(await html.path(), 'utf8');
  assert.ok(output.includes('Evening Atlas'));
  assert.ok(output.includes('data:image/jpeg;base64,'));
  await page.getByRole('button', { name: 'Start over', exact: true }).click();
  await page.getByLabel('Open draft file', { exact: true }).setInputFiles(out + 'draft.json');
  await page.getByRole('button', { name: 'Bio & photo', exact: true }).click();
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('input')).some((i) => i.value === 'Evening Atlas')
  );
  await page.waitForTimeout(500);
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await page.evaluate(() => scrollTo(0, 0));
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
      `overflow ${width}`
    );
    await page.screenshot({ path: out + `workspace-${width}.png`, fullPage: true });
  }
  await page.reload();
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('input')).some((i) => i.value === 'Evening Atlas')
  );
  assert.deepEqual(errors, []);
  writeFileSync(
    out + 'browser.json',
    JSON.stringify(
      {
        sectionNavigation: true,
        undoRedo: true,
        photo: true,
        saveReopen: true,
        htmlExport: true,
        autosaveReload: true,
        widths: [1440, 1024, 390, 320],
        pageErrors: errors,
      },
      null,
      2
    )
  );
} finally {
  await browser.close();
}
