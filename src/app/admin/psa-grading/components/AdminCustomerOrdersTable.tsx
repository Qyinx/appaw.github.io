'use client';

import React from 'react';
import type { AdminCustomerOrder, AdminPaymentSummary } from '@/lib/grading/admin-types';
import { parseServicePlanLabel } from '@/lib/grading/admin-types';
import { formatHkd } from '@/lib/grading/admin-format';
import BatchReferenceLink from './BatchReferenceLink';
import CustomerOrderLink from './CustomerOrderLink';
import ServicePlanBadge from './ServicePlanBadge';
import ops from './ops.module.css';

type Props = {
  orders: AdminCustomerOrder[];
  paymentMap?: Record<string, AdminPaymentSummary>;
  loading?: boolean;
  emptyMessage?: string;
  showBatchColumn?: boolean;
  showPaymentColumn?: boolean;
  showPickedUpColumn?: boolean;
  /**
   * `amounts` — HKD received/total (store_manager).
   * `unpaid` — which orders still owe (grader).
   */
  paymentDisplay?: 'amounts' | 'unpaid';
  /** Persist via setOrderPickedUp — parent owns state update. */
  onTogglePickedUp?: (orderId: number, pickedUp: boolean) => Promise<void> | void;
  /** One-click settle all cards on the order (unpaid queue). */
  onMarkAllPaid?: (orderId: number) => Promise<void> | void;
};

function paymentForOrder(
  paymentMap: Record<string, AdminPaymentSummary> | undefined,
  orderId: number,
): AdminPaymentSummary | undefined {
  if (!paymentMap) return undefined;
  return paymentMap[orderId] ?? paymentMap[String(orderId)];
}

function formatRelative(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '—';
  const diff = Date.now() - ms;
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 60000);
  const label =
    mins < 1 ? 'just now'
    : mins < 60 ? `${mins}m`
    : mins < 1440 ? `${Math.round(mins / 60)}h`
    : mins < 43200 ? `${Math.round(mins / 1440)}d`
    : `${Math.round(mins / 43200)}mo`;
  return label === 'just now' ? label : diff >= 0 ? `${label} ago` : `in ${label}`;
}

function isFullyPaid(summary: AdminPaymentSummary | undefined): boolean {
  if (!summary || summary.totalCount === 0) return false;
  return summary.paidCount >= summary.totalCount;
}

function PaymentCell({
  summary,
  display,
}: {
  summary: AdminPaymentSummary | undefined;
  display: 'amounts' | 'unpaid';
}) {
  if (!summary || summary.totalCount === 0) {
    return <span className={ops.cellMuted}>—</span>;
  }
  const unpaid = summary.totalCount - summary.paidCount;
  if (display === 'unpaid') {
    // No money amounts for roles without payment-money access.
    if (unpaid <= 0) return <span className={ops.badgeOk}>All paid</span>;
    return <span className={ops.badgeWarn}>⚠ {unpaid} unpaid</span>;
  }
  const outstanding = Math.max(0, summary.totalCostSum - summary.receivedCostSum);
  return (
    <>
      <span className={ops.payMain}>
        {formatHkd(summary.receivedCostSum)} / {formatHkd(summary.totalCostSum)}
      </span>
      {outstanding > 0 || unpaid > 0 ? (
        <span className={ops.badgeRow}>
          <span className={ops.badgeWarn}>
            ⚠ {outstanding > 0 ? `${formatHkd(outstanding)} unpaid` : `${unpaid} unpaid`}
          </span>
        </span>
      ) : null}
      <span className={ops.cellSub}>
        {summary.paidCount}/{summary.totalCount} cards paid
      </span>
    </>
  );
}

