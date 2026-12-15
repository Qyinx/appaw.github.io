'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchOpsOverview,
  listOpsPartnersAdmin,
  type OpsOverview,
  type OpsPartnerAdmin,
} from '@/lib/grading/admin-api';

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
        <input
          className="border border-border-default bg-surface-bg px-3 py-2 min-h-[44px] font-mono"
          placeholder="Month YYYY-MM"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
        <button type="button" className="btn btn-primary min-h-[44px]" disabled={busy} onClick={() => void reload()}>
          Apply
        </button>
      </div>

      {error && <p className="text-accent-danger text-sm">{error}</p>}

      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ['Batches', data.totals.batchCount],
              ['Cards', data.totals.cardCount],
              ['Listed HKD', data.totals.totalCostSum],
              ['Received HKD', data.totals.receivedCostSum],
            ].map(([label, value]) => (
              <div key={String(label)} className="border border-border-default bg-surface-panel p-4">
                <p className="text-xs uppercase tracking-wide text-text-muted">{label}</p>
                <p className="text-2xl font-semibold font-mono tabular-nums mt-1">{value}</p>
              </div>
            ))}
          </div>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">Unpaid / partial orders</h2>
            <ul className="divide-y divide-border-default border border-border-default">
              {data.unpaidOrders.map((o) => (
                <li key={o.id} className="p-3 bg-surface-panel flex flex-wrap justify-between gap-2 text-sm">
                  <span>
                    {o.customerName || o.phoneNumber} · {o.referenceCode}
                  </span>
                  <span className="font-mono tabular-nums">
                    HKD {o.receivedCostSum} / {o.totalCostSum}
                  </span>
                </li>
              ))}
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
