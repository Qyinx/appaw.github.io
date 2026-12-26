'use client';

import React from 'react';
import type { DashboardKpis } from '@/lib/grading/admin-dashboard-stats';
import { formatHkd } from '@/lib/grading/admin-format';
import ops from './ops.module.css';

type Props = {
  kpis: DashboardKpis;
  onSelectTab?: (tab: 'unpaid' | 'recording' | 'pickup' | 'all' | 'excel') => void;
  /** false = grader: show unpaid card count, not outstanding HKD. */
  showMoneyAmounts?: boolean;
};

function KpiCard({
  label,
  value,
  hint,
  onClick,
  warn,
}: {
  label: string;
  value: string;
  hint?: string;
  onClick?: () => void;
  warn?: boolean;
}) {
  const className = warn ? `${ops.kpi} ${ops.kpiWarn}` : ops.kpi;
  const body = (
    <>
      <span className={ops.kpiLabel}>{label}</span>
      <span className={ops.kpiValue} title={value}>{value}</span>
      {hint ? <span className={ops.kpiHint}>{hint}</span> : null}
    </>
  );
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} aria-label={`${label}: ${value}. ${hint ?? ''}`.trim()}>
        {body}
      </button>
    );
  }
  return <div className={className}>{body}</div>;
}

export default function DashboardKpiStrip({
  kpis,
  onSelectTab,
  showMoneyAmounts = true,
}: Props) {
  return (
    <div className={ops.kpiGrid}>
      <KpiCard
        label="Unpaid queue"
        value={String(kpis.unpaidOrderCount)}
        hint="Orders after submit"
        warn={kpis.unpaidOrderCount > 0}
        onClick={onSelectTab ? () => onSelectTab('unpaid') : undefined}
      />
      {showMoneyAmounts ? (
        <KpiCard
          label="Outstanding"
          value={formatHkd(kpis.outstandingHkd)}
          hint="Unsettled in queue"
          warn={kpis.outstandingHkd > 0}
          onClick={onSelectTab ? () => onSelectTab('unpaid') : undefined}
        />
      ) : (
        <KpiCard
          label="Unpaid cards"
          value={String(kpis.unpaidCardCount)}
          hint="In unpaid queue"
          warn={kpis.unpaidCardCount > 0}
          onClick={onSelectTab ? () => onSelectTab('unpaid') : undefined}
        />
      )}
      <KpiCard
        label="Recording"
        value={String(kpis.recordingBatchCount)}
        hint="Step 0"
        onClick={onSelectTab ? () => onSelectTab('recording') : undefined}
      />
      <KpiCard
        label="In PSA"
        value={String(kpis.inPsaBatchCount)}
        hint="Steps 1–8"
        onClick={onSelectTab ? () => onSelectTab('all') : undefined}
      />
      <KpiCard
        label="Pickup"
        value={String(kpis.pickupBatchCount)}
        hint="Steps 9–10"
        onClick={onSelectTab ? () => onSelectTab('pickup') : undefined}
      />
      <KpiCard
        label="Excel pending"
        value={String(kpis.excelPendingCount)}
        hint="Step 9+"
        warn={kpis.excelPendingCount > 0}
        onClick={onSelectTab ? () => onSelectTab('excel') : undefined}
      />
    </div>
  );
}
