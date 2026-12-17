'use client';

import React from 'react';
import type { AdminCustomerOrder, AdminPaymentSummary } from '@/lib/grading/admin-types';
import { parseServicePlanLabel } from '@/lib/grading/admin-types';
import { formatHkd } from '@/lib/grading/admin-format';
import BatchReferenceLink from './BatchReferenceLink';
import CustomerOrderLink from './CustomerOrderLink';
import OpsChip from './OpsChip';
import OrderPickedUpButton from './OrderPickedUpButton';
import ServicePlanBadge from './ServicePlanBadge';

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
    return <span className="text-text-muted text-sm">—</span>;
  }
  const unpaid = summary.totalCount - summary.paidCount;
  if (display === 'unpaid') {
    if (unpaid <= 0) {
      return <span className="text-sm text-accent-success">All paid</span>;
    }
    return (
      <span className="text-sm text-accent-warn tabular-nums">
        {unpaid} unpaid
      </span>
    );
  }
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="font-medium text-text-primary tabular-nums font-mono text-sm whitespace-nowrap">
        {formatHkd(summary.receivedCostSum)} / {formatHkd(summary.totalCostSum)}
      </span>
      <span className="text-text-secondary text-xs tabular-nums">
        {summary.paidCount}/{summary.totalCount} paid
      </span>
    </div>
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
  const colCount =
    6 +
    (showBatchColumn ? 1 : 0) +
    (showPaymentColumn ? 1 : 0) +
    (showPickedUpColumn ? 1 : 0);

  return (
    <div className="overflow-x-auto max-h-[70vh] overflow-y-auto min-w-0 max-w-full">
      <table className="w-full text-sm min-w-[960px]">
        <thead>
          <tr className="text-left border-b border-border-default">
            <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel whitespace-nowrap">
              Customer Order ID
            </th>
            {showBatchColumn && (
              <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel whitespace-nowrap">
                Batch ref
              </th>
            )}
            <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel">Plan</th>
            <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel min-w-[8rem]">Customer</th>
            <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel whitespace-nowrap">Phone</th>
            <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel">Cards</th>
            {showPaymentColumn && (
              <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel whitespace-nowrap">
                {paymentDisplay === 'unpaid' ? 'Unpaid' : 'Payment'}
              </th>
            )}
            {showPickedUpColumn && (
              <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel">Pickup</th>
            )}
            <th className="sticky top-0 z-[1] py-2 pr-2 bg-surface-panel whitespace-nowrap">
              Updated
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const summary = paymentForOrder(paymentMap, order.id);
            const fullyPaid = isFullyPaid(summary);
            return (
              <tr key={order.id} className="border-b border-border-default/70 align-top">
                <td className="py-2.5 pr-3 font-mono text-xs whitespace-nowrap">
                  <CustomerOrderLink orderId={order.id} />
                </td>
                {showBatchColumn && (
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <BatchReferenceLink referenceCode={order.batchReferenceCode} />
                  </td>
                )}
                <td className="py-2.5 pr-3">
                  <ServicePlanBadge plan={parseServicePlanLabel(order.batchReferenceCode)} />
                </td>
                <td className="py-2.5 pr-3 max-w-[12rem] truncate" title={order.customerName}>
                  {order.customerName}
                </td>
                <td className="py-2.5 pr-3 font-mono text-xs whitespace-nowrap">{order.phoneNumber}</td>
                <td className="py-2.5 pr-3 tabular-nums">{order.itemCount}</td>
                {showPaymentColumn && (
                  <td className="py-2.5 pr-3">
                    <div className="flex items-start gap-2 min-w-0">
                      <PaymentCell summary={summary} display={paymentDisplay} />
                      {paymentDisplay === 'amounts' && onMarkAllPaid && !fullyPaid ? (
                        <OpsChip
                          tone="settle"
                          mode="action"
                          size="sm"
                          label="Mark every card on this order as paid"
                          onAction={() => onMarkAllPaid(order.id)}
                        />
                      ) : null}
                      {paymentDisplay === 'amounts' && onMarkAllPaid && fullyPaid ? (
                        <OpsChip
                          tone="paid"
                          mode="toggle"
                          size="sm"
                          pressed
                          disabled
                          label="All cards paid"
                          onToggle={() => undefined}
                        />
                      ) : null}
                    </div>
                  </td>
                )}
                {showPickedUpColumn && (
                  <td className="py-2.5 pr-3">
                    {onTogglePickedUp ? (
                      <OrderPickedUpButton
                        size="compact"
                        pickedUp={Boolean(order.pickedUp)}
                        pickedUpAt={order.pickedUpAt}
                        onToggle={(next) => onTogglePickedUp(order.id, next)}
                      />
                    ) : (
                      <OpsChip
                        tone="pickup"
                        mode="toggle"
                        size="sm"
                        pressed={Boolean(order.pickedUp)}
                        disabled
                        label={order.pickedUp ? 'Picked up' : 'Awaiting pickup'}
                        onToggle={() => undefined}
                      />
                    )}
                  </td>
                )}
                <td className="py-2.5 pr-2 text-text-muted text-xs whitespace-nowrap">
                  {new Date(order.updatedAt).toLocaleString()}
                </td>
              </tr>
            );
          })}
          {!loading && orders.length === 0 && (
            <tr>
              <td colSpan={colCount} className="py-6 text-center text-text-muted">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
