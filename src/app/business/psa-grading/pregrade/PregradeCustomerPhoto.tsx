'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { customerCopy, customerPinNumber, customerSeverity } from '@/lib/grading/pregrade-customer-copy';
import { readImageDisplayCrop } from '@/lib/grading/pregrade-card-region';
import type { PublicPregradePin } from '@/lib/grading/pregrade-customer-payload';
import {
  clampZoom,
  containSize,
  cropIsUseful,
  CUSTOMER_PIN_SIZE,
  fitCropToStage,
  fitImageToStage,
  FULL_PHOTO_CROP,
  imagePercentToCropPercent,
  imagePercentToStagePoint,
  layoutCustomerPins,
  padPhotoCrop,
  type PhotoCrop,
  type StageFit,
} from '@/lib/grading/pregrade-pin-geometry';
import { pinSeverity } from '@/lib/grading/pregrade-types';

type Props = {
  src: string;
  zoomSrc?: string;
  alt: string;
  side: 'front' | 'back';
  pins: PublicPregradePin[];
  selectedPinId: string;
  zh: boolean;
  onSelectPin: (id: string) => void;
  onOpenZoom?: () => void;
};

function sevClass(pin: PublicPregradePin) {
  const severity = pinSeverity(pin);
  if (severity === 'major') return 'sev2';
  if (severity === 'noticeable') return 'sev1';
  return 'sev0';
}

