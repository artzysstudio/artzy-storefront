import products from '../src/data/erp-products.json';
import { isStorefrontInventoryProduct, normalizeStorefrontProduct, type Product } from '../src/lib/api';
import { lotusDimensions } from '../src/lib/customer-product-copy';
import { priceRange } from '../src/lib/pricing';
import { productPath } from '../src/lib/product-routing';

// Redirect stdout to a CSV outside the repository after refreshing the public feed.
const rows = (products as Product[]).map(normalizeStorefrontProduct).filter(isStorefrontInventoryProduct);
const cell = (value: string) => '"' + value.replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
console.log('SKU,Product,Starting INR,Needs studio confirmation,Page');
for (const product of rows) {
  const mirror = /wooden mirror frame/i.test(product.category);
  const sizes = product.variants?.length && product.variants.every(v => v.dimensions || lotusDimensions(product.id, v.name));
  const needs = [
    rows.some(other => other.id !== product.id && other.name === product.name) && 'distinct name',
    !product.material && 'material',
    !mirror && !product.dimensions && !sizes && 'dimensions',
    mirror && !product.frameDimensions && 'outer frame',
    mirror && !product.glassDimensions && 'glass size',
    mirror && !product.hanging && 'hanging hardware',
    !product.weight && 'weight',
    !product.careInstructions && 'care',
    !product.packaging && 'packaging',
    !product.dispatchTime && !product.leadTime && !product.productionLeadTime && 'dispatch time',
    !product.personalizationOptions?.length && 'personalisation availability',
  ].filter(Boolean);
  if (needs.length) console.log([product.sku || product.id, product.name, String(priceRange(product).min),
    needs.join(', '), 'https://www.artzysstudio.in' + productPath(product)].map(cell).join(','));
}
