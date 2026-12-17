import type {
  AdminBatch,
  AdminCustomerOrder,
  AdminPaymentSummary,
} from './admin-types';
import { EMPTY_PAYMENT_SUMMARY } from './admin-types';
import { FULL_STEP_COUNT, buildFullStepList } from './step-labels';

/** Show Excel-pending warn after Completing (step 9) onward. */
export const EXCEL_PENDING_FROM_STEP = 9;

/** Pickup stage for unpaid-queue partial inclusion (Completing + Ready). */
export const PICKUP_STAGE_MIN = 9;

export type OrderPaymentBucket = 'full' | 'partial' | 'unpaid';

export function orderPaymentBucket(summary: AdminPaymentSummary): OrderPaymentBucket {
  if (summary.totalCount === 0) return 'unpaid';
  if (summary.paidCount === summary.totalCount) return 'full';
  if (summary.paidCount === 0) return 'unpaid';
  return 'partial';
}

export function outstandingHkd(summary: AdminPaymentSummary): number {
  return Math.max(0, summary.totalCostSum - summary.receivedCostSum);
}

export function paymentSummaryForOrder(
  order: AdminCustomerOrder,
  paymentMap?: Record<string, AdminPaymentSummary>,
): AdminPaymentSummary {
  return paymentMap?.[order.id] ?? order.paymentSummary ?? EMPTY_PAYMENT_SUMMARY;
}

/**
 * Unpaid-after-submit queue:
 * - batch step >= 1
 * - steps 1–8: unpaid only (ignore partial)
 * - steps 9–10: unpaid + partial
 */
export function isUnpaidQueueOrder(
  order: AdminCustomerOrder,
  batchByRef: Map<string, AdminBatch>,
  paymentMap?: Record<string, AdminPaymentSummary>,
): boolean {
  const batch = batchByRef.get(order.batchReferenceCode);
  if (!batch || batch.completedStepIndex < 1) return false;
  const bucket = orderPaymentBucket(paymentSummaryForOrder(order, paymentMap));
  if (bucket === 'full') return false;
  if (batch.completedStepIndex >= PICKUP_STAGE_MIN) {
    return bucket === 'unpaid' || bucket === 'partial';
  }
  return bucket === 'unpaid';
}

export function filterUnpaidQueueOrders(
  orders: AdminCustomerOrder[],
  batches: AdminBatch[],
  paymentMap?: Record<string, AdminPaymentSummary>,
): AdminCustomerOrder[] {
  const batchByRef = new Map(batches.map((b) => [b.referenceCode, b]));
  return orders
    .filter((o) => isUnpaidQueueOrder(o, batchByRef, paymentMap))
    .sort((a, b) => {
      const aMs = a.createdAt ? Date.parse(a.createdAt) : NaN;
      const bMs = b.createdAt ? Date.parse(b.createdAt) : NaN;
      const aOk = Number.isFinite(aMs);
      const bOk = Number.isFinite(bMs);
      if (aOk && bOk && aMs !== bMs) return aMs - bMs;
      if (aOk !== bOk) return aOk ? -1 : 1;
      return a.id - b.id;
    });
}

export type DashboardKpis = {
  unpaidOrderCount: number;
  /** Unpaid card lines across unpaid-queue orders (totalCount − paidCount). */
  unpaidCardCount: number;
  outstandingHkd: number;
  recordingBatchCount: number;
  inPsaBatchCount: number;
  pickupBatchCount: number;
  excelPendingCount: number;
};

export function computeDashboardKpis(
  batches: AdminBatch[],
  orders: AdminCustomerOrder[],
  paymentMap?: Record<string, AdminPaymentSummary>,
): DashboardKpis {
  const unpaidOrders = filterUnpaidQueueOrders(orders, batches, paymentMap);
  let outstanding = 0;
  let unpaidCardCount = 0;
  for (const order of unpaidOrders) {
    const summary = paymentSummaryForOrder(order, paymentMap);
    outstanding += outstandingHkd(summary);
    unpaidCardCount += Math.max(0, summary.totalCount - summary.paidCount);
  }

  let recordingBatchCount = 0;
  let inPsaBatchCount = 0;
  let pickupBatchCount = 0;
  let excelPendingCount = 0;
  for (const batch of batches) {
    const step = batch.completedStepIndex;
    if (step === 0) recordingBatchCount += 1;
    else if (step >= 1 && step <= 8) inPsaBatchCount += 1;
    if (step === 9 || step === 10) pickupBatchCount += 1;
    if (step >= EXCEL_PENDING_FROM_STEP && !batch.psaExcelImported) {
      excelPendingCount += 1;
    }
  }

  return {
    unpaidOrderCount: unpaidOrders.length,
    unpaidCardCount,
    outstandingHkd: outstanding,
    recordingBatchCount,
    inPsaBatchCount,
    pickupBatchCount,
    excelPendingCount,
  };
}

export type StageHistogramRow = {
  step: number;
  label: string;
  shortLabel: string;
  count: number;
};

const STAGE_SHORT = [
  'Rec',
  'Sent',
  'Arr',
  'Prep',
  'ID',
  'Grade',
  'Asm',
  'QA',
  'H&L',
  'Done',
  'Pickup',
] as const;

export function stageHistogram(batches: AdminBatch[]): StageHistogramRow[] {
  const counts = Array.from({ length: FULL_STEP_COUNT }, () => 0);
  for (const batch of batches) {
    const step = Math.max(0, Math.min(10, batch.completedStepIndex));
    counts[step] += 1;
  }
  const labels = buildFullStepList(10);
  return counts.map((count, step) => ({
    step,
    label: labels[step]?.label ?? `Step ${step}`,
    shortLabel: STAGE_SHORT[step] ?? String(step),
    count,
  }));
}

