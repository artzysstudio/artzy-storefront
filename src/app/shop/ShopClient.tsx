"use client";

import React, { Suspense, useCallback, useRef, useEffect, useMemo, useState } from 'react';
import type { Product } from '@/lib/api';
import { useERPCategories } from '@/hooks/useERPCategories';
import { useLiveCatalogue } from '@/hooks/useLiveCatalogue';
import { catalogueCategory, categorySlug, matchesCategory, resolveCategory } from '@/lib/catalogue-categories';
import { useSearchParams } from 'next/navigation';
import { useModalFocus } from '@/hooks/useModalFocus';
import { priceRange } from '@/lib/pricing';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import { productPath, storefrontCategoryLabel } from '@/lib/product-routing';

const PRODUCT_BATCH_SIZE = 12;
const EMPTY_CATEGORY_SCOPE: string[] = [];
const EMPTY_LEGACY_ROUTES: Array<{ id: string; path: string }> = [];

const slugify = categorySlug;

// Only the URL observer needs the browser. The toolbar and grid can be
// rendered in the static export without embedding stock or prices.
function FilterQuery({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => onChange(query), [query, onChange]);
  return null;
}

function CollectionLoading() {
  return <div className="product-grid" role="status" aria-label="Loading the studio collection">
    {[1, 2, 3, 4, 5, 6].map(key => (
      <div key={key} aria-hidden="true" style={{ paddingBottom: 158 }}>
        <div className="product-image-wrapper" style={{ background: '#f4eee7' }} />
      </div>
    ))}
  </div>;
}

