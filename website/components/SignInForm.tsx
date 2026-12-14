'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { displayName } from '@/lib/profile';

const providers = [
  {
    id: 'google' as const,
    name: 'Google',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
        <path d="M12.24 10.29v4.11h6.8c-.27 1.77-2.05 5.18-6.8 5.18A7.44 7.44 0 0 1 4.8 12a7.44 7.44 0 0 1 7.44-7.57c2.33 0 3.89.99 4.79 1.85l3.25-3.14A11.87 11.87 0 0 0 12.24 0 12 12 0 0 0 0 12a12 12 0 0 0 12 12c6.93 0 11.52-4.87 11.52-11.73 0-.79-.08-1.39-.19-1.98h-11.1Z" />
      </svg>
    ),
  },
  {
    id: 'azure' as const,
    name: 'Microsoft',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <rect x="2" y="2" width="9.3" height="9.3" fill="#F25022" />
        <rect x="12.7" y="2" width="9.3" height="9.3" fill="#7FBA00" />
        <rect x="2" y="12.7" width="9.3" height="9.3" fill="#00A4EF" />
        <rect x="12.7" y="12.7" width="9.3" height="9.3" fill="#FFB900" />
      </svg>
    ),
  },
];

export default function SignInForm() {
  const router = useRouter();
  const { ready, user, signOut } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const notReady = () =>
    setError(
      'Sign in is not set up yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.',
    );

  function switchMode(next: 'signin' | 'signup') {
    setMode(next);
    setError(null);
    setStatus(null);
  }

  /** Google and Microsoft go through the provider's own page. */
  async function handleProvider(provider: 'google' | 'azure') {
    if (!supabase) {
      notReady();
      return;
    }

    setBusy(true);
    setError(null);
    setStatus('Opening the sign in page...');

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });

    if (authError) {
      setBusy(false);
      setStatus(null);
      setError(authError.message);
    }
  }

  /** Email and password go straight to Supabase. */
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);
    setError(null);

    if (!email.includes('@') || email.trim().length < 5) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must have at least 8 characters.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Enter your name.');
      return;
    }
    if (!supabase) {
      notReady();
      return;
    }

    setBusy(true);

    if (mode === 'signup') {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      setBusy(false);

      if (authError) {
        setError(authError.message);
        return;
      }

      if (data.session) {
        router.replace('/dashboard');
        return;
      }

      setStatus(
        'Account made. Check your email and open the confirm link. Then sign in here.',
      );
      return;
    }

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setBusy(false);

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'Wrong email or password. If the account is new, confirm your email first.'
          : authError.message,
      );
      return;
    }

    router.replace('/dashboard');
  }

  if (ready && user) {
    return (
      <div className="w-full max-w-sm bg-light-surface-container-lowest/95 backdrop-blur-md rounded-xl p-6 md:p-8 flex flex-col gap-5 shadow-xl">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success-container text-on-success-container">
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 13 4 4L19 7" />
            </svg>
          </span>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            You are signed in
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant break-all">
            {displayName(user)} · {user.email}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center bg-light-on-surface text-light-surface hover:bg-light-inverse-surface py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change"
        >
          Open dashboard
        </Link>
        <button
          type="button"
          onClick={() => signOut()}
          className="inline-flex items-center justify-center border border-light-outline-variant py-3 rounded-full font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change cursor-pointer"
        >
          Sign out
        </button>
      </div>
    );
  }

  const title = mode === 'signup' ? 'Create your account' : 'Sign in';
  const submitLabel =
    mode === 'signup'
      ? busy
        ? 'Creating account...'
        : 'Create account'
      : busy
        ? 'Please wait...'
        : 'Sign in';

  return (
    <div className="w-full max-w-sm bg-light-surface-container-lowest/95 backdrop-blur-md rounded-xl p-6 md:p-8 flex flex-col gap-5 shadow-xl">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
          </svg>
        </span>
        <h1 className="font-headline text-headline-md text-light-on-surface">
          {title}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Keep your exam presets and photo checks together. Free to use.
        </p>
      </div>

      <div role="tablist" aria-label="Account action" className="grid grid-cols-2 gap-1 bg-light-surface-container-low p-1 rounded-full">
        {(
          [
            ['signin', 'Sign in'],
            ['signup', 'Create account'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => switchMode(value)}
            className={`py-2 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
              mode === value
                ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!isSupabaseConfigured ? (
        <p className="font-body text-body-md text-light-error text-center">
          Sign in is not set up yet. Add the Supabase keys to <code>.env</code>.
        </p>
      ) : null}

      <form className="flex flex-col gap-3" onSubmit={handleSubmit} noValidate>
        {mode === 'signup' ? (
          <>
            <label className="sr-only" htmlFor="name">
              Name
            </label>
            <div className="flex items-center gap-2 bg-light-surface-container-low rounded-sm px-3 py-3 focus-within:ring-2 focus-within:ring-light-primary">
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-light-on-surface-variant" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Full name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                className="w-full bg-transparent font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
              />
            </div>
          </>
        ) : null}

        <label className="sr-only" htmlFor="email">
          Email
        </label>
        <div className="flex items-center gap-2 bg-light-surface-container-low rounded-sm px-3 py-3 focus-within:ring-2 focus-within:ring-light-primary">
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-light-on-surface-variant" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m2 7 10 6 10-6" />
          </svg>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            className="w-full bg-transparent font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
          />
        </div>

        <label className="sr-only" htmlFor="password">
          Password
        </label>
        <div className="flex items-center gap-2 bg-light-surface-container-low rounded-sm px-3 py-3 focus-within:ring-2 focus-within:ring-light-primary">
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-light-on-surface-variant" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            placeholder={mode === 'signup' ? 'Password (8 or more characters)' : 'Password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            className="w-full bg-transparent font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="shrink-0 text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 3l18 18" />
                <path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c5 0 9 4.5 9 7 0 .8-.7 2-1.9 3.2" />
                <path d="M6.2 7.4C4.2 8.8 3 10.7 3 12c0 2.5 4 7 9 7 1.4 0 2.7-.4 3.8-1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        {mode === 'signin' ? (
          <div className="flex justify-end">
            <a
              href="mailto:support@formfit.app?subject=Password%20reset"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change"
            >
              Forgot password?
            </a>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="font-body text-body-md text-light-error">
            {error}
          </p>
        ) : null}
        {status ? (
          <p role="status" className="font-body text-body-md text-light-on-surface-variant">
            {status}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="w-full bg-light-on-surface text-light-surface hover:bg-light-inverse-surface py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitLabel}
        </button>
      </form>

      <div className="flex items-center gap-3">
        <span className="flex-1 h-px bg-light-outline-variant" />
        <span className="font-label text-label-sm text-light-on-surface-variant">
          Or continue with
        </span>
        <span className="flex-1 h-px bg-light-outline-variant" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {providers.map((provider) => (
          <button
            key={provider.id}
            type="button"
            onClick={() => handleProvider(provider.id)}
            disabled={busy}
            aria-label={`Continue with ${provider.name}`}
            className="inline-flex items-center justify-center gap-2 border border-light-outline-variant rounded-sm py-2.5 text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {provider.icon}
            <span className="font-label text-label-sm">{provider.name}</span>
          </button>
        ))}
      </div>

      <p className="font-body text-label-sm text-light-on-surface-variant text-center">
        By continuing you agree to keep your login details private.
      </p>
    </div>
  );
}
