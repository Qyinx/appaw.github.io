'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { invalidateGradingListCache, loadFyReport } from '@/lib/grading/admin-api';
import type { AdminFyBatchRow, AdminFyReport } from '@/lib/grading/admin-types';
import { parseServicePlanLabel } from '@/lib/grading/admin-types';
import { formatHkd } from '@/lib/grading/admin-format';
import { batchDetailHref } from '@/lib/grading/admin-routes';
import {
  getCurrentHkFyYear,
  hkFyRange,
  hkFyYearOptions,
} from '@/lib/grading/hk-fy';
import BatchCostEditor from '../components/BatchCostEditor';
import BatchReferenceLink from '../components/BatchReferenceLink';
import FyFinanceChart from '../components/FyFinanceChart';
import ServicePlanBadge from '../components/ServicePlanBadge';

function formatWhen(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString();
}

function partnerName(row: AdminFyBatchRow): string {
  return row.partner?.name?.trim() || 'Store';
}

/**
 * Per-card sanity ceiling. The priciest plan is well under this, so a
 * per-card benefit/cost/profit above it almost certainly means a keying
 * error (extra zero, batch total entered on one line, …), not real margin.
 */
const EXTREME_PER_CARD_HKD = 6000;

type BatchFinanceChecks = {
  /** Profit cannot be trusted yet (no cost lines entered). */
  incomplete: boolean;
  completeness: string;
  completenessTone: 'ok' | 'warn';
  anomalies: string[];
};

function batchFinanceChecks(batch: AdminFyBatchRow): BatchFinanceChecks {
  const incomplete = batch.missingCosts || batch.costLineCount === 0;
  const completeness = incomplete
    ? 'Incomplete — no costs'
    : batch.proofImageCount < batch.costLineCount
      ? `Partial proof ${batch.proofImageCount}/${batch.costLineCount}`
      : 'Complete';
  const anomalies: string[] = [];
  if (batch.listedTotalHkd > 0 && batch.benefitHkd > batch.listedTotalHkd) {
    anomalies.push(
      `Overpaid +${formatHkd(batch.benefitHkd - batch.listedTotalHkd)} vs listed`,
    );
  }
  if (batch.listedTotalHkd === 0 && batch.benefitHkd > 0) {
    anomalies.push('Benefit with no listed total');
  }
  if (batch.benefitHkd < 0 || batch.costHkd < 0 || batch.listedTotalHkd < 0) {
    anomalies.push('Negative amount');
  }
  if (
    batch.cardCount === 0 &&
    (batch.benefitHkd !== 0 || batch.costHkd !== 0 || batch.listedTotalHkd !== 0)
  ) {
    anomalies.push('Money recorded with 0 cards');
  }
  if (batch.cardCount > 0) {
    const perCard = (label: string, total: number) => {
      const value = total / batch.cardCount;
      if (Math.abs(value) > EXTREME_PER_CARD_HKD) {
        anomalies.push(`${label} ${formatHkd(Math.round(value))}/card — check`);
      }
    };
    perCard('Benefit', batch.benefitHkd);
    perCard('Cost', batch.costHkd);
    if (!incomplete) perCard('Profit', batch.profitHkd);
  }
  if (batch.completedStepIndex >= 9 && batch.costHkd > 0 && batch.benefitHkd === 0) {
    anomalies.push('Costs but no benefit at pickup stage');
  }
  return {
    incomplete,
    completeness,
    completenessTone: completeness === 'Complete' ? 'ok' : 'warn',
    anomalies,
  };
}

