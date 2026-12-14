import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth-context';
import AnalyticsProvider from '@/components/AnalyticsProvider';
import './globals.css';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://formfit-coral.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'FormFit — Exam Photo and Signature Checker',
    template: '%s · FormFit',
  },
  description:
    'Check pixel dimensions and file size against exam rules, right inside your browser tab. Your photos stay on your computer.',
  applicationName: 'FormFit',
  keywords: [
    'exam photo resize',
    'signature compress',
    'SSC photo size',
    'UPSC photo size',
    'browser extension',
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'FormFit',
    url: '/',
    title: 'FormFit — Exam Photo and Signature Checker',
    description:
      'Check pixel dimensions and file size against exam rules in your browser. No uploads.',
    images: ['/formfit-mark-128.png'],
  },
  twitter: {
    card: 'summary',
    title: 'FormFit — Exam Photo and Signature Checker',
    description:
      'Check pixel dimensions and file size against exam rules in your browser. No uploads.',
    images: ['/formfit-mark-128.png'],
  },
  icons: {
    icon: '/formfit-mark-32.png',
    apple: '/formfit-mark-128.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=JetBrains+Mono:wght@500&family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <AnalyticsProvider>{children}</AnalyticsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