function PhotoCanvas({
  src,
  alt,
  side,
  pins,
  selectedPinId,
  zh,
  zoom,
  pan,
  cropSleeve,
  onSelectPin,
  onTapPhoto,
}: Props & {
  zoom: number;
  pan: { x: number; y: number };
  cropSleeve: boolean;
  onTapPhoto: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [natural, setNatural] = useState({ w: 1, h: 1 });
  const [box, setBox] = useState({ w: 1, h: 1 });
  const [ready, setReady] = useState(false);
  const [crop, setCrop] = useState<PhotoCrop>(FULL_PHOTO_CROP);
  const [fit, setFit] = useState<StageFit>(() => fitImageToStage(1, 1, 1, 1));
  const [imageBox, setImageBox] = useState({ w: 1, h: 1, x: 0, y: 0 });
  const facePins = pins.filter((pin) => pin.side === side);
  const stageSize = cropSleeve ? box : containSize(natural.w, natural.h, box.w, box.h);

  const applyCrop = useCallback((img: HTMLImageElement | null) => {
    if (!cropSleeve || !img?.naturalWidth) {
      setCrop(FULL_PHOTO_CROP);
      return;
    }
    const region = readImageDisplayCrop(img);
    if (!region) {
      setCrop(FULL_PHOTO_CROP);
      return;
    }
    const next = padPhotoCrop(region);
    setCrop(cropIsUseful(next) ? next : FULL_PHOTO_CROP);
  }, [cropSleeve]);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const img = imgRef.current;
    if (wrap) setBox({ w: wrap.clientWidth, h: wrap.clientHeight });
    const naturalW = img?.naturalWidth || natural.w;
    const naturalH = img?.naturalHeight || natural.h;
    if (img?.naturalWidth) setNatural({ w: img.naturalWidth, h: img.naturalHeight });
    if (!stage) return;
    const stageW = stage.clientWidth;
    const stageH = stage.clientHeight;
    if (cropSleeve) {
      const cropped = fitCropToStage(naturalW, naturalH, crop, stageW, stageH);
      setFit(cropped.fit);
      setImageBox({ w: cropped.displayW, h: cropped.displayH, x: cropped.offsetX, y: cropped.offsetY });
      return;
    }
    const nextFit = fitImageToStage(naturalW, naturalH, stageW, stageH);
    setFit(nextFit);
    setImageBox({ w: nextFit.displayW, h: nextFit.displayH, x: 0, y: 0 });
  }, [crop, cropSleeve, natural.h, natural.w]);

  useEffect(() => {
    setReady(Boolean(imgRef.current?.complete && imgRef.current.naturalWidth));
    setCrop(FULL_PHOTO_CROP);
    applyCrop(imgRef.current);
  }, [applyCrop, src]);

  useEffect(() => {
    measure();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(wrap);
    if (stageRef.current) observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [measure, src, stageSize.w, stageSize.h]);

  const laidPins =
    fit.displayW > 1 && fit.displayH > 1
      ? layoutCustomerPins(
          facePins.map((pin) => {
            const mapped = cropSleeve ? imagePercentToCropPercent(pin.x, pin.y, crop) : { x: pin.x, y: pin.y };
            const point = imagePercentToStagePoint(mapped.x, mapped.y, fit, { zoom, panX: pan.x, panY: pan.y });
            return { id: pin.id, x: point.x, y: point.y };
          }),
          fit.stageW,
          fit.stageH,
          CUSTOMER_PIN_SIZE,
        )
      : {};

  return (
    <div ref={wrapRef} className="pg-photo-fill" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {!ready ? <div className="pg-photo-skeleton" aria-hidden="true" /> : null}
      <div
        ref={stageRef}
        className="pg-photo-stage"
        style={{
          width: cropSleeve ? '100%' : natural.w > 1 ? stageSize.w : '100%',
          height: cropSleeve ? '100%' : natural.w > 1 ? stageSize.h : '100%',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: imageBox.w,
            height: imageBox.h,
            transform: `translate(${fit.baseX + imageBox.x + pan.x}px, ${fit.baseY + imageBox.y + pan.y}px) scale(${zoom})`,
            transformOrigin: 'top left',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={src || undefined}
            alt={alt}
            draggable={false}
            decoding="async"
            style={{ display: 'block', width: '100%', height: '100%', maxWidth: 'none', userSelect: 'none' }}
            onLoad={() => {
              setReady(true);
              applyCrop(imgRef.current);
              measure();
            }}
            onClick={onTapPhoto}
          />
        </div>
        {fit.displayW > 1 && fit.displayH > 1
          ? facePins.map((pin) => {
              const point = laidPins[pin.id];
              if (!point) return null;
              const number = customerPinNumber(pins, pin.id);
              const active = pin.id === selectedPinId;
              return (
                <button
                  key={pin.id}
                  type="button"
                  data-pin-id={pin.id}
                  className="pg-pin-hit"
                  style={{ left: point.x, top: point.y }}
                  aria-label={`${number}，${customerSeverity(pin, zh)}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectPin(pin.id);
                  }}
                >
                  <span className={`pg-pin ${sevClass(pin)}${active ? ' sel' : ''}`} style={{ position: 'relative', margin: 0 }}>
                    {number}
                  </span>
                </button>
              );
            })
          : null}
      </div>
    </div>
  );
}

export default function PregradeCustomerPhoto({
  src,
  zoomSrc,
  alt,
  side,
  pins,
  selectedPinId,
  zh,
  onSelectPin,
  onOpenZoom,
}: Props) {
  const copy = customerCopy(zh);
  const [enlarged, setEnlarged] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);
  const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);
  const panRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const closeZoom = useCallback(() => {
    setEnlarged(false);
    resetView();
  }, [resetView]);

  const openZoom = useCallback(() => {
    onOpenZoom?.();
    setEnlarged(true);
  }, [onOpenZoom]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    resetView();
  }, [src, side, resetView]);

  useEffect(() => {
    if (!enlarged) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeZoom();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [enlarged, closeZoom]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    if ((event.target as HTMLElement).closest('[data-pin-id]')) return;
    if (zoom <= 1) return;
    panRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = panRef.current;
    if (!drag) return;
    setPan({ x: drag.panX + event.clientX - drag.x, y: drag.panY + event.clientY - drag.y });
  };

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2) {
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      pinchRef.current = { distance: Math.hypot(dx, dy), zoom };
      panRef.current = null;
      return;
    }
    if (event.touches.length === 1 && zoom > 1) {
      panRef.current = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
        panX: pan.x,
        panY: pan.y,
      };
    }
  };

  const onTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2 && pinchRef.current) {
      event.preventDefault();
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      const next = pinchRef.current.zoom * (Math.hypot(dx, dy) / Math.max(1, pinchRef.current.distance));
      setZoom(clampZoom(next));
      return;
    }
    const drag = panRef.current;
    if (event.touches.length === 1 && drag) {
      setPan({
        x: drag.panX + event.touches[0].clientX - drag.x,
        y: drag.panY + event.touches[0].clientY - drag.y,
      });
    }
  };

  if (!src) {
    return (
      <div className="pg-photo-fill">
        <div className="pg-photo-skeleton" aria-hidden="true" />
      </div>
    );
  }

  const zoomDialog =
    enlarged && mounted
      ? createPortal(
          <div className="pg-zoom pg-root" role="dialog" aria-modal="true" aria-label={copy.enlarge}>
            <div className="pg-zoom-bar">
              <p className="pg-zoom-pct">{Math.round(zoom * 100)}%</p>
              <button ref={closeRef} type="button" onClick={closeZoom}>
                {copy.close}
              </button>
            </div>
            <div
              ref={stageRef}
              className="pg-zoom-stage"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => {
                panRef.current = null;
              }}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={() => {
                pinchRef.current = null;
                panRef.current = null;
              }}
            >
              <PhotoCanvas
                src={zoomSrc || src}
                alt={alt}
                side={side}
                pins={pins}
                selectedPinId={selectedPinId}
                zh={zh}
                zoom={zoom}
                pan={pan}
                cropSleeve={false}
                onSelectPin={onSelectPin}
                onTapPhoto={() => undefined}
              />
            </div>
            <div className="pg-zoom-tools">
              <button type="button" onClick={() => setZoom((value) => clampZoom(value - 0.5))}>
                {copy.zoomOut}
              </button>
              <button type="button" onClick={() => setZoom((value) => clampZoom(value + 0.5))}>
                {copy.zoomIn}
              </button>
              <button type="button" onClick={resetView}>
                {copy.resetView}
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="pg-photo-fill">
      <PhotoCanvas
        src={src}
        alt={alt}
        side={side}
        pins={pins}
        selectedPinId={selectedPinId}
        zh={zh}
        zoom={1}
        pan={{ x: 0, y: 0 }}
        cropSleeve
        onSelectPin={onSelectPin}
        onTapPhoto={openZoom}
      />
      {zoomDialog}
    </div>
  );
}
