import { useState } from 'react';

async function compress(file, targetBytes) {
  const bitmap = await createImageBitmap(file);
  let scale = 1;
  let best = null;

  for (let i = 0; i < 12; i++) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
      .getContext('2d')
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85),
    );

    if (!best || blob.size < best.size) best = blob;
    if (blob.size <= targetBytes) break;
    scale *= 0.8;
  }

  bitmap.close();
  return best;
}

function download(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'compressed.jpg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CompressPopup() {
  const [file, setFile] = useState(null);
  const [targetKb, setTargetKb] = useState(100);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleCompress() {
    if (!file) {
      setError('Choose an image first.');
      return;
    }
    if (!(targetKb > 0)) {
      setError('Enter a target size greater than 0 KB.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      setResult(await compress(file, targetKb * 1024));
    } catch {
      setError('Could not compress this image.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-80 bg-white text-slate-800">
      <div className="bg-indigo-600 px-4 py-3 text-white">
        <h1 className="text-base font-semibold">FormFit · Compress</h1>
        <p className="text-xs text-indigo-100">Shrink your image to the exact size</p>
      </div>

      <div className="space-y-3 p-4">
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed border-slate-300 px-3 py-5 text-center text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600">
          <span className="font-medium">{file ? file.name : 'Choose an image'}</span>
          <span className="text-xs">Click to browse</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setResult(null);
              setError(null);
            }}
          />
        </label>

        <label className="block text-xs font-medium text-slate-600">
          Target size (KB)
          <input
            type="number"
            min="1"
            value={targetKb}
            onChange={(event) => {
              setTargetKb(Number(event.target.value));
              setResult(null);
            }}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        <button
          type="button"
          onClick={handleCompress}
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Compressing…' : 'Compress'}
        </button>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
            {error}
          </p>
        )}

        {result && (
          <button
            type="button"
            onClick={() => download(result)}
            className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Download · {(result.size / 1024).toFixed(1)} KB
          </button>
        )}
      </div>
    </div>
  );
}
