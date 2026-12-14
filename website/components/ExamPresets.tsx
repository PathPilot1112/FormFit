'use client';

import { useState } from 'react';
import {
  categories,
  describeDimensions,
  describeFileSize,
  describeFileSizeDetail,
  describeFormat,
  docTypeLabels,
  examCount,
  freeExams,
  getCategory,
  isFreeExam,
  presetCount,
  presetsForExam,
  type ExamPreset,
} from '@/lib/exam-presets';
import { useAuth } from '@/lib/auth-context';

function PresetCard({
  preset,
  exam,
  locked,
}: {
  preset: ExamPreset;
  exam: string;
  locked: boolean;
}) {
  const sizeDetail = describeFileSizeDetail(preset);
  const isLive = preset.captureMode === 'live';

  return (
    <article className="bg-light-surface-container-low p-6 rounded-sm flex flex-col justify-between gap-5 h-full relative overflow-hidden">
      <div
        className={`flex flex-col gap-4 ${locked ? 'blur-[4px] select-none' : ''}`}
        aria-hidden={locked}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-primary">
              {docTypeLabels[preset.docType] ?? preset.docType}
            </span>
            <h3 className="font-title text-title-lg text-light-on-surface">
              {exam}
            </h3>
          </div>
        </div>

        {isLive ? (
          <div className="bg-light-surface-container-lowest p-4 rounded-sm flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Capture mode
            </span>
            <span className="font-mono text-mono-md text-light-primary">
              Live camera — nothing to resize
            </span>
          </div>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-light-surface-container-lowest p-3 rounded-sm flex flex-col gap-1">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Dimensions
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {describeDimensions(preset)}
              </dd>
            </div>
            <div className="bg-light-surface-container-lowest p-3 rounded-sm flex flex-col gap-1">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                File size
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {describeFileSize(preset)}
              </dd>
              {sizeDetail ? (
                <dd className="font-body text-label-sm text-light-on-surface-variant">
                  {sizeDetail}
                </dd>
              ) : null}
            </div>
            <div className="bg-light-surface-container-lowest p-3 rounded-sm flex flex-col gap-1">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Format
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface">
                {describeFormat(preset)}
              </dd>
            </div>
            <div className="bg-light-surface-container-lowest p-3 rounded-sm flex flex-col gap-1">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Background
              </dt>
              <dd className="font-mono text-mono-md text-light-on-surface capitalize">
                {preset.background ?? 'Not specified'}
              </dd>
            </div>
          </dl>
        )}

        {preset.dimensions?.note ? (
          <p className="bg-light-tertiary-container text-light-on-tertiary-container px-3 py-2 rounded-sm font-body text-label-sm text-pretty">
            <span className="font-label">Important: </span>
            {preset.dimensions.note}
          </p>
        ) : null}

        {preset.rules.length ? (
          <ul className="flex flex-col gap-2">
            {preset.rules.map((rule) => (
              <li
                key={rule}
                className="flex gap-2 font-body text-body-md text-light-on-surface-variant"
              >
                <span
                  className="mt-2 w-1 h-1 rounded-full bg-light-outline shrink-0"
                  aria-hidden="true"
                />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {locked ? (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-light-surface-container-low/60 px-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent text-on-accent px-3 py-1 font-label text-label-sm">
            Pro preset
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            {exam} opens on Pro
          </p>
          <a
            href="/#pricing"
            className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-5 py-2.5 rounded-full font-label text-label-sm transition-colors"
          >
            See pricing
          </a>
        </div>
      ) : null}
    </article>
  );
}

export default function ExamPresets() {
  const { plan } = useAuth();
  const isPro = plan?.code === 'pro' || plan?.code === 'pro_yearly';
  const [categoryId, setCategoryId] = useState(categories[0].id);
  const [examByCategory, setExamByCategory] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        categories.map((category) => [category.id, category.exams[0]]),
      ),
  );

  const category = getCategory(categoryId) ?? categories[0];
  const activeExam = examByCategory[category.id] ?? category.exams[0];
  const activePresets = presetsForExam(activeExam);

  return (
    <section id="exam-presets" className="w-full bg-light-surface py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              Built-in exam requirements
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Dimensions, file size, format and capture mode for exam forms in
              India and abroad. Free accounts open {freeExams.join(', ')}. Pro
              opens every exam.
            </p>
          </div>

          <div className="flex flex-col gap-2 lg:items-end">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {presetCount()} presets · {examCount()} exams · {categories.length}{' '}
              categories
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div
            role="tablist"
            aria-label="Exam categories"
            className="flex flex-wrap gap-2"
          >
            {categories.map((item) => {
              const selected = item.id === category.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCategoryId(item.id)}
                  className={`shrink-0 px-4 py-2.5 rounded-full font-label text-label-lg transition-colors duration-tab-switch ease-tab-switch cursor-pointer ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div
            role="tablist"
            aria-label={`${category.label} exams`}
            className="flex flex-wrap gap-2"
          >
            {category.exams.map((exam) => {
              const selected = exam === activeExam;
              const count = presetsForExam(exam).length;
              return (
                <button
                  key={exam}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() =>
                    setExamByCategory((current) => ({
                      ...current,
                      [category.id]: exam,
                    }))
                  }
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-sm font-label text-label-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface'
                  }`}
                >
                  {exam}
                  <span
                    className={`font-mono text-[11px] ${
                      selected
                        ? 'text-light-on-secondary-container'
                        : 'text-light-outline'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {activePresets.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              exam={activeExam}
              locked={!isPro && !isFreeExam(activeExam)}
            />
          ))}
        </div>

        <p className="font-body text-label-sm text-light-on-surface-variant max-w-3xl text-pretty">
          Exam rules can change. Confirm the final numbers on the official exam
          portal before you submit your form.
        </p>
      </div>
    </section>
  );
}
