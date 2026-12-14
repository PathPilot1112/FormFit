'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { updateMyProfile } from '@/lib/db';
import { displayName } from '@/lib/profile';
import { categories } from '@/lib/exam-presets';

/** Short details form shown once after the first sign in, Google or email. */
export default function WelcomePage() {
  const router = useRouter();
  const { ready, user, profile, refresh } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [exam, setExam] = useState('SSC CGL');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exams = categories.flatMap((category) => category.exams);

  // Fill the fields once the account row is ready.
  useEffect(() => {
    if (!user) return;
    setName((current) => current || profile?.full_name || displayName(user));
    setPhone((current) => current || profile?.phone || '');
    setExam((current) => profile?.target_exam || current);
  }, [user, profile]);

  // A finished profile goes straight to the dashboard.
  useEffect(() => {
    if (ready && profile?.phone) router.replace('/dashboard');
  }, [ready, profile, router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!user) return;

    const digits = phone.replace(/[^\d]/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setError('Enter a phone number with 10 to 15 digits.');
      return;
    }

    setError(null);
    setBusy(true);
    try {
      await updateMyProfile(user.id, {
        full_name: name.trim() || undefined,
        phone: digits,
        target_exam: exam,
      });
      await refresh();
      router.replace('/dashboard');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <main className="min-h-screen w-full bg-light-surface flex items-center justify-center px-6">
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Loading your account...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen w-full bg-light-surface flex items-center justify-center px-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="font-editorial text-editorial-lg-mobile text-light-on-surface">
            Sign in first.
          </h1>
          <Link
            href="/signin"
            className="inline-flex items-center justify-center bg-light-primary text-light-on-primary px-8 py-3.5 rounded-full font-label text-label-lg"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-light-surface">
      <div className="max-w-xl mx-auto px-6 py-14 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="inline-flex w-fit items-center bg-accent text-on-accent px-3 py-1 rounded-full font-label text-label-sm">
            One last step
          </span>
          <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface">
            Finish your details.
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            We use your phone only to reach you about your account and plan. It
            is never shown in the extension.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-6 flex flex-col gap-5"
        >
          <div className="bg-light-tertiary-container text-light-on-tertiary-container px-4 py-3 rounded-sm font-body text-label-sm">
            Signing in as {user.email}. These details go with this account.
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="full-name"
              className="font-label text-label-sm text-light-on-surface-variant"
            >
              Full name
            </label>
            <input
              id="full-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-sm px-3 py-3 font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="phone"
              className="font-label text-label-sm text-light-on-surface-variant"
            >
              Phone number
            </label>
            <input
              id="phone"
              required
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              maxLength={18}
              placeholder="10 digits, or +country code"
              className="bg-light-surface-container-low border border-light-outline-variant rounded-sm px-3 py-3 font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="exam"
              className="font-label text-label-sm text-light-on-surface-variant"
            >
              Which exam are you filling next?
            </label>
            <select
              id="exam"
              value={exam}
              onChange={(event) => setExam(event.target.value)}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-sm px-3 py-3 font-body text-body-md"
            >
              {exams.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <p role="alert" className="font-body text-body-md text-light-error">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-8 py-3 rounded-full font-label text-label-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {busy ? 'Saving...' : 'Continue'}
          </button>
        </form>
      </div>
    </main>
  );
}
