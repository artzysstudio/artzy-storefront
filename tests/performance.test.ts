import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogueRequest } from '../src/lib/catalogue-request';

test('one request serves concurrent catalogue consumers without caching prices across refreshes', async () => {
  const original = globalThis.fetch;
  let count = 0;
  globalThis.fetch = async () => Response.json({ revision: ++count });
  try {
    const [shop, navigation, categories] = await Promise.all([
      catalogueRequest('/api/storefront/products'),
      catalogueRequest('/api/storefront/products'),
      catalogueRequest('/api/storefront/categories'),
    ]);
    assert.equal(shop, navigation);
    assert.notEqual(categories, shop);
    assert.equal(count, 2);
    assert.deepEqual(await catalogueRequest('/api/storefront/products'), { revision: 3 });
  } finally {
    globalThis.fetch = original;
  }
});

test('a failed catalogue request does not prevent a retry', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({}, { status: 503 });
    await assert.rejects(catalogueRequest('/api/storefront/products'));
    globalThis.fetch = async () => Response.json([]);
    assert.deepEqual(await catalogueRequest('/api/storefront/products'), []);
  } finally {
    globalThis.fetch = original;
  }
});
