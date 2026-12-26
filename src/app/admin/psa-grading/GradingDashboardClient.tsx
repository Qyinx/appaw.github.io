'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  invalidateGradingListCache,
  loadGradingDashboard,
  markCustomerOrderAllPaid,
} from '@/lib/grading/admin-api';
import { setOrderPickedUp } from '@/lib/grading/set-order-picked-up';
import type { AdminBatch, AdminCustomerOrder, AdminPaymentSummary } from '@/lib/grading/admin-types';
import { EMPTY_PAYMENT_SUMMARY, parseServicePlanLabel } from '@/lib/grading/admin-types';
import {
  EXCEL_PENDING_FROM_STEP,
  computeDashboardKpis,
  filterUnpaidQueueOrders,
  orderPaymentBucket,
  outstandingHkd,
  partnerDisplayName,
} from '@/lib/grading/admin-dashboard-stats';
import { formatHkd } from '@/lib/grading/admin-format';
import { normalizePublicBoardStatus } from '@/lib/grading/public-board';
import { completedStepLabel, stepSelectOptions } from '@/lib/grading/admin-utils';
import AdminCustomerOrdersTable from './components/AdminCustomerOrdersTable';
import BatchReferenceLink from './components/BatchReferenceLink';
import DashboardCharts from './components/DashboardCharts';
import DashboardKpiStrip from './components/DashboardKpiStrip';
import { useOpsMe } from './components/OpsMeContext';
import PipelineStatusBoard from './components/PipelineStatusBoard';
import PsaSyncPanel from './components/PsaSyncPanel';
import ServicePlanBadge from './components/ServicePlanBadge';
import { opsCapabilities } from '@/lib/grading/ops-capabilities';
import { batchDetailHref, customerOrderDetailHref } from '@/lib/grading/admin-routes';
import ops from './components/ops.module.css';

/** Primary dashboard views — overview board + stage queues + full filtered list. */
type DashboardTab = 'overview' | 'unpaid' | 'recording' | 'pickup' | 'excel' | 'all';
type AllView = 'batches' | 'orders';
type PaymentFilter = 'all' | 'full' | 'partial' | 'unpaid';

function parseDashboardTab(raw: string | null): DashboardTab {
  if (
    raw === 'pickup' ||
    raw === 'excel' ||
    raw === 'recording' ||
    raw === 'all' ||
    raw === 'unpaid' ||
    raw === 'overview'
  ) {
    return raw;
  }
  // Legacy Plans / Batches / Orders → overview or all
  if (raw === 'plans') return 'overview';
  if (raw === 'batches' || raw === 'orders') return 'all';
  return 'overview';
}

function parseAllView(tabRaw: string | null, viewRaw: string | null): AllView {
  if (tabRaw === 'orders' || viewRaw === 'orders') return 'orders';
  return 'batches';
}

function formatBatchWhen(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
}

function formatRelativeWhen(iso: string | undefined): string {
  if (!iso) return '—';
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '—';
  const diff = Date.now() - ms;
  const mins = Math.round(Math.abs(diff) / 60000);
  const label =
    mins < 1 ? 'just now'
    : mins < 60 ? `${mins}m`
    : mins < 1440 ? `${Math.round(mins / 60)}h`
    : mins < 43200 ? `${Math.round(mins / 1440)}d`
    : `${Math.round(mins / 43200)}mo`;
  return label === 'just now' ? label : diff >= 0 ? `${label} ago` : `in ${label}`;
}

/** Newest create date first; missing dates last. */
function compareBatchCreatedDesc(a: AdminBatch, b: AdminBatch): number {
  const aMs = a.createdAt ? Date.parse(a.createdAt) : NaN;
  const bMs = b.createdAt ? Date.parse(b.createdAt) : NaN;
  const aOk = Number.isFinite(aMs);
  const bOk = Number.isFinite(bMs);
  if (aOk && bOk && aMs !== bMs) return bMs - aMs;
  if (aOk !== bOk) return aOk ? -1 : 1;
  return a.referenceCode.localeCompare(b.referenceCode);
}

const HUB_STATUS_LABEL: Record<string, string> = {
  hidden: 'Hidden (not on hub)',
  intake: 'Intake open',
  atPsa: 'Intake Closed',
  returning: 'Grades / return',
  pickup: 'Ready for pickup',
};

