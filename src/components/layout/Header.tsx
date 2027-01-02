"use client";

import { responsive } from '@/lib/responsive';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useModalFocus } from '@/hooks/useModalFocus';
import { useERPCategories } from '@/hooks/useERPCategories';
import { storefrontCategoryLabel } from '@/lib/product-routing';
import { categorySlug } from '@/lib/catalogue-categories';
import SocialLinks from '@/components/SocialLinks';

export const ARTZY_LOGO = '/images/artzy-studio-logo.png';

const SmartSearch = dynamic(() => import('@/components/search/SmartSearch'), { ssr: false });

type NavItem = { label: string; href: string; note?: string; hardNavigate?: boolean };
type NavGroup = { label: string; href: string; paths: string[]; note: string; items: NavItem[] };

const NAV: NavGroup[] = [
  { label: 'Shop', href: '/shop', paths: ['/shop'], note: 'Real photographed pieces currently available from the studio', items: [
    { label: 'Shop All', href: '/shop' },
    { label: 'Ready to ship', href: '/shop/?availability=in-stock' },
  ]},
  { label: 'Gifts', href: '/gifts', paths: ['/gifts'], note: 'Find something meaningful by occasion, person and budget', items: [
    { label: 'Gift Concierge', href: '/gifts/#gift-finder' },
    { label: 'Birthday Gifts', href: '/gifts/?occasion=birthday#gift-finder' },
    { label: 'Wedding Gifts', href: '/gifts/?occasion=wedding#gift-finder' },
    { label: 'Housewarming Gifts', href: '/gifts/?occasion=housewarming#gift-finder' },
    { label: 'Corporate Gifting', href: '/for-business/#corporate-gifting' },
  ]},
  { label: 'Personalise', href: '/personalised', paths: ['/personalised', '/personalized', '/caricatures', '/name-plates', '/digital-prints', '/artzy-world'], note: 'Choose the right creative path for your photograph, story or space', items: [
    { label: 'Personalised overview', href: '/personalised' },
    { label: 'Caricatures', href: '/caricatures' },
    { label: 'Digital Art & Prints', href: '/digital-prints' },
    { label: 'Name Plates', href: '/name-plates' },
    { label: 'Custom hand-painted artwork', href: '/personalised/#custom-artwork' },
    { label: 'Discover Artzy World', href: '/artzy-world' },
    { label: 'Preview Art in My Room', href: '/artzy-world/preview/', hardNavigate: true },
  ]},
  { label: 'Original Art', href: '/original-art', paths: ['/original-art'], note: 'Original pieces from the studio', items: [] },
  { label: 'Corporate Gifting', href: '/for-business', paths: ['/for-business'], note: 'Gifts for teams and clients', items: [] },
  { label: 'Our Story', href: '/about', paths: ['/about', '/contact'], note: 'Meet Deepti, the deaf-led artist team and the Pune studio', items: [
    { label: 'Deepti’s Story', href: '/about/#deepti-story' },
    { label: 'Deaf Artist Team', href: '/about/#deaf-artist-team' },
    { label: 'Visit the Pune Studio', href: '/contact/#visit' },
    { label: 'Contact', href: '/contact' },
  ]},
];

function Icon({ name }: { name: 'search' | 'account' | 'cart' }) {
  if (name === 'search') return <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>;
  if (name === 'account') return <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>;
  return <svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>;
}

