import type { Product, ProductVariant } from './api';
import { effectiveProductPrice } from './product-structured-data';

export const rupees = (amount: number) => '₹' + amount.toLocaleString('en-IN');

export function unitPrice(product: Product, option?: ProductVariant) {
  const price = option?.price;
  return typeof price === 'number' && Number.isFinite(price) && price > 0 ? price : effectiveProductPrice(product);
}

export function available(option: ProductVariant) {
  return option.isAvailable !== false && (option.quantity == null || option.quantity > 0);
}

/** Retain the ERP index for variants without a separate identifier. */
export function priceRange(product: Product) {
  const options = product.variants ?? [];
  let index = -1;
  let min = Infinity;
  let max = 0;
  options.forEach((option, i) => {
    if (!available(option)) return;
    const price = unitPrice(product, option);
    if (price < min) {
      min = price;
      index = i;
    }
    max = Math.max(max, price);
  });
  if (index === -1) min = max = unitPrice(product);
  return { min, max, index, label: (max > min ? 'From ' : '') + rupees(min) };
}

export function deliveryPrice(rate: unknown, price: number) {
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate < 0) return '';
  return (rate === 0 ? 'Free shipping' : 'Shipping ' + rupees(rate)) + ' · Item + shipping ' + rupees(price + rate);
}