/**
 * Progress step vs manual hub board status. Only flag clear contradictions
 * (e.g. progress says ready for pickup while the hub still says intake open),
 * not every lag between the two manually-maintained fields.
 */
function batchStatusConflict(batch: AdminBatch): string | null {
  const hub = normalizePublicBoardStatus(batch.publicBoardStatus ?? 'hidden');
  const step = batch.completedStepIndex;
  const hubLabel = HUB_STATUS_LABEL[hub] ?? hub;
  if (step >= 10 && (hub === 'intake' || hub === 'atPsa' || hub === 'returning')) {
    return `Progress is ready for pickup (step ${step}) but hub still says “${hubLabel}”.`;
  }
  if (step === 9 && hub === 'intake') {
    return `Progress is completing (step 9) but hub still says “${hubLabel}”.`;
  }
  if (hub === 'pickup' && step < 9) {
    return `Hub says “${hubLabel}” but progress is only step ${step} (${completedStepLabel(step)}).`;
  }
  if (hub === 'returning' && step <= 1) {
    return `Hub says “${hubLabel}” but progress is only step ${step} (${completedStepLabel(step)}).`;
  }
  return null;
}

function BatchTable({
  title,
  batches,
  loading,
  emptyMessage,
}: {
  title: string;
  batches: AdminBatch[];
  loading: boolean;
  emptyMessage: string;
}) {
  return (
    <section className={ops.panel}>
      <div className={ops.panelHead}>
        <h2 className={ops.panelTitle}>{title}</h2>
        <span className={ops.badge}>{batches.length} batches</span>
      </div>
      <div className={ops.tableWrap}>
        {/* minWidth = colgroup sum: fixed layout otherwise compresses
            every column below its nowrap header (UPDATED / PSA …). */}
        <table className={ops.table} style={{ minWidth: 1300 }}>
          <colgroup>
            <col style={{ width: 196 }} />
            <col style={{ width: 220 }} />
            <col style={{ width: 104 }} />
            <col style={{ width: 140 }} />
            <col style={{ width: 76 }} />
            <col style={{ width: 76 }} />
            <col style={{ width: 148 }} />
            <col style={{ width: 116 }} />
            <col style={{ width: 112 }} />
            <col style={{ width: 112 }} />
          </colgroup>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Progress</th>
              <th>Plan</th>
              <th>Store</th>
              <th className={ops.num}>Orders</th>
              <th className={ops.num}>Cards</th>
              <th>PSA submission</th>
              <th>PSA order</th>
              <th>Created</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((batch) => {
              const progress = completedStepLabel(batch.completedStepIndex);
              const plan = parseServicePlanLabel(batch.referenceCode);
              const conflict = batchStatusConflict(batch);
              const excelPending =
                batch.completedStepIndex >= EXCEL_PENDING_FROM_STEP && !batch.psaExcelImported;
              return (
                <tr key={batch.id}>
                  <td>
                    <BatchReferenceLink referenceCode={batch.referenceCode} />
                  </td>
                  <td title={progress}>
                    <span className={ops.cellMain}>
                      {batch.completedStepIndex} — {progress}
                    </span>
                    {conflict || excelPending ? (
                      <span className={ops.badgeRow}>
                        {conflict ? (
                          <span className={ops.badgeWarn} title={conflict}>
                            ⚠ Status conflict
                          </span>
                        ) : null}
                        {excelPending ? (
                          <span className={ops.badgeWarn} title="PSA Excel / CSV grades not applied yet">
                            Excel pending
                          </span>
                        ) : null}
                      </span>
                    ) : null}
                  </td>
                  <td>
                    <ServicePlanBadge plan={plan} />
                  </td>
                  <td title={partnerDisplayName(batch)}>{partnerDisplayName(batch)}</td>
                  <td className={ops.num}>{batch.orderCount}</td>
                  <td className={ops.num}>{batch.cardCount}</td>
                  <td className={ops.mono}>{batch.psaSubmissionNumber ?? '—'}</td>
                  <td className={ops.mono}>{batch.psaOrderNumber ?? '—'}</td>
                  <td className={ops.cellMuted} title={formatBatchWhen(batch.createdAt)}>
                    {formatRelativeWhen(batch.createdAt)}
                  </td>
                  <td className={ops.cellMuted} title={formatBatchWhen(batch.updatedAt)}>
                    {formatRelativeWhen(batch.updatedAt)}
                  </td>
                </tr>
              );
            })}
            {!loading && batches.length === 0 && (
              <tr>
                <td colSpan={10} className={ops.emptyCell}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function GradingDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const me = useOpsMe();
  const caps = useMemo(() => opsCapabilities(me), [me]);
  const paymentDisplay = caps.canViewPaymentMoney ? 'amounts' : 'unpaid';

  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [customerOrders, setCustomerOrders] = useState<AdminCustomerOrder[]>([]);
  const [paymentMap, setPaymentMap] = useState<Record<string, AdminPaymentSummary>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [queueSearch, setQueueSearch] = useState('');
  const [syncOpen, setSyncOpen] = useState(false);

  const tabRaw = searchParams.get('tab');
  const activeTab = parseDashboardTab(tabRaw);
  const allView = parseAllView(tabRaw, searchParams.get('view'));
  const batchSearch = searchParams.get('q') ?? '';
  const progressFilter = searchParams.get('progress') ?? 'all';
  const orderSearch = searchParams.get('orderQ') ?? '';
  const batchRefFilter = searchParams.get('batch') ?? 'all';
  const paymentFilter = (searchParams.get('payment') ?? 'all') as PaymentFilter;

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        const clearAll =
          value === 'all' && (key === 'progress' || key === 'batch' || key === 'payment');
        if (value === null || value === '' || clearAll) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      // Default tab is overview — keep URL clean
      if (next.get('tab') === 'overview') next.delete('tab');
      const qs = next.toString();
      router.replace(qs ? `?${qs}` : '?', { scroll: false });
    },
    [router, searchParams],
  );

  const setTab = useCallback(
    (tab: DashboardTab) => {
      if (tab === 'overview') {
        updateParams({ tab: null, view: null });
        return;
      }
      setQueueSearch('');
      if (tab === 'unpaid' || tab === 'recording' || tab === 'pickup' || tab === 'excel') {
        updateParams({ tab, view: null });
        return;
      }
      updateParams({ tab: 'all' });
    },
    [updateParams],
  );

  const load = useCallback(async (force = false) => {
    setError('');
    setLoading(true);
    try {
      if (force) invalidateGradingListCache();
      const { batches: batchRows, customerOrders: orderRows } = await loadGradingDashboard({
        force,
      });
      setBatches(batchRows);
      setCustomerOrders(orderRows);

      const payments: Record<string, AdminPaymentSummary> = {};
      for (const order of orderRows) {
        payments[order.id] = order.paymentSummary ?? EMPTY_PAYMENT_SUMMARY;
      }
      setPaymentMap(payments);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const q = batchSearch.trim().toLowerCase();
  const orderQ = orderSearch.trim().toLowerCase();

  const kpis = useMemo(
    () => computeDashboardKpis(batches, customerOrders, paymentMap),
    [batches, customerOrders, paymentMap],
  );

  const unpaidOrders = useMemo(
    () => filterUnpaidQueueOrders(customerOrders, batches, paymentMap),
    [customerOrders, batches, paymentMap],
  );

  const excelPendingBatches = useMemo(
    () =>
      batches.filter(
        (b) => b.completedStepIndex >= EXCEL_PENDING_FROM_STEP && !b.psaExcelImported,
      ),
    [batches],
  );

  const statusConflicts = useMemo(
    () =>
      batches.flatMap((batch) => {
        const conflict = batchStatusConflict(batch);
        return conflict ? [{ batch, conflict }] : [];
      }),
    [batches],
  );

  const overpaidOrders = useMemo(
    () =>
      customerOrders.flatMap((order) => {
        const summary = paymentMap[order.id] ?? order.paymentSummary;
        if (!summary) return [];
        const over = summary.receivedCostSum - summary.totalCostSum;
        return over > 0 ? [{ order, summary, over }] : [];
      }),
    [customerOrders, paymentMap],
  );

  const recordingBatches = useMemo(
    () => batches.filter((b) => b.completedStepIndex === 0).sort(compareBatchCreatedDesc),
    [batches],
  );

  const pickupBatches = useMemo(
    () =>
      batches
        .filter((b) => b.completedStepIndex === 9 || b.completedStepIndex === 10)
        .sort(compareBatchCreatedDesc),
    [batches],
  );

  const pickupBatchCreatedAt = useMemo(() => {
    const map = new Map<string, string | undefined>();
    for (const b of pickupBatches) map.set(b.referenceCode, b.createdAt);
    return map;
  }, [pickupBatches]);

  const pickupBatchRefs = useMemo(
    () => new Set(pickupBatches.map((b) => b.referenceCode)),
    [pickupBatches],
  );

  const pickupOrders = useMemo(
    () =>
      customerOrders
        .filter((o) => pickupBatchRefs.has(o.batchReferenceCode))
        .sort((a, b) => {
          const aCreated = pickupBatchCreatedAt.get(a.batchReferenceCode);
          const bCreated = pickupBatchCreatedAt.get(b.batchReferenceCode);
          const aMs = aCreated ? Date.parse(aCreated) : NaN;
          const bMs = bCreated ? Date.parse(bCreated) : NaN;
          const aOk = Number.isFinite(aMs);
          const bOk = Number.isFinite(bMs);
          if (aOk && bOk && aMs !== bMs) return bMs - aMs;
          if (aOk !== bOk) return aOk ? -1 : 1;
          const byBatch = a.batchReferenceCode.localeCompare(b.batchReferenceCode);
          if (byBatch !== 0) return byBatch;
          if (Boolean(a.pickedUp) !== Boolean(b.pickedUp)) return a.pickedUp ? 1 : -1;
          return b.id - a.id;
        }),
    [customerOrders, pickupBatchRefs, pickupBatchCreatedAt],
  );

  const handleTogglePickedUp = useCallback(
    async (orderId: number, pickedUp: boolean) => {
      // Guard: never hand cards over on an unsettled order by a stray tap.
      // Amounts are only shown to roles that may view payment money.
      if (pickedUp) {
        const order = customerOrders.find((o) => o.id === orderId);
        const summary = paymentMap[orderId] ?? order?.paymentSummary;
        const unpaidCards = summary
          ? Math.max(0, summary.totalCount - summary.paidCount)
          : null;
        const outstanding = summary ? outstandingHkd(summary) : null;
        const settled =
          summary != null && summary.totalCount > 0 && unpaidCards === 0 && outstanding === 0;
        if (!settled) {
          const who = order
            ? `Customer: ${order.customerName}\nOrder: #${order.id} (${order.batchReferenceCode})`
            : `Order: #${orderId}`;
          const money =
            summary && summary.totalCount > 0
              ? caps.canViewPaymentMoney
                ? `Outstanding: ${formatHkd(outstanding ?? 0)} ` +
                  `(received ${formatHkd(summary.receivedCostSum)} / ${formatHkd(summary.totalCostSum)}, ` +
                  `${summary.paidCount}/${summary.totalCount} cards paid)`
                : `${unpaidCards} of ${summary.totalCount} cards unpaid`
              : 'Payment status unknown (no payment summary loaded).';
          const ok = window.confirm(
            `⚠ Unpaid pickup\n\n${who}\n${money}\n\nMark as picked up anyway?`,
          );
          if (!ok) return;
        }
      }
      try {
        const updated = await setOrderPickedUp(orderId, pickedUp);
        setCustomerOrders((prev) =>
          prev.map((order) => (order.id === orderId ? { ...order, ...updated } : order)),
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [customerOrders, paymentMap, caps.canViewPaymentMoney],
  );

  const handleMarkAllPaid = useCallback(
    async (orderId: number) => {
      const order = customerOrders.find((o) => o.id === orderId);
      const summary = paymentMap[orderId] ?? order?.paymentSummary;
      if (summary && summary.totalCount > 0 && summary.paidCount >= summary.totalCount) {
        return; // Already fully paid — nothing to settle.
      }
      const who = order
        ? `Customer: ${order.customerName}\nOrder: #${order.id} (${order.batchReferenceCode})`
        : `Order: #${orderId}`;
      const detail =
        summary && summary.totalCount > 0
          ? `Cards to settle: ${Math.max(0, summary.totalCount - summary.paidCount)} of ${summary.totalCount}\n` +
            `Outstanding: ${formatHkd(outstandingHkd(summary))} ` +
            `(received ${formatHkd(summary.receivedCostSum)} / ${formatHkd(summary.totalCostSum)})`
          : 'Payment summary not loaded — every card on this order will be marked paid.';
      const ok = window.confirm(
        `Mark ALL cards paid?\n\n${who}\n${detail}\n\n` +
          'This settles the whole order in one go. Continue?',
      );
      if (!ok) return;
      try {
        setError('');
        const { paymentSummary } = await markCustomerOrderAllPaid(orderId);
        setPaymentMap((prev) => ({ ...prev, [orderId]: paymentSummary }));
        setCustomerOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, paymentSummary } : o)),
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [customerOrders, paymentMap],
  );

  const queueQ = queueSearch.trim().toLowerCase();
  const queueUnpaidOrders = useMemo(
    () =>
      !queueQ
        ? unpaidOrders
        : unpaidOrders.filter(
            (o) =>
              o.id.toString().includes(queueQ) ||
              o.customerName.toLowerCase().includes(queueQ) ||
              o.phoneNumber.includes(queueQ) ||
              o.batchReferenceCode.toLowerCase().includes(queueQ),
          ),
    [unpaidOrders, queueQ],
  );
  const queueBatchFilter = useCallback(
    (list: AdminBatch[]) =>
      !queueQ
        ? list
        : list.filter(
            (b) =>
              b.referenceCode.toLowerCase().includes(queueQ) ||
              partnerDisplayName(b).toLowerCase().includes(queueQ) ||
              String(b.psaSubmissionNumber ?? '').includes(queueQ) ||
              String(b.psaOrderNumber ?? '').includes(queueQ),
          ),
    [queueQ],
  );

  const filteredBatches = useMemo(
    () =>
      batches
        .filter((b) => {
          const createdIso = (b.createdAt ?? '').toLowerCase();
          const createdLocal = formatBatchWhen(b.createdAt).toLowerCase();
          const store = partnerDisplayName(b).toLowerCase();
          const matchesSearch =
            !q ||
            b.referenceCode.toLowerCase().includes(q) ||
            String(b.psaSubmissionNumber ?? '').includes(q) ||
            String(b.psaOrderNumber ?? '').includes(q) ||
            store.includes(q) ||
            createdIso.includes(q) ||
            createdLocal.includes(q);
          const matchesProgress =
            progressFilter === 'all' || String(b.completedStepIndex) === progressFilter;
          return matchesSearch && matchesProgress;
        })
        .sort(compareBatchCreatedDesc),
    [batches, q, progressFilter],
  );

  const filteredOrders = useMemo(
    () =>
      customerOrders
        .filter((o) => {
          const matchesSearch =
            !orderQ ||
            o.batchReferenceCode.toLowerCase().includes(orderQ) ||
            o.id.toString().includes(orderQ) ||
            o.customerName.toLowerCase().includes(orderQ) ||
            o.phoneNumber.includes(orderQ);
          const matchesBatch =
            batchRefFilter === 'all' || o.batchReferenceCode === batchRefFilter;
          const summary = paymentMap[o.id];
          const matchesPayment =
            paymentFilter === 'all' ||
            !summary ||
            orderPaymentBucket(summary) === paymentFilter;
          return matchesSearch && matchesBatch && matchesPayment;
        })
        .sort((a, b) => {
          const byBatch = b.batchReferenceCode.localeCompare(a.batchReferenceCode);
          if (byBatch !== 0) return byBatch;
          return b.id - a.id;
        }),
    [customerOrders, orderQ, batchRefFilter, paymentFilter, paymentMap],
  );

  const tabs: Array<{ id: DashboardTab; label: string; count?: number; warn?: boolean }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'unpaid', label: 'Unpaid', count: unpaidOrders.length, warn: unpaidOrders.length > 0 },
    { id: 'recording', label: 'Recording', count: recordingBatches.length },
    { id: 'pickup', label: 'Pickup', count: pickupBatches.length },
    { id: 'excel', label: 'Excel', count: excelPendingBatches.length, warn: excelPendingBatches.length > 0 },
    { id: 'all', label: 'All', count: batches.length },
  ];

  const tabDescription: Record<DashboardTab, string> = {
    overview: 'Queues first — pick a KPI or tab to work a queue. Pipeline and charts below.',
    unpaid:
      'Submitted batches (step ≥ 1): unpaid only before pickup; unpaid + partial at steps 9–10. Oldest first.',
    recording: `Batches still at stage 0 — ${completedStepLabel(0)}.`,
    pickup: `Batches at stage 9 (${completedStepLabel(9)}) or 10 (${completedStepLabel(10)}), newest first. Mark collected orders below.`,
    excel: 'Batches at step 9+ with PSA Excel / CSV grades not applied yet. Open a batch to import.',
    all: 'Every batch and customer order, searchable and filterable.',
  };

  const isQueueTab =
    activeTab === 'unpaid' ||
    activeTab === 'recording' ||
    activeTab === 'pickup' ||
    activeTab === 'excel';

  return (
    <div className={ops.root}>
      <header className={ops.header}>
        <div>
          <h1 className={ops.title}>PSA Grading Dashboard</h1>
          <p className={ops.subtitle}>
            {batches.length} batches · {customerOrders.length} customer orders
            {loading ? ' · refreshing…' : ''}
          </p>
        </div>
        <div className={ops.headerActions}>
          <button type="button" className={ops.btn} onClick={() => void load(true)}>
            Refresh
          </button>
          <Link href="/admin/psa-grading/intake" className={ops.btn}>
            New intake
          </Link>
          <Link href="/admin/psa-grading/batches/new" className={ops.btnPrimary}>
            New batch
          </Link>
        </div>
      </header>

      {excelPendingBatches.length > 0 || statusConflicts.length > 0 || overpaidOrders.length > 0 ? (
        <div className={ops.alerts}>
          {excelPendingBatches.length > 0 ? (
            <div className={ops.alert} role="status">
              <span className={ops.alertStrong}>
                {excelPendingBatches.length} Excel pending
              </span>
              <span>
                Step 9+, PSA CSV not applied:{' '}
                {excelPendingBatches.slice(0, 5).map((batch, i) => (
                  <span key={batch.id}>
                    {i > 0 ? ' · ' : null}
                    <Link href={batchDetailHref(batch.referenceCode)} className={ops.mono}>
                      {batch.referenceCode}
                    </Link>
                  </span>
                ))}
                {excelPendingBatches.length > 5
                  ? ` · +${excelPendingBatches.length - 5} more`
                  : ''}{' '}
                <button type="button" className={ops.alertLink} onClick={() => setTab('excel')}>
                  View Excel queue
                </button>
              </span>
            </div>
          ) : null}

          {statusConflicts.length > 0 ? (
            <div className={ops.alert} role="status">
              <span className={ops.alertStrong}>
                ⚠ {statusConflicts.length} status conflict{statusConflicts.length === 1 ? '' : 's'}
              </span>
              <span>
                Progress vs hub board disagree:{' '}
                {statusConflicts.slice(0, 5).map((row, i) => (
                  <span key={row.batch.id}>
                    {i > 0 ? ' · ' : null}
                    <Link
                      href={batchDetailHref(row.batch.referenceCode)}
                      className={ops.mono}
                      title={row.conflict}
                    >
                      {row.batch.referenceCode}
                    </Link>
                  </span>
                ))}
                {statusConflicts.length > 5 ? ` · +${statusConflicts.length - 5} more` : ''}
              </span>
            </div>
          ) : null}

          {overpaidOrders.length > 0 ? (
            <div className={ops.alert} role="status">
              <span className={ops.alertStrong}>
                ⚠ {overpaidOrders.length} overpaid order{overpaidOrders.length === 1 ? '' : 's'}
              </span>
              <span>
                Received more than listed total (credit / refund to check):{' '}
                {overpaidOrders.slice(0, 5).map((row, i) => (
                  <span key={row.order.id}>
                    {i > 0 ? ' · ' : null}
                    <Link href={customerOrderDetailHref(row.order.id)}>
                      #{row.order.id} {row.order.customerName}
                    </Link>
                    {caps.canViewPaymentMoney ? ` +${formatHkd(row.over)}` : ''}
                  </span>
                ))}
                {overpaidOrders.length > 5 ? ` · +${overpaidOrders.length - 5} more` : ''}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className={ops.tabs} role="tablist" aria-label="Dashboard view">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            className={activeTab === tab.id ? `${ops.tab} ${ops.tabActive}` : ops.tab}
            aria-selected={activeTab === tab.id}
            onClick={() => setTab(tab.id)}
          >
            {tab.label}
            {tab.count !== undefined ? (
              <span className={tab.warn ? `${ops.tabCount} ${ops.tabCountWarn}` : ops.tabCount}>
                {tab.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className={ops.toolbar}>
        <p className={ops.toolbarText}>{tabDescription[activeTab]}</p>

        {isQueueTab ? (
          <div className={ops.toolbarControls}>
            <div className={ops.field}>
              <label htmlFor="queue-search" className={ops.fieldLabel}>
                Search this queue
              </label>
              <input
                id="queue-search"
                type="search"
                value={queueSearch}
                onChange={(e) => setQueueSearch(e.target.value)}
                placeholder={
                  activeTab === 'unpaid'
                    ? 'Order id, customer, phone, batch ref…'
                    : 'Batch ref, store, PSA submission / order…'
                }
                className={ops.input}
              />
            </div>
          </div>
        ) : null}

        {activeTab === 'all' ? (
          <div className={ops.toolbarControls}>
            <div className={ops.subTabs} role="group" aria-label="All view type">
              <button
                type="button"
                className={allView === 'batches' ? `${ops.subTab} ${ops.subTabActive}` : ops.subTab}
                aria-pressed={allView === 'batches'}
                onClick={() => updateParams({ view: null, tab: 'all' })}
              >
                Batches
              </button>
              <button
                type="button"
                className={allView === 'orders' ? `${ops.subTab} ${ops.subTabActive}` : ops.subTab}
                aria-pressed={allView === 'orders'}
                onClick={() => updateParams({ view: 'orders', tab: 'all' })}
              >
                Orders
              </button>
            </div>

            {allView === 'batches' ? (
              <>
                <div className={ops.field}>
                  <label htmlFor="batch-search" className={ops.fieldLabel}>
                    Search batches
                  </label>
                  <input
                    id="batch-search"
                    value={batchSearch}
                    onChange={(e) => updateParams({ q: e.target.value, tab: 'all' })}
                    placeholder="Reference, store, PSA submission / order…"
                    className={ops.input}
                  />
                </div>
                <div className={ops.field}>
                  <label htmlFor="batch-progress" className={ops.fieldLabel}>
                    Progress
                  </label>
                  <select
                    id="batch-progress"
                    value={progressFilter}
                    onChange={(e) => updateParams({ progress: e.target.value, tab: 'all' })}
                    className={ops.select}
                  >
                    <option value="all">All steps</option>
                    {stepSelectOptions().map((opt) => (
                      <option key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <span className={ops.resultCount}>{filteredBatches.length} batches</span>
              </>
            ) : (
              <>
                <div className={ops.field}>
                  <label htmlFor="order-search" className={ops.fieldLabel}>
                    Search orders
                  </label>
                  <input
                    id="order-search"
                    value={orderSearch}
                    onChange={(e) => updateParams({ orderQ: e.target.value, tab: 'all' })}
                    placeholder="Order id, customer, phone, batch ref…"
                    className={ops.input}
                  />
                </div>
                <div className={ops.field}>
                  <label htmlFor="order-batch" className={ops.fieldLabel}>
                    Batch
                  </label>
                  <select
                    id="order-batch"
                    value={batchRefFilter}
                    onChange={(e) => updateParams({ batch: e.target.value, tab: 'all' })}
                    className={ops.select}
                  >
                    <option value="all">All batches</option>
                    {[...batches].sort(compareBatchCreatedDesc).map((batch) => {
                      const created = formatBatchWhen(batch.createdAt);
                      return (
                        <option key={batch.id} value={batch.referenceCode}>
                          {created !== '—'
                            ? `${batch.referenceCode} · ${created}`
                            : batch.referenceCode}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className={ops.field}>
                  <label htmlFor="order-payment" className={ops.fieldLabel}>
                    Payment
                  </label>
                  <select
                    id="order-payment"
                    value={paymentFilter}
                    onChange={(e) => updateParams({ payment: e.target.value, tab: 'all' })}
                    className={ops.select}
                  >
                    <option value="all">All</option>
                    <option value="full">Fully paid</option>
                    <option value="partial">Partial</option>
                    <option value="unpaid">Unpaid</option>
                  </select>
                </div>
                <span className={ops.resultCount}>{filteredOrders.length} orders</span>
              </>
            )}
          </div>
        ) : null}
      </div>

      {loading && batches.length === 0 ? <p className={ops.statusLine}>Loading…</p> : null}
      {error ? (
        <p className={ops.errorLine} role="alert">
          {error}
        </p>
      ) : null}

      {activeTab === 'overview' && (
        <>
          <DashboardKpiStrip
            kpis={kpis}
            showMoneyAmounts={caps.canViewPaymentMoney}
            onSelectTab={(tab) => setTab(tab)}
          />
          <PipelineStatusBoard
            batches={batches}
            orders={customerOrders}
            paymentMap={paymentMap}
            loading={loading}
          />
          <DashboardCharts
            batches={batches}
            orders={customerOrders}
            paymentMap={paymentMap}
            showMoneyAmounts={caps.canViewPaymentMoney}
          />
          {!caps.canViewPaymentMoney && (
            <section className={ops.panel}>
              <div className={ops.panelHead}>
                <h2 className={ops.panelTitle}>Orders still unpaid</h2>
                <button type="button" className={ops.headLink} onClick={() => setTab('unpaid')}>
                  Open unpaid queue →
                </button>
              </div>
              <AdminCustomerOrdersTable
                orders={unpaidOrders}
                paymentMap={paymentMap}
                loading={loading}
                paymentDisplay="unpaid"
                emptyMessage="No unsettled orders after submit."
                onTogglePickedUp={handleTogglePickedUp}
              />
            </section>
          )}
          <details
            className={ops.panel}
            onToggle={(e) => setSyncOpen(e.currentTarget.open)}
          >
            <summary className={ops.syncSummary}>PSA sync</summary>
            {syncOpen ? (
              <div className={ops.syncBody}>
                <PsaSyncPanel />
              </div>
            ) : null}
          </details>
        </>
      )}

      {activeTab === 'unpaid' && (
        <section className={ops.panel}>
          <div className={ops.panelHead}>
            <h2 className={ops.panelTitle}>Unpaid after submit</h2>
            <span className={ops.badgeWarn}>{queueUnpaidOrders.length} orders</span>
          </div>
          <AdminCustomerOrdersTable
            orders={queueUnpaidOrders}
            paymentMap={paymentMap}
            loading={loading}
            paymentDisplay={paymentDisplay}
            emptyMessage={queueQ ? 'No unpaid orders match this search.' : 'No unsettled orders after submit.'}
            onTogglePickedUp={handleTogglePickedUp}
            onMarkAllPaid={caps.canWritePayment ? handleMarkAllPaid : undefined}
          />
        </section>
      )}

      {activeTab === 'recording' && (
        <BatchTable
          title="Recording — stage 0"
          batches={queueBatchFilter(recordingBatches)}
          loading={loading}
          emptyMessage={queueQ ? 'No recording batches match this search.' : 'No batches at stage 0.'}
        />
      )}

      {activeTab === 'pickup' && (
        <>
          <BatchTable
            title="Pickup batches"
            batches={queueBatchFilter(pickupBatches)}
            loading={loading}
            emptyMessage={queueQ ? 'No pickup batches match this search.' : 'No batches at stage 9 or 10.'}
          />
          <section className={ops.panel}>
            <div className={ops.panelHead}>
              <h2 className={ops.panelTitle}>Orders in pickup batches</h2>
              <span className={ops.badge}>{pickupOrders.length} orders</span>
            </div>
            <AdminCustomerOrdersTable
              orders={
                queueQ
                  ? pickupOrders.filter(
                      (o) =>
                        o.id.toString().includes(queueQ) ||
                        o.customerName.toLowerCase().includes(queueQ) ||
                        o.phoneNumber.includes(queueQ) ||
                        o.batchReferenceCode.toLowerCase().includes(queueQ),
                    )
                  : pickupOrders
              }
              paymentMap={paymentMap}
              loading={loading}
              paymentDisplay={paymentDisplay}
              emptyMessage="No customer orders in pickup-stage batches."
              onTogglePickedUp={handleTogglePickedUp}
            />
          </section>
        </>
      )}

      {activeTab === 'excel' && (
        <BatchTable
          title="Excel pending"
          batches={queueBatchFilter(excelPendingBatches)}
          loading={loading}
          emptyMessage={queueQ ? 'No Excel-pending batches match this search.' : 'No batches are Excel pending.'}
        />
      )}

      {activeTab === 'all' && allView === 'batches' && (
        <BatchTable
          title="All batches"
          batches={filteredBatches}
          loading={loading}
          emptyMessage="No batches match."
        />
      )}

      {activeTab === 'all' && allView === 'orders' && (
        <section className={ops.panel}>
          <div className={ops.panelHead}>
            <h2 className={ops.panelTitle}>All orders</h2>
            <span className={ops.badge}>{filteredOrders.length} orders</span>
          </div>
          <AdminCustomerOrdersTable
            orders={filteredOrders}
            paymentMap={paymentMap}
            loading={loading}
            paymentDisplay={paymentDisplay}
            onTogglePickedUp={handleTogglePickedUp}
          />
        </section>
      )}
    </div>
  );
}
