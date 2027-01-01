import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ShopClient from './ShopClient';
import { api, isStorefrontInventoryProduct, normalizeStorefrontProduct, type Product } from '@/lib/api';
import erpProducts from '@/data/erp-products.json';
import { productPath } from '@/lib/product-routing';
import Link from 'next/link';

export const metadata = {
  title: 'Shop Art & Gifts | Artzy\'s Studio',
  description: 'Shop handmade gifts in Pune, hand-painted mirrors, wall hangings and table décor by Deepti J. Shah and her team.',
  alternates: { canonical: '/shop/' },
};

export default async function ShopPage() {
  const products = await api.products.list();
  const legacyProductRoutes = (erpProducts as Product[])
    .map(normalizeStorefrontProduct)
    .filter(isStorefrontInventoryProduct)
    .map((product) => ({ id: String(product.id), path: productPath(product) }));

  return (
    <>
      <Header />
      <main className="shop-page" style={{ minHeight: '80vh' }}>
        <section className="shop-intro"><span>Available from the studio</span><h1>Handmade art,<br/><em>ready to discover.</em></h1><p>Explore hand-painted décor and gifts from our Pune studio. Choose a category or set your budget.</p><div><a href="#shop-products">Browse products</a><Link href="/personalised">Need something custom?</Link></div></section>
        <ShopClient initialProducts={products} legacyProductRoutes={legacyProductRoutes} />
      </main>
      <Footer />
    </>
  );
}
