import type { Metadata } from 'next';
import Link from 'next/link';
import FeedbackForm from '@/components/FeedbackForm';

export const metadata: Metadata = {
  title: 'Feedback',
  description: 'Tell the FormFit team about a bug, an idea or a billing question.',
};

export default function FeedbackPage() {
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
          <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-surface text-balance">
            Send feedback.
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            A bug, a missing exam, a price question or an idea: write it here.
            Every message goes to the admin page. You do not need an account to
            send one.
          </p>
        </div>

        <div className="bg-light-surface-container-low rounded-sm p-6 md:p-8">
          <FeedbackForm />
        </div>

        <p className="font-body text-label-sm text-light-on-surface-variant">
          We do not share your message. Read the{' '}
          <Link href="/privacy" className="underline underline-offset-4">
            privacy policy
          </Link>{' '}
          for details.
        </p>
      </div>
    </main>
  );
}
