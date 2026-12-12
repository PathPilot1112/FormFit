import { supabase } from './supabase';

// Throw a clear error if the .env file is missing.
function getClient() {
  if (!supabase) {
    throw new Error('Login is not configured. Add your Supabase keys first.');
  }
  return supabase;
}

// Sign in with email + password.
export async function signInWithEmail(email, password) {
  const client = getClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

// Create a new email + password account.
export async function signUpWithEmail(email, password) {
  const client = getClient();
  const { error } = await client.auth.signUp({ email, password });
  if (error) throw error;
}

// Sign in with Google (also covers Gmail accounts).
// chrome.identity opens Google in a secure window and sends the result back.
export async function signInWithGoogle() {
  const client = getClient();
  const identity = globalThis.chrome?.identity;

  if (!identity?.launchWebAuthFlow) {
    throw new Error('Google sign-in works only inside the installed extension.');
  }

  // Example redirect: https://<extension-id>.chromiumapp.org/supabase
  const redirectTo = identity.getRedirectURL('supabase');

  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const resultUrl = await identity.launchWebAuthFlow({
    url: data.url,
    interactive: true,
  });
  if (!resultUrl) throw new Error('Google sign-in was cancelled.');

  const params = new URL(resultUrl).searchParams;
  const errorDescription = params.get('error_description');
  if (errorDescription) throw new Error(errorDescription);

  const code = params.get('code');
  if (!code) throw new Error('Google sign-in did not return a login code.');

  const { error: exchangeError } =
    await client.auth.exchangeCodeForSession(code);
  if (exchangeError) throw exchangeError;
}

// Sign out and clear the saved session.
export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}
