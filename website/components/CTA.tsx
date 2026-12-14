'use client';

import InstallButtons from '@/components/InstallButtons';

export default function CTA() {
  return (
    <section className="w-full bg-dark-surface text-dark-on-surface py-16 md:py-20">
      <div className="max-w-4xl mx-auto px-6 flex flex-col items-center text-center gap-6">
        <h2 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-primary text-balance">
          Ready for your next exam form?
        </h2>
        <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
          Install FormFit once and verify every photo or signature upload directly in your browser.
        </p>
        <InstallButtons size="lg" />
      </div>
    </section>
  );
}
