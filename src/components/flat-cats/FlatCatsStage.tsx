'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  createFlatCatsEngine,
  type FlatCatsEngine,
  type FlatCatsExternalState,
} from './flatCatsEngine';
import type { FlatCatsLocale } from './flatCatsLabels';
import { FLAT_CATS_SVG_INNER } from './flatCatsSvgInner';

export type FlatCatsStageProps = {
  locale?: FlatCatsLocale;
  variant?: 'login' | 'hero';
  /** SVG vertical fit inside stage. Track uses mid so cats sit less low. */
  svgAlign?: 'bottom' | 'mid';
  showIntro?: boolean;
  activeField?: FlatCatsExternalState['activeField'];
  isPasswordShown?: boolean;
  isError?: boolean;
  excitementBoost?: number;
  typingSignal?: number;
  className?: string;
};

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduced;
}

export default function FlatCatsStage({
  locale = 'en',
  variant = 'hero',
  svgAlign = 'bottom',
  showIntro = false,
  activeField = null,
  isPasswordShown = false,
  isError = false,
  excitementBoost = 0,
  typingSignal = 0,
  className = '',
}: FlatCatsStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<FlatCatsEngine | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [introShrink, setIntroShrink] = useState(!showIntro);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const engine = createFlatCatsEngine(el, {
      toyEnabled: true,
      reducedMotion,
    });
    engineRef.current = engine;
    el.classList.add('flat-cats-stage--toy-cursor');

    const io = new IntersectionObserver(
      ([entry]) => {
        engine.setPaused(!entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    engineRef.current?.setExternal({
      activeField,
      isPasswordShown,
      isError,
      excitementBoost,
    });
  }, [activeField, isPasswordShown, isError, excitementBoost]);

  useEffect(() => {
    if (typingSignal > 0) engineRef.current?.triggerTypingAction();
  }, [typingSignal]);

  useEffect(() => {
    if (!showIntro || reducedMotion) {
      setIntroShrink(true);
      return;
    }
    setIntroShrink(false);
    const t = window.setTimeout(() => setIntroShrink(true), 1200);
    return () => window.clearTimeout(t);
  }, [showIntro, reducedMotion]);

  return (
    <div
      ref={stageRef}
      className={`flat-cats-stage flat-cats-stage--${variant} flat-cats-stage--toy-cursor ${className}`.trim()}
      data-variant={variant}
    >
      {showIntro ? (
        <div
          className={`flat-cats-intro ${introShrink ? 'flat-cats-intro--shrink' : ''}`}
          aria-hidden="true"
        >
          <svg className="flat-cats-intro__yarn" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="22" fill="#FF5D73" />
            <path
              d="M16 24 C26 16, 42 20, 48 32 M14 34 C26 26, 40 30, 46 42 M22 48 C28 34, 38 22, 42 14 M30 52 C36 38, 44 28, 50 22"
              stroke="#FFC2CC"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ) : null}

      <svg
        id="catSvg"
        className="flat-cats-stage__svg"
        viewBox="0 0 430 385"
        preserveAspectRatio={svgAlign === 'mid' ? 'xMidYMid meet' : 'xMidYMax meet'}
        aria-label={locale === 'zh' ? '扁平向量貓舞台' : 'Flat vector cats stage'}
        dangerouslySetInnerHTML={{ __html: FLAT_CATS_SVG_INNER }}
      />
    </div>
  );
}
