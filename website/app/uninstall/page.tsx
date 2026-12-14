import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Uninstall FormFit',
  description: 'Remove the FormFit extension from Chrome, Edge, Brave or Firefox.',
};

const browserSteps = [
  {
    name: 'Chrome',
    steps: [
      'Open chrome://extensions.',
      'Find FormFit in the list.',
      'Click Remove, then Remove again to confirm.',
    ],
  },
  {
    name: 'Edge',
    steps: [
      'Open edge://extensions.',
      'Find FormFit in the list.',
      'Click Remove.',
    ],
  },
  {
    name: 'Brave',
    steps: [
      'Open brave://extensions.',
      'Find FormFit in the list.',
      'Click Remove.',
    ],
  },
  {
    name: 'Firefox',
    steps: [
      'Open about:addons.',
      'Open the FormFit row menu.',
      'Click Remove.',
    ],
  },
];

export default function UninstallPage() {
  return (
    <main className="min-h-screen w-full bg-light-surface">
      <div className="max-w-3xl mx-auto px-6 py-14 flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="font-label text-label-lg text-light-primary underline underline-offset-4"
          >
            ← FormFit home
          </Link>
          <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface text-balance">
            FormFit is removed.
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Thank you for trying FormFit. Your photos never left your browser, so
            nothing else is left on your computer. Your account stays on the
            website until you ask us to delete it.
          </p>
        </div>

        <section className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Remove it from your browser
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {browserSteps.map((browser) => (
              <article
                key={browser.name}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-5 flex flex-col gap-2"
              >
                <h3 className="font-title text-title-md text-light-on-surface">
                  {browser.name}
                </h3>
                <ol className="flex flex-col gap-2 list-decimal list-inside font-body text-body-md text-light-on-surface-variant">
                  {browser.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-light-surface-container-low rounded-sm p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Tell us why
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            A short note helps us fix what did not work. It goes straight to the
            admin team.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/feedback?from=uninstall"
              className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-6 py-3 rounded-full font-label text-label-lg transition-colors"
            >
              Send feedback
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center border border-light-outline-variant px-6 py-3 rounded-full font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors"
            >
              Install again
            </Link>
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Delete your account
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Send a message from the contact form on the{' '}
            <Link href="/feedback" className="underline underline-offset-4">
              feedback page
            </Link>{' '}
            with your sign-in email. We delete the account and its usage rows.
          </p>
        </section>
      </div>
    </main>
  );
}
