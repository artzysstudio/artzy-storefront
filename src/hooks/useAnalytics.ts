"use client";

import { useEffect } from 'react';

type AnalyticsEvent = { eventName: string; properties?: Record<string, unknown> };
type StoreWindow = Window & { dataLayer?: Record<string, unknown>[] };

function trackEvent({ eventName, properties }: AnalyticsEvent) {
  if (typeof window === 'undefined') return;
  try {
    const queue = ((window as StoreWindow).dataLayer ??= []);
    if (properties?.ecommerce) queue.push({ ecommerce: null });
    queue.push({ event: eventName, ...properties, timestamp: new Date().toISOString() });
  } catch {
    // Optional measurement must never interrupt a checkout.
  }
}

function trackProductView(productId: string, name: string, category: string, price: number) {
  trackEvent({ eventName: 'view_item', properties: { ecommerce: {
    currency: 'INR', value: price,
    items: [{ item_id: productId, item_name: name, item_category: category, price, quantity: 1 }],
  } } });
}

function trackGiftFinderComplete(occasion: string, style: string) {
  trackEvent({ eventName: 'gift_finder_complete', properties: { occasion, style } });
}

function trackAddToCart(productId: string, name: string, price: number, quantity: number) {
  trackEvent({ eventName: 'add_to_cart', properties: { ecommerce: {
    currency: 'INR', value: price * quantity,
    items: [{ item_id: productId, item_name: name, price, quantity }],
  } } });
}

export function useAnalytics() {
  return { trackEvent, trackProductView, trackGiftFinderComplete, trackAddToCart };
}

// Record only the source page, never the phone number, enquiry text or query string.
export function WhatsAppMeasurement() {
  useEffect(() => {
    const follow = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link?.hostname === 'wa.me') trackEvent({ eventName: 'whatsapp_click', properties: { page: location.pathname } });
    };
    document.addEventListener('click', follow, true);
    return () => document.removeEventListener('click', follow, true);
  }, []);
  return null;
}
