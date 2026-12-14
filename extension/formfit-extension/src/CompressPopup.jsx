import { useEffect, useState } from 'react';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
// The same preset data that the website uses.
import presetData from './data/exam-presets.json';
import AuthPanel from './AuthPanel';
import { API_URL, supabase } from './lib/supabase';
import { checkUsage, recordUsage } from './lib/usage';

// ---------------------------------------------------------------------------
// Small helpers. Each one does only one job so it is easy to follow.
// ---------------------------------------------------------------------------

// A flat list of every exam name from the JSON.
const exams = presetData.categories.flatMap((category) => category.exams);

// The same four exams the Free plan shows on the website.
const FREE_EXAMS = ['SSC CGL', 'UPSC CSE', 'NEET UG', 'JEE Main'];

// Where to sign in when the popup cannot keep the session.
const WEBSITE_SIGN_IN = API_URL ? `${API_URL}/signin` : '';

// The two document types people upload most often.
const imageTypes = [
  { value: 'photo', label: 'Profile photo' },
  { value: 'signature', label: 'Signature' },
];

// Find the preset for the selected exam and image type.
function findPreset(exam, docType) {
  return presetData.presets.find(
    (preset) => preset.appliesTo.includes(exam) && preset.docType === docType,
  );
}

// Convert a physical size (cm, mm, inch) into pixels at 300 DPI.
function toPixels(value, unit) {
  if (unit === 'cm') return Math.round((value / 2.54) * 300);
  if (unit === 'mm') return Math.round((value / 25.4) * 300);
  if (unit === 'in') return Math.round(value * 300);
  return Math.round(value); // already in pixels
}

// If the JSON does not list a pixel size, use a sensible standard size.
const fallbackSizes = {
  photo: { width: 200, height: 230 },
  'postcard-photo': { width: 400, height: 600 },
  signature: { width: 140, height: 60 },
  'thumb-impression': { width: 240, height: 240 },
  'handwritten-declaration': { width: 800, height: 400 },
};

// Read the preset dimensions and return the pixel size we should crop to.
function getTargetSize(preset) {
  const dims = preset?.dimensions;
  const fallback = fallbackSizes[preset?.docType] ?? fallbackSizes.photo;

  // No dimensions at all (for example a live-capture photo).
  if (!dims) return { ...fallback, fallback: true };

  // Some presets already give the exact pixel size.
  if (dims.suggestedPx) {
    return { width: dims.suggestedPx.width, height: dims.suggestedPx.height };
  }

  // Simple width + height (px, cm, mm or inch).
  if (dims.width && dims.height) {
    return {
      width: toPixels(dims.width, dims.unit),
      height: toPixels(dims.height, dims.unit),
    };
  }

  // Range presets (like GATE photo) use the largest allowed size.
  if (dims.maxWidth && dims.maxHeight) {
    return { width: dims.maxWidth, height: dims.maxHeight };
  }

  // A width range without a height (like UPSC signature). Keep the width
  // and keep the standard aspect ratio for this document type.
  if (dims.maxWidth || dims.minWidth) {
    const width = dims.maxWidth ?? dims.minWidth;
    return {
      width,
      height: Math.round(width * (fallback.height / fallback.width)),
      fallback: true,
    };
  }

  // Disputed presets list options. Use the first one.
  if (dims.options && dims.options[0]) {
    const option = dims.options[0];
    return {
      width: toPixels(option.width, option.unit),
      height: toPixels(option.height, option.unit),
    };
  }

  // Aspect-ratio presets (like GATE signature). The note says height : width
  // is 1 : R, so width = R × height. We pick the middle ratio.
  if (dims.aspectHeightToWidthMin && dims.aspectHeightToWidthMax) {
    const ratio =
      (dims.aspectHeightToWidthMin + dims.aspectHeightToWidthMax) / 2;
    return { width: Math.round(ratio * 100), height: 100 };
  }

  // Anything else (for example "unspecified") falls back to a standard size.
  return { ...fallback, fallback: true };
}

