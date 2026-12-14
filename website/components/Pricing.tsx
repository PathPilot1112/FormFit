'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { fetchPlans, type PlanRow } from '@/lib/db';
import {
  CURRENCIES,
  detectCurrency,
  formatPrice,
  isCurrencyCode,
  type CurrencyCode,
} from '@/lib/currency';

/**
 * Fallback prices for the first render and for a database that is not ready.
 * supabase/schema.sql has the same numbers.
 */
const fallbackPlans: PlanRow[] = [
  {
    id: 'free',
    code: 'free',
    name: 'Free',
    description: 'Test 4 exam formats. No card needed.',
    price_cents: 0,
    currency: 'INR',
    billing_interval: 'month',
    monthly_check_limit: 3,
    features: [
      '3 checks in total, one time only',
      '4 exams: SSC CGL, UPSC CSE, NEET UG, JEE Main',
      'All photo and signature tools',
      'Photos never leave your device',
    ],
    is_active: true,
    created_at: '',
  },
  {
    id: 'pro',
    code: 'pro',
    name: 'Pro Monthly',
    description: 'Unlimited checks, billed each month.',
    price_cents: 9900,
    currency: 'INR',
    billing_interval: 'month',
    monthly_check_limit: null,
    features: [
      'Unlimited checks, no trial limit',
      'All 55 exam presets',
      'Cancel or pause any time',
      'Priority support',
    ],
    is_active: true,
    created_at: '',
  },
  {
    id: 'pro_yearly',
    code: 'pro_yearly',
    name: 'Pro Yearly',
    description: 'One payment for 12 months. The best saving.',
    price_cents: 79900,
    currency: 'INR',
    billing_interval: 'year',
    monthly_check_limit: null,
    features: [
      'Unlimited checks for a full year',
      'All 55 exam presets',
      'One payment, no monthly charge',
      'Priority support',
    ],
    is_active: true,
    created_at: '',
  },
];

