export interface CompressImageOptions {
  /** Maximum output size in bytes. */
  targetSize: number;
  /**
   * Output MIME type. `image/jpg` is normalised to `image/jpeg`.
   * PNG output is lossless, so the target is reached by downscaling instead
   * of by lowering quality.
   */
  type?: string;
  /** Optional cap on output width; aspect ratio is preserved. */
  maxWidth?: number;
  /** Optional cap on output height; aspect ratio is preserved. */
  maxHeight?: number;
  /** Binary-search steps used for lossy formats. Defaults to 8. */
  iterations?: number;
}

export interface CompressImageResult {
  blob: Blob;
  width: number;
  height: number;
  /** Encoder quality used for lossy formats, or `null` for PNG. */
  quality: number | null;
  type: string;
  /** `false` when the image could not be squeezed under `targetSize`. */
  withinTarget: boolean;
}

interface Candidate {
  blob: Blob;
  quality: number | null;
  width: number;
  height: number;
}

const MAX_SCALE_ATTEMPTS = 12;
const MIN_DIMENSION = 16;

function normalizeType(type?: string): string {
  if (!type || type === 'image/jpg' || type === 'image/pjpeg') {
    return 'image/jpeg';
  }
  return type;
}

function isLossy(type: string): boolean {
  return type === 'image/jpeg' || type === 'image/webp';
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error(`The browser could not encode this image as ${type}.`));
        }
      },
      type,
      quality,
    );
  });
}

function fitWithin(
  width: number,
  height: number,
  maxWidth?: number,
  maxHeight?: number,
): { width: number; height: number } {
  let scale = 1;
  if (maxWidth && width > maxWidth) {
    scale = Math.min(scale, maxWidth / width);
  }
  if (maxHeight && height > maxHeight) {
    scale = Math.min(scale, maxHeight / height);
  }
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

interface Candidate {
  blob: Blob;
  quality: number | null;
  width: number;
  height: number;
}

async function decodeImage(file: Blob): Promise<ImageBitmap> {
  if (typeof createImageBitmap !== 'function') {
    throw new Error('This browser does not support image compression.');
  }
  try {
    return await createImageBitmap(file);
  } catch {
    throw new Error('Could not read this file as an image.');
  }
}

/**
 * Compress an image in the browser so that the encoded file is at most
 * `targetSize` bytes.
 *
 * Lossy formats (JPEG/WebP) binary-search the encoder quality first; if even
 * the lowest quality is too large, the image is repeatedly downscaled and the
 * search is retried. PNG is lossless, so it is only downscaled.
 */
export async function compressImage(
  file: Blob,
  options: CompressImageOptions,
): Promise<CompressImageResult> {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new TypeError('A non-empty image file is required.');
  }

  const { targetSize, maxWidth, maxHeight } = options;
  if (!Number.isFinite(targetSize) || targetSize <= 0) {
    throw new RangeError('targetSize must be a positive number of bytes.');
  }

  const type = normalizeType(options.type);
  const lossy = isLossy(type);
  const iterations = Math.max(1, Math.min(20, Math.floor(options.iterations ?? 8)));

  const bitmap = await decodeImage(file);

  try {
    // Nothing to do if the file already matches the requested format and size.
    if (
      file.type === type &&
      file.size <= targetSize &&
      !maxWidth &&
      !maxHeight
    ) {
      return {
        blob: file,
        width: bitmap.width,
        height: bitmap.height,
        quality: null,
        type,
        withinTarget: true,
      };
    }

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not create a 2D canvas context.');
    }

    let { width, height } = fitWithin(
      bitmap.width,
      bitmap.height,
      maxWidth,
      maxHeight,
    );

    let bestUnderTarget: Candidate | null = null;
    let smallest: Candidate | null = null;

    for (let attempt = 0; attempt < MAX_SCALE_ATTEMPTS; attempt++) {
      canvas.width = width;
      canvas.height = height;
      context.clearRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0, width, height);

      if (lossy) {
        let low = 0;
        let high = 1;
        let found: Candidate | null = null;

        for (let step = 0; step < iterations; step++) {
          const quality = (low + high) / 2;
          const blob = await canvasToBlob(canvas, type, quality);
          const candidate = { blob, quality, width, height };

          if (!smallest || blob.size < smallest.blob.size) {
            smallest = candidate;
          }

          if (blob.size <= targetSize) {
            found = candidate;
            low = quality;
          } else {
            high = quality;
          }
        }

        if (found) {
          bestUnderTarget = found;
          break;
        }
      } else {
        const blob = await canvasToBlob(canvas, type);
        const candidate = { blob, quality: null, width, height };

        if (!smallest || blob.size < smallest.blob.size) {
          smallest = candidate;
        }
        if (blob.size <= targetSize) {
          bestUnderTarget = candidate;
          break;
        }
      }

      const nextWidth = Math.round(width * 0.85);
      const nextHeight = Math.round(height * 0.85);
      if (Math.min(nextWidth, nextHeight) < MIN_DIMENSION) {
        break;
      }
      width = nextWidth;
      height = nextHeight;
    }

    const chosen = bestUnderTarget ?? smallest;
    if (!chosen) {
      throw new Error('Could not encode the image.');
    }

    return {
      blob: chosen.blob,
      width: chosen.width,
      height: chosen.height,
      quality: chosen.quality,
      type,
      withinTarget: chosen.blob.size <= targetSize,
    };
  } finally {
    bitmap.close();
  }
}