// Text for the file-size rule (for example "20–50 KB").
function describeSize(preset) {
  const size = preset?.fileSize;
  if (!size) return 'No size limit';
  if (size.minKB != null && size.maxKB != null) {
    return `${size.minKB}–${size.maxKB} KB`;
  }
  if (size.maxKB != null) return `up to ${size.maxKB} KB`;
  if (size.minKB != null) return `at least ${size.minKB} KB`;
  return 'No size limit';
}

// Text for the pixel dimensions.
function describeDimensions(preset, target) {
  if (!target) return 'Not specified';
  const dims = preset.dimensions;
  let text = `${target.width} × ${target.height} px`;
  if (dims?.width && dims?.height && dims.unit !== 'px') {
    text += ` (${dims.width} × ${dims.height} ${dims.unit})`;
  }
  if (target.fallback) text += ' (default)';
  return text;
}

// Check whether a file size (in KB) is inside the preset's allowed range.
function isWithinSize(kb, fileSize) {
  if (!fileSize) return true;
  if (fileSize.minKB != null && kb < fileSize.minKB) return false;
  if (fileSize.maxKB != null && kb > fileSize.maxKB) return false;
  return true;
}

// Short label for a MIME type, for example "image/jpeg" -> "JPG".
function describeType(type) {
  if (type === 'image/jpeg') return 'JPG';
  if (type === 'image/png') return 'PNG';
  if (type === 'image/webp') return 'WEBP';
  return type || 'unknown';
}

// Draw the selected part of the photo onto a new canvas at the exact size.
function cropToCanvas(imageUrl, area, width, height) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext('2d');
      // White background keeps JPEGs clean for signatures.
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);

      context.drawImage(
        image,
        area.x,
        area.y,
        area.width,
        area.height,
        0,
        0,
        width,
        height,
      );
      resolve(canvas);
    };
    image.src = imageUrl;
  });
}

// Lower or raise the JPEG quality until the file fits inside the KB window.
function compressCanvas(canvas, minBytes, maxBytes) {
  return new Promise((resolve) => {
    let quality = 0.92;
    let best = null;

    const tryEncode = () => {
      canvas.toBlob(
        (blob) => {
          // Remember the closest file in case nothing fits perfectly.
          if (!best || Math.abs(blob.size - maxBytes) < Math.abs(best.size - maxBytes)) {
            best = blob;
          }

          // A file inside the allowed window is the ideal result.
          if (blob.size >= minBytes && blob.size <= maxBytes) {
            resolve(blob);
            return;
          }

          // Too big: lower the quality.
          if (blob.size > maxBytes && quality > 0.4) {
            quality -= 0.08;
            tryEncode();
            return;
          }

          // Too small: raise the quality (up to 1.0).
          if (blob.size < minBytes && quality < 1) {
            quality = Math.min(1, quality + 0.04);
            tryEncode();
            return;
          }

          resolve(best);
        },
        'image/jpeg',
        quality,
      );
    };

    tryEncode();
  });
}

// ---------------------------------------------------------------------------
// The popup component.
// ---------------------------------------------------------------------------

