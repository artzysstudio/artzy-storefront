import { responsive } from '@/lib/responsive';
import Link from 'next/link';

const paths = [
  { title: 'Shop studio pieces', copy: 'Discover hand-painted décor, desk accessories and gifts.', href: '/shop/', image: '/images/homepage-handmade-hero.webp', label: 'Ready to shop' },
  { title: 'Gifts & hampers', copy: 'Choose by person, occasion and budget, or build a thoughtful Artzy hamper.', href: '/gifts/', image: '/images/gift-packages-hero.webp', label: 'For someone special', featured: true },
  { title: 'Original art', copy: 'Discover original paintings and artist-led wall pieces for home and workspaces.', href: '/original-art/', image: '/assets/painting_1.png', label: 'One-of-one work' },
  { title: 'Name plates', copy: 'Explore Indian motifs, shapes and finishes, then prepare your own name-plate brief.', href: '/name-plates/', image: '/images/name-plates-hero-v2.webp', label: 'Make an entrance' },
  { title: 'Digital art & prints', copy: 'Plan modern, floral, geometric or Indian-inspired artwork for a particular space.', href: '/digital-prints/', image: '/images/digital-hero-v3.webp', label: 'Created for your brief' },
  { title: 'Caricatures', copy: 'Turn a favourite photograph into a personal portrait for gifting or celebration.', href: '/caricatures/', image: '/images/caricature-hero-v2.webp', label: 'From photo to character' },
  { title: 'For business', copy: 'Plan corporate gifts, commercial artwork and thoughtful pieces for teams or clients.', href: '/for-business/', image: '/images/business-hero-v2.webp', label: 'Projects & quantities' },
  { title: 'Artzy World', copy: 'Understand the studio journey and preview selected wall art in a room before enquiring.', href: '/artzy-world/', image: '/images/artzy-world-hero-v2.webp', label: 'Discover & preview' },
  { title: 'Meet Deepti', copy: 'Know the artist, the team and the human story behind Artzy’s Studio in Pune.', href: '/about/', image: '/images/deepti_portrait.jpg', label: 'Our studio story' },
];

export default function HomeDiscovery() {
  return <section id="shop-by-category" className="home-discovery" aria-labelledby="home-discovery-title">
    <header className="home-discovery__heading"><div><span>Explore Artzy’s Studio</span><h2 id="home-discovery-title">Shop by category</h2></div><p>Choose a finished piece or work with our artists on something personal.</p></header>
    <div className="home-discovery__grid">
      {paths.map((path) => <Link prefetch={false} className={`home-path${path.featured ? ' home-path--featured' : ''}`} href={path.href} key={path.title}>
        <div className="home-path__image"><img {...responsive(path.image, path.featured ? '(max-width: 700px) 100vw, 50vw' : '(max-width: 1000px) 50vw, 25vw')} alt="" loading="lazy" decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} /></div>
        <div className="home-path__copy"><small>{path.label}</small><h3>{path.title}</h3><p>{path.copy}</p><span>Explore <b aria-hidden="true">→</b></span></div>
      </Link>)}
      <aside className="home-discovery__guide" aria-labelledby="home-discovery-guide-title">
        <span className="home-discovery__guide-mark" aria-hidden="true">✿</span>
        <small>Not sure where to begin?</small>
        <h3 id="home-discovery-guide-title">Tell us the feeling.<br />We&apos;ll find the Artzy path.</h3>
        <p>Share who it is for, what you would like to create and your budget. We&apos;ll guide you to the clearest place to begin.</p>
        <div>
          <Link prefetch={false} href="/gifts/#gift-finder">Find a thoughtful gift <span aria-hidden="true">→</span></Link>
          <Link prefetch={false} href="/contact/">Ask the studio <span aria-hidden="true">→</span></Link>
        </div>
      </aside>
    </div>
  </section>;
}
