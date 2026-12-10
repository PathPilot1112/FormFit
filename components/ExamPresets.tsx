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
  getCategory,
  presetCount,
  presetsForExam,
  statusLegend,
  statusMeta,
  type ExamPreset,
} from '@/lib/exam-presets';

function PresetCard({
  preset,
  exam,
}: {
  preset: ExamPreset;
  exam: string;
}) {
  const status = statusMeta[preset.verification.status];
  const sizeDetail = describeFileSizeDetail(preset);
  const isLive = preset.captureMode === 'live';

  return (
    <article className="bg-light-surface-container-low p-6 rounded-sm flex flex-col justify-between gap-5 h-full">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-primary">
              {docTypeLabels[preset.docType] ?? preset.docType}
            </span>
            <h3 className="font-title text-title-lg text-light-on-surface">
              {exam}
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0 ${status.badge}`}
            title={statusLegend[preset.verification.status]}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
            <span className="font-label text-label-sm">{status.label}</span>
          </span>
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

      <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
        {preset.verification.notes ? (
          <p className="font-body text-label-sm text-light-on-surface-variant text-pretty">
            {preset.verification.notes}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Checked {preset.verification.lastChecked}
          </span>
          {preset.verification.sources.length ? (
            <a
              href={preset.verification.sources[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-sm text-light-primary underline underline-offset-2 hover:text-light-primary-container"
            >
              {preset.verification.sources.length} source
              {preset.verification.sources.length > 1 ? 's' : ''}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default function ExamPresets() {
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
              Every preset below is mapped from the FormFit requirements dataset:
              dimensions, file size, format, capture mode and how well each number
              is sourced.
            </p>
          </div>

          <div className="flex flex-col gap-2 lg:items-end">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {presetCount()} presets · {examCount()} exams · {categories.length}{' '}
              categories
            </span>
            <div className="flex flex-wrap gap-2">
              {(
                Object.keys(statusMeta) as Array<
                  keyof typeof statusMeta
                >
              ).map((key) => (
                <span
                  key={key}
                  title={statusLegend[key]}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${statusMeta[key].badge}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${statusMeta[key].dot}`}
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm">
                    {statusMeta[key].label}
                  </span>
                </span>
              ))}
            </div>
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
            <PresetCard key={preset.id} preset={preset} exam={activeExam} />
          ))}
        </div>

        <p className="font-body text-label-sm text-light-on-surface-variant max-w-3xl text-pretty">
          All cards are generated from{' '}
          <code className="font-mono text-[11px] bg-light-surface-container px-1.5 py-0.5 rounded-sm">
            data/exam-presets.json
          </code>
          . Status reflects public coaching and news sources checked on the date
          shown. No preset is marked verified against an official notice yet, so
          confirm the final numbers on the official portal before you submit.
        </p>
      </div>
    </section>
  );
}
