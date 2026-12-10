'use client';

export default function Hero() {
  const examBadges = [
    'UPSC CSE',
    'SSC CGL',
    'NEET UG',
    'GRE (ETS)',
    'IELTS',
    'DS-160 VISA',
  ];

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
    <section className="relative w-full min-h-[760px] bg-dark-surface text-light-on-primary flex flex-col justify-between overflow-hidden">
      <img
        src="https://lh3.googleusercontent.com/aida/ALJJyrCSeHxifGdLHIoS5aDNSGNyXK7ms8CKqPBLj4xOBGk4h45U5r4w-cwEI_yiPvk67GXpvEK9uh5F1I1oliPgk6b322orLYgNNR59d50h9YEmfAwmgTYTLfcZbi4ZAuOBiNihGCWoSJP-VZQXOshJCG_ECbo_VZke-A43suRIfHUa6YIaoi84kznaSSdhyHEc5kPPXmkH6jz4mQRc7WpPlQ79q7IQWj2URJGI0vgzv1-NjO_XPDi08NSnZgjMFJk"
        alt="Misty mountain ridges at twilight"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-dark-surface/55" />

      <header className="relative z-10 w-full">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-8">
            <a href="#top" className="font-headline text-headline-md text-light-on-primary">
              FormFit
            </a>
            <nav aria-label="Primary navigation" className="hidden sm:flex items-center gap-6">
              <a
                href="#how-it-works"
                className="font-label text-label-lg text-light-on-primary hover:text-light-secondary-container transition-colors duration-state-change ease-state-change py-2"
              >
                How it works
              </a>
              <a
                href="#exam-presets"
                className="font-label text-label-lg text-light-on-primary hover:text-light-secondary-container transition-colors duration-state-change ease-state-change py-2"
              >
                Exam presets
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#live-preview"
              className="hidden md:inline-block font-label text-label-lg text-light-on-primary hover:text-light-secondary-container transition-colors duration-state-change ease-state-change py-2"
            >
              Try sample
            </a>
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center justify-center bg-light-surface-container-lowest text-light-on-surface hover:bg-light-secondary-container px-6 py-2.5 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span>Add to Chrome</span>
            </button>
          </div>
        </div>
      </header>

      <div id="top" className="relative z-10 max-w-4xl mx-auto px-6 py-16 flex flex-col items-center text-center gap-6">
        <span role="status" className="inline-flex items-center bg-dark-surface/65 text-dark-on-surface px-4 py-1.5 rounded-full">
          <span className="font-label text-label-sm tracking-wider uppercase">Chrome Extension for Exam Portals</span>
        </span>

        <h1 className="font-editorial text-editorial-lg-mobile md:text-editorial-lg text-light-on-primary text-balance">
          Photos that fit every exam. Zero server uploads.
        </h1>

        <p className="font-body text-body-lg text-light-on-primary max-w-xl text-pretty">
          Check pixel dimensions and file size against official exam requirements, then compress locally in one click.
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex items-center justify-center bg-light-surface-container-lowest text-light-on-surface hover:bg-light-secondary-container px-9 py-4 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span>Add to Chrome — Free</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 w-full pb-10 pt-4">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap items-center justify-center gap-8 md:gap-14">
          {examBadges.map((badge) => (
            <span key={badge} className="font-title text-title-md text-light-on-primary/85 tracking-wide">
              {badge}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}