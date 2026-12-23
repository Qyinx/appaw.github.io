'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ZH,
  ZH_SEVERITY_HINT,
  zhPinLabel,
  zhSeverity,
} from '@/lib/grading/pregrade-display-zh';
import {
  clientPointToImagePercent,
  fitImageToStage,
  imagePercentToStagePoint,
  zoomAtCursor,
  type StageFit,
  type StageView,
} from '@/lib/grading/pregrade-pin-geometry';
import { pinOutsideCardRegion, readImageRegion, type CardRegion } from '@/lib/grading/pregrade-card-region';
import {
  LOCALIZED_ISSUES,
  PIN_LABEL_COLORS,
  PREGRADE_PIN_SEVERITIES,
  pinSeverity,
  type PregradePin,
  type PregradePinSeverity,
} from '@/lib/grading/pregrade-types';

type Props = {
  src?: string;
  alt: string;
  side: 'front' | 'back';
  pins: PregradePin[];
  canEdit: boolean;
  selectedPinId: string;
  hoverPinId: string;
  popoverPinId: string;
  onPlace: (x: number, y: number, shiftKey: boolean) => void;
  onSelectPin: (id: string) => void;
  onMoveStart: () => void;
  onMovePin: (id: string, x: number, y: number) => void;
  onHoverPin: (id: string) => void;
  onLabel: (label: string) => void;
  onSeverity: (severity: PregradePinSeverity) => void;
  onCancelPopover: () => void;
  onDeletePin: () => void;
};

const PIN_SIZE: Record<PregradePinSeverity, number> = {
  minor: 20,
  noticeable: 24,
  major: 30,
};

const PAN_THRESHOLD = 4;

const OVERLAY_BTN =
  'min-h-[40px] border border-border-default bg-surface-panel px-3 text-sm text-text-primary';

