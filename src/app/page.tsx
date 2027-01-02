import './home.css';
import { responsive } from '@/lib/responsive';
import type { Metadata } from 'next';
import PremiumHero from '@/components/PremiumHero';
import StudioSignature from '@/components/StudioSignature';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ArtzyMuse from '@/components/muse/ArtzyMuse';
import Link from 'next/link';
import HomeDiscovery from '@/components/HomeDiscovery';
import HomeGiftHamper from '@/components/HomeGiftHamper';
import CustomerStories from '@/components/CustomerStories';
import FreshStudioProducts from '@/components/FreshStudioProducts';

const ARTZY_AI_ENABLED = false;

export const metadata: Metadata = {
  title: "Handmade Art & Personalised Gifts | Artzy's Studio",
  description: "Discover handmade art, meaningful gifts, personalised creations and studio-planned hampers by artist Deepti J. Shah in Pune.",
  alternates: { canonical: '/' },
  openGraph: {
    title: "Handmade Art & Personalised Gifts | Artzy's Studio",
    description: "Handmade art, meaningful gifts and personalised creations by Deepti J. Shah.",
    url: '/',
    images: [{ url: '/images/artzy-social-share-square.png', width: 1200, height: 1200, alt: "Artzy's Studio handmade art and gifting" }],
  },
};

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <PremiumHero imageUrl="/images/homepage-handmade-hero.webp" />

        <section className="section container studio-picks" aria-labelledby="fresh-from-studio">
          <div className="home-section-heading">
            <div>
              <h2 id="fresh-from-studio">Fresh from the studio</h2>
              <p className="home-section-source">Hand-painted pieces ready to order</p>
            </div>
            <Link prefetch={false} href="/shop">Shop all →</Link>
          </div>
          <FreshStudioProducts />
        </section>

        <nav className="gift-budgets container" aria-label="Shop gifts by budget">
          <h2>Gifts by budget</h2>
          <div>
            {[499, 999, 1499].map(limit => <Link prefetch={false} key={limit} href={'/shop/?maxPrice=' + limit + '#shop-products'}>Up to ₹{limit.toLocaleString('en-IN')}</Link>)}
            <Link prefetch={false} href="/gifts/#gift-finder">Build a gift</Link>
            <Link prefetch={false} href="/personalised/">Custom gifts</Link>
          </div>
        </nav>
        <HomeDiscovery />

        <section className="home-artist" aria-labelledby="meet-deepti-home">
          <img {...responsive('/images/deepti_portrait.jpg', '(max-width: 760px) 90vw, 40vw')} alt="Artist Deepti J. Shah" loading="lazy" />
          <div>
            <span>Meet the artist</span>
            <h2 id="meet-deepti-home">Creativity that communicates beyond words.</h2>
            <p>Deepti J. Shah leads a deaf artist team in Kothrud, Pune. From the first sketch to the final brushstroke, they turn everyday objects into personal gifts.</p>
            <Link prefetch={false} href="/about/">Meet Deepti and the studio <span aria-hidden="true">→</span></Link>
          </div>
        </section>

        <HomeGiftHamper />
        <CustomerStories />
        <StudioSignature />

        {ARTZY_AI_ENABLED && <section className="section container home-muse">
          <ArtzyMuse content={{
            title: 'Imagine it in your space.',
            subtitle: 'ArtzyAI',
            body: 'Upload a room photo and explore how a selected piece could feel on your wall, table or desk.',
            ctaText: 'Try ArtzyAI',
            ctaLink: '/shop'
          }} />
        </section>}
      </main>
      <Footer />
    </>
  );
}
