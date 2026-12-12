import { describe, it, expect, vi } from 'vitest';
import { loadInventory } from '../scripts/prerender-inventory.mjs';
const valid = {
  stock: { 'test::::': 0 },
  catalog: { added: [], overrides: {}, hidden: ['hidden-item'] },
};
describe('prerender inventory publication gate', () => {
  it('retains verified sold-out and hidden entries', async () => {
    expect(
      await loadInventory('https://example.test/inventory', async () => ({
        ok: true,
        json: async () => valid,
      }))
    ).toEqual(valid);
  });
  it.each([
    null,
    { stock: null, catalog: {} },
    { ...valid, degraded: true },
    { stock: {}, catalog: [] },
    { stock: {}, catalog: {} },
  ])('refuses incomplete or degraded inventory %j', async (payload) => {
    await expect(
      loadInventory('https://example.test/inventory', async () => ({
        ok: true,
        json: async () => payload,
      }))
    ).rejects.toThrow();
  });
  it('refuses an unavailable inventory instead of advertising catalog defaults', async () => {
    await expect(
      loadInventory(
        'https://example.test/inventory',
        vi.fn().mockRejectedValue(new Error('offline'))
      )
    ).rejects.toThrow();
  });
});
