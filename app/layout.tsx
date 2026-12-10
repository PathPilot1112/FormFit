import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FormFit — Editorial Exam Photo Checker',
  description: 'Check pixel dimensions and file size against official exam requirements, then compress locally in one click.',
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
      </head>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}