export default function AdminCustomerOrdersTable({
  orders,
  paymentMap,
  loading,
  emptyMessage = 'No customer orders match.',
  showBatchColumn = true,
  showPaymentColumn = true,
  showPickedUpColumn = true,
  paymentDisplay = 'amounts',
  onTogglePickedUp,
  onMarkAllPaid,
}: Props) {
  const showActionsColumn = showPickedUpColumn || Boolean(onMarkAllPaid);
  const colCount =
    5 +
    (showBatchColumn ? 1 : 0) +
    (showPaymentColumn ? 1 : 0) +
    (showActionsColumn ? 1 : 0);

  // minWidth = colgroup sum, else fixed layout compresses columns
  // below their nowrap headers (UPDATED clipped at the old 980).
  const tableMinWidth =
    92 + 210 + 110 + 70 + 112 +
    (showBatchColumn ? 190 : 0) +
    (showPaymentColumn ? 200 : 0) +
    (showActionsColumn ? 250 : 0);

  return (
    <div className={ops.tableWrap}>
      <table className={ops.table} style={{ minWidth: tableMinWidth }}>
        <colgroup>
          <col style={{ width: 92 }} />
          <col style={{ width: 210 }} />
          {showBatchColumn ? <col style={{ width: 190 }} /> : null}
          <col style={{ width: 110 }} />
          <col style={{ width: 70 }} />
          {showPaymentColumn ? <col style={{ width: 200 }} /> : null}
          {showActionsColumn ? <col style={{ width: 250 }} /> : null}
          <col style={{ width: 112 }} />
        </colgroup>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            {showBatchColumn ? <th>Batch</th> : null}
            <th>Plan</th>
            <th className={ops.num}>Cards</th>
            {showPaymentColumn ? (
              <th>{paymentDisplay === 'unpaid' ? 'Unpaid' : 'Payment'}</th>
            ) : null}
            {showActionsColumn ? <th className={ops.actionsHead}>Actions</th> : null}
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const summary = paymentForOrder(paymentMap, order.id);
            const fullyPaid = isFullyPaid(summary);
            return (
              <tr key={order.id}>
                <td>
                  <CustomerOrderLink orderId={order.id} />
                </td>
                <td title={order.customerName}>
                  <span className={ops.cellMain}>{order.customerName}</span>
                  <span className={ops.cellSub}>{order.phoneNumber}</span>
                </td>
                {showBatchColumn ? (
                  <td>
                    <BatchReferenceLink referenceCode={order.batchReferenceCode} />
                  </td>
                ) : null}
                <td>
                  <ServicePlanBadge plan={parseServicePlanLabel(order.batchReferenceCode)} />
                </td>
                <td className={ops.num}>{order.itemCount}</td>
                {showPaymentColumn ? (
                  <td>
                    <PaymentCell summary={summary} display={paymentDisplay} />
                  </td>
                ) : null}
                {showActionsColumn ? (
                  <td>
                    <span className={ops.actions}>
                      {paymentDisplay === 'amounts' && onMarkAllPaid && !fullyPaid ? (
                        <button
                          type="button"
                          className={ops.btnSmall}
                          title="Mark every card on this order as paid"
                          onClick={() => void onMarkAllPaid(order.id)}
                        >
                          Mark all paid
                        </button>
                      ) : null}
                      {showPickedUpColumn && onTogglePickedUp ? (
                        <button
                          type="button"
                          className={order.pickedUp ? ops.btnSmallDone : ops.btnSmall}
                          title={
                            order.pickedUp && order.pickedUpAt
                              ? `Picked up ${new Date(order.pickedUpAt).toLocaleString()} — click to undo`
                              : undefined
                          }
                          onClick={() => void onTogglePickedUp(order.id, !order.pickedUp)}
                        >
                          {order.pickedUp ? '✓ Picked up' : 'Mark picked up'}
                        </button>
                      ) : showPickedUpColumn ? (
                        <span className={order.pickedUp ? ops.badgeOk : ops.badge}>
                          {order.pickedUp ? 'Picked up' : 'Awaiting pickup'}
                        </span>
                      ) : null}
                    </span>
                  </td>
                ) : null}
                <td
                  className={ops.cellMuted}
                  title={new Date(order.updatedAt).toLocaleString()}
                >
                  {formatRelative(order.updatedAt)}
                </td>
              </tr>
            );
          })}
          {!loading && orders.length === 0 && (
            <tr>
              <td colSpan={colCount} className={ops.emptyCell}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
