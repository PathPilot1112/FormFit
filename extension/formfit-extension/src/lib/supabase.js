import { createClient } from '@supabase/supabase-js';

// These two values come from the extension .env file.
// See .env.example and supabase/README.md for setup steps.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// The app still works without these values, but login and the server
// security check stay switched off until they are added.
export const isSupabaseConfigured = Boolean(url && anonKey);

export const FUNCTIONS_URL = url ? `${url}/functions/v1` : '';

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        // Keep the login session inside the extension.
        persistSession: true,
        autoRefreshToken: true,
        // The extension does not use URL redirects except for Google OAuth,
        // which is handled by chrome.identity in lib/auth.js.
        detectSessionInUrl: false,
        flowType: 'pkce',
      },
    })
  : null;
