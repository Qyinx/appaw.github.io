'use client';

import Link from 'next/link';
import React, { useMemo } from 'react';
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
import ops from './ops.module.css';

type Props = {
  batches: AdminBatch[];
  orders: AdminCustomerOrder[];
  paymentMap: Record<string, AdminPaymentSummary>;
  loading?: boolean;
};

function BatchCard({ batch, unpaid, excelPending }: { batch: AdminBatch; unpaid: boolean; excelPending: boolean }) {
  const plan = parseServicePlanLabel(batch.referenceCode);
  return (
    <Link href={batchDetailHref(batch.referenceCode)} className={ops.pipeCard} title={batch.referenceCode}>
      <span className={ops.pipeCardRef}>{shortBatchRef(batch.referenceCode)}</span>
      <span className={ops.pipeCardPlan}><ServicePlanBadge plan={plan} /></span>
      <span className={ops.pipeCardMeta}>{partnerDisplayName(batch)}</span>
      <span className={ops.pipeCardMeta}>{batch.orderCount} orders · {batch.cardCount} cards</span>
      {(unpaid || excelPending) && (
        <span className={ops.badgeRow}>
          {unpaid ? <span className={ops.badgeDanger}>Unpaid</span> : null}
          {excelPending ? <span className={ops.badgeWarn}>Excel pending</span> : null}
        </span>
      )}
    </Link>
  );
}

export default function PipelineStatusBoard({ batches, orders, paymentMap, loading }: Props) {
  const stepLabels = useMemo(() => buildFullStepList(10), []);
  const batchByRef = useMemo(() => new Map(batches.map((b) => [b.referenceCode, b])), [batches]);
  const unpaidRefs = useMemo(() => {
    const set = new Set<string>();
    for (const order of orders) {
      if (isUnpaidQueueOrder(order, batchByRef, paymentMap)) set.add(order.batchReferenceCode);
    }
    return set;
  }, [orders, batchByRef, paymentMap]);
  const columns = useMemo(() => {
    const buckets: AdminBatch[][] = Array.from({ length: FULL_STEP_COUNT }, () => []);
    for (const batch of batches) {
      const step = Math.max(0, Math.min(10, batch.completedStepIndex));
      buckets[step].push(batch);
    }
    for (const list of buckets) list.sort((a, b) => a.referenceCode.localeCompare(b.referenceCode));
    return buckets;
  }, [batches]);
  const totalCards = batches.reduce((n, b) => n + (b.cardCount || 0), 0);
  const activeStages = columns.filter((c) => c.length > 0).length;

  return (
    <section className={ops.panel} aria-label="Pipeline status">
      <div className={ops.panelHead}>
        <div>
          <h2 className={ops.panelTitle}>Pipeline status</h2>
          <p className={ops.panelHint}>{batches.length} batches · {totalCards} cards · {activeStages} active stages. Click a batch to edit.</p>
        </div>
        {loading ? <span className={ops.cellMuted}>Loading…</span> : null}
      </div>
      <div className={ops.pipeSummary} aria-hidden="true">
        {columns.map((c, step) => (
          <span key={step} className={c.length ? ops.pipeSummaryOn : ops.pipeSummaryOff} title={`${step} ${stepLabels[step]?.label}: ${c.length}`}>
            <b>{step}</b><i>{c.length}</i>
          </span>
        ))}
      </div>
      <div className={ops.pipeStages}>
        {columns.map((columnBatches, step) => (
          <div key={step} className={columnBatches.length ? ops.pipeStage : ops.pipeStageEmpty}>
            <div className={ops.pipeStageHead}>
              <span className={ops.pipeStepNum}>{step}</span>
              <span className={ops.pipeStageLabel}>{stepLabels[step]?.label}</span>
              <span className={ops.pipelineCount} aria-label={`${columnBatches.length} batches`}>{columnBatches.length}</span>
            </div>
            {columnBatches.length === 0 ? (
              <p className={ops.pipeEmpty}>No batches</p>
            ) : (
              <div className={ops.pipeCards}>
                {columnBatches.map((batch) => (
                  <BatchCard key={batch.id} batch={batch} unpaid={unpaidRefs.has(batch.referenceCode)} excelPending={batch.completedStepIndex >= EXCEL_PENDING_FROM_STEP && !batch.psaExcelImported} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
