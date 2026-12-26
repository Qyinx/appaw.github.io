'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchOpsOverview,
  listOpsPartnersAdmin,
  type OpsOverview,
  type OpsPartnerAdmin,
} from '@/lib/grading/admin-api';
import { formatHkd } from '@/lib/grading/admin-format';
import { customerOrderDetailHref } from '@/lib/grading/admin-routes';

/**
 * Mirrors the Finance checks (batchFinanceChecks in FinanceDashboardClient):
 * received/benefit above the listed total, or money received with no listed
 * total, is an anomaly worth flagging rather than a healthy surplus.
 */
function receivedAnomaly(listed: number, received: number): string | null {
  if (listed > 0 && received > listed) {
    const multiple = received / listed;
    const ratio = multiple >= 1.05 ? ` (${multiple.toFixed(1)}× listed)` : '';
    return `Received exceeds listed by ${formatHkd(received - listed)}${ratio} — check for overpayment or a keying error.`;
  }
  if (listed === 0 && received > 0) {
    return `Received ${formatHkd(received)} with no listed total — check.`;
  }
  if (listed < 0 || received < 0) return 'Negative amount — check.';
  return null;
}

export default function OverviewAdminClient() {
  const [partners, setPartners] = useState<OpsPartnerAdmin[]>([]);
  const [partnerId, setPartnerId] = useState('');
  const [month, setMonth] = useState('');
  const [data, setData] = useState<OpsOverview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void listOpsPartnersAdmin()
      .then(setPartners)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const reload = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      setData(
        await fetchOpsOverview({
          partnerId: partnerId || undefined,
          month: month || undefined,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [partnerId, month]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <div className="space-y-6 max-w-5xl">
      <header>
        <h1 className="text-2xl font-semibold">Global overview</h1>
        <p className="text-sm text-text-muted mt-1">Batches, cards, receivables across stores.</p>
      </header>

      <div className="flex flex-wrap gap-3">
        <select
          className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
          value={partnerId}
          onChange={(e) => setPartnerId(e.target.value)}
        >
          <option value="">All stores</option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-text-secondary">
          Month
          <input
            type="month"
            aria-label="Month"
            className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px] font-mono"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </label>
        {month ? (
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            onClick={() => setMonth('')}
          >
            Clear month
          </button>
        ) : null}
        <button type="button" className="btn btn-primary min-h-[44px]" disabled={busy} onClick={() => void reload()}>
          Apply
        </button>
      </div>

      {error && <p className="text-accent-danger text-sm">{error}</p>}

      {data && (
        <>
          {(() => {
            const anomaly = receivedAnomaly(
              data.totals.totalCostSum,
              data.totals.receivedCostSum,
            );
            return anomaly ? (
              <div
                className="border border-accent-danger/40 bg-accent-danger/10 px-3 py-2 text-sm text-accent-danger"
                role="status"
              >
                <span aria-hidden="true">⚠ </span>
                <span className="font-semibold">Anomaly:</span> {anomaly}
              </div>
            ) : null;
          })()}
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ['Batches', data.totals.batchCount.toLocaleString('en-HK')],
              ['Cards', data.totals.cardCount.toLocaleString('en-HK')],
              ['Listed', formatHkd(data.totals.totalCostSum)],
              ['Received', formatHkd(data.totals.receivedCostSum)],
            ].map(([label, value]) => {
              const flagged =
                label === 'Received' &&
                receivedAnomaly(data.totals.totalCostSum, data.totals.receivedCostSum) !==
                  null;
              return (
                <div
                  key={label}
                  className={`border bg-surface-panel p-4 ${
                    flagged ? 'border-accent-danger/50' : 'border-border-default'
                  }`}
                >
                  <p className="text-xs uppercase tracking-wide text-text-muted">
                    {label}
                    {flagged ? (
                      <span className="ml-1 font-semibold text-accent-danger">⚠ anomaly</span>
                    ) : null}
                  </p>
                  <p
                    className={`text-2xl font-semibold font-mono tabular-nums mt-1 ${
                      flagged ? 'text-accent-danger' : ''
                    }`}
                  >
                    {value}
                  </p>
                </div>
              );
            })}
          </div>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">Unpaid / partial orders</h2>
            <ul className="divide-y divide-border-default border border-border-default">
              {data.unpaidOrders.map((o) => {
                const anomaly = receivedAnomaly(o.totalCostSum, o.receivedCostSum);
                return (
                  <li key={o.id} className="bg-surface-panel text-sm">
                    <Link
                      href={customerOrderDetailHref(o.id)}
                      className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 p-3 hover:bg-surface-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-link"
                    >
                      <span className="min-w-0">
                        <span className="font-mono font-semibold text-accent-link">
                          Order #{o.id}
                        </span>
                        <span className="text-text-muted"> · {o.referenceCode}</span>
                        <span className="block truncate text-text-secondary">
                          {o.customerName || o.phoneNumber}
                        </span>
                        {anomaly ? (
                          <span className="block font-semibold text-accent-danger">
                            ⚠ {anomaly}
                          </span>
                        ) : null}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatHkd(o.receivedCostSum)} / {formatHkd(o.totalCostSum)}
                      </span>
                    </Link>
                  </li>
                );
              })}
              {!data.unpaidOrders.length && (
                <li className="p-3 text-sm text-text-muted">No unpaid orders in filter.</li>
              )}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
