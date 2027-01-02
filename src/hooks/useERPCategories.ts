'use client';
import { catalogueRequest } from '@/lib/catalogue-request';
import { useEffect, useState } from 'react';
import { erpCategoryNames } from '@/lib/catalogue-categories';
import { catalogueProducts } from './useLiveCatalogue';

/** Show ERP categories only when the published catalogue contains products. */
export function useERPCategories() {
  const [categories, setCategories] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const [categories, payload] = await Promise.all([
          catalogueRequest('/api/storefront/categories'),
          catalogueRequest('/api/storefront/products'),
        ]);
        const names = erpCategoryNames(categories, catalogueProducts(payload));
        if (active) setCategories(names);
      } catch { /* Retain verified categories; Shop also uses product labels as a fallback. */ }
    };
    void refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  return categories;
}
