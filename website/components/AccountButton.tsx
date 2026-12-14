'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { avatarUrl, displayName, initials } from '@/lib/profile';

/** Header control: "Sign in" when signed out, avatar menu when signed in. */
export default function AccountButton({
  variant = 'light',
}: {
  /** `light` sits on the dark hero image. */
  variant?: 'light' | 'dark';
}) {
  const { ready, user, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapper = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const buttonBase =
    'inline-flex items-center justify-center rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change';

  if (!ready) {
    return (
      <span
        aria-hidden="true"
        className={
          variant === 'light'
            ? 'inline-flex h-10 w-24 rounded-full bg-light-surface-container-lowest/25'
            : 'inline-flex h-10 w-24 rounded-full bg-light-surface-container-high'
        }
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/signin"
        className={`${buttonBase} ${
          variant === 'light'
            ? 'bg-light-surface-container-lowest text-light-on-surface hover:bg-light-secondary-container px-6 py-2.5'
            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container px-6 py-2.5'
        }`}
      >
        Sign in
      </Link>
    );
  }

  const photo = avatarUrl(user);
  const name = displayName(user);

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    setBusy(false);
    setOpen(false);
  }

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className={`${buttonBase} gap-2 border py-1.5 pl-1.5 pr-4 cursor-pointer ${
          variant === 'light'
            ? 'border-light-on-primary/30 bg-dark-surface/40 text-light-on-primary hover:bg-dark-surface/60'
            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-high'
        }`}
      >
        <span className="inline-flex h-8 w-8 overflow-hidden rounded-full bg-light-primary text-light-on-primary items-center justify-center font-label text-label-sm">
          {photo ? (
            <img src={photo} alt="" className="h-full w-full object-cover" />
          ) : (
            initials(user) || 'FF'
          )}
        </span>
        <span className="hidden sm:inline max-w-[9rem] truncate">{name}</span>
        <svg
          viewBox="0 0 24 24"
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-state-change ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-64 rounded-lg bg-light-surface-container-lowest p-2 shadow-xl border border-light-outline-variant z-50"
        >
          <div className="flex items-center gap-3 px-2 py-3">
            <span className="inline-flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-light-primary text-light-on-primary items-center justify-center font-label text-label-lg">
              {photo ? (
                <img src={photo} alt="" className="h-full w-full object-cover" />
              ) : (
                initials(user) || 'FF'
              )}
            </span>
            <span className="min-w-0 flex flex-col">
              <span className="font-label text-label-lg text-light-on-surface truncate">
                {name}
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                {user.email}
              </span>
            </span>
          </div>

          <div className="h-px bg-light-outline-variant my-1" />

          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            Dashboard
          </Link>

          <Link
            href="/welcome"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            My details
          </Link>

          <Link
            href="/dashboard#subscription"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
            Plan and subscription
          </Link>

          {isAdmin ? (
            <Link
              href="/admin"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-state-change cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" />
              </svg>
              Admin panel
            </Link>
          ) : null}

          <div className="h-px bg-light-outline-variant my-1" />

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={busy}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-sm font-label text-label-lg text-light-error hover:bg-light-error-container transition-colors duration-state-change cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="m16 17 5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            {busy ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
