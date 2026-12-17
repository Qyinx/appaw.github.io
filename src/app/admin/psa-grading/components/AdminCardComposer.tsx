'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { paidToggleFields, parseCostInput } from '@/lib/grading/admin-utils';
import OpsChip from './OpsChip';

export type CardComposerValue = {
  cardName: string;
  certNumber: string | null;
  grade: string | null;
  isPaid: boolean;
  totalCost: number | null;
  receivedCost: number | null;
  psaUpgraded: boolean;
};

type Props = {
  /** Plan promo fee prefilled into Total. */
  defaultTotalCost: number | null;
  disabled?: boolean;
  /** UI only — backend still rejects forbidden writes. */
  canWritePrice?: boolean;
  /** UI only — backend still rejects forbidden writes. */
  canWritePayment?: boolean;
  /** Show cert + grade inputs (Reholder). */
  showCertFields?: boolean;
  /** Commit a named card into the settled (bottom) list. */
  onCommit: (value: CardComposerValue) => void;
};

const emptyComposer = (defaultTotalCost: number | null): CardComposerValue => ({
  cardName: '',
  certNumber: null,
  grade: null,
  isPaid: false,
  totalCost: defaultTotalCost,
  receivedCost: null,
  psaUpgraded: false,
});

/**
 * Sticky bottom composer for adding one named card to an existing order.
 * Commit inserts that card at the bottom of the settled list.
 */
export default function AdminCardComposer({
  defaultTotalCost,
  disabled = false,
  canWritePrice = true,
  canWritePayment = true,
  showCertFields = false,
  onCommit,
}: Props) {
  const nameId = useId();
  const certId = useId();
  const gradeId = useId();
  const totalId = useId();
  const receivedId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<CardComposerValue>(() => emptyComposer(defaultTotalCost));

  useEffect(() => {
    setDraft((prev) => {
      if (prev.cardName.trim() || prev.totalCost != null) return prev;
      return { ...prev, totalCost: defaultTotalCost };
    });
  }, [defaultTotalCost]);

  const patch = (next: Partial<CardComposerValue>) => {
    setDraft((prev) => ({ ...prev, ...next }));
  };

  const commit = () => {
    if (disabled) return;
    const name = draft.cardName.trim();
    if (!name) {
      nameRef.current?.focus();
      return;
    }
    onCommit({
      ...draft,
      cardName: name,
      certNumber: draft.certNumber?.trim() || null,
      grade: draft.grade?.trim() || null,
    });
    setDraft(emptyComposer(defaultTotalCost));
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  return (
    <div
      className="sticky bottom-0 z-30 -mx-[var(--space-page-x)] px-[var(--space-page-x)] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-border-strong bg-surface-bg/95 backdrop-blur-sm"
      role="region"
      aria-label="Add card"
    >
      <div className="panel-raised p-3 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
            New card
          </p>
          <p className="text-xs text-text-muted">
            {showCertFields
              ? 'Reholder: enter cert from the slab label. Grade optional until PSA returns.'
              : 'Enter inserts the card at the bottom of the list.'}
          </p>
        </div>

        <div
          className={`grid gap-3 items-end ${
            showCertFields
              ? 'lg:grid-cols-[minmax(0,1.2fr)_minmax(7rem,0.7fr)_minmax(4.5rem,0.45fr)_auto_auto_auto_auto_auto]'
              : 'lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto_auto]'
          }`}
        >
          <div className="min-w-0">
            <label htmlFor={nameId} className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
              Card name
            </label>
            <input
              ref={nameRef}
              id={nameId}
              type="text"
              value={draft.cardName}
              disabled={disabled}
              onChange={(e) => patch({ cardName: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commit();
                }
              }}
              placeholder="Type name, then Enter"
              className="w-full border border-border-strong bg-surface-bg px-3 py-2.5 text-sm min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
            />
          </div>

          {showCertFields && (
            <>
              <div className="min-w-0">
                <label htmlFor={certId} className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
                  Cert #
                </label>
                <input
                  id={certId}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  spellCheck={false}
                  value={draft.certNumber ?? ''}
                  disabled={disabled}
                  onChange={(e) => patch({ certNumber: e.target.value || null })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commit();
                    }
                  }}
                  placeholder="e.g. 82345678"
                  className="w-full border border-border-strong bg-surface-bg px-2.5 py-2.5 text-sm font-mono min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor={gradeId} className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
                  Grade
                </label>
                <input
                  id={gradeId}
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={draft.grade ?? ''}
                  disabled={disabled}
                  onChange={(e) => patch({ grade: e.target.value || null })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commit();
                    }
                  }}
                  placeholder="e.g. 10"
                  className="w-full border border-border-strong bg-surface-bg px-2.5 py-2.5 text-sm font-mono min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
                />
              </div>
            </>
          )}

          <div className="flex items-center gap-2 text-sm whitespace-nowrap min-h-[44px] px-1">
            <OpsChip
              tone="paid"
              mode="toggle"
              size="md"
              pressed={draft.isPaid}
              disabled={disabled || !canWritePayment}
              label="Paid"
              onToggle={(next) => patch(paidToggleFields(next, draft.totalCost, draft.receivedCost))}
            />
            <span className="text-text-secondary">Paid</span>
          </div>

          <div>
            <label htmlFor={totalId} className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
              Total
            </label>
            <input
              id={totalId}
              type="number"
              min={0}
              disabled={disabled || !canWritePrice}
              value={draft.totalCost ?? ''}
              onChange={(e) => patch({ totalCost: parseCostInput(e.target.value) })}
              className="w-[6.5rem] border border-border-strong bg-surface-bg px-2.5 py-2 text-sm font-mono font-tabular text-right min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
            />
          </div>

          <div>
            <label htmlFor={receivedId} className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
              Received
            </label>
            <input
              id={receivedId}
              type="number"
              min={0}
              disabled={disabled || !canWritePayment}
              value={draft.receivedCost ?? ''}
              onChange={(e) => patch({ receivedCost: parseCostInput(e.target.value) })}
              className="w-[6.5rem] border border-border-strong bg-surface-bg px-2.5 py-2 text-sm font-mono font-tabular text-right min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
            />
          </div>

          <div className="flex items-center gap-2 text-sm whitespace-nowrap min-h-[44px] px-1">
            <OpsChip
              tone="upgrade"
              mode="toggle"
              size="md"
              pressed={draft.psaUpgraded}
              disabled={disabled}
              label="PSA upgraded"
              onToggle={(next) => patch({ psaUpgraded: next })}
            />
            <span className="text-text-secondary">PSA up</span>
          </div>

          <button
            type="button"
            className="btn btn-primary min-h-[44px] px-4"
            onClick={commit}
            disabled={disabled || !draft.cardName.trim()}
          >
            Add to list
          </button>
        </div>
      </div>
    </div>
  );
}
