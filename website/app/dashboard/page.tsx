'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import AccountButton from '@/components/AccountButton';
import { useAuth } from '@/lib/auth-context';
import { fetchUsageSummary, type UsageSummary } from '@/lib/db';
import { capture } from '@/lib/analytics';
import {
  avatarUrl,
  displayName,
  formatDate,
  formatDateTime,
  initials,
  providerLabel,
} from '@/lib/profile';

const FALLBACK_LIMIT = 50;

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-5 flex flex-col gap-1">
      <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
        {label}
      </span>
      <span className="font-title text-title-lg text-light-on-surface tabular-nums">
        {value}
      </span>
      {detail ? (
        <span className="font-body text-label-sm text-light-on-surface-variant">
          {detail}
        </span>
      ) : null}
    </div>
  );
}

export default function DashboardPage() {
  const { ready, user, session, profile, plan, refresh, signOut } = useAuth();
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setUsage(null);
      return;
    }
    let active = true;
    fetchUsageSummary(user.id)
      .then((summary) => {
        if (active) setUsage(summary);
      })
      .catch((error: Error) => {
        if (active) setUsageError(error.message);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const photo = user ? avatarUrl(user) : null;
  const name = user ? displayName(user) : '';
  const isFree = !plan || plan.code === 'free';
  const limit = plan?.monthly_check_limit ?? FALLBACK_LIMIT;
  const checks = usage?.checksThisMonth ?? 0;
  const usedPercent = Math.min(100, Math.round((checks / Math.max(1, limit)) * 100));
  const features = plan?.features?.length
    ? plan.features
    : [
        `${FALLBACK_LIMIT} photo checks each month`,
        'All exam presets included',
        'Local checks, no photo uploads',
      ];

  async function startCheckout(yearly = false) {
    if (!session) return;
    setCheckoutError(null);
    setCheckoutBusy(true);
    capture('checkout_started', { plan: yearly ? 'pro_yearly' : 'pro' });

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ planCode: 'pro', yearly }),
      });
      const body = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !body.url) {
        setCheckoutError(body.error ?? 'Could not start checkout.');
        setCheckoutBusy(false);
        return;
      }
      window.location.href = body.url;
    } catch {
      setCheckoutError('Could not reach the payment service.');
      setCheckoutBusy(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-light-surface">
      <header className="w-full bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-headline text-headline-md text-light-on-surface"
          >
            <img src="/formfit-mark.png" alt="" className="h-8 w-8" />
            FormFit
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="hidden sm:inline font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Back to home
            </Link>
            <AccountButton variant="dark" />
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12 md:py-16 flex flex-col gap-10">
        {!ready ? (
          <p role="status" className="font-body text-body-lg text-light-on-surface-variant">
            Loading your account...
          </p>
        ) : !user ? (
          <div className="flex flex-col items-center gap-5 text-center py-16">
            <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface text-balance">
              Sign in to see your dashboard.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-md text-pretty">
              Your plan, subscription and usage live here. Sign in with email or
              Google.
            </p>
            <Link
              href="/signin"
              className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change"
            >
              Sign in
            </Link>
          </div>
        ) : (
          <>
            <section className="flex flex-wrap items-center gap-6">
              <span className="inline-flex h-20 w-20 shrink-0 overflow-hidden rounded-full bg-light-primary text-light-on-primary items-center justify-center font-headline text-headline-md">
                {photo ? (
                  <img src={photo} alt="" className="h-full w-full object-cover" />
                ) : (
                  initials(user) || 'FF'
                )}
              </span>
              <div className="flex flex-col gap-1 min-w-0">
                <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface truncate">
                  {name}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant break-all">
                  {user.email}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                    {plan?.name ?? 'Free'} plan
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {profile?.provider ?? providerLabel(user)}
                  </span>
                  {profile?.role === 'admin' ? (
                    <Link
                      href="/admin"
                      className="inline-flex items-center px-3 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm"
                    >
                      Admin — open admin
                    </Link>
                  ) : null}
                  {user.email_confirmed_at ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      Email confirmed
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
                      Email not confirmed
                    </span>
                  )}
                </div>
              </div>
            </section>

            <section aria-labelledby="usage-title" className="flex flex-col gap-4">
              <h2 id="usage-title" className="font-headline text-headline-md text-light-on-surface">
                Usage
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                  label="Photo checks"
                  value={`${checks} / ${limit}`}
                  detail="This month, from the usage table"
                />
                <StatCard
                  label="Saved presets"
                  value={String(usage?.presetsThisMonth ?? 0)}
                  detail="This month"
                />
                <StatCard
                  label="Last activity"
                  value={
                    usage?.lastUsedAt ? formatDate(usage.lastUsedAt) : 'No checks yet'
                  }
                  detail={usage?.lastUsedAt ? formatDateTime(usage.lastUsedAt) : 'Install the extension to start'}
                />
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Monthly check allowance
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                    {usedPercent}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={limit}
                  aria-valuenow={Math.min(checks, limit)}
                  aria-label="Photo checks used this month"
                  className="h-2 w-full rounded-full bg-light-surface-container-high overflow-hidden"
                >
                  <div
                    className="h-full bg-light-primary"
                    style={{ width: `${usedPercent}%` }}
                  />
                </div>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Checks are counted in the usage table. The extension never uploads
                  your files.
                </p>
                {usageError ? (
                  <p role="alert" className="font-body text-label-sm text-light-error">
                    Usage could not load: {usageError}. Run supabase/schema.sql if the
                    usage table is missing.
                  </p>
                ) : null}
              </div>
            </section>

            <section
              id="subscription"
              aria-labelledby="subscription-title"
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id="subscription-title"
                    className="font-headline text-headline-md text-light-on-surface"
                  >
                    Plan
                  </h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {plan ? plan.code : 'free'}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-title text-title-lg text-light-on-surface">
                    {plan?.name ?? 'Free'}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {isFree
                      ? '— no charge'
                      : `— ${plan ? `${(plan.price_cents / 100).toFixed(0)} ${plan.currency}` : ''} / ${plan?.billing_interval ?? 'month'}`}
                  </span>
                </div>
                <ul className="flex flex-col gap-2">
                  {features.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2 font-body text-body-md text-light-on-surface-variant"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 mt-1 shrink-0 text-success" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 13 4 4L19 7" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>

                {isFree ? (
                  <div className="mt-auto flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => void startCheckout(false)}
                      disabled={checkoutBusy}
                      className="inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high px-6 py-3 rounded-full font-label text-label-lg transition-colors duration-state-change cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {checkoutBusy ? 'Opening checkout...' : 'Pro Monthly · ₹99'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void startCheckout(true)}
                      disabled={checkoutBusy}
                      className="inline-flex items-center justify-center bg-accent text-on-accent hover:opacity-90 px-6 py-3 rounded-full font-label text-label-lg transition-colors duration-state-change cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {checkoutBusy
                        ? 'Opening checkout...'
                        : 'Pro Yearly · ₹799 · best saving'}
                    </button>
                    {checkoutError ? (
                      <p role="alert" className="font-body text-label-sm text-light-error">
                        {checkoutError}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <a
                    href="mailto:support@formfit.app?subject=FormFit%20plan%20change"
                    className="mt-auto inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high px-6 py-3 rounded-full font-label text-label-lg transition-colors duration-state-change"
                  >
                    Change or cancel plan
                  </a>
                )}
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-6 flex flex-col gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Subscription
                </h2>
                <dl className="flex flex-col gap-3">
                  <div className="flex justify-between gap-4">
                    <dt className="font-body text-body-md text-light-on-surface-variant">Status</dt>
                    <dd className="font-label text-label-lg text-light-on-surface capitalize">
                      {profile?.subscription_status ?? (isFree ? 'No subscription' : 'active')}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-body text-body-md text-light-on-surface-variant">Billing</dt>
                    <dd className="font-label text-label-lg text-light-on-surface">
                      {isFree ? 'No payment method' : 'Dodo Payments'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-body text-body-md text-light-on-surface-variant">Renews</dt>
                    <dd className="font-label text-label-lg text-light-on-surface">
                      {profile?.current_period_end
                        ? formatDate(profile.current_period_end)
                        : isFree
                          ? 'Never'
                          : '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-body text-body-md text-light-on-surface-variant">Member since</dt>
                    <dd className="font-label text-label-lg text-light-on-surface">
                      {formatDate(profile?.created_at ?? user.created_at)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-body text-body-md text-light-on-surface-variant">Last sign in</dt>
                    <dd className="font-label text-label-lg text-light-on-surface text-right">
                      {formatDateTime(user.last_sign_in_at)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-body text-body-md text-light-on-surface-variant">Customer ID</dt>
                    <dd className="font-mono text-[11px] text-light-on-surface-variant break-all text-right max-w-[10rem]">
                      {profile?.dodo_customer_id ?? '—'}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => void refresh()}
                  className="mt-auto inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high px-6 py-3 rounded-full font-label text-label-lg transition-colors duration-state-change cursor-pointer"
                >
                  Refresh status
                </button>
              </div>
            </section>

            <section className="flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant pt-6">
              <p className="font-body text-label-sm text-light-on-surface-variant max-w-md text-pretty">
                Signing out removes the saved session from this browser. Your account
                stays the same.
              </p>
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center justify-center border border-light-outline-variant text-light-error hover:bg-light-error-container px-6 py-2.5 rounded-full font-label text-label-lg transition-colors duration-state-change cursor-pointer"
              >
                Sign out
              </button>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
