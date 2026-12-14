'use client';

import Link from 'next/link';
import ErrorScreen from '@/components/ErrorScreen';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorScreen
      code="500"
      title="Something went wrong on our side"
      description="This page hit an unexpected error. Try again first. If it keeps happening, go back home and start again."
      actions={
        <>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            Go to home
          </Link>
        </>
      }
    >
      {error.digest ? (
        <p className="font-mono text-label-sm text-light-on-surface-variant">
          Reference: {error.digest}
        </p>
      ) : null}
    </ErrorScreen>
  );
}
