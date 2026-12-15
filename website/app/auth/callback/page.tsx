'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

/** Reads the result of a Google, Microsoft or email confirm redirect. */
function CallbackHandler() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = params.get('code');
    const description = params.get('error_description') ?? params.get('error');

    // Some providers return the tokens in the URL hash instead of a code.
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hash.get('access_token');
    const refreshToken = hash.get('refresh_token');

    // Remove the login tokens from the address bar and browser history.
    if (window.location.hash || code || description) {
      window.history.replaceState(null, '', window.location.pathname);
    }

    if (description) {
      setError(description);
      return;
    }

    if (!supabase) {
      setError('Sign in is not set up yet. Add the Supabase keys to .env.');
      return;
    }

    if (!code && accessToken && refreshToken) {
      supabase.auth
        .setSession({ access_token: accessToken, refresh_token: refreshToken })
        .then(({ error: sessionError }) => {
          if (sessionError) {
            setError(sessionError.message);
            return;
          }
          router.replace('/welcome');
        });
      return;
    }

    if (!code) {
      router.replace('/welcome');
      return;
    }

    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error: authError }) => {
        if (authError) {
          setError(authError.message);
          return;
        }
        router.replace('/welcome');
      });
  }, [params, router]);

  return (
    <main className="flex-1 w-full bg-light-surface flex items-center justify-center px-6 py-24">
      <div className="max-w-md flex flex-col items-center gap-4 text-center">
        <h1 className="font-editorial text-editorial-lg-mobile text-light-on-surface">
          {error ? 'Sign in did not finish' : 'Signing you in...'}
        </h1>
        {error ? (
          <>
            <p role="alert" className="font-body text-body-lg text-light-on-surface-variant">
              {error}
            </p>
            <a
              href="/signin"
              className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              Back to sign in
            </a>
          </>
        ) : (
          <p role="status" className="font-body text-body-lg text-light-on-surface-variant">
            This takes a second. Do not close this tab.
          </p>
        )}
      </div>
    </main>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={null}>
      <CallbackHandler />
    </Suspense>
  );
}
