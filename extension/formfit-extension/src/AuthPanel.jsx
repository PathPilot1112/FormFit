import { useState } from 'react';
import { API_URL, isSupabaseConfigured } from './lib/supabase';
import {
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from './lib/auth';

// A small Google "G" mark for the sign-in button.
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 13.8a6 6 0 0 1 0-3.8V7.4H3.1a10 10 0 0 0 0 9.1l3.3-2.7Z"
      />
      <path
        fill="#EA4335"
        d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4l3.3 2.6C7.2 7.7 9.4 6 12 6Z"
      />
    </svg>
  );
}

// Login card shown after the free try is used.
export default function AuthPanel({ onClose }) {
  const [mode, setMode] = useState('signin'); // "signin" or "signup"
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Run one async action and show its error in the card.
  async function run(action) {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      await action();
    } catch (err) {
      setError(err?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleEmailSubmit(event) {
    event.preventDefault();

    if (mode === 'signin') {
      run(() => signInWithEmail(email, password));
      return;
    }

    run(async () => {
      await signUpWithEmail(email, password);
      setMessage(
        'Account created. If email confirmation is on, confirm your email, then sign in.',
      );
    });
  }

  // If the .env keys are missing, explain how to set them up.
  if (!isSupabaseConfigured) {
    return (
      <section className="border-b border-line bg-white px-4 py-3 text-xs text-muted">
        <p className="font-semibold text-brand">Login is not configured yet</p>
        <p className="mt-1 leading-snug">
          Add <span className="font-mono">VITE_SUPABASE_URL</span> and{' '}
          <span className="font-mono">VITE_SUPABASE_ANON_KEY</span> to the
          extension <span className="font-mono">.env</span> file, then rebuild.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-2 font-semibold text-brand"
        >
          Close
        </button>
      </section>
    );
  }

  return (
    <section className="border-b border-line bg-white px-4 py-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-brand">
          Sign in to continue
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold text-muted hover:text-ink"
        >
          Close
        </button>
      </div>

      <p className="mt-0.5 text-[11px] text-muted">
        FormFit needs an account. Sign in with Gmail or email to compress photos.
      </p>

      {/* Gmail / Google sign-in */}
      <button
        type="button"
        onClick={() => run(signInWithGoogle)}
        disabled={loading}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-white py-2 text-xs font-semibold text-ink hover:bg-paper disabled:opacity-50"
      >
        <GoogleIcon />
        Continue with Gmail
      </button>

      <div className="my-3 flex items-center gap-2 text-[10px] uppercase tracking-wide text-muted">
        <span className="h-px flex-1 bg-line" />
        or email
        <span className="h-px flex-1 bg-line" />
      </div>

      {/* Email + password sign-in / sign-up */}
      <form onSubmit={handleEmailSubmit} className="space-y-2">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-line px-3 py-2 text-xs outline-none focus:border-brand"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password (6+ characters)"
          className="w-full rounded-lg border border-line px-3 py-2 text-xs outline-none focus:border-brand"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-brand py-2 text-xs font-semibold text-white hover:bg-brand-soft disabled:opacity-50"
        >
          {loading
            ? 'Please wait…'
            : mode === 'signin'
              ? 'Sign in'
              : 'Create account'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setMode(mode === 'signin' ? 'signup' : 'signin');
          setError(null);
          setMessage(null);
        }}
        className="mt-2 w-full text-[11px] text-muted underline"
      >
        {mode === 'signin'
          ? 'New here? Create an account'
          : 'Already have an account? Sign in'}
      </button>

      {API_URL ? (
        <a
          href={`${API_URL}/signin`}
          target="_blank"
          rel="noreferrer"
          className="mt-2 block text-center text-[11px] font-semibold text-brand underline"
        >
          Sign in on the website instead
        </a>
      ) : null}

      {message && (
        <p className="mt-2 rounded-lg bg-mist px-2 py-1.5 text-[11px] text-muted">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-2 py-1.5 text-[11px] text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
