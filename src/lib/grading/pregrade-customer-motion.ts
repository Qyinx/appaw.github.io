export const PREGRADE_SELECT_HOLD_MS = 250;
export const PREGRADE_CARD_SLIDE_MS = 250;
export const PREGRADE_SHEET_MS = 250;
export const PREGRADE_FACE_MS = 150;
export const PREGRADE_PROGRESS_MS = 250;
export const PREGRADE_TICK_MS = 200;
export const PREGRADE_START_MS = 200;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function motionMs(ms: number): number {
  return prefersReducedMotion() ? 0 : ms;
}

export function hapticTap() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }
  } catch {
    // Unsupported or blocked vibration is a no-op.
  }
}

export function waitMs(ms: number): Promise<void> {
  const delay = motionMs(ms);
  if (delay <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    window.setTimeout(resolve, delay);
  });
}

export function decodeImage(src: string): Promise<void> {
  if (!src || typeof Image === 'undefined') return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    const done = () => resolve();
    img.onload = done;
    img.onerror = done;
    img.src = src;
    if (typeof img.decode === 'function') {
      void img.decode().then(done).catch(done);
    }
  });
}
