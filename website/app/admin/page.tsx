'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import AccountButton from '@/components/AccountButton';
import { useAuth } from '@/lib/auth-context';
import {
  adminListFeedback,
  adminListLogins,
  adminListUsage,
  adminListUsers,
  adminSavePlan,
  adminSetUserPlan,
  adminSetUserRole,
  fetchPlans,
  type FeedbackRow,
  type LoginRow,
  type PlanRow,
  type UsageRow,
  type UserRow,
} from '@/lib/db';
import { formatDateTime } from '@/lib/profile';

type Tab = 'users' | 'plans' | 'login' | 'usage' | 'feedback';

const tabs: Array<{ id: Tab; label: string }> = [
  { id: 'users', label: 'Users' },
  { id: 'plans', label: 'Plans' },
  { id: 'login', label: 'Login history' },
  { id: 'usage', label: 'Usage' },
  { id: 'feedback', label: 'Feedback' },
];

export default function AdminPage() {
  const { ready, user, profile, isAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>('users');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [logins, setLogins] = useState<LoginRow[]>([]);
  const [usage, setUsage] = useState<UsageRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [nextUsers, nextPlans, nextLogins, nextUsage, nextFeedback] =
        await Promise.all([
          adminListUsers(),
          fetchPlans(),
          adminListLogins(),
          adminListUsage(),
          adminListFeedback(),
        ]);
      setUsers(nextUsers);
      setPlans(nextPlans);
      setLogins(nextLogins);
      setUsage(nextUsage);
      setFeedback(nextFeedback);
    } catch (loadError) {
      setError((loadError as Error).message);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  async function changeRole(target: UserRow, role: 'user' | 'admin') {
    setBusyId(target.id);
    setError(null);
    try {
      await adminSetUserRole(target.id, role);
      await load();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function changePlan(target: UserRow, planId: string) {
    setBusyId(target.id);
    setError(null);
    try {
      const plan = plans.find((item) => item.id === planId);
      await adminSetUserPlan(
        target.id,
        planId,
        plan?.code === 'free' ? 'inactive' : 'active',
      );
      await load();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  const emailFor = (userId: string) =>
    users.find((row) => row.id === userId)?.email ?? userId.slice(0, 8);

  return (
    <main className="min-h-screen w-full bg-light-surface">
      <header className="w-full bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-headline text-headline-md text-light-on-surface"
          >
            <img src="/formfit-mark.png" alt="" className="h-8 w-8" />
            FormFit <span className="font-label text-label-sm text-light-primary">Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Dashboard
            </Link>
            <AccountButton variant="dark" />
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col gap-8">
        {!ready ? (
          <p role="status" className="font-body text-body-lg text-light-on-surface-variant">
            Checking access...
          </p>
        ) : !user ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <h1 className="font-editorial text-editorial-lg-mobile text-light-on-surface">
              Admin access needs a sign in.
            </h1>
            <Link
              href="/signin"
              className="inline-flex items-center justify-center bg-light-primary text-light-on-primary px-8 py-3.5 rounded-full font-label text-label-lg"
            >
              Sign in
            </Link>
          </div>
        ) : !isAdmin ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <h1 className="font-editorial text-editorial-lg-mobile text-light-on-surface">
              This account is not an admin.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-md">
              Run this in the Supabase SQL editor, then reload:
            </p>
            <code className="font-mono text-mono-md bg-light-surface-container-low px-4 py-3 rounded-sm">
              {`update public.users set role = 'admin' where email = '${profile?.email ?? user.email}';`}
            </code>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center border border-light-outline-variant px-8 py-3 rounded-full font-label text-label-lg"
            >
              Back to dashboard
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface">
                  Admin
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {users.length} users · {plans.length} plans · {logins.length} logins ·{' '}
                  {usage.length} usage rows · {feedback.length} feedback
                </p>
              </div>
              <button
                type="button"
                onClick={() => void load()}
                className="inline-flex items-center justify-center border border-light-outline-variant px-6 py-2.5 rounded-full font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors cursor-pointer"
              >
                Refresh
              </button>
            </div>

            <div role="tablist" aria-label="Admin sections" className="flex flex-wrap gap-2">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={`px-4 py-2.5 rounded-full font-label text-label-lg transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {error ? (
              <p role="alert" className="font-body text-body-md text-light-error bg-light-error-container px-4 py-3 rounded-sm">
                {error}
              </p>
            ) : null}

            {tab === 'users' ? (
              <div className="overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-sm">
                <table className="w-full min-w-[720px] text-left">
                  <thead className="bg-light-surface-container-low">
                    <tr className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Provider</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Subscription</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((row) => (
                      <tr key={row.id} className="border-t border-light-outline-variant align-top">
                        <td className="px-4 py-3">
                          <span className="block font-label text-label-lg text-light-on-surface">
                            {row.full_name ?? 'No name'}
                          </span>
                          <span className="block font-body text-label-sm text-light-on-surface-variant">
                            {row.email}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-body text-body-md capitalize">{row.provider}</td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Plan for ${row.email}`}
                            value={row.plan_id ?? ''}
                            disabled={busyId === row.id}
                            onChange={(event) => void changePlan(row, event.target.value)}
                            className="bg-light-surface-container-low border border-light-outline-variant rounded-sm px-2 py-1.5 font-body text-body-md"
                          >
                            <option value="">No plan</option>
                            {plans.map((plan) => (
                              <option key={plan.id} value={plan.id}>
                                {plan.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 font-body text-body-md capitalize">
                          {row.subscription_status}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Role for ${row.email}`}
                            value={row.role === 'admin' ? 'admin' : 'user'}
                            disabled={busyId === row.id}
                            onChange={(event) =>
                              void changeRole(
                                row,
                                event.target.value === 'admin' ? 'admin' : 'user',
                              )
                            }
                            className="bg-light-surface-container-low border border-light-outline-variant rounded-sm px-2 py-1.5 font-body text-body-md"
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant">
                          {formatDateTime(row.created_at)}
                        </td>
                      </tr>
                    ))}
                    {!users.length ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 font-body text-body-md text-light-on-surface-variant">
                          No users yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            ) : null}

            {tab === 'plans' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plans.map((plan) => (
                  <PlanEditor key={plan.id} plan={plan} onSaved={load} onError={setError} />
                ))}
              </div>
            ) : null}

            {tab === 'login' ? (
              <div className="overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-sm">
                <table className="w-full min-w-[600px] text-left">
                  <thead className="bg-light-surface-container-low">
                    <tr className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Provider</th>
                      <th className="px-4 py-3">When</th>
                      <th className="px-4 py-3">Browser</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logins.map((row) => (
                      <tr key={row.id} className="border-t border-light-outline-variant">
                        <td className="px-4 py-3 font-body text-body-md">{row.email ?? emailFor(row.user_id)}</td>
                        <td className="px-4 py-3 font-body text-body-md capitalize">{row.provider}</td>
                        <td className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant">
                          {formatDateTime(row.logged_in_at)}
                        </td>
                        <td className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant max-w-[18rem] truncate">
                          {row.user_agent ?? '—'}
                        </td>
                      </tr>
                    ))}
                    {!logins.length ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 font-body text-body-md text-light-on-surface-variant">
                          No login rows yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            ) : null}

            {tab === 'usage' ? (
              <div className="overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-sm">
                <table className="w-full min-w-[600px] text-left">
                  <thead className="bg-light-surface-container-low">
                    <tr className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Count</th>
                      <th className="px-4 py-3">Exam</th>
                      <th className="px-4 py-3">When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usage.map((row) => (
                      <tr key={row.id} className="border-t border-light-outline-variant">
                        <td className="px-4 py-3 font-body text-body-md">{emailFor(row.user_id)}</td>
                        <td className="px-4 py-3 font-body text-body-md">{row.action}</td>
                        <td className="px-4 py-3 font-mono text-mono-md tabular-nums">{row.count}</td>
                        <td className="px-4 py-3 font-body text-body-md">{row.exam ?? '—'}</td>
                        <td className="px-4 py-3 font-body text-label-sm text-light-on-surface-variant">
                          {formatDateTime(row.created_at)}
                        </td>
                      </tr>
                    ))}
                    {!usage.length ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 font-body text-body-md text-light-on-surface-variant">
                          No usage rows yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            ) : null}

            {tab === 'feedback' ? (
              <div className="flex flex-col gap-4">
                {feedback.map((row) => (
                  <article
                    key={row.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-5 flex flex-col gap-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-label text-label-lg text-light-primary uppercase tracking-wider">
                        {row.kind}
                      </span>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {formatDateTime(row.created_at)}
                        {row.page ? ` · ${row.page}` : ''}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface whitespace-pre-wrap">
                      {row.message}
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {row.name ?? 'No name'}
                      {row.email ? ` · ${row.email}` : ' · no email'}
                      {row.user_id ? ` · ${emailFor(row.user_id)}` : ''}
                    </p>
                  </article>
                ))}
                {!feedback.length ? (
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No feedback yet.
                  </p>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}

function PlanEditor({
  plan,
  onSaved,
  onError,
}: {
  plan: PlanRow;
  onSaved: () => Promise<void>;
  onError: (message: string | null) => void;
}) {
  const [name, setName] = useState(plan.name);
  const [price, setPrice] = useState(String(plan.price_cents));
  const [limit, setLimit] = useState(
    plan.monthly_check_limit === null ? '' : String(plan.monthly_check_limit),
  );
  const [features, setFeatures] = useState((plan.features ?? []).join('\n'));
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setBusy(true);
    setSaved(false);
    onError(null);
    try {
      await adminSavePlan({
        id: plan.id,
        code: plan.code,
        name,
        price_cents: Math.max(0, Number(price) || 0),
        currency: plan.currency,
        monthly_check_limit: limit.trim() ? Math.max(0, Number(limit) || 0) : null,
        features: features
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        is_active: plan.is_active,
      });
      setSaved(true);
      await onSaved();
    } catch (error) {
      onError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-6 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-headline text-headline-md text-light-on-surface">{name}</h2>
        <span className="font-mono text-label-sm text-light-on-surface-variant">{plan.code}</span>
      </div>

      <label className="font-label text-label-sm text-light-on-surface-variant" htmlFor={`name-${plan.id}`}>
        Name
      </label>
      <input
        id={`name-${plan.id}`}
        value={name}
        onChange={(event) => setName(event.target.value)}
        className="bg-light-surface-container-low rounded-sm px-3 py-2 font-body text-body-md"
      />

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="font-label text-label-sm text-light-on-surface-variant" htmlFor={`price-${plan.id}`}>
            Price ({plan.currency}, cents)
          </label>
          <input
            id={`price-${plan.id}`}
            value={price}
            inputMode="numeric"
            onChange={(event) => setPrice(event.target.value)}
            className="bg-light-surface-container-low rounded-sm px-3 py-2 font-mono text-mono-md"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-label text-label-sm text-light-on-surface-variant" htmlFor={`limit-${plan.id}`}>
            Checks per month (blank = unlimited)
          </label>
          <input
            id={`limit-${plan.id}`}
            value={limit}
            inputMode="numeric"
            onChange={(event) => setLimit(event.target.value)}
            className="bg-light-surface-container-low rounded-sm px-3 py-2 font-mono text-mono-md"
          />
        </div>
      </div>

      <label className="font-label text-label-sm text-light-on-surface-variant" htmlFor={`features-${plan.id}`}>
        Features (one per line)
      </label>
      <textarea
        id={`features-${plan.id}`}
        value={features}
        rows={4}
        onChange={(event) => setFeatures(event.target.value)}
        className="bg-light-surface-container-low rounded-sm px-3 py-2 font-body text-body-md"
      />

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-5 py-2.5 rounded-full font-label text-label-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          {busy ? 'Saving...' : 'Save plan'}
        </button>
        {saved ? (
          <span role="status" className="font-body text-label-sm text-success">
            Saved
          </span>
        ) : null}
      </div>
    </form>
  );
}
