import { API_URL, isUsageConfigured } from './supabase';

// A signed-in account is always needed. The plan limit comes from the website.
// Ask the FormFit website if this user may compress now.
// The website checks the login token and the plan limit.
// record: false = only check, record: true = also count one use.
async function postUsage(session, options, record) {
  // Without VITE_API_URL the limit check stays off and the app still works.
  if (!isUsageConfigured) {
    return { allowed: true, remaining: null, unconfigured: true };
  }

  const response = await fetch(`${API_URL}/api/usage/check`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ exam: options.exam, record }),
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 429) {
    return {
      allowed: false,
      used: data.used,
      remaining: 0,
      limit: data.limit,
      plan: data.plan,
    };
  }
  if (!response.ok) {
    throw new Error(data.error ?? 'The usage check failed.');
  }
  return data;
}

// Check before the work starts. Count nothing yet.
export function checkUsage(session, options = {}) {
  return postUsage(session, options, false);
}

// Count one use after the image is ready.
export function recordUsage(session, options = {}) {
  return postUsage(session, options, true);
}
