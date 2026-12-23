'use client';

import { useEffect, useState } from 'react';
import { CUSTOMER_BANDS, bandLabel, countBands } from '@/lib/grading/pregrade-customer-bands';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';
import { BAND_STYLE } from '@/lib/grading/pregrade-customer-flow';
import { prefersReducedMotion } from '@/lib/grading/pregrade-customer-motion';
import type { PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';
import { BandChip } from './PregradeCustomerMarks';
import PregradeCustomerLegal from './PregradeCustomerLegal';

export default function PregradeCustomerBriefing({
  cards,
  zh,
  ack,
  error,
  onAck,
  onStart,
}: {
  cards: PublicPregradeCard[];
  zh: boolean;
  ack: boolean;
  error: string;
  onAck: (checked: boolean) => void;
  onStart: () => void;
}) {
  const copy = customerCopy(zh);
  const total = cards.length;
  const counts = countBands(cards);
  const [shown, setShown] = useState(prefersReducedMotion() ? total : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(total);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 550);
      setShown(Math.round(total * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [total]);

  const circumference = 2 * Math.PI * 54;
  let offset = 0;

  return (
    <section className="pg-screen">
      <h1>{copy.title}</h1>
      <div className="pg-panel hero">
        <h2>{copy.bandSpread}</h2>
        <div className="pg-donutwrap">
          <div className="pg-donut">
            <svg width="176" height="176" viewBox="0 0 132 132" role="img" aria-label={copy.bandSpread}>
              {CUSTOMER_BANDS.map((band) => {
                const frac = total ? counts[band] / total : 0;
                const dash = Math.max(frac * circumference - 2.5, 0);
                const node = (
                  <circle
                    key={band}
                    cx="66"
                    cy="66"
                    r="54"
                    fill="none"
                    stroke={BAND_STYLE[band].color}
                    strokeWidth="17"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={-offset * circumference}
                  />
                );
                offset += frac;
                return node;
              })}
            </svg>
            <div className="centre">
              <b className="pg-num">{shown}</b>
              <span>{zh ? '張' : total === 1 ? 'card' : 'cards'}</span>
            </div>
          </div>
          <div className="pg-stack" aria-hidden="true">
            {CUSTOMER_BANDS.map((band) => (
              <i key={band} style={{ background: BAND_STYLE[band].color, width: `${total ? (counts[band] / total) * 100 : 0}%` }} />
            ))}
          </div>
          <div className="pg-legend">
            {CUSTOMER_BANDS.map((band) => (
              <div key={band} className="pg-lrow" aria-label={`${bandLabel(band, zh)} ${counts[band]}`}>
                <BandChip band={band} zh={zh} />
                <span className="sp" />
                <span className="ct pg-num">{copy.cardCount(counts[band])}</span>
                <span className="pc pg-num">{total ? ((counts[band] / total) * 100).toFixed(1) : '0.0'}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {error ? (
        <p className="pg-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="pg-dock">
        <label className="pg-ack">
          <input type="checkbox" checked={ack} onChange={(e) => onAck(e.target.checked)} />
          <span>{copy.disclaimer}</span>
        </label>
        <button type="button" className="pg-cta pg-cta-primary" disabled={!ack} onClick={onStart}>
          {copy.startReview}
        </button>
        <PregradeCustomerLegal zh={zh} />
      </div>
    </section>
  );
}
