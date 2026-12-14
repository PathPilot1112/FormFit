/**
 * Display prices in the visitor's own currency.
 *
 * Paisa (INR) is the base price. Dodo Payments converts the charge at its own
 * live rate when Adaptive Currency is on. The numbers here are only a guide,
 * so the checkout page is always the final price.
 */

export const CURRENCIES = [
  'INR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'CAD',
  'AUD',
  'SGD',
  'MYR',
  'JPY',
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number];

/** Units of each currency for 1 INR. Close values, for display only. */
const perRupee: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
  AED: 0.044,
  CAD: 0.017,
  AUD: 0.018,
  SGD: 0.016,
  MYR: 0.054,
  JPY: 1.9,
};

/** A country code picks the currency. The rest falls back to USD. */
const countryCurrency: Record<string, CurrencyCode> = {
  IN: 'INR',
  US: 'USD',
  GB: 'GBP',
  AE: 'AED',
  CA: 'CAD',
  AU: 'AUD',
  SG: 'SGD',
  MY: 'MYR',
  JP: 'JPY',
  DE: 'EUR',
  FR: 'EUR',
  IT: 'EUR',
  ES: 'EUR',
  NL: 'EUR',
  IE: 'EUR',
  PT: 'EUR',
  AT: 'EUR',
  BE: 'EUR',
  FI: 'EUR',
  GR: 'EUR',
};

/** Reads the region from the browser language, for example "en-GB". */
export function detectCurrency(): CurrencyCode {
  if (typeof navigator === 'undefined') return 'INR';

  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const language of languages) {
    const region = language.split('-')[1]?.toUpperCase();
    if (region && countryCurrency[region]) return countryCurrency[region];
  }

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') return 'INR';
    if (timeZone?.startsWith('Europe/')) return 'EUR';
    if (timeZone?.startsWith('Australia/')) return 'AUD';
    if (timeZone?.startsWith('Asia/Tokyo')) return 'JPY';
    if (timeZone?.startsWith('Asia/Singapore')) return 'SGD';
  } catch {
    // Keep the base currency.
  }

  return 'USD';
}

/** Turns INR paisa into a short price string in the chosen currency. */
export function formatPrice(
  paisa: number,
  currency: CurrencyCode,
): string {
  const value = (paisa / 100) * perRupee[currency];

  // Yen has no paisa, so round to the nearest unit.
  const rounded =
    currency === 'JPY'
      ? Math.round(value)
      : Math.round(value * 100) / 100;

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'JPY' ? 0 : 2,
      minimumFractionDigits: currency === 'JPY' ? 0 : 2,
    }).format(rounded);
  } catch {
    return `${currency} ${rounded}`;
  }
}

export function isCurrencyCode(value: string): value is CurrencyCode {
  return (CURRENCIES as readonly string[]).includes(value);
}
