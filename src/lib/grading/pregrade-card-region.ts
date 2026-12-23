export type CardRegion = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  confidence: number;
};

export type PixelBuffer = {
  width: number;
  height: number;
  data: ArrayLike<number>;
};

function luminance(data: ArrayLike<number>, index: number): number {
  return 0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2];
}

function sampleBorderLuma(buffer: PixelBuffer): number {
  const { width, height, data } = buffer;
  let sum = 0;
  let count = 0;
  const stepX = Math.max(1, Math.floor(width / 24));
  const stepY = Math.max(1, Math.floor(height / 24));
  for (let x = 0; x < width; x += stepX) {
    sum += luminance(data, (0 * width + x) * 4);
    sum += luminance(data, ((height - 1) * width + x) * 4);
    count += 2;
  }
  for (let y = 0; y < height; y += stepY) {
    sum += luminance(data, (y * width + 0) * 4);
    sum += luminance(data, (y * width + (width - 1)) * 4);
    count += 2;
  }
  return count ? sum / count : 255;
}

/** Estimate the physical card rectangle. Returns null when the photo is too ambiguous. */
export function estimateCardRegion(buffer: PixelBuffer): CardRegion | null {
  const { width, height, data } = buffer;
  if (width < 16 || height < 16) return null;
  const background = sampleBorderLuma(buffer);
  const threshold = 28;
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  let cardPixels = 0;
  const step = Math.max(1, Math.floor(Math.min(width, height) / 180));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const luma = luminance(data, (y * width + x) * 4);
      if (Math.abs(luma - background) < threshold) continue;
      cardPixels += 1;
      if (x < left) left = x;
      if (y < top) top = y;
      if (x > right) right = x;
      if (y > bottom) bottom = y;
    }
  }
  if (right <= left || bottom <= top || cardPixels < 20) return null;
  const boxW = right - left + 1;
  const boxH = bottom - top + 1;
  const areaRatio = (boxW * boxH) / (width * height);
  const aspect = boxW / boxH;
  const inset =
    left > width * 0.02 || top > height * 0.02 || right < width * 0.98 || bottom < height * 0.98;
  let confidence = 0;
  if (areaRatio >= 0.35 && areaRatio <= 0.92) confidence += 0.4;
  if (aspect >= 0.55 && aspect <= 0.9) confidence += 0.35;
  if (inset) confidence += 0.25;
  if (confidence < 0.7) return null;
  return {
    left: (left / width) * 100,
    top: (top / height) * 100,
    right: (right / width) * 100,
    bottom: (bottom / height) * 100,
    confidence,
  };
}

export function pinOutsideCardRegion(x: number, y: number, region: CardRegion, margin = 1.5): boolean {
  return x < region.left - margin || x > region.right + margin || y < region.top - margin || y > region.bottom + margin;
}

function chroma(data: ArrayLike<number>, index: number): number {
  const r = data[index];
  const g = data[index + 1];
  const b = data[index + 2];
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function sampleBorderChroma(buffer: PixelBuffer): number {
  const { width, height, data } = buffer;
  let sum = 0;
  let count = 0;
  const stepX = Math.max(1, Math.floor(width / 24));
  const stepY = Math.max(1, Math.floor(height / 24));
  for (let x = 0; x < width; x += stepX) {
    sum += chroma(data, (0 * width + x) * 4);
    sum += chroma(data, ((height - 1) * width + x) * 4);
    count += 2;
  }
  for (let y = 0; y < height; y += stepY) {
    sum += chroma(data, (y * width + 0) * 4);
    sum += chroma(data, (y * width + (width - 1)) * 4);
    count += 2;
  }
  return count ? sum / count : 0;
}

function firstDense(counts: number[], min: number): number {
  for (let i = 0; i < counts.length; i += 1) {
    if (counts[i] >= min) return i;
  }
  return -1;
}

function lastDense(counts: number[], min: number): number {
  for (let i = counts.length - 1; i >= 0; i -= 1) {
    if (counts[i] >= min) return i;
  }
  return -1;
}

function denseBox(
  buffer: PixelBuffer,
  isForeground: (index: number) => boolean,
  colFrac: number,
  rowFrac: number,
): { left: number; top: number; right: number; bottom: number } | null {
  const { width, height } = buffer;
  const cols = new Array<number>(width).fill(0);
  const rows = new Array<number>(height).fill(0);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isForeground((y * width + x) * 4)) continue;
      cols[x] += 1;
      rows[y] += 1;
    }
  }
  const left = firstDense(cols, Math.round(height * colFrac));
  const right = lastDense(cols, Math.round(height * colFrac));
  const top = firstDense(rows, Math.round(width * rowFrac));
  const bottom = lastDense(rows, Math.round(width * rowFrac));
  if (left < 0 || top < 0 || right <= left || bottom <= top) return null;
  return { left, top, right, bottom };
}

function regionFromBox(
  box: { left: number; top: number; right: number; bottom: number },
  width: number,
  height: number,
  confidence: number,
): CardRegion | null {
  const boxW = box.right - box.left + 1;
  const boxH = box.bottom - box.top + 1;
  const areaRatio = (boxW * boxH) / (width * height);
  const aspect = boxW / boxH;
  if (areaRatio < 0.32 || areaRatio > 0.94) return null;
  if (aspect < 0.52 || aspect > 0.92) return null;
  return {
    left: (box.left / width) * 100,
    top: (box.top / height) * 100,
    right: (box.right / width) * 100,
    bottom: (box.bottom / height) * 100,
    confidence,
  };
}

/** Display crop: printed card face first, then luma fallback. Sleeve stays out. */
export function estimateDisplayCrop(buffer: PixelBuffer): CardRegion | null {
  const { width, height, data } = buffer;
  if (width < 16 || height < 16) return null;
  const backgroundChroma = sampleBorderChroma(buffer);
  const chromaMin = Math.max(40, backgroundChroma + 24);
  const chromaBox = denseBox(buffer, (index) => chroma(data, index) >= chromaMin, 0.12, 0.12);
  const chromaRegion = chromaBox ? regionFromBox(chromaBox, width, height, 0.86) : null;
  if (chromaRegion) return chromaRegion;
  const background = sampleBorderLuma(buffer);
  const lumaBox = denseBox(
    buffer,
    (index) => Math.abs(luminance(data, index) - background) >= 22 || chroma(data, index) >= backgroundChroma + 18,
    0.35,
    0.35,
  );
  const lumaRegion = lumaBox ? regionFromBox(lumaBox, width, height, 0.8) : null;
  return lumaRegion || estimateCardRegion(buffer);
}

function readScaledBuffer(img: HTMLImageElement): PixelBuffer | null {
  if (!img.naturalWidth || !img.naturalHeight) return null;
  const canvas = document.createElement('canvas');
  const maxEdge = 180;
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  try {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch {
    return null;
  }
}

export function readImageRegion(img: HTMLImageElement): CardRegion | null {
  const buffer = readScaledBuffer(img);
  return buffer ? estimateCardRegion(buffer) : null;
}

export function readImageDisplayCrop(img: HTMLImageElement): CardRegion | null {
  const buffer = readScaledBuffer(img);
  return buffer ? estimateDisplayCrop(buffer) : null;
}
