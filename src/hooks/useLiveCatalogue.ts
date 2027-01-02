'use client';

import { catalogueRequest } from '@/lib/catalogue-request';
import { useCallback, useEffect, useState } from 'react';
import { isStorefrontInventoryProduct, normalizeStorefrontProduct, type Product } from '@/lib/api';

export function catalogueProducts(payload: unknown): Product[] {
  const data = payload as { data?: unknown; products?: unknown } | null;
  const records = Array.isArray(payload) ? payload : Array.isArray(data?.data) ? data.data : Array.isArray(data?.products) ? data.products : null;
  if (!records) throw new Error('Invalid catalogue response');
  return records.map(normalizeStorefrontProduct).filter(isStorefrontInventoryProduct);
}

/** Stock is fetched at runtime: the static export intentionally contains no inventory. */
export function useLiveCatalogue(initialProducts: Product[]) {
  const [products, setProducts] = useState(() => catalogueProducts(initialProducts));
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(value => value + 1), []);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const current = catalogueProducts(await catalogueRequest('/api/storefront/products'));
        if (active) { setProducts(current); setStatus('ready'); }
      } catch {
        if (active) setStatus('error');
      }
    };
    setStatus('loading');
    void refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => { active = false; window.clearInterval(timer); };
  }, [attempt]);
  return { products, status, retry };
}
