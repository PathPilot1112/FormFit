import { FUNCTIONS_URL, isSupabaseConfigured } from './supabase';

// localStorage remembers whether the one free try was used.
const FREE_USE_KEY = 'formfit_free_use_v1';

export function hasFreeUse() {
  try {
    return localStorage.getItem(FREE_USE_KEY) === 'true';
  } catch {
    return false; // private mode or blocked storage
  }
}

export function markFreeUse() {
  try {
    localStorage.setItem(FREE_USE_KEY, 'true');
  } catch {
    // Ignore storage errors. The login still protects the app.
  }
}

// Ask the Supabase Edge Function if this user may compress now.
// The function checks the login token and records one use.
export async function checkUsage(session) {
  // Without Supabase keys we cannot run the security check yet.
  if (!isSupabaseConfigured || !FUNCTIONS_URL) {
    return { allowed: true, remaining: null, unconfigured: true };
  }

  const response = await fetch(`${FUNCTIONS_URL}/check-usage`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 429) {
    return { allowed: false, remaining: 0, limit: data.limit };
  }
  if (!response.ok) {
    throw new Error(data.error ?? 'The security check failed.');
  }
  return data;
}