export default function ShopClient({
  initialProducts,
  categoryScope = EMPTY_CATEGORY_SCOPE,
  emptyExperience,
  legacyProductRoutes = EMPTY_LEGACY_ROUTES,
}: {
  initialProducts: Product[];
  categoryScope?: string[];
  emptyExperience?: 'original-art';
  legacyProductRoutes?: Array<{ id: string; path: string }>;
}) {
  const { products: catalogue, status, retry } = useLiveCatalogue(initialProducts);
  const products = useMemo(() => catalogue.filter(product => categoryScope.length === 0 || categoryScope.some(scope => slugify(product.category).includes(slugify(scope)))), [catalogue, categoryScope]);
  const [filtersReady, setFiltersReady] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [readyToShipOnly, setReadyToShipOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const closeFilters = useCallback(() => setMobileFiltersOpen(false), []);
  useModalFocus(mobileFiltersOpen, drawerRef, closeFilters);
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(PRODUCT_BATCH_SIZE);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const productCategories = useMemo(
    () => Array.from(new Set(products.map((product) => catalogueCategory(product.category)))).filter(Boolean),
    [products],
  );
  const erpCategories = useERPCategories();
  const categories = useMemo(() => categoryScope.length ? productCategories : Array.from(new Set([...erpCategories.filter(name => productCategories.includes(name)), ...productCategories])), [erpCategories, productCategories, categoryScope]);
  const selectedCategoryLabel = resolveCategory(selectedCategory, categories);
  const occasions = useMemo(
    () => Array.from(new Set(products.flatMap((product) => product.occasion || []))).filter(Boolean),
    [products],
  );
  const rooms = useMemo(
    () => Array.from(new Set(products.flatMap((product) => product.roomType || []))).filter(Boolean),
    [products],
  );
  const highestPrice = useMemo(
    () => Math.max(0, ...products.map((product) => priceRange(product).max)),
    [products],
  );
  const [priceLimit, setMaxPrice] = useState<number | null>(null);
  const maxPrice = priceLimit ?? highestPrice;
  useEffect(() => {
    if (window.location.hash === '#shop-products') {
      document.getElementById('shop-products')?.scrollIntoView({ block: 'start' });
    }
  }, []);
  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      setSelectedCategory(params.get('category') ? catalogueCategory(params.get('category')!) : '');
      setSelectedRoom(params.get('room') || '');
      setSelectedOccasion(params.get('occasion') || '');
      setReadyToShipOnly(params.get('availability') === 'in-stock');
      const price = Number(params.get('maxPrice'));
      setMaxPrice(params.has('maxPrice') && Number.isFinite(price) && price >= 0 ? price : null);
      setSortBy(params.get('sort') || 'featured');
      setFiltersReady(true);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [query]);
  useEffect(() => {
    if (!filtersReady) return;
    const url = new URL(window.location.href);
    const values: Record<string, string> = { category: slugify(selectedCategory), room: slugify(selectedRoom), occasion: slugify(selectedOccasion), availability: readyToShipOnly ? 'in-stock' : '', maxPrice: priceLimit === null ? '' : String(priceLimit), sort: sortBy === 'featured' ? '' : sortBy };
    for (const [key, value] of Object.entries(values)) { if (value) url.searchParams.set(key, value); else url.searchParams.delete(key); }
    window.history.replaceState(null, '', url);
  }, [filtersReady, selectedCategory, selectedRoom, selectedOccasion, readyToShipOnly, priceLimit, sortBy]);

  useEffect(() => {
    const requestedProduct = new URLSearchParams(window.location.search).get('product');
    if (!requestedProduct) return;
    const match = products.find((product) => String(product.id) === requestedProduct);
    const permanentPath = match
      ? productPath(match)
      : legacyProductRoutes.find((route) => route.id === requestedProduct)?.path;
    if (permanentPath) window.location.replace(permanentPath);
  }, [legacyProductRoutes, products]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const desktop = window.matchMedia('(min-width: 769px)');
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', closeFilters);
    return () => {
      desktop.removeEventListener('change', closeFilters);
      document.body.style.overflow = previous;
    };
  }, [mobileFiltersOpen, closeFilters]);

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      if (selectedCategory && !matchesCategory(product, selectedCategory)) return false;
      if (selectedOccasion && (!product.occasion || !product.occasion.some(value => slugify(value) === slugify(selectedOccasion)))) return false;
      if (selectedRoom && (!product.roomType || !product.roomType.some(value => slugify(value) === slugify(selectedRoom)))) return false;
      if (readyToShipOnly && product.availability !== 'in_stock') return false;
      return priceRange(product).min <= maxPrice;
    });

    if (sortBy === 'price-low') return [...filtered].sort((a, b) => priceRange(a).min - priceRange(b).min);
    if (sortBy === 'price-high') return [...filtered].sort((a, b) => priceRange(b).min - priceRange(a).min);
    if (sortBy === 'newest') return [...filtered].sort((a, b) => Date.parse(b.erpUpdatedAt || '') - Date.parse(a.erpUpdatedAt || ''));
    if (sortBy === 'availability') return [...filtered].sort((a, b) => Number(b.availability === 'in_stock') - Number(a.availability === 'in_stock'));
    if (sortBy === 'name') return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    return filtered;
  }, [products, maxPrice, readyToShipOnly, selectedCategory, selectedOccasion, selectedRoom, sortBy]);

  const activeFilterCount =
    [selectedCategory, selectedOccasion, selectedRoom].filter(Boolean).length +
    (maxPrice < highestPrice ? 1 : 0) + (readyToShipOnly ? 1 : 0);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const remainingProducts = Math.max(0, filteredProducts.length - visibleProducts.length);

  useEffect(() => {
    setVisibleCount(PRODUCT_BATCH_SIZE);
  }, [maxPrice, readyToShipOnly, selectedCategory, selectedOccasion, selectedRoom, sortBy]);

  useEffect(() => {
    const updateBackToTop = () => setShowBackToTop(window.scrollY > 650);
    updateBackToTop();
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    return () => window.removeEventListener('scroll', updateBackToTop);
  }, []);

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedOccasion('');
    setSelectedRoom('');
    setMaxPrice(null);
    setReadyToShipOnly(false);
  };

  const chooseCategory = (category: string) => {
    setSelectedCategory(category);
    document.getElementById('shop-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filterPanel = (scope: 'desktop' | 'mobile') => (
    <>
      <div className="filter-panel-heading">
        <div>
          <span className="filter-eyebrow">Refine results</span>
          <h2>Filters</h2>
        </div>
        {activeFilterCount > 0 && (
          <button className="filter-clear" onClick={clearFilters}>Clear all</button>
        )}
      </div>

      <fieldset className="filter-group">
        <legend>Category</legend>
        <label className="filter-option">
          <input
            type="radio"
            name={scope + "-category"}
            checked={!selectedCategory}
            onChange={() => setSelectedCategory('')}
          />
          <span>All products</span>
        </label>
        {categories.map((category) => (
          <label className="filter-option" key={category}>
            <input
              type="radio"
              name={scope + "-category"}
              checked={slugify(selectedCategoryLabel) === slugify(category)}
              onChange={() => setSelectedCategory(category)}
            />
            <span>{storefrontCategoryLabel(category)}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>Maximum price</legend>
        <div className="price-value">Up to ₹{maxPrice.toLocaleString('en-IN')}</div>
        <input
          className="price-range"
          type="range"
          min="0"
          max={highestPrice || 1}
          step="1"
          value={maxPrice}
          onChange={(event) => setMaxPrice(Number(event.target.value))}
          aria-label="Maximum price"
        />
      </fieldset>

      {occasions.length > 0 && (
        <fieldset className="filter-group">
          <legend>Gifting occasion</legend>
          {occasions.map((occasion) => (
            <label className="filter-option" key={occasion}>
              <input
                type="radio"
                name={scope + "-occasion"}
                checked={selectedOccasion === occasion}
                onChange={() => setSelectedOccasion(occasion)}
              />
              <span>{occasion}</span>
            </label>
          ))}
        </fieldset>
      )}

      {rooms.length > 0 && (
        <fieldset className="filter-group">
          <legend>Room</legend>
          {rooms.map((room) => (
            <label className="filter-option" key={room}>
              <input
                type="radio"
                name={scope + "-room"}
                checked={selectedRoom === room}
                onChange={() => setSelectedRoom(room)}
              />
              <span>{room}</span>
            </label>
          ))}
        </fieldset>
      )}

      {highestPrice > 0 && <fieldset className="filter-group">
        <legend>Availability</legend>
        <label className="filter-option"><input type="checkbox" checked={readyToShipOnly} onChange={(event) => setReadyToShipOnly(event.target.checked)} /><span>Ready to ship</span></label>
      </fieldset>}
    </>
  );

  return (
    <div className={`shop-shell container${status !== 'loading' && products.length === 0 ? ' shop-shell--empty' : ''}`}>
      <Suspense fallback={null}><FilterQuery onChange={setQuery} /></Suspense>
      {status === 'ready' && products.length === 0 && emptyExperience === 'original-art' ? <section id="shop-products" className="original-art-empty" aria-labelledby="original-art-empty-title">
        <span>From the studio</span>
        <h2 id="original-art-empty-title">Let’s make a piece for your space.</h2>
        <p>There are no pieces available today. Explore Deepti’s recent work or tell us about a subject, colour or memory you’d like to bring to life.</p>
        <div>
          <Link className="btn btn-solid" href="/contact/?interest=original-art#enquiry">Commission an original</Link>
          <a className="btn" href="https://www.instagram.com/artzysstudio/" target="_blank" rel="noreferrer">View past work</a>
          <Link className="btn" href="/contact/?type=original-art-notify">Tell me about new originals</Link>
        </div>
      </section> : <>
      <div className="shop-controls" id="shop-products">
        <div className="category-strip-heading">
          <strong>Browse categories</strong>
          <span>Choose a category</span>
        </div>
        <nav className="category-strip" aria-label="Shop categories">
          <button className={!selectedCategory ? 'active' : ''} onClick={() => chooseCategory('')}>All products</button>
          {categories.map((category) => (
            <button
              className={slugify(selectedCategoryLabel) === slugify(category) ? 'active' : ''}
              key={category}
              onClick={() => chooseCategory(category)}
            >
              {storefrontCategoryLabel(category)}
            </button>
          ))}
        </nav>

        {activeFilterCount > 0 && <div className="active-filter-chips" aria-label="Active filters">
          {selectedCategory && <button onClick={() => setSelectedCategory('')}>{storefrontCategoryLabel(selectedCategoryLabel)} <span aria-hidden="true">×</span></button>}
          {selectedOccasion && <button onClick={() => setSelectedOccasion('')}>{selectedOccasion} <span aria-hidden="true">×</span></button>}
          {selectedRoom && <button onClick={() => setSelectedRoom('')}>{selectedRoom} <span aria-hidden="true">×</span></button>}
          {readyToShipOnly && <button onClick={() => setReadyToShipOnly(false)}>Ready to ship <span aria-hidden="true">×</span></button>}
          {maxPrice < highestPrice && <button onClick={() => setMaxPrice(null)}>Up to ₹{maxPrice.toLocaleString('en-IN')} <span aria-hidden="true">×</span></button>}
        </div>}

        <div className="shop-toolbar">
          <div className="results-count">{status === 'loading' ? 'Loading…' : filteredProducts.length + (filteredProducts.length === 1 ? ' piece' : ' pieces')}</div>
          <div className="shop-toolbar-actions">
            <button
              className="mobile-filter-button"
              onClick={() => setMobileFiltersOpen(true)}
              aria-haspopup="dialog" aria-expanded={mobileFiltersOpen}
            >
              Filters {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
            </button>
            <label className="sort-control">
              <span>Sort</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="availability">Availability</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="shop-layout">
        <aside className="shop-filters desktop-filters">{filterPanel('desktop')}</aside>
        <section className="shop-results" aria-live="polite">
          {status === 'loading' && !products.length ? <CollectionLoading /> : status === 'error' && !products.length ? <div className="empty-results"><h2>We couldn’t load the collection</h2><p>Please try again to check current availability.</p><button className="btn" onClick={retry}>Try again</button></div> : filteredProducts.length > 0 ? (
            <>
              <div className="product-grid">
                {visibleProducts.map((product) => <ProductCard key={product.id} product={product} budget={priceLimit} />)}
              </div>
              {remainingProducts > 0 && (
                <div className="shop-load-more">
                  <p>More studio pieces are ready to explore</p>
                  <button type="button" onClick={() => setVisibleCount((count) => count + PRODUCT_BATCH_SIZE)}>
                    View more pieces
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-results">
              <h2>No pieces match these filters</h2>
              <p>No current stock is listed for this selection. Try another category or explore a custom design.</p>{selectedCategory === 'Digital Prints' && <Link className="btn" href="/digital-prints/">Plan digital art</Link>}{selectedCategory === 'Caricatures' && <Link className="btn" href="/caricatures/">Create a caricature brief</Link>}
              <button className="btn btn-solid" onClick={clearFilters}>Show all products</button>
            </div>
          )}
        </section>
      </div>

      {mobileFiltersOpen && (
        <div
          className="filter-drawer-backdrop"
          role="presentation"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <aside
            ref={drawerRef}
            className="filter-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="filter-drawer-top">
              <strong>Filter products</strong>
              <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">×</button>
            </div>
            <div className="filter-drawer-content">{filterPanel('mobile')}</div>
            <div className="filter-drawer-actions">
              <button className="btn" onClick={clearFilters}>Clear</button>
              <button className="btn btn-solid" onClick={() => {
                closeFilters();
                document.getElementById('shop-products')?.scrollIntoView({ block: 'start' });
              }}>
                View {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
              </button>
            </div>
          </aside>
        </div>
      )}
      </>}
      <button
        className={`back-to-top${showBackToTop ? ' visible' : ''}`}
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <span aria-hidden="true">↑</span>
        <strong>Top</strong>
      </button>
    </div>
  );
}
