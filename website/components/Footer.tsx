export default function Footer() {
  return (
    <footer className="w-full bg-dark-surface-container-lowest text-dark-on-surface py-8">
      <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
        <span className="font-title text-title-md text-light-on-primary">FormFit</span>
        <div className="flex flex-wrap items-center gap-6">
          <a href="#how-it-works" className="font-body text-body-md text-dark-on-surface-variant hover:text-light-on-primary transition-colors duration-state-change ease-state-change">
            How it works
          </a>
          <a href="#exam-presets" className="font-body text-body-md text-dark-on-surface-variant hover:text-light-on-primary transition-colors duration-state-change ease-state-change">
            Exam presets
          </a>
          <span className="font-body text-body-md text-dark-on-surface-variant">100% Local Chrome Extension</span>
        </div>
      </div>
    </footer>
  );
}