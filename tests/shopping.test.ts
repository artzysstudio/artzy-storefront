import test from 'node:test';
import assert from 'node:assert/strict';
import { isStorefrontInventoryProduct, normalizeStorefrontProduct, type Product } from '../src/lib/api';
import { priceRange, unitPrice, deliveryPrice } from '../src/lib/pricing';
import { productPath } from '../src/lib/product-routing';
import { recommendGifts } from '../src/features/gifts/giftEngine';
import { defaultGiftIntent } from '../src/features/gifts/types';

const base: Product = { id: 'one', name: 'Mirror', category: 'Home', price: 699, quantity: 3, images: ['https://media.artzysstudio.in/products/one.png'] };

test('shop range uses only available prices with the same fallback as the bag', () => {
  const product = { ...base, salePrice: 599, variants: [
    { price: 199, quantity: 0 }, { price: 399, isAvailable: false }, { price: 0 }, { price: 499 },
  ] };
  assert.deepEqual(priceRange(product), { min: 499, max: 599, index: 3, label: 'From ₹499' });
  assert.equal(unitPrice(product, product.variants[2]), 599);
  assert.equal(priceRange({ ...product, variants: [{ price: 599 }, {}] }).label, '₹599');
  assert.equal(isStorefrontInventoryProduct({ ...product, variants: product.variants.slice(0, 2) }), false);
});

test('delivery quotes distinguish unavailable rates from free shipping', () => {
  assert.equal(deliveryPrice(0, 599), 'Free shipping · Item + shipping ₹599');
  assert.equal(deliveryPrice(89, 599), 'Shipping ₹89 · Item + shipping ₹688');
  for (const rate of [undefined, null, NaN, -10, '']) assert.equal(deliveryPrice(rate, 599), '');
});

test('colour names preserve ERP identity, routes and re-normalisation', () => {
  const designs = ['BLK-162705EAC82C', 'BLK-B7EBD3575D5B', 'ART-MS2WQRQM'].map(sku => {
    const raw = { ...base, sku, id: sku, name: 'Hand-painted Wooden Fish Design Car Rear View Mirror Hanging' };
    const product = normalizeStorefrontProduct(raw);
    assert.equal(productPath(product), productPath(raw));
    assert.equal(normalizeStorefrontProduct(product).name, product.name);
    return product.name;
  });
  assert.equal(new Set(designs).size, 3);
});

test('outer frame measurements stay separate from glass and apply to just the photographed SKU', () => {
  const raw = { ...base, category: 'Handpainted Wooden Mirror Frame', sku: 'BLK-D49952080715' };
  const mirror = normalizeStorefrontProduct(raw);
  assert.equal(mirror.frameDimensions, '18 in high · 9 in wide');
  assert.equal(mirror.glassDimensions, undefined);
  assert.equal(normalizeStorefrontProduct({ ...raw, sku: 'other' }).frameDimensions, undefined);
  const update = { ...raw, frame_dimensions: '50 cm', glass_dimensions: '35 cm', care_instructions: 'Studio care' };
  const current = normalizeStorefrontProduct(update);
  assert.equal(current.frameDimensions, '50 cm');
  assert.equal(current.glassDimensions, '35 cm');
  assert.equal(current.careInstructions, 'Studio care');
});

test('wedding, housewarming and corporate briefs rank suitable stock before low prices', () => {
  const stock = ['Rang Mahal Mirror', 'Key Holder', 'Tea Coasters', 'Fish Car Charm', 'Pen Stand'].map((name,i) => ({
    ...base, id: String(i), name, price: [1499,999,399,199,499][i],
  }));
  const plans = (occasion: string, recipient: string) => recommendGifts(stock,
    { ...defaultGiftIntent, budget: 2000, occasion, recipient }).recommendations;
  assert.equal(plans('wedding','couple')[0].items[0].product.name, 'Rang Mahal Mirror');
  assert.deepEqual(plans('housewarming','family')[0].items.map(x => x.product.name).sort(), ['Key Holder', 'Tea Coasters']);
  assert.ok(plans('corporate','employee').every(plan => !plan.items.some(x => x.product.name.includes('Fish'))));
});
