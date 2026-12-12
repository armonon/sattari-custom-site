// Bounded, offline SSR audit. This does not replace the production build gate.
// Usage: node scripts/audit-seo-source.mjs inventory.json output.json
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { loadInventory } from './prerender-inventory.mjs';
const inventory = await loadInventory('local public snapshot', async () => ({
  ok: true,
  json: async () => JSON.parse(await readFile(process.argv[2], 'utf8')),
}));
process.env.NODE_ENV = 'production';
const server = await createServer({
  configFile: false,
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve('src'),
      ...Object.fromEntries(
        ['components', 'pages', 'utils', 'context', 'data', 'types'].map((name) => [
          '@' + name,
          resolve('src', name),
        ])
      ),
    },
  },
  cacheDir: '.seo-cache',
  optimizeDeps: { noDiscovery: true, include: [] },
  ssr: { noExternal: ['react-helmet-async'] },
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
});
const results = [];
try {
  const { getPrerenderRoutes, renderPage } = await server.ssrLoadModule('/src/entry-prerender.jsx');
  const routes = getPrerenderRoutes(inventory);
  const titles = new Set(),
    descriptions = new Set();
  for (const route of routes) {
    const { html, head } = await renderPage(route.path, inventory);
    const dom = new JSDOM(`<html><head>${head}</head><body>${html}</body></html>`, {
      url: `https://sattarimusic.com${route.path}`,
    });
    const doc = dom.window.document;
    const title = doc.title,
      description = doc.querySelector('meta[name=description]')?.content;
    const canonical = doc.querySelector('link[rel=canonical]')?.href;
    const robots = doc.querySelector('meta[name=robots]')?.content;
    const schema = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((x) =>
      JSON.parse(x.textContent)
    );
    assert.equal(doc.querySelectorAll('h1').length, 1, `${route.path}: one H1`);
    if (route.indexable) {
      assert.equal(canonical, `https://sattarimusic.com${route.path}`, `${route.path}: canonical`);
      assert.ok(
        description && title && !robots?.includes('noindex'),
        `${route.path}: indexable metadata`
      );
      assert.ok(!titles.has(title), `${route.path}: duplicate title`);
      titles.add(title);
      assert.ok(!descriptions.has(description), `${route.path}: duplicate description`);
      descriptions.add(description);
    }
    for (const faq of schema.filter((x) => x['@type'] === 'FAQPage').flatMap((x) => x.mainEntity)) {
      assert.ok(doc.body.textContent.includes(faq.name), `${route.path}: visible question`);
      assert.ok(
        doc.body.textContent.includes(faq.acceptedAnswer.text),
        `${route.path}: visible answer`
      );
    }
    const business = schema.find((x) => x['@type'] === 'MusicStore');
    assert.equal(business?.address.addressLocality, 'Woodland Hills');
    assert.equal(business?.telephone, '+1-424-465-3020');
    assert.ok(!business?.openingHoursSpecification, 'No invented shop hours');
    const links = [...doc.querySelectorAll('a[href]')].map((x) => x.getAttribute('href'));
    results.push({
      path: route.path,
      indexable: route.indexable,
      title,
      description,
      canonical,
      robots,
      h1: doc.querySelector('h1').textContent,
      bodyCharacters: doc.body.textContent.length,
      links,
      schemaTypes: schema.map((x) => x['@type']),
    });
    dom.window.close();
  }
  const indexed = results.filter((x) => x.indexable);
  for (const page of indexed.filter((x) => x.path !== '/'))
    assert.ok(
      results.some((other) => other.path !== page.path && other.links.includes(page.path)),
      `${page.path}: incoming link`
    );
  await writeFile(
    process.argv[3],
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        mode: 'source SSR; not a bundle/deployment test',
        total: results.length,
        indexable: indexed.length,
        pages: results,
      },
      null,
      2
    )
  );
  console.log(
    `PASS: ${results.length} rendered routes, ${indexed.length} canonical indexable pages; unique metadata, H1s, shared business, visible FAQs and incoming links.`
  );
} finally {
  await server.close();
}
