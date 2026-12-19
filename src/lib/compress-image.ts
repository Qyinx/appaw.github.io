import { ensureBrowserDecodableImage } from '@/lib/heic-jpeg';

/** Card photos are portrait. Landscape shots rotate 90° clockwise. */
export function isLandscapeSize(width: number, height: number): boolean {
  return width > height;
}

function canvasToJpegFile(canvas: HTMLCanvasElement, fileName: string, quality: number): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Image encode failed'));
          return;
        }
        const base = fileName.replace(/\.[^.]+$/, '') || 'card';
        resolve(new File([blob], `${base}.jpg`, { type: 'image/jpeg' }));
      },
      'image/jpeg',
      quality,
    );
  });
}

/**
 * Rotate a landscape photo to portrait. Portrait and square files stay as-is.
 * Uses EXIF orientation when the browser applies it on decode.
 */
export async function orientCardPhotoPortrait(file: File, quality = 0.92): Promise<File> {
  const ready = await ensureBrowserDecodableImage(file);
  const bitmap = await createImageBitmap(ready, { imageOrientation: 'from-image' });
  try {
    if (!isLandscapeSize(bitmap.width, bitmap.height)) return ready;
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.height;
    canvas.height = bitmap.width;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
    return await canvasToJpegFile(canvas, ready.name, quality);
  } finally {
    bitmap.close();
  }
}

export async function compressImage(
  file: File,
  maxPx = 1024,
  quality = 0.75,
): Promise<{ base64: string; mimeType: string }> {
  const ready = await ensureBrowserDecodableImage(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(ready);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas not supported'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve({ base64: dataUrl.split(',')[1], mimeType: 'image/jpeg' });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image load failed'));
    };
    img.src = url;
  });
}

/**
 * Convert a data URL to a Blob without `fetch()`.
 * Production CSP (`connect-src 'self' https:`) blocks `fetch('data:...')`,
 * which surfaces as TypeError "Failed to fetch" on card image upload.
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(',');
  if (!dataUrl.startsWith('data:') || comma < 0) {
    throw new Error('Invalid image data URL');
  }
  const header = dataUrl.slice(0, comma);
  const payload = dataUrl.slice(comma + 1);
  const mimeMatch = /^data:([^;,]+)/i.exec(header);
  const mimeType = mimeMatch?.[1]?.trim() || 'application/octet-stream';
  const isBase64 = /;base64/i.test(header);
  if (isBase64) {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mimeType });
  }
  return new Blob([decodeURIComponent(payload)], { type: mimeType });
}
