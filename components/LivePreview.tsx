'use client';

import { useState } from 'react';

type PresetKey = 'ssc' | 'upsc' | 'gre';

interface PresetData {
  targetKb: string;
  dimensions: string;
  rawKb: string;
  compressedKb: string;
}

const presetData: Record<PresetKey, PresetData> = {
  ssc: {
    targetKb: '20–50 KB',
    dimensions: '413 × 531 px',
    rawKb: '184 KB',
    compressedKb: '42 KB',
  },
  upsc: {
    targetKb: '20–300 KB',
    dimensions: '350 × 350 px',
    rawKb: '412 KB',
    compressedKb: '148 KB',
  },
  gre: {
    targetKb: 'Under 500 KB',
    dimensions: '240 × 320 px',
    rawKb: '620 KB',
    compressedKb: '210 KB',
  },
};

const presets: { key: PresetKey; label: string }[] = [
  { key: 'ssc', label: 'SSC CGL' },
  { key: 'upsc', label: 'UPSC CSE' },
  { key: 'gre', label: 'GRE (ETS)' },
];

export default function LivePreview() {
  const [preset, setPreset] = useState<PresetKey>('ssc');
  const [compressed, setCompressed] = useState(false);
  const data = presetData[preset];

  return (
    <section id="live-preview" className="w-full bg-light-surface py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            See a photo check in action.
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Switch between exam rules to see how FormFit flags oversized files and compresses them inside your browser tab.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-light-surface-container-low p-6 md:p-8 rounded-sm flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-sm text-light-on-surface-variant">Sample File</span>
                <h3 className="font-title text-title-lg text-light-on-surface">passport_photo_2026.jpg</h3>
              </div>
              <span
                role="status"
                className={`inline-flex items-center px-3 py-1 rounded-full ${
                  compressed
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-error-container text-light-on-error-container'
                }`}
              >
                <span className="font-label text-label-sm">
                  {compressed ? 'Ready to upload' : `Too large — ${data.rawKb}`}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Sample exam preset">
              {presets.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => {
                    setPreset(p.key);
                    setCompressed(false);
                  }}
                  className={`preview-preset-btn px-4 py-2.5 rounded-sm font-label text-label-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                    preset === p.key
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-high'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-light-surface-container-lowest p-4 rounded-sm flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Target Size</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{data.targetKb}</span>
              </div>
              <div className="bg-light-surface-container-lowest p-4 rounded-sm flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Dimensions</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{data.dimensions}</span>
              </div>
              <div className="bg-light-surface-container-lowest p-4 rounded-sm flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Your File</span>
                <span
                  className={`font-mono text-mono-md tabular-nums ${
                    compressed ? 'text-success' : 'text-light-error'
                  }`}
                >
                  {compressed ? data.compressedKb : data.rawKb}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCompressed(!compressed)}
              className="w-full bg-light-primary text-light-on-primary hover:bg-light-primary-container py-4 px-6 rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span>
                {compressed ? 'Reset sample photo' : `Compress to ${data.compressedKb}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}