export default function Pricing() {
  const { ready, session } = useAuth();
  const [plans, setPlans] = useState<PlanRow[]>(fallbackPlans);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>('INR');

  // Show the price in the visitor's own currency.
  useEffect(() => {
    setCurrency(detectCurrency());
  }, []);

  useEffect(() => {
    let active = true;
    fetchPlans()
      .then((rows) => {
        if (!active || rows.length === 0) return;
        // Always keep three cards. Use the table row when it exists, and the
        // fallback when that plan is not in the table yet.
        const merged = fallbackPlans.map((fallback) => {
          const row = rows.find((item) => item.code === fallback.code);
          // The price comes from the table. The words stay in this file so a
          // stale row can never show a wrong check count.
          return row
            ? {
                ...fallback,
                name: row.name || fallback.name,
                price_cents: row.price_cents,
                billing_interval: row.billing_interval,
              }
            : fallback;
        });
        setPlans(merged);
      })
      .catch(() => {
        // Keep the fallback prices when the table is not ready.
      });
    return () => {
      active = false;
    };
  }, []);

  async function startCheckout(planCode: string) {
    if (!session) {
      window.location.href = '/signin';
      return;
    }
    setError(null);
    setBusy(planCode);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          planCode: planCode === 'pro_yearly' ? 'pro' : planCode,
          yearly: planCode === 'pro_yearly',
          currency,
        }),
      });
      const body = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !body.url) {
        setError(body.error ?? 'Could not start checkout.');
        setBusy(null);
        return;
      }
      window.location.href = body.url;
    } catch {
      setError('Could not start checkout. Try again in a moment.');
      setBusy(null);
    }
  }

  const ordered = ['free', 'pro', 'pro_yearly']
    .map((code) => plans.find((plan) => plan.code === code))
    .filter((plan): plan is PlanRow => Boolean(plan));

  return (
    <section id="pricing" className="w-full bg-light-surface py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-2xl flex flex-col gap-3">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Simple pricing.
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Try 3 checks free. Go Pro to remove the limit. The yearly plan costs
            one third less than 12 monthly payments.
          </p>
          <label className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant">
            Show prices in
            <select
              value={currency}
              onChange={(event) => {
                if (isCurrencyCode(event.target.value)) {
                  setCurrency(event.target.value);
                }
              }}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm px-2 py-1.5 font-body text-body-md text-light-on-surface"
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {ordered.map((plan) => {
            const isFree = plan.code === 'free';
            const isYearly = plan.code === 'pro_yearly';
            const monthlyPlan = ordered.find((item) => item.code === 'pro');
            const monthlyEquivalent = isYearly
              ? Math.round(plan.price_cents / 12)
              : null;
            const yearlySaving =
              isYearly && monthlyPlan
                ? monthlyPlan.price_cents * 12 - plan.price_cents
                : 0;

            return (
              <article
                key={plan.code}
                className={`relative p-6 rounded-sm flex flex-col justify-between gap-6 h-full ${
                  isYearly
                    ? 'bg-accent text-on-accent shadow-lg'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                }`}
              >
                {isYearly ? (
                  <span className="absolute -top-3 left-6 inline-flex bg-light-primary text-light-on-primary px-3 py-1 rounded-full font-label text-label-sm">
                    Recommended · Best saving
                  </span>
                ) : null}

                <div className="flex flex-col gap-3">
                  <h3 className="font-title text-title-lg">{plan.name}</h3>
                  <p
                    className={`font-body text-body-md text-pretty ${
                      isYearly ? 'text-on-accent/80' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {plan.description}
                  </p>
                  <div className="flex items-end gap-2">
                    <span className="font-headline text-headline-lg tabular-nums">
                      {isFree
                        ? formatPrice(0, currency)
                        : formatPrice(plan.price_cents, currency)}
                    </span>
                    <span
                      className={`font-body text-label-sm pb-1 ${
                        isYearly ? 'text-on-accent/75' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {isFree ? 'for 3 checks' : `per ${plan.billing_interval}`}
                    </span>
                  </div>
                  {monthlyEquivalent ? (
                    <p className="font-body text-label-sm text-on-accent/80">
                      About {formatPrice(monthlyEquivalent, currency)} a month
                      {yearlySaving > 0
                        ? ` · save ${formatPrice(yearlySaving, currency)} a year`
                        : ''}
                    </p>
                  ) : null}
                  <ul className="flex flex-col gap-2 pt-1">
                    {(plan.features ?? []).map((feature) => (
                      <li
                        key={feature}
                        className={`flex gap-2 font-body text-body-md ${
                          isYearly ? 'text-on-accent' : 'text-light-on-surface-variant'
                        }`}
                      >
                        <span aria-hidden="true">✓</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {isFree ? (
                  <Link
                    href={session ? '/dashboard' : '/signin'}
                    className="inline-flex items-center justify-center border border-light-outline-variant px-6 py-3 rounded-full font-label text-label-lg hover:bg-light-surface-container-high transition-colors"
                  >
                    {session ? 'Open dashboard' : 'Create free account'}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={!ready || busy !== null}
                    onClick={() => void startCheckout(plan.code)}
                    className={`inline-flex items-center justify-center px-6 py-3 rounded-full font-label text-label-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                      isYearly
                        ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        : 'bg-accent text-on-accent hover:opacity-90'
                    }`}
                  >
                    {busy === plan.code
                      ? 'Opening checkout...'
                      : isYearly
                        ? 'Get the best saving'
                        : `Choose ${plan.name}`}
                  </button>
                )}
              </article>
            );
          })}
        </div>

        {error ? (
          <p role="alert" className="font-body text-label-sm text-light-error">
            {error}
          </p>
        ) : null}

        <p className="font-body text-label-sm text-light-on-surface-variant max-w-3xl text-pretty">
          Base prices are in Indian Rupees and include 18% GST. The checkout
          shows the final amount in your currency. You can stop a subscription
          at any time from the dashboard. See the{' '}
          <Link href="/privacy" className="underline underline-offset-2">
            privacy policy
          </Link>{' '}
          for how we handle your data.
        </p>
      </div>
    </section>
  );
}
