/**
 * Dynamic Meta Ad A/B Price Routing & UTM Attribution Module
 * Supports ?price=44.99 vs ?price=49.99 with sessionStorage persistence.
 */

const PRICE_STORAGE_KEY = 'bt_pro12_price_variant';
const UTM_STORAGE_KEY = 'bt_pro12_utm_attribution';

export const ALLOWED_PRICES = [44.99, 49.99];
export const DEFAULT_PRICE = 49.99;

export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
];

const listeners = new Set();
let currentPrice = DEFAULT_PRICE;
let currentAttribution = {};

function safeSessionGet(key) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key, value) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted in-app browsers
  }
}

function parsePriceParam(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/[^0-9.]/g, '');
  const num = Number.parseFloat(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  const rounded = Math.round(num * 100) / 100;
  // Lock to known A/B variants if close, or accept explicit test price
  if (Math.abs(rounded - 44.99) < 0.01) return 44.99;
  if (Math.abs(rounded - 49.99) < 0.01) return 49.99;
  return rounded;
}

export function initPricingAndAttribution() {
  const params = new URLSearchParams(window.location.search);

  // 1. Price variant resolution: URL query param > sessionStorage > default ($49.99)
  const urlPrice = parsePriceParam(params.get('price'));
  const storedPrice = parsePriceParam(safeSessionGet(PRICE_STORAGE_KEY));

  if (urlPrice !== null) {
    currentPrice = urlPrice;
    safeSessionSet(PRICE_STORAGE_KEY, currentPrice.toFixed(2));
  } else if (storedPrice !== null) {
    currentPrice = storedPrice;
  } else {
    currentPrice = DEFAULT_PRICE;
    safeSessionSet(PRICE_STORAGE_KEY, currentPrice.toFixed(2));
  }

  // 2. UTM & fbclid capture (merge URL params over persisted session attribution)
  let storedUtms = {};
  try {
    const raw = safeSessionGet(UTM_STORAGE_KEY);
    if (raw) storedUtms = JSON.parse(raw) || {};
  } catch {
    storedUtms = {};
  }

  const captured = {};
  for (const key of UTM_KEYS) {
    const val = params.get(key);
    captured[key] = val !== null && val !== '' ? val : (storedUtms[key] || '');
  }
  currentAttribution = captured;
  safeSessionSet(UTM_STORAGE_KEY, JSON.stringify(currentAttribution));

  return {
    price: currentPrice,
    priceVariant: getPriceVariant(),
    attribution: getAttribution(),
  };
}

export function getPrice() {
  return currentPrice;
}

export function getPriceFormatted(amount = currentPrice) {
  return `$${Number(amount).toFixed(2)}`;
}

export function getPriceVariant() {
  return `usd_${currentPrice.toFixed(2)}`;
}

export function setPrice(newPrice) {
  const parsed = parsePriceParam(newPrice);
  if (parsed === null) return;
  currentPrice = parsed;
  safeSessionSet(PRICE_STORAGE_KEY, currentPrice.toFixed(2));
  listeners.forEach((cb) => cb(currentPrice));
}

export function subscribePrice(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getAttribution() {
  return { ...currentAttribution };
}

export function isDebugMode() {
  const params = new URLSearchParams(window.location.search);
  return params.get('debug') === 'true';
}
