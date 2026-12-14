import Link from 'next/link';

interface ErrorScreenProps {
  code: string;
  title: string;
  description: string;
  /** Replaces the default Home / How it works buttons. */
  actions?: React.ReactNode;
  /** Extra button or note shown under the actions. */
  children?: React.ReactNode;
}

export default function ErrorScreen({
  code,
  title,
  description,
  actions,
  children,
}: ErrorScreenProps) {
  return (
    <main className="flex-1 w-full bg-light-surface text-light-on-surface flex items-center justify-center py-16 md:py-24">
      <div className="max-w-2xl mx-auto px-6 flex flex-col items-center text-center gap-8">
        <span className="font-mono text-label-lg tracking-[0.2em] text-light-outline uppercase">
          Error {code}
        </span>

        <div className="w-full max-w-lg overflow-hidden rounded-xl bg-[#FBF4E9]">
          <img
            src="/error-illustration.jpg"
            alt="Illustration of a caveman standing between stone rocks"
            className="w-full h-auto"
          />
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface text-balance">
            {title}
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {actions ?? (
            <>
              <Link
                href="/"
                className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                Go to home
              </Link>
              <Link
                href="/#how-it-works"
                className="inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high px-8 py-3.5 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                How it works
              </Link>
            </>
          )}
        </div>

        {children}

        <p className="font-body text-body-md text-light-on-surface-variant">
          Your files never leave your device. Nothing was uploaded.
        </p>
      </div>
    </main>
  );
}
