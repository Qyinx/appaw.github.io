'use client';

import { useEffect, useRef } from 'react';

export default function PregradeCustomerSignature({
  hint,
  value,
  onChange,
}: {
  hint: string;
  value: string;
  onChange: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const inked = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;

  function paintValue() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || drawing.current) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    const data = valueRef.current;
    if (!data) {
      inked.current = false;
      return;
    }
    const image = new Image();
    image.onload = () => {
      if (drawing.current) return;
      ctx.drawImage(image, 0, 0, rect.width, rect.height);
      inked.current = true;
    };
    image.src = data;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const size = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#2B2823';
      paintValue();
    };
    size();
    window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
  }, []);

  useEffect(() => {
    paintValue();
  }, [value]);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function emit() {
    const canvas = canvasRef.current;
    if (canvas && inked.current) onChange(canvas.toDataURL('image/png'));
  }

  return (
    <div>
      <div className="pg-sigwrap">
        <canvas
          ref={canvasRef}
          className="pg-sig"
          aria-label={hint}
          onPointerDown={(e) => {
            drawing.current = true;
            inked.current = true;
            try {
              canvasRef.current?.setPointerCapture(e.pointerId);
            } catch {
              /* capture optional */
            }
            const ctx = canvasRef.current?.getContext('2d');
            if (!ctx) return;
            const p = pos(e);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const ctx = canvasRef.current?.getContext('2d');
            if (!ctx) return;
            const p = pos(e);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
            emit();
          }}
          onPointerUp={() => {
            drawing.current = false;
            emit();
          }}
          onPointerCancel={() => {
            drawing.current = false;
            emit();
          }}
        />
        <div className="pg-sighint">{hint}</div>
      </div>
    </div>
  );
}
