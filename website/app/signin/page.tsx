import type { Metadata } from 'next';
import Link from 'next/link';
import SignInForm from '@/components/SignInForm';

export const metadata: Metadata = {
  title: 'Sign in — FormFit',
  description: 'Sign in to FormFit to keep your exam presets and photo checks together.',
};

export default function SignInPage() {
  return (
    <main className="relative w-full min-h-screen flex flex-col items-center justify-center py-16 px-6 overflow-hidden bg-dark-surface">
      <img
        src="/hero-mountains.jpg"
        alt="Misty mountain ridges at twilight"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-dark-surface/30 via-dark-surface/25 to-dark-surface/55" />

      <header className="absolute top-0 left-0 right-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 font-headline text-headline-md text-light-on-primary">
            <img src="/formfit-mark.png" alt="" className="h-8 w-8" />
            FormFit
          </Link>
          <Link
            href="/"
            className="font-label text-label-lg text-light-on-primary hover:text-light-secondary-container transition-colors duration-state-change ease-state-change py-2"
          >
            Back to home
          </Link>
        </div>
      </header>

      <div className="relative z-10 w-full flex justify-center">
        <SignInForm />
      </div>
    </main>
  );
}