export type UnsettledMoneySplit = {
  unpaidPrePickupHkd: number;
  unsettledAtPickupHkd: number;
};

export type UnsettledCountSplit = {
  unpaidPrePickupOrders: number;
  unpaidPrePickupCards: number;
  unsettledAtPickupOrders: number;
  unsettledAtPickupCards: number;
};

/** Outstanding HKD: unpaid (steps 1–8) vs unpaid+partial at pickup (9–10). */
export function unsettledMoneySplit(
  orders: AdminCustomerOrder[],
  batches: AdminBatch[],
  paymentMap?: Record<string, AdminPaymentSummary>,
): UnsettledMoneySplit {
  const batchByRef = new Map(batches.map((b) => [b.referenceCode, b]));
  let unpaidPrePickupHkd = 0;
  let unsettledAtPickupHkd = 0;

  for (const order of orders) {
    const batch = batchByRef.get(order.batchReferenceCode);
    if (!batch || batch.completedStepIndex < 1) continue;
    const summary = paymentSummaryForOrder(order, paymentMap);
    const bucket = orderPaymentBucket(summary);
    if (bucket === 'full') continue;
    const amount = outstandingHkd(summary);
    if (batch.completedStepIndex >= PICKUP_STAGE_MIN) {
      if (bucket === 'unpaid' || bucket === 'partial') {
        unsettledAtPickupHkd += amount;
      }
    } else if (bucket === 'unpaid') {
      unpaidPrePickupHkd += amount;
    }
  }

  return { unpaidPrePickupHkd, unsettledAtPickupHkd };
}

/** Same queue rules as unsettledMoneySplit, but order/card counts (grader UI). */
export function unsettledCountSplit(
  orders: AdminCustomerOrder[],
  batches: AdminBatch[],
  paymentMap?: Record<string, AdminPaymentSummary>,
): UnsettledCountSplit {
  const batchByRef = new Map(batches.map((b) => [b.referenceCode, b]));
  let unpaidPrePickupOrders = 0;
  let unpaidPrePickupCards = 0;
  let unsettledAtPickupOrders = 0;
  let unsettledAtPickupCards = 0;

  for (const order of orders) {
    const batch = batchByRef.get(order.batchReferenceCode);
    if (!batch || batch.completedStepIndex < 1) continue;
    const summary = paymentSummaryForOrder(order, paymentMap);
    const bucket = orderPaymentBucket(summary);
    if (bucket === 'full') continue;
    const unpaidCards = Math.max(0, summary.totalCount - summary.paidCount);
    if (batch.completedStepIndex >= PICKUP_STAGE_MIN) {
      if (bucket === 'unpaid' || bucket === 'partial') {
        unsettledAtPickupOrders += 1;
        unsettledAtPickupCards += unpaidCards;
      }
    } else if (bucket === 'unpaid') {
      unpaidPrePickupOrders += 1;
      unpaidPrePickupCards += unpaidCards;
    }
  }

  return {
    unpaidPrePickupOrders,
    unpaidPrePickupCards,
    unsettledAtPickupOrders,
    unsettledAtPickupCards,
  };
}

/** ~half year — monthly buckets keep the chart readable. */
export const THROUGHPUT_WINDOW_DAYS = 182;

export type ThroughputMonthRow = {
  monthStart: string;
  label: string;
  /** Unique customers (by customerId) with an order created that month. */
  customers: number;
  /** Sum of itemCount on orders created that month. */
  cards: number;
};

function startOfUtcMonth(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

function monthKey(d: Date): string {
  return startOfUtcMonth(d).toISOString().slice(0, 10);
}

function monthLabel(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString(undefined, { month: 'short', year: '2-digit', timeZone: 'UTC' });
}

/**
 * Half-year intake throughput from customer orders.
 * Monthly buckets by order `createdAt`:
 * - customers: unique customerId
 * - cards: sum of itemCount
 */
export function approximateThroughputMonths(
  orders: AdminCustomerOrder[],
  nowMs: number = Date.now(),
  windowDays = THROUGHPUT_WINDOW_DAYS,
): ThroughputMonthRow[] {
  const windowStart = nowMs - windowDays * 24 * 60 * 60 * 1000;
  const buckets = new Map<string, { customerIds: Set<string>; cards: number }>();

  const cursor = startOfUtcMonth(new Date(windowStart));
  const end = startOfUtcMonth(new Date(nowMs));
  while (cursor.getTime() <= end.getTime()) {
    buckets.set(monthKey(cursor), { customerIds: new Set(), cards: 0 });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  for (const order of orders) {
    if (!order.createdAt) continue;
    const createdMs = Date.parse(order.createdAt);
    if (!Number.isFinite(createdMs) || createdMs < windowStart) continue;
    const key = monthKey(new Date(createdMs));
    const row = buckets.get(key);
    if (!row) continue;
    if (order.customerId) row.customerIds.add(order.customerId);
    row.cards += Math.max(0, order.itemCount || 0);
  }

  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthStart, counts]) => ({
      monthStart,
      label: monthLabel(monthStart),
      customers: counts.customerIds.size,
      cards: counts.cards,
    }));
}

export function partnerDisplayName(batch: AdminBatch): string {
  return batch.partner?.name?.trim() || 'Store';
}

export function shortBatchRef(referenceCode: string): string {
  const parts = referenceCode.split('-');
  if (parts.length >= 4) return parts.slice(2).join('-');
  return referenceCode;
}
