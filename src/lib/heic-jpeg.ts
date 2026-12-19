/** HEIC/HEIF brands stored in the ISO BMFF `ftyp` box. AVIF (`avif`) is excluded. */
const HEIC_BRANDS = new Set([
  'heic',
  'heix',
  'hevc',
  'hevx',
  'heim',
  'heis',
  'hevm',
  'hevs',
  'mif1',
  'msf1',
  'miaf',
]);

const HEIC_NAME = /\.(heic|heif|hif)$/i;

export const HEIC_FILE_ACCEPT = 'image/*,.heic,.heif,.hif,image/heic,image/heif';

const HEIC_JPEG_QUALITY = 0.92;

function brandAt(bytes: Uint8Array, offset: number): string {
  if (offset + 4 > bytes.length) return '';
  return String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]).trim();
}

/** True when the file header is a HEIC/HEIF container. Does not load the decoder. */
export function isHeicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  if (brandAt(bytes, 4) !== 'ftyp') return false;
  const major = brandAt(bytes, 8);
  if (major === 'avif' || major === 'avis') return false;
  if (HEIC_BRANDS.has(major)) return true;
  for (let offset = 16; offset + 4 <= bytes.length; offset += 4) {
    if (HEIC_BRANDS.has(brandAt(bytes, offset))) return true;
  }
  return false;
}

export function looksLikeHeicName(name: string): boolean {
  return HEIC_NAME.test(name);
}

export async function isHeicBlob(blob: Blob): Promise<boolean> {
  const header = new Uint8Array(await blob.slice(0, 64).arrayBuffer());
  return isHeicHeader(header);
}

function jpegName(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '') || 'card';
  return `${base}.jpg`;
}

/**
 * Convert a HEIC/HEIF blob to a JPEG File.
 * Loads the WASM decoder only when a HEIC file is chosen.
 */
export async function convertHeicToJpeg(file: File, quality = HEIC_JPEG_QUALITY): Promise<File> {
  // Browser-only WASM. Static import would pull the decoder into every image upload bundle and break SSR.
  const { heicTo } = await import('heic-to');
  const blob = await heicTo({ blob: file, type: 'image/jpeg', quality });
  return new File([blob], jpegName(file.name), {
    type: 'image/jpeg',
    lastModified: file.lastModified,
  });
}

/** Return a JPEG File when the input is HEIC. Other images pass through. */
export async function ensureBrowserDecodableImage(file: File): Promise<File> {
  if (!(await isHeicBlob(file))) return file;
  return convertHeicToJpeg(file);
}
