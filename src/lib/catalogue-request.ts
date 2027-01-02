// Share only overlapping requests. Price, stock and publication state are
// checked afresh on the next navigation or background refresh.
const pending = new Map<string, Promise<unknown>>();

export function catalogueRequest(path: '/api/storefront/products' | '/api/storefront/categories') {
  const active = pending.get(path);
  if (active) return active;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  const request = fetch(path, { cache: 'no-store', signal: controller.signal, headers: { Accept: 'application/json' } })
    .then(response => {
      if (!response.ok) throw new Error('Catalogue unavailable');
      return response.json() as Promise<unknown>;
    })
    .finally(() => {
      clearTimeout(timeout);
      pending.delete(path);
    });
  pending.set(path, request);
  return request;
}
