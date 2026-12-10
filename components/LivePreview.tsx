'use client';

import { useState } from 'react';
import {
  describeDimensions,
  describeFileSize,
  describeFormat,
  getPreset,
  type ExamPreset,
} from '@/lib/exam-presets';

interface SamplePreset {
  key: string;
  exam: string;
  docType: string;
  label: string;
  rawKb: number;
  preset: ExamPreset;
}

const samplePresets: SamplePreset[] = [
  {
    key: 'ssc-signature',
    exam: 'SSC CGL',
    docType: 'signature',
    label: 'SSC CGL · Signature',
    rawKb: 38,
  },
  {
    key: 'upsc-photo',
    exam: 'UPSC CSE',
    docType: 'photo',
    label: 'UPSC CSE · Photo',
    rawKb: 412,
  },
  {
    key: 'bank-photo',
    exam: 'IBPS PO',
    docType: 'photo',
    label: 'IBPS PO · Photo',
    rawKb: 184,
  },
]
  .map((sample) => {
    const preset = getPreset(sample.exam, sample.docType);
    return preset ? { ...sample, preset } : null;
  })
  .filter((sample): sample is SamplePreset => sample !== null);

function compressedTarget(preset: ExamPreset): number | null {
  const min = preset.fileSize?.minKB ?? 0;
  const max = preset.fileSize?.maxKB;
  if (max == null) return null;
  return Math.max(min, Math.round(max * 0.84));
}

export default function LivePreview() {
  const [activeKey, setActiveKey] = useState(samplePresets[0]?.key ?? '');
  const [compressed, setCompressed] = useState(false);

  const sample =
    samplePresets.find((item) => item.key === activeKey) ?? samplePresets[0];

  if (!sample) {
    return null;
  }

  const { preset } = sample;
  const targetKb = compressedTarget(preset);
  const targetSize = describeFileSize(preset);
  const dimensions = describeDimensions(preset);
  const format = describeFormat(preset);

  return (
    <section id="live-preview" className="w-full bg-light-surface py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            See a photo check in action.
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            These are live checks against the mapped preset data. Switch exam
            rules to see how FormFit flags oversized files and compresses them
            inside your browser tab.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-light-surface-container-low p-6 md:p-8 rounded-sm flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Sample File
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  passport_photo_2026.jpg
                </h3>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  {format} · {preset.docType.replace(/-/g, ' ')}
                </span>
              </div>
              <span
                role="status"
                aria-live="polite"
                className={`inline-flex items-center px-3 py-1 rounded-full ${
                  compressed
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-error-container text-light-on-error-container'
                }`}
              >
                <span className="font-label text-label-sm">
                  {compressed
                    ? 'Ready to upload'
                    : `Too large — ${sample.rawKb} KB`}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Sample exam preset">
              {samplePresets.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveKey(item.key);
                    setCompressed(false);
                  }}
                  className={`px-4 py-2.5 rounded-sm font-label text-label-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                    item.key === sample.key
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-high'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-light-surface-container-lowest p-4 rounded-sm flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Target Size
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {targetSize}
                </span>
              </div>
              <div className="bg-light-surface-container-lowest p-4 rounded-sm flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Dimensions
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {dimensions}
                </span>
              </div>
              <div className="bg-light-surface-container-lowest p-4 rounded-sm flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Your File
                </span>
                <span
                  className={`font-mono text-mono-md tabular-nums ${
                    compressed ? 'text-success' : 'text-light-error'
                  }`}
                >
                  {compressed && targetKb != null
                    ? `${targetKb} KB`
                    : `${sample.rawKb} KB`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCompressed(!compressed)}
              className="w-full bg-light-primary text-light-on-primary hover:bg-light-primary-container py-4 px-6 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span>
                {compressed
                  ? 'Reset sample photo'
                  : targetKb != null
                    ? `Compress to ${targetKb} KB`
                    : 'No size rule to compress'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