export default function Header() {
  const pathname = usePathname();
  // Account and checkout headers can mount after the route has changed.
  useEffect(() => {
    window.dispatchEvent(new Event('artzy:header-ready'));
  }, []);
  const erpCategories = useERPCategories();
  const navigation = NAV.map(group => group.href === '/shop' ? { ...group, items: [
    { label: 'Shop All', href: '/shop/' },
    ...erpCategories.map(label => ({ label: storefrontCategoryLabel(label), href: `/shop/?category=${categorySlug(label)}` })),
    { label: 'Ready to ship', href: '/shop/?availability=in-stock' },
  ] } : group);
  const { cartCount } = useCart();
  const [desktopGroup, setDesktopGroup] = useState<number | null>(null);
  const [mobileGroup, setMobileGroup] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState<boolean | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const closeMenu = useCallback(() => setMobileOpen(false), []);
  useModalFocus(mobileOpen, menuRef, closeMenu);

  useEffect(() => {
    setDesktopGroup(null);
    setMobileGroup(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    const closeAtDesktop = () => {
      if (window.innerWidth > 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', closeAtDesktop);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('resize', closeAtDesktop);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setDesktopGroup(null); setMobileGroup(null); setMobileOpen(false); }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  const isActive = (group: NavGroup) => group.paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  return <>
    <div className="store-announcement">Complimentary shipping on orders of ₹1,499 or more <span>·</span> <em>Where intention meets canvas</em></div>
    <header className="store-header" ref={headerRef}>
      <div className="store-header__inner">
        <Link href="/" prefetch={false} className="store-brand" aria-label="Artzy's Studio by Deepti J. Shah · Home">
          <img {...responsive(ARTZY_LOGO, '80px')} alt="Artzy's Studio" width="88" height="81" />
          <span>By Deepti J. Shah</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {navigation.map((group, index) => group.items.length === 0 ? <Link className={`desktop-nav__direct ${isActive(group) ? 'is-active' : ''}`} href={group.href} prefetch={false} key={group.label}>{group.label}</Link> : <div className="desktop-nav__group" key={group.label} onMouseEnter={() => setDesktopGroup(index)} onMouseLeave={() => setDesktopGroup(null)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDesktopGroup(null); }}>
            <button className={isActive(group) ? 'is-active' : ''} aria-expanded={desktopGroup === index} aria-controls={`mega-${index}`} onClick={() => setDesktopGroup(index)}>
              {group.label}<span aria-hidden="true">⌄</span>
            </button>
            <div id={`mega-${index}`} className={`mega-menu ${desktopGroup === index ? 'is-open' : ''}`} hidden={desktopGroup !== index}>
              <div className="mega-menu__intro"><small>Explore</small><strong>{group.label}</strong><p>{group.note}</p></div>
              <div className="mega-menu__links">{group.items.map((item) => item.hardNavigate ? <a href={item.href} key={item.href + item.label}>{item.label}<span aria-hidden="true">→</span></a> : <Link href={item.href} prefetch={false} key={item.href + item.label}>{item.label}<span aria-hidden="true">→</span></Link>)}</div>
            </div>
          </div>)}
        </nav>

        <div className="store-utilities">
          <span id="mobile-muse-slot" />
          <a className="ask-studio" href="https://wa.me/919158680722" target="_blank" rel="noopener noreferrer" aria-label="Ask Artzy's Studio on WhatsApp"><span aria-hidden="true">✿</span><span className="ask-studio__label">Ask Studio</span></a>
          <button className="utility-icon" aria-label="Search" onClick={() => setSearchOpen(true)}><Icon name="search" /></button>
          <Link className="utility-icon desktop-account" href="/account" prefetch={false} aria-label="Your account"><Icon name="account" /></Link>
          <Link className="utility-icon cart-link" href="/checkout" prefetch={false} aria-label={`Cart with ${cartCount} items`}><Icon name="cart" />{cartCount > 0 && <b>{cartCount}</b>}</Link>
          <button className="menu-toggle" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => setMobileOpen(!mobileOpen)}><i/><i/><i/></button>
        </div>
      </div>
    </header>

    <div id="mobile-navigation" className={`mobile-navigation ${mobileOpen ? 'is-open' : ''}`} aria-hidden={!mobileOpen}>
      <button className="mobile-navigation__shade" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
      <nav ref={menuRef} className="mobile-navigation__panel" aria-label="Mobile navigation" onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setMobileOpen(false); }}>
        <div className="mobile-navigation__head"><span>Explore Artzy's Studio</span><button aria-label="Close menu" onClick={() => setMobileOpen(false)}>×</button></div>
        {navigation.map((group, index) => <section className={`mobile-accordion ${group.items.length === 0 ? 'mobile-accordion--direct' : ''}`} key={group.label}>
          <div className={`mobile-accordion__row ${isActive(group) ? 'is-active' : ''}`}><Link href={group.href} prefetch={false}>{group.label}</Link>{group.items.length > 0 && <button aria-label={`${mobileGroup === index ? 'Hide' : 'Show'} ${group.label} choices`} aria-expanded={mobileGroup === index} aria-controls={`mobile-group-${index}`} onClick={() => setMobileGroup(mobileGroup === index ? null : index)}>{mobileGroup === index ? '−' : '+'}</button>}</div>
          {group.items.length > 0 && <div id={`mobile-group-${index}`} hidden={mobileGroup !== index}>{group.items.map((item) => item.hardNavigate ? <a href={item.href} key={item.href + item.label}>{item.label}</a> : <Link href={item.href} prefetch={false} key={item.href + item.label}>{item.label}</Link>)}</div>}
        </section>)}
        <div className="mobile-navigation__quick"><Link href="/account" prefetch={false}>Your account</Link><a href="https://wa.me/919158680722">WhatsApp the studio</a></div>
        <div className="mobile-navigation__social"><span>Follow Artzy&apos;s Studio</span><SocialLinks location="menu" /></div>
      </nav>
    </div>
    {searchOpen !== null && <SmartSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />}
  </>;
}
