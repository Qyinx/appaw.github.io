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
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums text-accent-success truncate" title={formatHkd(summary.totalBenefitHkd)}>
              {formatHkd(summary.totalBenefitHkd)}
            </p>
          </div>
          <div className="panel px-3 py-3 min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold">
              Cost
            </p>
            <p className="mt-1 text-lg font-semibold font-mono tabular-nums truncate" title={formatHkd(summary.totalCostHkd)}>
              {formatHkd(summary.totalCostHkd)}
            </p>
          </div>
          <div className="panel px-3 py-3 min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-text-secondary font-semibold">
              Profit
            </p>
            <p
              className={`mt-1 text-lg font-semibold font-mono tabular-nums truncate ${
                summary.totalProfitHkd < 0 ? 'text-accent-danger' : 'text-text-primary'
              }`}
              title={formatHkd(summary.totalProfitHkd)}
            >
              {formatHkd(summary.totalProfitHkd)}
            </p>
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

      {report ? <FyFinanceChart monthly={report.monthly} /> : null}

      <section className="panel p-4 min-w-0 max-w-full space-y-3">
        <h3 className="text-sm font-semibold text-text-primary">Batches in FY</h3>
        <div className="overflow-x-auto min-w-0 max-w-full">
          <table className="w-full table-fixed text-sm min-w-[960px]">
            <thead>
              <tr className="text-left border-b border-border-default">
                <th className="sticky top-0 z-[1] py-2 pr-2 w-10 bg-surface-panel" />
                <th className="sticky top-0 z-[1] py-2 pr-2 w-40 bg-surface-panel">Reference</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel">Created</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-24 bg-surface-panel">Plan</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel">Store</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-16 bg-surface-panel">Cards</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel">Benefit</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel">Cost</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-28 bg-surface-panel">Profit</th>
                <th className="sticky top-0 z-[1] py-2 pr-2 w-24 bg-surface-panel">Proofs</th>
              </tr>
            </thead>
            <tbody>
              {(report?.batches ?? []).map((batch) => {
                const open = expanded === batch.referenceCode;
                const plan = parseServicePlanLabel(batch.referenceCode);
                return (
                  <React.Fragment key={batch.id}>
                    <tr className="border-b border-border-default/70">
                      <td className="py-2 pr-2">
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
                      <td className="py-2 pr-2">
                        <BatchReferenceLink referenceCode={batch.referenceCode} />
                      </td>
                      <td className="py-2 pr-2 text-xs text-text-muted tabular-nums">
                        {formatWhen(batch.createdAt)}
                      </td>
                      <td className="py-2 pr-2">
                        <ServicePlanBadge plan={plan} />
                      </td>
                      <td className="py-2 pr-2 text-xs truncate" title={partnerName(batch)}>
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
                        className={`py-2 pr-2 font-mono text-xs tabular-nums ${
                          batch.profitHkd < 0 ? 'text-accent-danger' : ''
                        }`}
                      >
                        {formatHkd(batch.profitHkd)}
                      </td>
                      <td className="py-2 pr-2 text-xs tabular-nums">
                        {batch.proofImageCount}
                        <span className="text-text-muted"> / {batch.costLineCount} lines</span>
                      </td>
                    </tr>
                    {open ? (
                      <tr className="border-b border-border-default/70 bg-surface-bg/40">
                        <td colSpan={10} className="p-4">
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
                  <td colSpan={10} className="py-8 text-center text-text-muted">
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
