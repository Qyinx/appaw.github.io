export type StageFit = {
  stageW: number;
  stageH: number;
  displayW: number;
  displayH: number;
  baseX: number;
  baseY: number;
};

export type StageView = {
  zoom: number;
  panX: number;
  panY: number;
};

/** Size a stage so a contain-fitted photo fills it, matching the staff bench. */
export function containSize(natW: number, natH: number, boxW: number, boxH: number) {
  const safeNatW = Math.max(1, natW);
  const safeNatH = Math.max(1, natH);
  const safeBoxW = Math.max(1, boxW);
  const safeBoxH = Math.max(1, boxH);
  const scale = Math.min(safeBoxW / safeNatW, safeBoxH / safeNatH);
  return {
    w: Math.max(1, Math.floor(safeNatW * scale)),
    h: Math.max(1, Math.floor(safeNatH * scale)),
  };
}

export function fitImageToStage(
  naturalW: number,
  naturalH: number,
  stageW: number,
  stageH: number,
): StageFit {
  const safeNatW = Math.max(1, naturalW);
  const safeNatH = Math.max(1, naturalH);
  const safeStageW = Math.max(1, stageW);
  const safeStageH = Math.max(1, stageH);
  const scale = Math.min(safeStageW / safeNatW, safeStageH / safeNatH);
  const displayW = safeNatW * scale;
  const displayH = safeNatH * scale;
  return {
    stageW: safeStageW,
    stageH: safeStageH,
    displayW,
    displayH,
    baseX: (safeStageW - displayW) / 2,
    baseY: (safeStageH - displayH) / 2,
  };
}

export function clientPointToImagePercent(
  clientX: number,
  clientY: number,
  stageRect: { left: number; top: number },
  fit: StageFit,
  view: StageView,
): { x: number; y: number } {
  const zoom = Math.max(0.01, view.zoom);
  const imageX = (clientX - stageRect.left - fit.baseX - view.panX) / zoom;
  const imageY = (clientY - stageRect.top - fit.baseY - view.panY) / zoom;
  return {
    x: clampPercent((imageX / fit.displayW) * 100),
    y: clampPercent((imageY / fit.displayH) * 100),
  };
}

export function imagePercentToStagePoint(
  x: number,
  y: number,
  fit: StageFit,
  view: StageView,
): { x: number; y: number } {
  const zoom = Math.max(0.01, view.zoom);
  return {
    x: fit.baseX + view.panX + (x / 100) * fit.displayW * zoom,
    y: fit.baseY + view.panY + (y / 100) * fit.displayH * zoom,
  };
}

export function zoomAtCursor(
  view: StageView,
  nextZoom: number,
  cursorStageX: number,
  cursorStageY: number,
  fit: StageFit,
): StageView {
  const zoom = clampZoom(nextZoom);
  const imageX = (cursorStageX - fit.baseX - view.panX) / Math.max(0.01, view.zoom);
  const imageY = (cursorStageY - fit.baseY - view.panY) / Math.max(0.01, view.zoom);
  return {
    zoom,
    panX: cursorStageX - fit.baseX - imageX * zoom,
    panY: cursorStageY - fit.baseY - imageY * zoom,
  };
}

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(8, Math.max(1, zoom));
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Crop window as a fraction of the full photo width, pin kept at the centre. */
export const PIN_CROP_FRACTION = 0.25;

export function pinCropImageStyle(x: number, y: number, fraction = PIN_CROP_FRACTION) {
  const scale = 1 / Math.max(0.05, fraction);
  return {
    width: `${scale * 100}%`,
    maxWidth: 'none',
    height: 'auto' as const,
    left: '50%',
    top: '50%',
    transform: `translate(-${x}%, -${y}%)`,
  };
}

/** Map a stored image percent onto the letterboxed/rendered image box. */
export type PhotoCrop = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export const FULL_PHOTO_CROP: PhotoCrop = { left: 0, top: 0, right: 100, bottom: 100 };

export const CUSTOMER_PIN_SIZE = 24;

export function padPhotoCrop(crop: PhotoCrop, pad = 0.8): PhotoCrop {
  return {
    left: Math.max(0, crop.left - pad),
    top: Math.max(0, crop.top - pad),
    right: Math.min(100, crop.right + pad),
    bottom: Math.min(100, crop.bottom + pad),
  };
}

export function cropIsUseful(crop: PhotoCrop): boolean {
  const width = crop.right - crop.left;
  const height = crop.bottom - crop.top;
  if (width < 40 || height < 40) return false;
  return width < 97 || height < 97 || crop.left > 1.5 || crop.top > 1.5;
}

export function imagePercentToCropPercent(x: number, y: number, crop: PhotoCrop): { x: number; y: number } {
  const width = Math.max(0.01, crop.right - crop.left);
  const height = Math.max(0.01, crop.bottom - crop.top);
  return {
    x: ((x - crop.left) / width) * 100,
    y: ((y - crop.top) / height) * 100,
  };
}

export function fitCropToStage(
  naturalW: number,
  naturalH: number,
  crop: PhotoCrop,
  stageW: number,
  stageH: number,
): {
  fit: StageFit;
  displayW: number;
  displayH: number;
  offsetX: number;
  offsetY: number;
} {
  const cropW = Math.max(1, naturalW * ((crop.right - crop.left) / 100));
  const cropH = Math.max(1, naturalH * ((crop.bottom - crop.top) / 100));
  const fit = fitImageToStage(cropW, cropH, stageW, stageH);
  const scale = fit.displayW / cropW;
  const displayW = naturalW * scale;
  const displayH = naturalH * scale;
  return {
    fit,
    displayW,
    displayH,
    offsetX: -(crop.left / 100) * displayW,
    offsetY: -(crop.top / 100) * displayH,
  };
}

export function layoutCustomerPins(
  pins: Array<{ id: string; x: number; y: number }>,
  stageW: number,
  stageH: number,
  size = CUSTOMER_PIN_SIZE,
): Record<string, { x: number; y: number }> {
  const radius = (size / 2) * 1.16 + 1;
  const minX = radius;
  const maxX = Math.max(radius, stageW - radius);
  const minY = radius;
  const maxY = Math.max(radius, stageH - radius);
  const points = pins.map((pin) => ({
    id: pin.id,
    x: Math.min(maxX, Math.max(minX, pin.x)),
    y: Math.min(maxY, Math.max(minY, pin.y)),
  }));
  const minDist = size + 6;
  for (let iter = 0; iter < 12; iter += 1) {
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const a = points[i];
        const b = points[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        if (dist >= minDist) continue;
        if (dist < 0.01) {
          dx = 1;
          dy = 0;
          dist = 1;
        }
        const push = (minDist - dist) / 2;
        const ux = dx / dist;
        const uy = dy / dist;
        a.x -= ux * push;
        a.y -= uy * push;
        b.x += ux * push;
        b.y += uy * push;
      }
    }
    for (const point of points) {
      point.x = Math.min(maxX, Math.max(minX, point.x));
      point.y = Math.min(maxY, Math.max(minY, point.y));
    }
  }
  return Object.fromEntries(points.map((point) => [point.id, { x: point.x, y: point.y }]));
}

export function pinPercentToBoxPoint(
  x: number,
  y: number,
  naturalW: number,
  naturalH: number,
  boxW: number,
  boxH: number,
): { left: number; top: number; fit: StageFit } {
  const fit = fitImageToStage(naturalW, naturalH, boxW, boxH);
  const point = imagePercentToStagePoint(x, y, fit, { zoom: 1, panX: 0, panY: 0 });
  return { left: point.x, top: point.y, fit };
}
