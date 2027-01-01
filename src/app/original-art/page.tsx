import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ShopClient from '@/app/shop/ShopClient';
import { api } from '@/lib/api';
import Link from 'next/link';

export const metadata = {
  title: "Available Original Art | Artzy's Studio",
  description: 'Available wall art and frames created by Deepti J. Shah and the Artzy Studio team in Pune.',
  alternates: { canonical: '/original-art/' },
};

export default async function OriginalArtPage() {
  const products = await api.products.list();
  return <>
    <Header />
    <main className="shop-page">
      <section className="shop-intro">
        <span>Original art · Available from the studio</span>
        <h1>Art with a hand,<br/><em>heart and history.</em></h1>
        <p>Discover paintings and framed art from our Pune studio. Have a particular wall or a memory in mind? Share your ideas with Deepti and the team.</p>
        <div><a href="#shop-products">View available art</a><Link href="/contact/?interest=original-art#enquiry">Commission an artwork</Link></div>
      </section>
      <ShopClient initialProducts={products} categoryScope={['Wall Art & Frames', 'Art Frames', 'Original Paintings']} emptyExperience="original-art" />
      <section className="home-artist" aria-labelledby="art-commission">
        <img src="/images/deepti_portrait.jpg" alt="Artist Deepti J. Shah" loading="lazy" />
        <div>
          <span>Commission an artwork</span>
          <h2 id="art-commission">What would you like to see on your wall?</h2>
          <p>Tell us about your space, the size you have in mind and the colours you love. We’ll discuss the medium, budget and timing with you before you decide.</p>
          <a href="https://www.instagram.com/artzysstudio/" target="_blank" rel="noreferrer">Explore recent work ↗</a>
          <br /><Link href="/contact/?interest=original-art#enquiry">Start a commission →</Link>
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
