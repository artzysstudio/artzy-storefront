import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeStorefrontProduct, type Product } from '../src/lib/api';
import { lotusDimensions } from '../src/lib/customer-product-copy';
import { productPath } from '../src/lib/product-routing';
import { recommendGifts } from '../src/features/gifts/giftEngine';
import { defaultGiftIntent } from '../src/features/gifts/types';

const gift: Product = { id: 'wall', name: 'Wooden Hand-painted Warli design Round wall hager', category: 'Wall Décor', price: 499, quantity: 3, images: ['https://media.artzysstudio.in/products/warli.jpg'], availability: 'in_stock' };

test('display edits preserve routes across feed and static refreshes', () => {
  const updated = normalizeStorefrontProduct(gift);
  assert.equal(updated.name, 'Hand-Painted Warli Round Wall Hanging');
  assert.equal(productPath(updated), productPath(gift));
  assert.equal(productPath(normalizeStorefrontProduct(updated)), productPath(gift));
});

test('size guide follows the Lotus variant and only that product', () => {
  const lotus = '01d6e373-a146-495e-836d-3977f323e3d0';
  for (const [count, length] of [[3, 21.5], [4, 29], [5, 35]]) {
    assert.equal(lotusDimensions(lotus, 'Pink Colour Set Of ' + count), length + ' in long · 3 in wide');
  }
  assert.equal(lotusDimensions(lotus, 'Pink'), undefined);
  assert.equal(lotusDimensions('another', 'Set of 3'), undefined);
});

test('duplicate catalogue listings do not dominate the birthday gift plans or add-ons', () => {
  const repeated = Array.from({ length: 32 }, (_, id) => ({...gift, id: 'fish-' + id, name: 'Fish Car Charm', price: 199}));
  const { recommendations } = recommendGifts([...repeated, gift, {...gift, id: 'tray', name: 'Tray'}], {...defaultGiftIntent, occasion: 'birthday', recipient: 'friend', budget: 1500});
  assert.equal(recommendations.length, 3);
  for (const plan of recommendations) {
    const names = [...plan.items, ...plan.additions].map(item => item.product.name);
    assert.equal(new Set(names).size, names.length);
    assert.ok(plan.pricing.total <= 1500);
  }
});
