// Publication must stop when stock, prices or hidden products cannot be read.
// A warning is insufficient: the built-in catalog is not a current inventory.
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export async function loadInventory(url, fetchInventory = globalThis.fetch) {
  try {
    const response = await fetchInventory(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const inventory = await response.json();
    if (inventory?.degraded) throw new Error('live catalog read was degraded');
    if (
      !isRecord(inventory?.stock) ||
      !isRecord(inventory?.catalog) ||
      !isRecord(inventory.catalog.overrides) ||
      !Array.isArray(inventory.catalog.added) ||
      !Array.isArray(inventory.catalog.hidden)
    ) {
      throw new Error('unexpected inventory response shape');
    }
    return inventory;
  } catch (error) {
    throw new Error(
      `Prerender stopped: verified inventory unavailable (${url}). Retry after the inventory service recovers; do not publish catalog defaults. ${error.message}`,
      { cause: error }
    );
  }
}
