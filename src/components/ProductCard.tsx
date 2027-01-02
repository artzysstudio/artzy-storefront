"use client";

import { useState } from 'react';
import { responsive } from '@/lib/responsive';
import { priceRange } from '@/lib/pricing';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useCart } from '@/context/CartContext';
import { isStorefrontInventoryProduct, Product } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { RichProductName } from '@/components/RichProductText';
import { normaliseStockLimit, remainingStock } from '@/lib/cart-stock';
import { productPath, storefrontCategoryLabel } from '@/lib/product-routing';

export default function ProductCard({ product, className, onView, budget }: { product: Product, budget?: number | null, className?: string, onView?: () => void }) {
  const { addToCart, items } = useCart();
  const [added, setAdded] = useState(false);
  const [useOriginal, setUseOriginal] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const { trackAddToCart } = useAnalytics();
  const range = priceRange(product);
  const path = productPath(product) + (budget != null && range.max > budget ? '?maxPrice=' + budget : '');
  const isCorporate = product.collectionId === 'c-corporate-gifts';
  const stockQuantity = normaliseStockLimit(product.quantity);
  const quantityInBag = items.find((item) => item.productId === product.id && !item.variantId)?.quantity || 0;
  const remaining = remainingStock(stockQuantity, quantityInBag);
  const chooseOptions = !isCorporate && !product.isSoldOut && Boolean(product.variants?.length);
  const stockReached = remaining === 0;

  if (!isStorefrontInventoryProduct(product)) return null;

  const handlePrimaryAction = () => {
    if (isCorporate) {
      window.location.href = `/contact?type=corporate&product=${encodeURIComponent(String(product.id))}`;
      return;
    }

    addToCart(product.id, 1, { availableStock: stockQuantity });
    trackAddToCart(product.id, product.name, range.min, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const cover = product.images[0];
  const photo = useOriginal ? { src: cover } : responsive(cover, '(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 340px');
  const productImage = (
    <>
      {!imageFailed && cover ? <img
          {...photo}
          alt={product.name}
          className="product-image"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          loading="lazy"
          decoding="async"
          onError={() => photo.src !== cover ? setUseOriginal(true) : setImageFailed(true)}
        /> : <span className="product-image-fallback" role="img" aria-label={`${product.name} image temporarily unavailable`}>
          <Image src="/images/artzy-studio-logo.png" alt="" width={88} height={88} unoptimized />
          <small>Studio image coming soon</small>
        </span>}
      {product.isSoldOut && <span className="product-status">Sold out</span>}
    </>
  );

  return (
    <article className={`product-card ${className || ''}`}>
      {onView ? (
        <button type="button" className="product-image-wrapper product-view-trigger" aria-label={`View ${product.name}`} onClick={onView}>
          {productImage}
        </button>
      ) : (
        <Link prefetch={false} href={path} className="product-image-wrapper" aria-label={`View ${product.name}`}>
          {productImage}
        </Link>
      )}

      <div className="product-meta">
        <span className="product-category">{storefrontCategoryLabel(product.category, product.name)}</span>
        {onView ? <button type="button" className="product-name-link product-name-trigger" onClick={onView}>
          <h3 className="product-name"><RichProductName name={product.name} /></h3>
        </button> : <Link prefetch={false} href={path} className="product-name-link"><h3 className="product-name"><RichProductName name={product.name} /></h3></Link>}
        <span className="product-price">{range.label}</span>
      </div>

      <div className="product-card-actions">
        {chooseOptions ? (
          <Link prefetch={false} className="quick-add-button choose-options" href={path}>Choose options</Link>
        ) : <button
          className={`quick-add-button${added ? ' added' : ''}`}
          disabled={product.isSoldOut || stockReached}
          onClick={handlePrimaryAction}
        >
          {product.isSoldOut
            ? 'Sold out'
            : isCorporate
              ? 'Enquire'
              : stockReached
                ? stockQuantity === 1 ? 'Only one · in bag' : 'All available · in bag'
              : added
                ? 'Added ✓'
                : quantityInBag > 0 ? 'Add another' : 'Add to bag'}
        </button>}
        {!isCorporate && stockQuantity !== null && stockQuantity > 0 && (
          <small className="product-card-stock">{stockQuantity === 1 ? 'One available' : `${stockQuantity} available`}</small>
        )}
      </div>
    </article>
  );
}
