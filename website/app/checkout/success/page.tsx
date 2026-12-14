'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

/** Landing page after Dodo Payments sends the customer back. */
export default function CheckoutSuccessPage() {
  const { user, refresh } = useAuth();

  useEffect(() => {
    // The webhook usually lands first; this picks up the new plan if it did.
    const timer = window.setTimeout(() => {
      if (user) void refresh();
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [user, refresh]);

  return (
    <main className="min-h-screen w-full bg-light-surface flex items-center justify-center px-6 py-24">
      <div className="max-w-md flex flex-col items-center gap-5 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-success-container text-on-success-container">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 13 4 4L19 7" />
          </svg>
        </span>
        <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface">
          Payment received
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Your plan updates in a moment. Open the dashboard to see it.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change"
          >
            Open dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
