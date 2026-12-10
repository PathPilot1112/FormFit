const steps = [
  {
    label: 'Step One',
    title: 'Pick your exam portal',
    description: 'Choose from Indian and global exam presets, or enter any custom pixel and KB rule.',
  },
  {
    label: 'Step Two',
    title: 'Run an instant check',
    description: 'Drop your photo into the extension to verify dimensions, aspect ratio, format, and file size.',
  },
  {
    label: 'Step Three',
    title: 'Compress locally to fit',
    description: 'Shrink oversized JPEGs right inside Chrome to hit your exact KB target in one click.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="w-full bg-light-surface-container-low py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col gap-10">
        <div className="max-w-2xl flex flex-col gap-3">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Three steps before you submit.
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Built to stop portal upload rejections without sending your ID photo to third-party servers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {steps.map((step, index) => (
            <article key={index} className="bg-light-surface-container-lowest p-6 rounded-sm flex flex-col gap-3 h-full">
              <span className="font-label text-label-sm text-light-primary">{step.label}</span>
              <h3 className="font-title text-title-lg text-light-on-surface">{step.title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}