function containSize(natW: number, natH: number, boxW: number, boxH: number) {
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

export default function PregradePhotoStage({
  src,
  alt,
  side,
  pins,
  canEdit,
  selectedPinId,
  hoverPinId,
  popoverPinId,
  onPlace,
  onSelectPin,
  onMoveStart,
  onMovePin,
  onHoverPin,
  onLabel,
  onSeverity,
  onCancelPopover,
  onDeletePin,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [box, setBox] = useState({ w: 1, h: 1 });
  const [natural, setNatural] = useState({ w: 1, h: 1 });
  const [fit, setFit] = useState<StageFit>(() => fitImageToStage(1, 1, 1, 1));
  const [view, setView] = useState<StageView>({ zoom: 1, panX: 0, panY: 0 });
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [spaceDown, setSpaceDown] = useState(false);
  const [cardRegion, setCardRegion] = useState<CardRegion | null>(null);
  const [outsideWarn, setOutsideWarn] = useState(false);
  const loupeRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef(view);
  const fitRef = useRef(fit);
  viewRef.current = view;
  fitRef.current = fit;
  const dragRef = useRef<
    | {
        kind: 'pan';
        x: number;
        y: number;
        panX: number;
        panY: number;
        moved: boolean;
      }
    | { kind: 'pin'; id: string; moved: boolean }
    | null
  >(null);
  const suppressClickRef = useRef(false);
  const stageSize = containSize(natural.w, natural.h, box.w, box.h);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const img = imgRef.current;
    if (wrap) setBox({ w: wrap.clientWidth, h: wrap.clientHeight });
    if (img?.naturalWidth) {
      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
      setCardRegion(readImageRegion(img));
    }
    if (!stage || !img || !img.naturalWidth) return;
    setFit(fitImageToStage(img.naturalWidth, img.naturalHeight, stage.clientWidth, stage.clientHeight));
  }, []);

  useEffect(() => {
    setView({ zoom: 1, panX: 0, panY: 0 });
    measure();
  }, [src, side, measure]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(wrap);
    if (stageRef.current) observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [measure, stageSize.w, stageSize.h]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = stage.getBoundingClientRect();
      const current = viewRef.current;
      const nextZoom = current.zoom * (event.deltaY < 0 ? 1.12 : 1 / 1.12);
      setView(zoomAtCursor(current, nextZoom, event.clientX - rect.left, event.clientY - rect.top, fitRef.current));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [src]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      event.preventDefault();
      setSpaceDown(true);
    };
    const up = (event: KeyboardEvent) => {
      if (event.code === 'Space') setSpaceDown(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const stagePoint = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { rect, x: clientX - rect.left, y: clientY - rect.top };
  };

  const toPercent = (clientX: number, clientY: number) => {
    const point = stagePoint(clientX, clientY);
    if (!point) return null;
    return clientPointToImagePercent(clientX, clientY, point.rect, fit, view);
  };

  const warnIfOutside = (x: number, y: number) => {
    if (!cardRegion) {
      setOutsideWarn(false);
      return;
    }
    setOutsideWarn(pinOutsideCardRegion(x, y, cardRegion));
  };

  useEffect(() => {
    const canvas = loupeRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !cursor || !canEdit || !fit.displayW) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imageX = ((cursor.x - fit.baseX - view.panX) / Math.max(0.01, view.zoom) / fit.displayW) * img.naturalWidth;
    const imageY = ((cursor.y - fit.baseY - view.panY) / Math.max(0.01, view.zoom) / fit.displayH) * img.naturalHeight;
    const sample = 28;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, imageX - sample / 2, imageY - sample / 2, sample, sample, 0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
  }, [canEdit, cursor, fit.baseX, fit.baseY, fit.displayH, fit.displayW, view.panX, view.panY, view.zoom]);

  const pinNumber = (pin: PregradePin) => pins.findIndex((item) => item.id === pin.id) + 1;
  const facePins = pins.filter((pin) => pin.side === side);
  const popoverPin = pins.find((pin) => pin.id === popoverPinId);
  const popoverPoint = popoverPin ? imagePercentToStagePoint(popoverPin.x, popoverPin.y, fit, view) : null;

  return (
    <div ref={wrapRef} className="relative flex h-full min-h-0 items-center justify-center bg-surface-bg">
      <div
        ref={stageRef}
        data-pregrade-photo=""
        className={`relative overflow-hidden border border-border-default bg-surface-bg ${
          spaceDown || view.zoom > 1 ? 'cursor-grab' : ''
        }`}
        style={{
          width: natural.w > 1 ? stageSize.w : '100%',
          height: natural.w > 1 ? stageSize.h : '100%',
        }}
        onMouseMove={(event) => {
          const point = stagePoint(event.clientX, event.clientY);
          if (point) setCursor({ x: point.x, y: point.y });
          const drag = dragRef.current;
          if (!drag) return;
          if (drag.kind === 'pan') {
            const dx = event.clientX - drag.x;
            const dy = event.clientY - drag.y;
            if (Math.hypot(dx, dy) >= PAN_THRESHOLD) drag.moved = true;
            if (!drag.moved) return;
            setView((current) => ({
              ...current,
              panX: drag.panX + dx,
              panY: drag.panY + dy,
            }));
            return;
          }
          drag.moved = true;
          const percent = toPercent(event.clientX, event.clientY);
          if (percent) {
            warnIfOutside(percent.x, percent.y);
            onMovePin(drag.id, percent.x, percent.y);
          }
        }}
        onMouseLeave={() => setCursor(null)}
        onMouseUp={() => {
          if (dragRef.current?.kind === 'pan' && dragRef.current.moved) suppressClickRef.current = true;
          if (dragRef.current?.kind === 'pin' && dragRef.current.moved) suppressClickRef.current = true;
          dragRef.current = null;
        }}
        onDoubleClick={(event) => {
          if ((event.target as HTMLElement).closest('[data-pin-id], [data-pin-popover]')) return;
          const point = stagePoint(event.clientX, event.clientY);
          if (!point) return;
          if (view.zoom > 1) {
            setView({ zoom: 1, panX: 0, panY: 0 });
            return;
          }
          setView(zoomAtCursor(view, 2, point.x, point.y, fit));
        }}
      >
        {src ? (
          <>
            <div className="absolute left-2 top-2 z-40 flex items-center gap-2">
              <span className="border border-border-default bg-surface-panel px-2 py-1 text-xs text-text-primary">
                {ZH.zoom} {Math.round(view.zoom * 100)}%
              </span>
              <button
                type="button"
                className={OVERLAY_BTN}
                onClick={() => setView({ zoom: 1, panX: 0, panY: 0 })}
              >
                {ZH.resetView}
              </button>
            </div>
            <div
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: fit.displayW,
                height: fit.displayH,
                transform: `translate(${fit.baseX + view.panX}px, ${fit.baseY + view.panY}px) scale(${view.zoom})`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={src}
                alt={alt}
                className="h-full w-full select-none"
                draggable={false}
                onLoad={measure}
              />
            </div>
            <div
              className={`absolute inset-0 ${canEdit ? 'cursor-crosshair' : ''}`}
              onClick={(event) => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                if (!canEdit || spaceDown) return;
                if ((event.target as HTMLElement).closest('[data-pin-id]')) return;
                const percent = toPercent(event.clientX, event.clientY);
                if (!percent) return;
                warnIfOutside(percent.x, percent.y);
                onPlace(percent.x, percent.y, event.shiftKey);
              }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                if ((event.target as HTMLElement).closest('[data-pin-id]')) return;
                if (spaceDown || view.zoom > 1) {
                  dragRef.current = {
                    kind: 'pan',
                    x: event.clientX,
                    y: event.clientY,
                    panX: view.panX,
                    panY: view.panY,
                    moved: false,
                  };
                }
              }}
            />
            {facePins.map((pin) => {
              const severity = pinSeverity(pin);
              const size = PIN_SIZE[severity];
              const point = imagePercentToStagePoint(pin.x, pin.y, fit, view);
              const color = PIN_LABEL_COLORS[pin.label] || '#94a3b8';
              const active = pin.id === selectedPinId || pin.id === hoverPinId;
              return (
                <button
                  key={pin.id}
                  type="button"
                  data-pin-id={pin.id}
                  title={`${zhPinLabel(pin.label)} · ${zhSeverity(severity)}`}
                  className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white text-[11px] font-bold text-white shadow-md ${
                    active ? 'ring-2 ring-white' : ''
                  }`}
                  style={{
                    left: point.x,
                    top: point.y,
                    width: size,
                    height: size,
                    background: color,
                  }}
                  onMouseEnter={() => onHoverPin(pin.id)}
                  onMouseLeave={() => onHoverPin('')}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (suppressClickRef.current) {
                      suppressClickRef.current = false;
                      return;
                    }
                    onSelectPin(pin.id);
                  }}
                  onPointerDown={(event) => {
                    if (!canEdit) return;
                    event.stopPropagation();
                    event.preventDefault();
                    onSelectPin(pin.id);
                    onMoveStart();
                    dragRef.current = { kind: 'pin', id: pin.id, moved: false };
                  }}
                >
                  {pinNumber(pin)}
                </button>
              );
            })}
            {canEdit && cursor ? (
              <>
                <span
                  className="pointer-events-none absolute z-20 h-px w-6 -translate-x-1/2 -translate-y-1/2 bg-white/90"
                  style={{ left: cursor.x, top: cursor.y }}
                />
                <span
                  className="pointer-events-none absolute z-20 h-6 w-px -translate-x-1/2 -translate-y-1/2 bg-white/90"
                  style={{ left: cursor.x, top: cursor.y }}
                />
                <span
                  className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/90"
                  style={{ left: cursor.x, top: cursor.y, width: 24, height: 24 }}
                />
                <canvas
                  ref={loupeRef}
                  width={96}
                  height={96}
                  className="pointer-events-none absolute z-30 border border-white bg-black"
                  style={{
                    left: Math.min(fit.stageW - 104, cursor.x + 18),
                    top: Math.max(8, cursor.y - 114),
                    width: 96,
                    height: 96,
                  }}
                />
              </>
            ) : null}
            {outsideWarn ? (
              <p className="absolute bottom-2 left-2 right-2 z-40 border border-[#9f3a3a] bg-[#f7eeee] px-2 py-2 text-sm text-[#9f3a3a]">
                標記位於卡身以外，確認？
              </p>
            ) : null}
            {popoverPin && popoverPoint && canEdit ? (
              <div
                data-pin-popover
                className="absolute z-30 w-72 border border-border-default bg-surface-panel p-2 shadow-lg"
                style={{
                  left: Math.max(8, Math.min(fit.stageW - 296, popoverPoint.x + 16)),
                  top: Math.max(8, Math.min(fit.stageH - 220, popoverPoint.y + 16)),
                }}
              >
                <p className="mb-1 text-xs font-semibold">
                  {pinNumber(popoverPin)} · {zhPinLabel(popoverPin.label)}
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {LOCALIZED_ISSUES.map((label, index) => (
                    <button
                      key={label}
                      type="button"
                      className={`min-h-[40px] border px-2 text-left text-sm ${
                        popoverPin.label === label ? 'border-accent-brand bg-accent-brand/10' : 'border-border-default'
                      }`}
                      onClick={() => onLabel(label)}
                    >
                      {index + 1} · {zhPinLabel(label)}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-1">
                  {PREGRADE_PIN_SEVERITIES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`min-h-[40px] flex-1 border text-xs ${
                        pinSeverity(popoverPin) === item.id ? 'border-accent-brand bg-accent-brand/10' : 'border-border-default'
                      }`}
                      onClick={() => onSeverity(item.id)}
                    >
                      {ZH_SEVERITY_HINT[item.id]}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-1">
                  <button type="button" className={`${OVERLAY_BTN} flex-1 text-xs`} onClick={onCancelPopover}>
                    {ZH.done} · Esc
                  </button>
                  <button type="button" className={`${OVERLAY_BTN} flex-1 text-xs`} onClick={onDeletePin}>
                    {ZH.delete}
                  </button>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <p className="p-6 text-sm text-text-muted">{ZH.noPhoto}</p>
        )}
      </div>
    </div>
  );
}
