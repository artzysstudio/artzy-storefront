"use client";

import { useMemo } from 'react';
import ProductCard from '@/components/ProductCard';
import { useLiveCatalogue } from '@/hooks/useLiveCatalogue';
import type { Product } from '@/lib/api';

const priorities = [
  'Bamboo Pen Stand',
  'Hand-Painted Warli Round Wall Hanging',
  'Lotus Elegance Wall Hanger',
  'Pink Mughal Frame',
];

function chooseFreshProducts(available: Product[]): Product[] {
  const chosen: Product[] = [];

  for (const name of priorities) {
    const match = available.find((product) => product.name === name && !chosen.some((item) => item.id === product.id));
    if (match) chosen.push(match);
  }
  for (const product of available) {
    if (chosen.length >= 4) break;
    if (!chosen.some((item) => item.id === product.id)) chosen.push(product);
  }

  return chosen.slice(0, 4);
}

export default function FreshStudioProducts() {
  const { products: catalogue, status } = useLiveCatalogue([]);
  const products = useMemo(() => chooseFreshProducts(catalogue), [catalogue]);

  if (status === 'loading') {
    return <div className="product-grid fresh-loading" role="status" aria-label="Loading live studio catalogue">
      {[1, 2, 3, 4].map(key => <div key={key} aria-hidden="true"><div className="product-image-wrapper" /></div>)}
    </div>;
  }

  if (products.length === 0) {
    return <div className="home-products-unavailable" role="status">
      <h3>The next studio pieces are being prepared.</h3>
      <p>Current availability will appear here as soon as the live studio catalogue reconnects. For a specific piece, please ask the studio directly.</p>
      <a href="https://wa.me/919158680722">Ask the studio on WhatsApp →</a>
    </div>;
  }

  return <div className="product-grid">
    {products.map((product) => <ProductCard key={product.id} product={product} />)}
  </div>;
}
