'use client';

export default function CTA() {
  const handleInstall = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const span = btn.querySelector('span');
    if (!span) return;
    const original = span.textContent;
    if (original?.includes('Opening')) return;
    if (span) span.textContent = 'Opening Chrome Web Store...';
    setTimeout(() => {
      if (span) span.textContent = original || '';
    }, 2200);
  };

  return (
    <section className="w-full bg-dark-surface text-dark-on-surface py-16 md:py-20">
      <div className="max-w-4xl mx-auto px-6 flex flex-col items-center text-center gap-6">
        <h2 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-primary text-balance">
          Ready for your next exam form?
        </h2>
        <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
          Install FormFit once and verify every photo or signature upload directly in Chrome.
        </p>
        <button
          type="button"
          onClick={handleInstall}
          className="inline-flex items-center justify-center bg-light-surface-container-lowest text-light-on-surface hover:bg-light-secondary-container px-10 py-4 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span>Add FormFit to Chrome — Free</span>
        </button>
      </div>
    </section>
  );
}