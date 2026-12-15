const DEFAULT_SITE_URL = 'https://formfit-coral.vercel.app';

function isLocalUrl(value: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(value);
}

/**
 * Public site address with no trailing slash.
 *
 * A localhost value is ignored outside local development, so a wrong env
 * value cannot send live users, sitemap links or payment returns to localhost.
 */
export function siteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL).replace(
    /\/+$/,
    '',
  );
  if (isLocalUrl(raw)) {
    if (typeof window === 'undefined') {
      if (process.env.NODE_ENV === 'production') return DEFAULT_SITE_URL;
    } else {
      const host = window.location.hostname;
      if (host !== 'localhost' && host !== '127.0.0.1') return DEFAULT_SITE_URL;
    }
  }
  return raw;
}

/**
 * Address Supabase sends the user back to after Google or email confirm.
 *
 * Production always uses the live site address, so a preview or local value
 * in an env file cannot send a live user to localhost. Local development
 * keeps localhost so the callback page can be tested.
 */
export function authCallbackUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `${window.location.origin}/auth/callback`;
    }
  }
  return `${siteUrl()}/auth/callback`;
}
