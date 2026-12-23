'use client';

import { useEffect, useRef, useState } from 'react';
import { customerBand } from '@/lib/grading/pregrade-customer-bands';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';
import {
  BAND_STYLE,
  LIST_PAGE,
  decisionCounts,
  decisionOf,
  padId,
  sortedCards,
  type DecisionMap,
} from '@/lib/grading/pregrade-customer-flow';
import type { PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';
import { BandChip, DecisionState } from './PregradeCustomerMarks';

export default function PregradeCustomerList({
  cards,
  decisions,
  zh,
  canSign,
  bulkArmed,
  error,
  onOpen,
  onNextPending,
  onBulk,
  onConfirm,
  onBack,
}: {
  cards: PublicPregradeCard[];
  decisions: DecisionMap;
  zh: boolean;
  canSign: boolean;
  bulkArmed: boolean;
  error: string;
  onOpen: (cardId: string) => void;
  onNextPending: () => void;
  onBulk: () => void;
  onConfirm: () => void;
  onBack: () => void;
}) {
  const copy = customerCopy(zh);
  const counts = decisionCounts(cards, decisions);
  const list = sortedCards(cards);
  const [shown, setShown] = useState(LIST_PAGE);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const total = cards.length;

  useEffect(() => {
    setShown(LIST_PAGE);
  }, [cards.length]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || shown >= list.length || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown((value) => Math.min(list.length, value + LIST_PAGE));
        }
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [list.length, shown]);

  const visible = list.slice(0, shown);
  const canBulk = cards.some((card) => {
    const band = customerBand(card);
    return band === 'high' || band === 'upper';
  });

  return (
    <section className="pg-screen">
      <h1>{copy.stepReview}</h1>
      <div className="pg-stickyhead">
        <div className="pg-shrow">
          <div className="pg-progtext pg-num" role="status">
            {copy.decidedOf(counts.decided, total, counts.pend)}
            <div className="progsub">
              GO {counts.go}・NO GO {counts.not}
            </div>
          </div>
          <button type="button" className="pg-nextpend" disabled={counts.pend === 0} onClick={onNextPending}>
            {counts.pend === 0 ? copy.allDecided : copy.nextPending}
          </button>
        </div>
        <div className="pg-progressbar" aria-hidden="true">
          <i style={{ background: '#2B2823', width: `${total ? (counts.go / total) * 100 : 0}%` }} />
          <i style={{ background: '#B4AA97', width: `${total ? (counts.not / total) * 100 : 0}%` }} />
        </div>
      </div>
      {canSign && canBulk ? (
        <div className="pg-bulkbar">
          <button type="button" className={`pg-bulkbtn${bulkArmed ? ' armed' : ''}`} onClick={onBulk}>
            {bulkArmed ? copy.bulkConfirm : copy.bulk}
          </button>
        </div>
      ) : null}
      <p className="pg-listmeta pg-num">{copy.listMeta(visible.length, list.length)}</p>
      <div className="pg-panel pg-cardlistpanel">
        {visible.map((card) => {
          const band = customerBand(card);
          return (
            <button
              key={card.id}
              type="button"
              className="pg-cardrow"
              aria-label={copy.card(card.index)}
              onClick={() => onOpen(card.id)}
            >
              <span className="spine" style={{ background: band ? BAND_STYLE[band].color : 'transparent' }} />
              <span className="cardidx pg-num">{padId(card.index, total)}</span>
              <span className="cardno">{copy.card(card.index)}</span>
              {band ? <BandChip band={band} zh={zh} size="sm" /> : null}
              <span className="sp" />
              <DecisionState decision={decisionOf(card, decisions)} zh={zh} />
              <span className="chev" aria-hidden="true">
                ›
              </span>
            </button>
          );
        })}
        {shown < list.length ? (
          <div className="pg-sentinel" ref={sentinelRef}>
            {copy.moreCards(list.length - shown)}
          </div>
        ) : null}
      </div>
      {error ? (
        <p className="pg-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="pg-dock">
        <button type="button" className={`pg-cta${counts.pend === 0 ? ' pg-cta-primary' : ''}`} disabled={counts.pend > 0} onClick={onConfirm}>
          {counts.pend > 0 ? copy.remaining(counts.pend) : copy.goConfirm}
        </button>
        <button type="button" className="pg-backlink" onClick={onBack}>
          ← {copy.stepOverview}
        </button>
      </div>
    </section>
  );
}
