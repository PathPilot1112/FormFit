import rawData from '@/data/exam-presets.json';

export type VerificationStatus =
  | 'cross_checked'
  | 'disputed'
  | 'unverified'
  | 'verified';

export interface PresetDimensions {
  mode?: string;
  width?: number;
  height?: number;
  unit?: string;
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  suggestedPx?: { width: number; height: number };
  physical?: { width: number; height: number; unit: string };
  alternatives?: { width: number; height: number; unit: string }[];
  options?: { width: number; height: number; unit: string; dpi?: number }[];
  aspectHeightToWidthMin?: number;
  aspectHeightToWidthMax?: number;
  note?: string;
}

export interface PresetFileSize {
  minKB?: number | null;
  maxKB?: number | null;
  alternativeMaxKB?: number;
  alternativeRange?: { minKB: number; maxKB: number };
  note?: string;
}

export interface PresetVerification {
  status: VerificationStatus;
  lastChecked: string;
  lastVerified: string | null;
  sources: string[];
  notes?: string;
}

export interface ExamPreset {
  id: string;
  appliesTo: string[];
  category: string;
  country: string;
  docType: string;
  captureMode: 'upload' | 'live';
  format: string[];
  dimensions: PresetDimensions | null;
  fileSize: PresetFileSize | null;
  background: string | null;
  dpi: number | null;
  rules: string[];
  verification: PresetVerification;
}

export interface ExamCategory {
  id: string;
  label: string;
  exams: string[];
}

interface ExamData {
  schemaVersion: number;
  generatedOn: string;
  statusLegend: Record<VerificationStatus, string>;
  categories: ExamCategory[];
  docTypes: string[];
  presets: ExamPreset[];
}

const data = rawData as unknown as ExamData;

export const schemaVersion = data.schemaVersion;
export const generatedOn = data.generatedOn;
export const statusLegend = data.statusLegend;
export const docTypes = data.docTypes;

export const presets = data.presets;
export const categories = data.categories;

/** The four exams a Free account can use. Pro opens every preset. */
export const freeExams = ['SSC CGL', 'UPSC CSE', 'NEET UG', 'JEE Main'];

export function isFreeExam(exam: string): boolean {
  return freeExams.includes(exam);
}

export const docTypeLabels: Record<string, string> = {
  photo: 'Photo',
  'postcard-photo': 'Postcard photo',
  signature: 'Signature',
  'thumb-impression': 'Thumb impression',
  'handwritten-declaration': 'Handwritten declaration',
};

export const statusMeta: Record<
  VerificationStatus,
  { label: string; badge: string; dot: string }
> = {
  verified: {
    label: 'Verified',
    badge: 'bg-success-container text-on-success-container',
    dot: 'bg-success',
  },
  cross_checked: {
    label: 'Cross-checked',
    badge: 'bg-light-secondary-container text-light-on-secondary-container',
    dot: 'bg-light-primary',
  },
  disputed: {
    label: 'Disputed',
    badge: 'bg-light-tertiary-container text-light-on-tertiary-container',
    dot: 'bg-light-tertiary',
  },
  unverified: {
    label: 'Unverified',
    badge: 'bg-light-surface-container-high text-light-on-surface-variant',
    dot: 'bg-light-outline',
  },
};

export const formatLabels: Record<string, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
};

export function getCategory(id: string): ExamCategory | undefined {
  return categories.find((category) => category.id === id);
}

export function presetsForExam(exam: string): ExamPreset[] {
  return presets.filter((preset) => preset.appliesTo.includes(exam));
}

export function presetsForCategory(categoryId: string): ExamPreset[] {
  return presets.filter((preset) => preset.category === categoryId);
}

export function getPreset(exam: string, docType: string): ExamPreset | undefined {
  return presets.find(
    (preset) => preset.appliesTo.includes(exam) && preset.docType === docType,
  );
}

export function describeDimensions(preset: ExamPreset): string {
  if (preset.captureMode === 'live' || !preset.dimensions) {
    return 'Captured live — no upload';
  }

  const dims = preset.dimensions;

  switch (dims.mode) {
    case 'approx':
    case 'preferred': {
      const base = `${dims.width} × ${dims.height} ${dims.unit}`;
      if (dims.suggestedPx) {
        return `${base} (≈ ${dims.suggestedPx.width} × ${dims.suggestedPx.height} px)`;
      }
      if (dims.physical) {
        return `${base} (${dims.physical.width} × ${dims.physical.height} ${dims.physical.unit})`;
      }
      return base;
    }
    case 'range': {
      const width = `${dims.minWidth ?? '?'}–${dims.maxWidth ?? '?'} px wide`;
      if (dims.minHeight != null && dims.maxHeight != null) {
        return `${width}, ${dims.minHeight}–${dims.maxHeight} px tall`;
      }
      return width;
    }
    case 'min':
      return `min ${dims.width} × ${dims.height} ${dims.unit ?? 'px'}`;
    case 'aspectRange':
      return `height : width between ${dims.aspectHeightToWidthMin}:1 and ${dims.aspectHeightToWidthMax}:1`;
    case 'disputed':
      return (
        dims.options
          ?.map((option) => `${option.width} × ${option.height} ${option.unit}`)
          .join(' or ') ?? 'Disputed'
      );
    case 'unspecified':
      return dims.note ?? 'Not specified';
    default:
      return dims.note ?? 'Not specified';
  }
}

export function describeFileSize(preset: ExamPreset): string {
  if (preset.captureMode === 'live') {
    return 'Captured live';
  }

  const size = preset.fileSize;
  if (!size) {
    return 'No size rule';
  }

  const { minKB, maxKB } = size;
  if (minKB != null && maxKB != null) {
    return `${minKB}–${maxKB} KB`;
  }
  if (maxKB != null) {
    return `up to ${maxKB} KB`;
  }
  if (minKB != null) {
    return `at least ${minKB} KB`;
  }
  return size.note ?? 'No size rule';
}

export function describeFileSizeDetail(preset: ExamPreset): string | null {
  const size = preset.fileSize;
  if (!size) return null;

  const details: string[] = [];
  if (size.alternativeMaxKB != null) {
    details.push(`some sources: up to ${size.alternativeMaxKB} KB`);
  }
  if (size.alternativeRange) {
    details.push(
      `some sources: ${size.alternativeRange.minKB}–${size.alternativeRange.maxKB} KB`,
    );
  }
  if (size.note) {
    details.push(size.note);
  }
  return details.length ? details.join(' · ') : null;
}

export function describeFormat(preset: ExamPreset): string {
  if (!preset.format.length) {
    return preset.captureMode === 'live' ? 'N/A' : 'Not specified';
  }
  return preset.format
    .map((format) => formatLabels[format] ?? format)
    .join(' / ');
}

export function presetCount(): number {
  return presets.length;
}

export function examCount(): number {
  const exams = new Set<string>();
  categories.forEach((category) =>
    category.exams.forEach((exam) => exams.add(exam)),
  );
  return exams.size;
}
