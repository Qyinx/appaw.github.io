'use client';

import React, { useEffect, useRef } from 'react';
import { ZH, zhLevelShort } from '@/lib/grading/pregrade-display-zh';
import type { PregradeCard } from '@/lib/grading/pregrade-types';

type QueueCard = PregradeCard & { frontSrc?: string };

type Props = {
  cards: QueueCard[];
  activeId: string;
  onSelect: (id: string) => void;
};

function scrollSelectedIntoQueue(container: HTMLElement, item: HTMLElement) {
  const c = container.getBoundingClientRect();
  const i = item.getBoundingClientRect();
  if (i.top < c.top) container.scrollTop -= c.top - i.top;
  else if (i.bottom > c.bottom) container.scrollTop += i.bottom - c.bottom;
}

export default function PregradeCardQueue({ cards, activeId, onSelect }: Props) {
  const graded = cards.filter((card) => card.pregradeLevel).length;
  const listRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const container = listRef.current;
    const item = selectedRef.current;
    if (!container || !item) return;
    scrollSelectedIntoQueue(container, item);
  }, [activeId]);

  return (
    <aside className="flex h-full min-h-0 flex-col border border-border-default bg-surface-panel" data-pregrade-queue="">
      <p className="border-b border-border-default px-3 py-2 text-sm font-semibold">
        {ZH.graded(graded, cards.length)}
      </p>
      <div ref={listRef} className="pregrade-scroll-contain min-h-0 flex-1">
        {cards.map((card) => {
          const selected = card.id === activeId;
          return (
            <button
              key={card.id}
              ref={selected ? selectedRef : undefined}
              type="button"
              data-card-id={card.id}
              onClick={() => onSelect(card.id)}
              className={`flex min-h-[40px] w-full items-center gap-2 border-b border-border-default px-2 py-1.5 text-left text-sm ${
                selected ? 'bg-accent-brand/10 border-l-4 border-l-accent-brand' : 'hover:bg-surface-raised'
              }`}
            >
              {card.frontSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={card.frontSrc} alt="" className="h-10 w-8 shrink-0 object-cover bg-surface-raised" />
              ) : (
                <span className="flex h-10 w-8 shrink-0 items-center justify-center bg-surface-raised text-[10px] text-text-muted">
                  —
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{ZH.card(card.index)}</span>
                <span className="block truncate text-[11px] text-text-secondary">
                  {card.pregradeLevel ? zhLevelShort(card.pregradeLevel) : ZH.ungraded}
                </span>
              </span>
              {card.pins.length > 0 ? (
                <span className="inline-flex min-h-[20px] min-w-[20px] shrink-0 items-center justify-center rounded-full bg-text-primary px-1.5 text-[11px] font-semibold text-surface-bg">
                  {card.pins.length}
                </span>
              ) : null}
              {card.pregradeLevel ? (
                <span className="shrink-0 text-sm font-semibold text-accent-brand" aria-label={ZH.graded(1, 1)}>
                  ✓
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
