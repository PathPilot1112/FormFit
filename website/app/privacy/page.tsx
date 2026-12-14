import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What FormFit stores, what it does not store, and how to remove it.',
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen w-full bg-light-surface">
      <div className="max-w-3xl mx-auto px-6 py-14 flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="font-label text-label-lg text-light-primary underline underline-offset-4"
          >
            ← FormFit home
          </Link>
          <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface">
            Privacy policy
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Last updated: 14 December 2026
          </p>
        </div>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Your photos stay on your computer
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            The FormFit extension crops and compresses images inside your browser.
            It does not upload your photo or signature to us or to any other
            server.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            What we store
          </h2>
          <ul className="flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
            <li>Your sign-in email, name, avatar URL and sign-in provider.</li>
            <li>The plan on your account and the subscription status.</li>
            <li>The time of each sign in, the browser name and the page.</li>
            <li>
              One row for each photo check: the exam name, the count and the time.
              No image and no file name.
            </li>
            <li>Feedback messages that you send from the feedback page.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Who can see it
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            You see your own account, plan and usage. FormFit admins see all
            accounts, usage rows, sign-in rows and feedback messages. We do not
            sell your data.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Services we use
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Supabase stores the database and handles sign in. Dodo Payments takes
            card details for paid plans; we never see your card number. PostHog
            records page views. Sentry records errors. Each service keeps data in
            its own region under its own policy.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Payments and tax
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Prices are in Indian Rupees and include 18% GST. Dodo Payments sends
            the invoice to your email. Stop a subscription at any time from the
            dashboard. Paid time already used is not refunded, but you keep access
            until the end of the paid period.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Delete your data
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Send a message from the{' '}
            <Link href="/feedback" className="underline underline-offset-4">
              feedback page
            </Link>{' '}
            with your sign-in email. We delete your account, usage rows and
            sign-in rows. The extension keeps no copy of your images, so removing
            it removes everything on your side. See the{' '}
            <Link href="/uninstall" className="underline underline-offset-4">
              uninstall page
            </Link>
            .
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Contact
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Use the{' '}
            <Link href="/feedback" className="underline underline-offset-4">
              feedback page
            </Link>{' '}
            for any question about this policy.
          </p>
        </section>
      </div>
    </main>
  );
}