export default function CompressPopup() {
  const [exam, setExam] = useState(
    exams.includes('SSC GD') ? 'SSC GD' : exams[0],
  );
  const [imageType, setImageType] = useState('photo');

  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  // Details of the uploaded file, used by the check panel.
  const [original, setOriginal] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState(null);

  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Login and free-try state.
  const [session, setSession] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  // Plan name and remaining uses, sent back by the website.
  const [usageInfo, setUsageInfo] = useState(null);

  // Read the plan as soon as the session is known. This records nothing.
  useEffect(() => {
    if (!session) {
      setUsageInfo(null);
      return;
    }
    let active = true;
    checkUsage(session, { exam })
      .then((info) => {
        if (active) setUsageInfo(info);
      })
      .catch(() => {
        // The next Optimise click reports the error.
      });
    return () => {
      active = false;
    };
  }, [session, exam]);

  // Follow the Supabase login session while the popup is open.
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        if (nextSession) setShowAuth(false);
      },
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // Free accounts see only the four free exams. Pro sees every exam.
  const isPro =
    usageInfo?.plan?.code === 'pro' || usageInfo?.plan?.code === 'pro_yearly';
  const visibleExams = isPro
    ? exams
    : exams.filter((name) => FREE_EXAMS.includes(name));

  // Keep the selection valid after the plan loads.
  useEffect(() => {
    if (visibleExams.length && !visibleExams.includes(exam)) {
      setExam(visibleExams[0]);
    }
  }, [visibleExams, exam]);

  // Work out the preset and target size for the current selection.
  const preset = findPreset(exam, imageType);
  const target = preset ? getTargetSize(preset) : null;

  // Compare the uploaded file with the preset rules.
  const checks =
    original && preset && target
      ? [
          {
            label: 'Dimensions',
            ok:
              original.width === target.width &&
              original.height === target.height,
            detail: `${original.width} × ${original.height} px → needs ${target.width} × ${target.height} px`,
          },
          {
            label: 'File size',
            ok: isWithinSize(original.sizeKB, preset.fileSize),
            detail: `${original.sizeKB.toFixed(1)} KB → needs ${describeSize(preset)}`,
          },
          {
            label: 'Format',
            ok: preset.format.length
              ? preset.format.includes(original.type)
              : true,
            detail: `${describeType(original.type)} → needs ${
              preset.format.length
                ? preset.format.map(describeType).join(' / ')
                : 'any'
            }`,
          },
        ]
      : [];

  // Remove the chosen image and any old result.
  function clearImage() {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setFile(null);
    setImageUrl(null);
    setOriginal(null);
    setCroppedArea(null);
    setResult(null);
    setError(null);
  }

  // Runs when the user picks a file.
  async function handleFile(event) {
    const nextFile = event.target.files?.[0];
    if (!nextFile) return;

    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setFile(nextFile);
    setImageUrl(URL.createObjectURL(nextFile));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedArea(null);
    setResult(null);
    setError(null);

    // Read the real width and height of the file for the check panel.
    try {
      const bitmap = await createImageBitmap(nextFile);
      setOriginal({
        width: bitmap.width,
        height: bitmap.height,
        sizeKB: nextFile.size / 1024,
        type: nextFile.type,
      });
      bitmap.close();
    } catch {
      setOriginal(null);
      setError('Could not read this file as an image.');
    }
  }

  // Crop the image, resize it to the preset size and compress it.
  async function handleCompress() {
    if (!imageUrl || !croppedArea || !target) {
      setError('Choose an image first.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // A signed-in account is always required.
      if (!session) {
        setShowAuth(true);
        setError('Sign in to use FormFit.');
        return;
      }

      // Ask the website if the plan still allows a check.
      const usage = await checkUsage(session, { exam });
      if (!usage.allowed) {
        setError(
          `Your ${usage.plan?.name ?? 'plan'} limit is used up. Upgrade on the website to continue.`,
        );
        return;
      }
      setUsageInfo(usage);

      const canvas = await cropToCanvas(
        imageUrl,
        croppedArea,
        target.width,
        target.height,
      );

      // Use the KB window from the JSON. Fall back to 0–500 KB.
      const minKB = preset.fileSize?.minKB ?? 0;
      const maxKB = preset.fileSize?.maxKB ?? 500;
      const blob = await compressCanvas(
        canvas,
        minKB * 1024,
        maxKB * 1024,
      );

      setResult({
        blob,
        url: URL.createObjectURL(blob),
        width: target.width,
        height: target.height,
      });

      // Count this use in the usage table.
      try {
        const counted = await recordUsage(session, { exam });
        setUsageInfo(counted);
      } catch {
        // The image is ready, so a failed count must not block the user.
      }
    } catch (err) {
      // An old login token sends the user back to the sign-in card.
      if (err instanceof Error && err.message === 'Sign in first.') {
        setShowAuth(true);
      }
      setError(
        err instanceof Error ? err.message : 'Could not compress this image.',
      );
    } finally {
      setLoading(false);
    }
  }

  // Save the finished image to the computer.
  function handleDownload() {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result.url;
    link.download = `${exam}-${imageType}.jpg`;
    link.click();
  }

  return (
    <div className="min-h-[380px] bg-paper font-body text-ink">
      {/* Header with the FormFit logo. */}
      <header className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
        <img src="/formfit-mark.png" alt="FormFit logo" className="h-9 w-9" />
        <div>
          <h1 className="font-display text-base font-bold leading-tight">
            FormFit
          </h1>
          <p className="text-xs text-white/70">
            Exam photo &amp; signature fitter
          </p>
        </div>
      </header>

      {/* Account / free-try status line. */}
      <div className="flex items-center justify-between border-b border-line bg-white px-4 py-2 text-xs">
        {session ? (
          <>
            <span className="max-w-[220px] truncate text-muted">
              {session.user.email}
              {usageInfo && !usageInfo.unconfigured && (
                <span className="ml-1 text-[10px] text-muted">
                  · {usageInfo.plan?.name ?? 'Free'}{' '}
                  {usageInfo.remaining === null
                    ? 'unlimited'
                    : `${usageInfo.remaining} left`}
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => supabase?.auth.signOut()}
              className="font-semibold text-brand"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <span className="text-muted">Sign in to use FormFit</span>
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="font-semibold text-brand"
            >
              Sign in
            </button>
          </>
        )}
      </div>

      {/* Login card, shown when the user needs to sign in. */}
      {showAuth && !session && (
        <AuthPanel onClose={() => setShowAuth(false)} />
      )}

      <main className="space-y-3 p-4">
        {!session ? (
          <section className="rounded-xl border border-line bg-white p-4 text-center">
            <h2 className="font-display text-sm font-semibold text-brand">
              Sign in to start
            </h2>
            <p className="mt-1 text-[11px] leading-snug text-muted">
              The image tools open after sign in. Free accounts get 3 checks in
              total.
            </p>
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="mt-3 w-full rounded-lg bg-brand py-2 text-xs font-semibold text-white hover:bg-brand-soft"
            >
              Sign in here
            </button>
            {WEBSITE_SIGN_IN ? (
              <a
                href={WEBSITE_SIGN_IN}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-[11px] font-semibold text-brand underline"
              >
                Sign in on the website
              </a>
            ) : null}
          </section>
        ) : (
          <>
        {/* Step 1: choose the exam and the document type. */}
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">
              Exam
            </span>
            <select
              value={exam}
              onChange={(event) => {
                setExam(event.target.value);
                clearImage();
              }}
              className="w-full rounded-lg border border-line bg-white px-2 py-2 text-sm outline-none focus:border-brand"
            >
              {visibleExams.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">
              Image type
            </span>
            <select
              value={imageType}
              onChange={(event) => {
                setImageType(event.target.value);
                clearImage();
              }}
              className="w-full rounded-lg border border-line bg-white px-2 py-2 text-sm outline-none focus:border-brand"
            >
              {imageTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Step 2: show the rules taken from the website JSON. */}
        {preset ? (
          <section className="rounded-xl border border-line bg-white p-3">
            <h2 className="font-display text-sm font-semibold text-brand">
              Required
            </h2>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-muted">Dimensions</dt>
                <dd className="font-mono text-ink">
                  {describeDimensions(preset, target)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">File size</dt>
                <dd className="font-mono text-ink">{describeSize(preset)}</dd>
              </div>
            </dl>
            {preset.dimensions?.note && (
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] font-semibold leading-snug text-amber-900">
                {preset.dimensions.note}
              </p>
            )}
          </section>
        ) : (
          <p className="rounded-lg border border-line bg-white px-3 py-2 text-xs text-muted">
            No preset found for this exam and image type.
          </p>
        )}

        {/* A note when the JSON has no exact size or asks for a live photo. */}
        {preset && (target?.fallback || preset.captureMode === 'live') && (
          <p className="rounded-lg border border-line bg-white px-3 py-2 text-xs text-muted">
            {preset.captureMode === 'live'
              ? 'This exam captures the photo live inside the form. You can still prepare a copy at the standard size.'
              : 'No pixel size is listed, so a standard size is used. Check the official notice for the exact rule.'}
          </p>
        )}

        {/* Step 3: choose, check, crop and optimise the image. */}
        {target && (
          <section className="space-y-3">
            <label className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-line bg-white px-3 py-4 text-xs text-muted hover:border-brand hover:text-brand">
              <span>{file ? file.name : 'Choose an image to crop'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFile}
              />
            </label>

            {/* Check the uploaded file against the exam rules. */}
            {original && (
              <section className="rounded-xl border border-line bg-white p-3">
                <h2 className="font-display text-sm font-semibold text-brand">
                  Image check
                </h2>
                <p className="mt-0.5 text-[11px] text-muted">
                  {checks.every((check) => check.ok)
                    ? 'This file already matches the exam rules.'
                    : `${checks.filter((check) => !check.ok).length} thing(s) need fixing.`}
                </p>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {checks.map((check) => (
                    <li
                      key={check.label}
                      className="flex items-start justify-between gap-2"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className={
                            check.ok
                              ? 'font-bold text-green-600'
                              : 'font-bold text-accent'
                          }
                        >
                          {check.ok ? '✓' : '!'}
                        </span>
                        <span className="font-semibold">{check.label}</span>
                      </span>
                      <span className="text-right text-[11px] text-muted">
                        {check.detail}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] leading-snug text-muted">
                  Crop and compress below will fix anything that does not match.
                </p>
              </section>
            )}

            {imageUrl && (
              <>
                <div className="relative h-52 w-full overflow-hidden rounded-xl border border-line bg-ink">
                  <Cropper
                    image={imageUrl}
                    crop={crop}
                    zoom={zoom}
                    aspect={target.width / target.height}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={(_area, areaPixels) =>
                      setCroppedArea(areaPixels)
                    }
                  />
                </div>

                <label className="block text-[11px] text-muted">
                  Zoom
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    className="mt-1 w-full accent-brand"
                  />
                </label>

                <p className="text-[11px] leading-snug text-muted">
                  Drag the image to move it. It is cropped automatically to{' '}
                  {target.width} × {target.height} px.
                </p>

                <button
                  type="button"
                  onClick={handleCompress}
                  disabled={loading || !croppedArea}
                  className="w-full rounded-lg bg-brand py-2 text-sm font-semibold text-white hover:bg-brand-soft disabled:opacity-50"
                >
                  {loading ? 'Optimising…' : 'Optimise'}
                </button>
              </>
            )}
          </section>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        {/* Step 4: preview and download. */}
        {result && (
          <section className="rounded-xl border border-line bg-white p-3">
            <div className="flex items-center gap-3">
              <img
                src={result.url}
                alt="Compressed preview"
                className="h-16 w-16 rounded-lg border border-line object-cover"
              />
              <div className="text-xs">
                <p className="font-semibold text-brand">Ready to download</p>
                <p className="font-mono text-muted">
                  {(result.blob.size / 1024).toFixed(1)} KB ·{' '}
                  {result.width} × {result.height} px
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="mt-3 w-full rounded-lg bg-accent py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Download
            </button>
          </section>
        )}
          </>
        )}
      </main>
    </div>
  );
}
