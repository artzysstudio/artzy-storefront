import type { Product } from '@/lib/api';
import { catalogueCategory } from './catalogue-categories';

const cleanProductId = (id: string): string =>
  String(id).toLowerCase().replace(/[^a-z0-9-]/g, '');

export const derivedProductSlug = (product: Pick<Product, 'id' | 'name'>): string => {
  const name = product.name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'studio-piece';
  return `${name}--${cleanProductId(product.id)}`;
};

export const isProductSlugForId = (slug: string, id: string): boolean =>
  /^[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  && slug.endsWith(`--${cleanProductId(id)}`);

export const productSlug = (product: Pick<Product, 'id' | 'name' | 'routeSlug'>): string =>
  product.routeSlug && isProductSlugForId(product.routeSlug, product.id)
    ? product.routeSlug
    : derivedProductSlug(product);

export const productPath = (product: Pick<Product, 'id' | 'name' | 'routeSlug'>): string =>
  `/products/${productSlug(product)}/`;

export const findProductBySlug = (products: Product[], slug: string): Product | undefined =>
  products.find((product) => productSlug(product) === slug);

const categoryLabels: Record<string, string> = {
  'Handpainted Wooden Car Rear View Mirror Hanging': 'Hand-Painted Car Charms',
  'Handpainted Wooden Mirror Frame': 'Hand-Painted Wooden Mirrors',
  'Sarswati Frame': 'Saraswati Frames',
  'Art On Table': 'Tabletop Art',
  'Tea Coaster': 'Tea Coasters',
  'Home Decor': 'Home Décor',
  'Uncategorized': 'More Studio Pieces',
};
export function storefrontCategoryLabel(value: string, name?: string) {
  if (value === 'Uncategorized' && name === 'Traditional Charm Storage Jars') return 'Decorative Storage';
  const category = catalogueCategory(value);
  return categoryLabels[category] || category;
}
