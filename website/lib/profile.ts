import type { User } from '@supabase/supabase-js';

type Claims = Record<string, unknown>;

function metadata(user: User): Claims {
  return (user.user_metadata ?? {}) as Claims;
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/** Full name from Supabase, then the OAuth profile, then the email address. */
export function displayName(user: User): string {
  const data = metadata(user);
  return (
    text(data.full_name) ??
    text(data.name) ??
    text(data.display_name) ??
    user.email?.split('@')[0] ??
    'FormFit user'
  );
}

/** Profile picture from Google or Microsoft, when the provider sends one. */
export function avatarUrl(user: User): string | null {
  const data = metadata(user);
  return text(data.avatar_url) ?? text(data.picture) ?? null;
}

/** Two letters for the avatar fallback. */
export function initials(user: User): string {
  return displayName(user)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

const providerNames: Record<string, string> = {
  email: 'Email and password',
  google: 'Google',
  azure: 'Microsoft',
};

export function providerLabel(user: User): string {
  const provider =
    text((user.app_metadata ?? {}).provider) ??
    (Array.isArray((user.app_metadata ?? {}).providers)
      ? text(((user.app_metadata ?? {}).providers as unknown[])[0])
      : null) ??
    'email';

  return providerNames[provider] ?? provider;
}

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
