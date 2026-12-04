'use client';

import Link from 'next/link';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { AdminBatch, AdminCustomerOrder, AdminPaymentSummary } from '@/lib/grading/admin-types';
import { parseServicePlanLabel } from '@/lib/grading/admin-types';
import { batchDetailHref } from '@/lib/grading/admin-routes';
import {
  EXCEL_PENDING_FROM_STEP,
  isUnpaidQueueOrder,
  partnerDisplayName,
  shortBatchRef,
} from '@/lib/grading/admin-dashboard-stats';
import { FULL_STEP_COUNT, buildFullStepList } from '@/lib/grading/step-labels';
import ServicePlanBadge from './ServicePlanBadge';

type Props = {
  batches: AdminBatch[];
  orders: AdminCustomerOrder[];
  paymentMap: Record<string, AdminPaymentSummary>;
  loading?: boolean;
};

const STAGE_SHORT = [
  'Rec',
  'Sent',
  'Arr',
  'Prep',
  'ID',
  'Grade',
  'Asm',
  'QA',
  'H&L',
  'Done',
  'Pickup',
] as const;

/** Below this, columns get a fixed min width + horizontal scroll instead of crushing. */
const FLUID_MIN_WIDTH = 1100;
const SCROLL_COL_WIDTH = 128;

type LayoutMode = 'fluid' | 'scroll' | 'stack';

function layoutModeForWidth(width: number): LayoutMode {
  if (width <= 0) return 'fluid';
  if (width < 640) return 'stack';
  if (width < FLUID_MIN_WIDTH) return 'scroll';
  return 'fluid';
}

function BatchCard({
  batch,
  unpaid,
  excelPending,
}: {
  batch: AdminBatch;
  unpaid: boolean;
  excelPending: boolean;
}) {
  const plan = parseServicePlanLabel(batch.referenceCode);
  return (
    <Link
      href={batchDetailHref(batch.referenceCode)}
      className="block border border-border-default bg-surface-panel px-2 py-1.5 hover:border-accent-brand/60 transition-colors min-w-0 overflow-hidden"
      title={batch.referenceCode}
    >
      <div className="flex items-center justify-between gap-1 min-w-0">
        <span className="font-mono text-xs font-semibold text-text-primary truncate min-w-0">
          {shortBatchRef(batch.referenceCode)}
        </span>
        <span className="shrink-0 max-w-[45%] overflow-hidden">
          <ServicePlanBadge plan={plan} />
        </span>
      </div>
      <p className="mt-1 text-[11px] text-text-muted truncate">{partnerDisplayName(batch)}</p>
      <p className="text-[11px] text-text-secondary tabular-nums truncate">
        {batch.orderCount} ord · {batch.cardCount} cards
      </p>
      {(unpaid || excelPending) && (
        <div className="mt-1 flex flex-wrap gap-1">
          {unpaid ? (
            <span className="rounded-sm border border-accent-danger/40 bg-accent-danger/10 px-1 py-0.5 text-[10px] font-semibold text-accent-danger">
              Unpaid
            </span>
          ) : null}
          {excelPending ? (
            <span className="rounded-sm border border-accent-warn/40 bg-accent-warn/10 px-1 py-0.5 text-[10px] font-semibold text-accent-warn">
              Excel
            </span>
          ) : null}
        </div>
      )}
    </Link>
  );
}

export default function PipelineStatusBoard({ batches, orders, paymentMap, loading }: Props) {
  const stepLabels = useMemo(() => buildFullStepList(10), []);
  const rootRef = useRef<HTMLElement | null>(null);
  const [mode, setMode] = useState<LayoutMode>('fluid');

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const apply = (width: number) => {
      setMode(layoutModeForWidth(width));
    };

    apply(el.clientWidth);
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      apply(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const batchByRef = useMemo(
    () => new Map(batches.map((b) => [b.referenceCode, b])),
    [batches],
  );

  const unpaidRefs = useMemo(() => {
    const set = new Set<string>();
    for (const order of orders) {
      if (isUnpaidQueueOrder(order, batchByRef, paymentMap)) {
        set.add(order.batchReferenceCode);
      }
    }
    return set;
  }, [orders, batchByRef, paymentMap]);

  const columns = useMemo(() => {
    const buckets: AdminBatch[][] = Array.from({ length: FULL_STEP_COUNT }, () => []);
    for (const batch of batches) {
      const step = Math.max(0, Math.min(10, batch.completedStepIndex));
      buckets[step].push(batch);
    }
    for (const list of buckets) {
      list.sort((a, b) => a.referenceCode.localeCompare(b.referenceCode));
    }
    return buckets;
  }, [batches]);

  const trackStyle: React.CSSProperties =
    mode === 'fluid'
      ? {
          display: 'grid',
          gridTemplateColumns: `repeat(${FULL_STEP_COUNT}, minmax(0, 1fr))`,
          gap: '0.5rem',
          width: '100%',
        }
      : mode === 'scroll'
        ? {
            display: 'grid',
            gridTemplateColumns: `repeat(${FULL_STEP_COUNT}, ${SCROLL_COL_WIDTH}px)`,
            gap: '0.5rem',
            width: 'max-content',
            maxWidth: 'none',
          }
        : {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            width: '100%',
          };

  return (
    <section
      ref={rootRef}
      className="panel p-3 space-y-3 w-full min-w-0 max-w-full overflow-hidden"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 min-w-0">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-text-primary">Pipeline status</h2>
          <p className="text-xs text-text-muted mt-0.5">
            View-only board. Click a batch to edit step, store, or hub status.
            {mode === 'scroll' ? ' Swipe / scroll sideways for all stages.' : null}
          </p>
        </div>
        {loading ? <p className="text-xs text-text-muted shrink-0">Loading…</p> : null}
      </div>

      <div
        className={`w-full min-w-0 max-w-full ${
          mode === 'scroll' ? 'overflow-x-auto overscroll-x-contain' : 'overflow-x-hidden'
        }`}
      >
        <div style={trackStyle}>
          {columns.map((columnBatches, step) => (
            <div
              key={step}
              className={`min-w-0 border border-border-default/80 bg-surface-bg/40 ${
                mode === 'stack' ? 'flex flex-col' : ''
              }`}
            >
              <div
                className={`border-b border-border-default bg-surface-panel px-2 py-2 ${
                  mode === 'stack' ? 'flex items-center justify-between gap-2' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold">
                    {step} · {STAGE_SHORT[step]}
                  </p>
                  <p
                    className="text-xs text-text-muted truncate"
                    title={stepLabels[step]?.label}
                  >
                    {stepLabels[step]?.label}
                  </p>
                </div>
                <p className="font-mono text-xs tabular-nums text-text-primary shrink-0">
                  {columnBatches.length}
                </p>
              </div>
              <div
                className={`p-1.5 space-y-1.5 min-w-0 ${
                  mode === 'stack'
                    ? columnBatches.length > 0
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-1.5 space-y-0'
                      : ''
                    : 'max-h-[420px] overflow-y-auto'
                }`}
              >
                {columnBatches.length === 0 ? (
                  <p className="px-1 py-3 text-center text-[11px] text-text-muted">—</p>
                ) : (
                  columnBatches.map((batch) => (
                    <BatchCard
                      key={batch.id}
                      batch={batch}
                      unpaid={unpaidRefs.has(batch.referenceCode)}
                      excelPending={
                        batch.completedStepIndex >= EXCEL_PENDING_FROM_STEP &&
                        !batch.psaExcelImported
                      }
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
