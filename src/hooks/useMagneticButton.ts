'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';

const DEFAULT_MAX = 6;

/**
 * Desktop-only magnetic hover for primary CTAs.
 * Uses transform only; disabled under coarse pointer / reduced motion / touch.
 */
export function useMagneticButton<T extends HTMLElement>(
  enabled = true,
  maxPx = DEFAULT_MAX,
): RefObject<T | null> {
  const ref = useRef<T | null>(null);

  const reset = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = '';
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');

    if (mqMotion.matches || !mqFine.matches) {
      reset();
      return;
    }

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      const nx = Math.max(-1, Math.min(1, x / (rect.width / 2)));
      const ny = Math.max(-1, Math.min(1, y / (rect.height / 2)));
      el.style.transform = `translate(${nx * maxPx}px, ${ny * maxPx}px)`;
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', reset);
    el.addEventListener('blur', reset);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', reset);
      el.removeEventListener('blur', reset);
      reset();
    };
  }, [enabled, maxPx, reset]);

  return ref;
}
