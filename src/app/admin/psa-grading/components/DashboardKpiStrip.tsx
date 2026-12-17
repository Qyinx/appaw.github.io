'use client';

import React from 'react';
import type { DashboardKpis } from '@/lib/grading/admin-dashboard-stats';
import { formatHkd } from '@/lib/grading/admin-format';

type Props = {
  kpis: DashboardKpis;
  onSelectTab?: (tab: 'unpaid' | 'recording' | 'pickup') => void;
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
  const className = `panel px-3 py-3 min-h-[72px] min-w-0 w-full text-left overflow-hidden ${
    onClick ? 'hover:border-accent-brand/50 transition-colors cursor-pointer' : ''
  } ${warn ? 'border-accent-warn/40' : ''}`;

  const body = (
    <>
      <p className="text-[10px] uppercase tracking-[0.14em] text-text-secondary font-semibold truncate">
        {label}
      </p>
      <p
        className={`mt-1 text-base sm:text-lg font-semibold tabular-nums font-mono truncate ${
          warn ? 'text-accent-warn' : 'text-text-primary'
        }`}
        title={value}
      >
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-xs text-text-muted truncate">{hint}</p> : null}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick}>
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
    <div className="grid gap-2 grid-cols-2 md:grid-cols-3 xl:grid-cols-6 min-w-0">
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
          hint="Queue HKD"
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
      />
    </div>
  );
}
