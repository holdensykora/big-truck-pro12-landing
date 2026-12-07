/**
 * Meta Pixel (fbq) & Demand-Test Event Instrumentation
 * Replace META_PIXEL_ID with your production Meta Pixel ID before launch.
 */

import { getAttribution, getPrice, getPriceVariant } from './pricing.js';

export const META_PIXEL_ID = 'YOUR_META_PIXEL_ID';

/**
 * Configure which Meta conversion event(s) fire on reservation submit.
 * Standard demand tests use 'Lead', 'Purchase', or both during split testing.
 */
export const RESERVATION_EVENTS = ['Lead', 'Purchase'];

const eventLog = [];
const eventListeners = new Set();

function ensureFbqStub() {
  if (typeof window.fbq === 'function') return;

  const fbq = function (...args) {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, args);
    } else {
      fbq.queue.push(args);
    }
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;
}

function loadMetaPixelScript() {
  if (!META_PIXEL_ID || META_PIXEL_ID === 'YOUR_META_PIXEL_ID') return;
  if (document.getElementById('meta-pixel-script')) return;

  const script = document.createElement('script');
  script.id = 'meta-pixel-script';
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
}

function recordEvent(method, eventName, params) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString([], {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    method,
    eventName,
    params,
  };
  eventLog.unshift(entry);
  eventListeners.forEach((cb) => cb(entry, eventLog));
}

function dispatchFbq(method, eventName, params = {}) {
  ensureFbqStub();
  const enriched = {
    price_variant: getPriceVariant(),
    ...params,
  };
  try {
    window.fbq(method, eventName, enriched);
  } catch {
    // Never block UX if an ad-blocker interferes with fbq
  }
  recordEvent(method, eventName, enriched);
}

export function initTracking() {
  ensureFbqStub();
  loadMetaPixelScript();

  if (META_PIXEL_ID && META_PIXEL_ID !== 'YOUR_META_PIXEL_ID') {
    window.fbq('init', META_PIXEL_ID);
  }

  const attribution = getAttribution();
  const activeUtms = Object.fromEntries(
    Object.entries(attribution).filter(([, v]) => Boolean(v))
  );

  dispatchFbq('track', 'PageView', {
    value: getPrice(),
    currency: 'USD',
    ...activeUtms,
  });
}

export function trackViewContent(details = {}) {
  dispatchFbq('track', 'ViewContent', {
    content_name: 'BIG TRUCK Pro 12',
    content_category: 'Take-Apart Toy Truck',
    value: getPrice(),
    currency: 'USD',
    ...details,
  });
}

export function trackGamePlayStart(details = {}) {
  dispatchFbq('trackCustom', 'GamePlayStart', {
    content_name: 'BIG TRUCK Pro 12 3D Sandbox',
    value: getPrice(),
    currency: 'USD',
    ...details,
  });
}

export function trackInitiateCheckout({ source = 'page_cta', qty = 1 } = {}) {
  const unitPrice = getPrice();
  dispatchFbq('track', 'InitiateCheckout', {
    content_name: 'BIG TRUCK Pro 12 Pre-Order',
    content_ids: ['big-truck-pro-12'],
    content_type: 'product',
    num_items: qty,
    value: Number((unitPrice * qty).toFixed(2)),
    currency: 'USD',
    source,
  });
}

export function trackReservationSubmit({ qty = 1, source = 'page_cta' } = {}) {
  const unitPrice = getPrice();
  const totalValue = Number((unitPrice * qty).toFixed(2));
  const payload = {
    content_name: 'BIG TRUCK Pro 12 Batch 1 Reservation',
    content_ids: ['big-truck-pro-12'],
    content_type: 'product',
    num_items: qty,
    unit_price: unitPrice,
    value: totalValue,
    currency: 'USD',
    source,
  };

  for (const eventName of RESERVATION_EVENTS) {
    dispatchFbq('track', eventName, payload);
  }
}

export function getTrackedEvents() {
  return [...eventLog];
}

export function subscribeTrackedEvents(cb) {
  eventListeners.add(cb);
  return () => eventListeners.delete(cb);
}