export default function FinanceDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fyParam = searchParams.get('fy');
  const fy = useMemo(() => {
    const n = fyParam ? Number(fyParam) : getCurrentHkFyYear();
    return Number.isInteger(n) && n >= 2000 && n <= 2100 ? n : getCurrentHkFyYear();
  }, [fyParam]);

  const fyMeta = hkFyRange(fy);
  const yearOptions = useMemo(() => hkFyYearOptions(), []);

  const [report, setReport] = useState<AdminFyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const setFy = useCallback(
    (next: number) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next === getCurrentHkFyYear()) params.delete('fy');
      else params.set('fy', String(next));
      const qs = params.toString();
      router.replace(qs ? `?${qs}` : '?', { scroll: false });
    },
    [router, searchParams],
  );

  const load = useCallback(
    async (force = false) => {
      setError('');
      setLoading(true);
      try {
        if (force) invalidateGradingListCache();
        const data = await loadFyReport(fy, force);
        setReport(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setReport(null);
      } finally {
        setLoading(false);
      }
    },
    [fy],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const summary = report?.summary;
  const profitIncomplete = (summary?.batchesMissingCosts ?? 0) > 0;
  const anomalyBatchCount = useMemo(
    () =>
      (report?.batches ?? []).filter((b) => batchFinanceChecks(b).anomalies.length > 0)
        .length,
    [report],
  );

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <Link href="/admin/psa-grading" className="text-sm text-accent-link hover:underline">
            ← Dashboard
          </Link>
          <h2 className="text-xl font-semibold mt-2">Financial year report</h2>
          <p className="text-sm text-text-muted mt-1">
            HK Ltd FY (1 Apr – 31 Mar). Benefit from customer received; costs entered per batch
            with proof uploads.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2 shrink-0">
          <div>
            <label htmlFor="fy-picker" className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
              Financial year
            </label>
            <select
              id="fy-picker"
              value={fy}
              onChange={(e) => setFy(Number(e.target.value))}
              className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px] min-w-[200px]"
            >
              {yearOptions.map((y) => {
                const meta = hkFyRange(y);
                return (
                  <option key={y} value={y}>
                    {meta?.label ?? `FY${y}`}
                  </option>
                );
              })}
            </select>
          </div>
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            onClick={() => void load(true)}
          >
            Refresh
          </button>
        </div>
      </div>

      {fyMeta ? (
        <p className="text-xs text-text-muted font-mono">
          Range {fyMeta.from.slice(0, 10)} → {fyMeta.to.slice(0, 10)} · batches by createdAt
        </p>
      ) : null}

      {loading ? <p className="text-sm text-text-muted">Loading…</p> : null}
      {error ? <p className="text-sm text-accent-danger">{error}</p> : null}

      {summary ? (
        <div className="grid gap-2 grid-cols-2 md:grid-cols-3 xl:grid-cols-5 min-w-0">
          <div className="panel px-3 py-3 min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold">
              Batches
            </p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums">{summary.batchCount}</p>
          </div>
          <div className="panel px-3 py-3 min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold">
              Benefit
            </p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums text-accent-success whitespace-normal break-words" title={formatHkd(summary.totalBenefitHkd)}>
              {formatHkd(summary.totalBenefitHkd)}
            </p>
          </div>
          <div className="panel px-3 py-3 min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold">
              Cost
            </p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums whitespace-normal break-words" title={formatHkd(summary.totalCostHkd)}>
              {formatHkd(summary.totalCostHkd)}
            </p>
          </div>
          <div
            className={`panel px-3 py-3 min-w-0 ${profitIncomplete ? 'border-accent-warn/40' : ''}`}
          >
            <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold whitespace-normal break-words">
              {profitIncomplete ? 'Profit (incomplete)' : 'Profit'}
            </p>
            <p
              className={`mt-1 font-mono tabular-nums whitespace-normal break-words ${
                profitIncomplete
                  ? 'text-base font-medium text-text-muted'
                  : `text-lg font-semibold ${
                      summary.totalProfitHkd < 0 ? 'text-accent-danger' : 'text-text-primary'
                    }`
              }`}
              title={
                profitIncomplete
                  ? `${formatHkd(summary.totalProfitHkd)} — overstated: ${summary.batchesMissingCosts} batch(es) have no costs entered yet`
                  : formatHkd(summary.totalProfitHkd)
              }
            >
              {formatHkd(summary.totalProfitHkd)}
            </p>
            {profitIncomplete ? (
              <p className="mt-0.5 text-xs text-accent-warn whitespace-normal break-words">
                ⚠ Overstated — {summary.batchesMissingCosts} batch
                {summary.batchesMissingCosts === 1 ? '' : 'es'} missing costs
              </p>
            ) : null}
          </div>
          <div className="panel px-3 py-3 min-w-0 border-accent-warn/40">
            <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold">
              Missing costs
            </p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums text-accent-warn">
              {summary.batchesMissingCosts}
            </p>
          </div>
        </div>
      ) : null}

      {anomalyBatchCount > 0 ? (
        <div
          className="border border-accent-warn/40 bg-accent-warn/10 px-3 py-2 text-sm text-accent-warn whitespace-normal break-words"
          role="status"
        >
          <span className="font-semibold">
            ⚠ {anomalyBatchCount} batch{anomalyBatchCount === 1 ? '' : 'es'} with finance
            anomalies
          </span>
          <span className="text-text-secondary">
            {' '}
            — overpayment vs listed total, or per-card amounts over{' '}
            {formatHkd(EXTREME_PER_CARD_HKD)}/card. See the Checks column below.
          </span>
        </div>
      ) : null}

      {report ? <FyFinanceChart monthly={report.monthly} /> : null}

      <section className="panel p-4 min-w-0 max-w-full space-y-3">
        <h3 className="text-sm font-semibold text-text-primary">Batches in FY</h3>
        <div className="overflow-x-auto max-h-[70vh] overflow-y-auto min-w-0 max-w-full">
          {/* min-width = header column widths sum (1240), else fixed
              layout compresses columns and headers break mid-word. */}
          <table className="w-full table-fixed text-sm min-w-[1240px]">
            <thead>
              <tr className="text-left border-b border-border-default">
                {/* Expand (action) + Reference stay pinned while scrolling sideways;
                    headers wrap instead of truncating. */}
                <th className="sticky top-0 left-0 z-[3] py-2 pr-2 w-10 bg-surface-panel whitespace-normal break-words align-bottom leading-tight" aria-label="Expand" />
                <th className="sticky top-0 left-10 z-[3] py-2 pr-2 w-40 bg-surface-panel whitespace-normal break-words align-bottom leading-tight border-r border-border-default">Reference</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Created</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-24 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Plan</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Store</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-16 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Cards</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Benefit</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Cost</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-32 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Profit</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-24 bg-surface-panel whitespace-normal break-words align-bottom leading-tight">Proofs</th>
                {/* Inline nowrap: globals .admin-shell th (unlayered)
                    beats Tailwind whitespace utilities and sets
                    overflow-wrap:anywhere, breaking headers mid-word. */}
                <th className="sticky top-0 z-[1] py-2 pr-2 w-52 bg-surface-panel align-bottom leading-tight" style={{ whiteSpace: 'nowrap', overflowWrap: 'normal', wordBreak: 'normal' }}>Checks</th>
              </tr>
            </thead>
            <tbody>
              {(report?.batches ?? []).map((batch) => {
                const open = expanded === batch.referenceCode;
                const plan = parseServicePlanLabel(batch.referenceCode);
                const checks = batchFinanceChecks(batch);
                return (
                  <React.Fragment key={batch.id}>
                    <tr className="border-b border-border-default/70 align-top">
                      <td className="sticky left-0 z-[2] py-2 pr-2 bg-surface-panel">
                        <button
                          type="button"
                          className="min-h-[36px] min-w-[36px] border border-border-default text-sm"
                          aria-expanded={open}
                          onClick={() =>
                            setExpanded(open ? null : batch.referenceCode)
                          }
                        >
                          {open ? '−' : '+'}
                        </button>
                      </td>
                      <td className="sticky left-10 z-[2] py-2 pr-2 bg-surface-panel border-r border-border-default break-words">
                        <BatchReferenceLink referenceCode={batch.referenceCode} />
                      </td>
                      <td className="py-2 pr-2 text-xs text-text-muted tabular-nums">
                        {formatWhen(batch.createdAt)}
                      </td>
                      <td className="py-2 pr-2">
                        <ServicePlanBadge plan={plan} />
                      </td>
                      <td className="py-2 pr-2 text-xs whitespace-normal break-words" title={partnerName(batch)}>
                        {partnerName(batch)}
                      </td>
                      <td className="py-2 pr-2 tabular-nums">{batch.cardCount}</td>
                      <td className="py-2 pr-2 font-mono text-xs tabular-nums text-accent-success">
                        {formatHkd(batch.benefitHkd)}
                      </td>
                      <td className="py-2 pr-2 font-mono text-xs tabular-nums">
                        {formatHkd(batch.costHkd)}
                        {batch.missingCosts ? (
                          <span className="ml-1 text-accent-warn text-[10px] font-semibold">
                            none
                          </span>
                        ) : null}
                      </td>
                      <td
                        className={`py-2 pr-2 font-mono tabular-nums whitespace-normal break-words ${
                          checks.incomplete
                            ? 'text-[11px] text-text-muted'
                            : `text-xs ${batch.profitHkd < 0 ? 'text-accent-danger' : ''}`
                        }`}
                        title={
                          checks.incomplete
                            ? 'Incomplete — no costs entered yet, so this profit is overstated'
                            : undefined
                        }
                      >
                        {formatHkd(batch.profitHkd)}
                        {checks.incomplete ? (
                          <span className="block font-sans text-[10px] font-semibold text-accent-warn">
                            incomplete
                          </span>
                        ) : null}
                      </td>
                      <td className="py-2 pr-2 text-xs tabular-nums whitespace-normal break-words">
                        {batch.proofImageCount}
                        <span className="text-text-muted"> / {batch.costLineCount} lines</span>
                      </td>
                      <td className="py-2 pr-2 text-xs whitespace-normal break-words">
                        <span
                          className={`inline-flex items-start gap-1 rounded-sm border px-1.5 py-0.5 font-semibold ${
                            checks.completenessTone === 'ok'
                              ? 'border-accent-success/40 bg-accent-success/10 text-accent-success'
                              : 'border-accent-warn/40 bg-accent-warn/15 text-accent-warn'
                          }`}
                        >
                          {checks.completenessTone === 'ok' ? null : (
                            <span aria-hidden="true">⚠</span>
                          )}
                          <span>{checks.completeness}</span>
                        </span>
                        {checks.anomalies.map((anomaly) => (
                          <span
                            key={anomaly}
                            className="mt-0.5 flex items-start gap-1 rounded-sm border border-accent-danger/40 bg-accent-danger/10 px-1.5 py-0.5 font-semibold text-accent-danger"
                          >
                            <span aria-hidden="true">⚠</span>
                            <span>{anomaly}</span>
                          </span>
                        ))}
                      </td>
                    </tr>
                    {open ? (
                      <tr className="border-b border-border-default/70 bg-surface-bg/40">
                        <td colSpan={11} className="p-4">
                          <div className="flex flex-wrap gap-3 mb-2 text-sm">
                            <Link
                              href={batchDetailHref(batch.referenceCode)}
                              className="text-accent-link hover:underline"
                            >
                              Open batch detail
                            </Link>
                          </div>
                          <BatchCostEditor
                            referenceCode={batch.referenceCode}
                            benefitHkd={batch.benefitHkd}
                            listedTotalHkd={batch.listedTotalHkd}
                            onChanged={() => void load(true)}
                          />
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                );
              })}
              {!loading && (report?.batches.length ?? 0) === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-text-muted">
                    No batches created in this financial year.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
