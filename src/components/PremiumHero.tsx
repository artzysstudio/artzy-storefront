import { responsive } from '@/lib/responsive';
import Link from 'next/link';

export default function PremiumHero({ imageUrl }: { imageUrl: string }) {
  return <section className="handmade-hero" aria-labelledby="handmade-hero-title">
    <img fetchPriority="high" className="handmade-hero__image" {...responsive(imageUrl, "(max-width: 800px) 100vw, 56vw")} width={1536} height={1024} alt="Floral hand-painted tray, coasters and desk organisers from Artzy’s Studio" />
    <div className="handmade-hero__shade" aria-hidden="true" />
    <div className="handmade-hero__copy">
      <span className="handmade-hero__eyebrow">Handmade in Pune · Deepti J. Shah &amp; her deaf artist team</span>
      <h1 id="handmade-hero-title">Art Made by Hand.<br/><em>Gifts Made Personal.</em></h1>
      <p>Discover original paintings, hand-painted décor and meaningful personalised gifts created at Artzy&apos;s Studio, Pune.</p>
      <div className="handmade-hero__actions">
        <Link className="handmade-hero__primary" href="/shop/" prefetch={false}>Shop All <span aria-hidden="true">→</span></Link>
        <Link className="handmade-hero__secondary" href="/gifts/#gift-finder" prefetch={false}>Find a Gift</Link>
        <Link className="handmade-hero__secondary" href="/personalised/#custom-artwork" prefetch={false}>Commission an Artwork</Link>
      </div>
      <div className="handmade-hero__trust" aria-label="Artzy's Studio promises"><Link prefetch={false} href="#meet-deepti-home" style={{color:"inherit", textUnderlineOffset:"3px"}}>Meet the artists</Link><i/> <span>Handmade in Pune</span><i/> <span>Customisation available</span><i/> <span>Secure delivery</span></div>
    </div>
    <a className="handmade-hero__peek" href="#fresh-from-studio" aria-label="Browse featured pieces"><span>Discover the studio</span>↓</a>
  </section>;
}
