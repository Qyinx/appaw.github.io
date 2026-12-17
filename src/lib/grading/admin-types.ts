import { parseBatchReferenceCode } from './batch-reference-code';
import type { GradingServicePlan } from './reference-code';
import type { PublicBoardStatus } from './public-board';

/** Intake / pickup venue from grading_partners. */
export interface AdminPartner {
  id: string;
  slug: string;
  name: string;
  addressLine?: string | null;
  mapsUrl?: string | null;
  instagramUrl?: string | null;
}

export interface AdminBatch {
  id: string;
  /** PSA batch reference, BAT-YYYY-MM-PLAN-R. */
  referenceCode: string;
  psaSubmissionNumber: number | null;
  psaOrderNumber: number | null;
  completedStepIndex: number;
  orderCount: number;
  cardCount: number;
  /** True after PSA Excel/CSV grades were applied to this batch. */
  psaExcelImported?: boolean;
  /** ISO datetime when PSA Excel/CSV grades were applied; null if not yet. */
  psaExcelImportedAt?: string | null;
  /** Customer-visible rich text notes (TipTap HTML). Shown on track lookup. */
  notes?: string | null;
  /** ISO date YYYY-MM-DD. */
  estShippingDate?: string | null;
  /**
   * Manual hub board status. `hidden` = not listed on /business/psa-grading/.
   * Not auto-synced from PSA.
   */
  publicBoardStatus?: PublicBoardStatus | null;
  /** Manual intake cutoff ISO datetime for the public board countdown. */
  intakeCutoffAt?: string | null;
  /** Drop-off / pick-up venue (grading_partners id). */
  partnerId?: string;
  /** Nested partner when list/detail JOIN resolved. */
  partner?: AdminPartner;
  createdAt?: string;
  updatedAt: string;
}

export interface AdminCustomerOrder {
  id: number;
  submissionId: string;
  customerId: string;
  batchReferenceCode: string;
  customerName: string;
  phoneNumber: string;
  itemCount: number;
  /** Customer collected cards at the batch partner venue. */
  pickedUp?: boolean;
  /** ISO datetime when marked picked up; null when not. */
  pickedUpAt?: string | null;
  /** Order-level payment meta (store_manager). Derived status still from items. */
  paymentMethod?: string | null;
  paymentNote?: string | null;
  paidAt?: string | null;
  paymentUpdatedBy?: string | null;
  /** unpaid | partial | paid — derived from item rollup. */
  paymentStatus?: 'unpaid' | 'partial' | 'paid';
  createdAt?: string;
  updatedAt: string;
  paymentSummary?: AdminPaymentSummary;
}

/** Grading customer identity (phone-keyed). */
export interface AdminGradingCustomer {
  id: string;
  phoneNumber: string;
  customerName: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminItemImage {
  seq: number;
  url: string;
}

export interface AdminItem {
  id: string;
  customerOrderId: number;
  submissionId: string;
  batchReferenceCode: string;
  customerName: string;
  phoneNumber: string;
  cardName: string;
  certNumber: string | null;
  grade: string | null;
  images: AdminItemImage[];
  /** Intake photos. Same order as graded `images`: back is 0, front is 1. */
  rawImages?: AdminItemImage[];
  isPaid: boolean;
  totalCost: number | null;
  receivedCost: number | null;
  psaUpgraded: boolean;
  submissionOrder: number;
}

/** Light GET/PATCH batch response — counts only, no orders/items. */
export interface AdminBatchSummary {
  batch: AdminBatch;
}

/** Assembled client-side or via ?include=full. */
export interface AdminBatchDetail {
  batch: AdminBatch;
  customerOrders: AdminCustomerOrder[];
  items: AdminItem[];
}

export interface AdminCustomerOrderDetail {
  customerOrder: AdminCustomerOrder;
  items: AdminItem[];
  /** Batch submission progress — card add/remove allowed only at step 0. */
  batchCompletedStepIndex: number;
}

export interface AdminIntakeItemDraft {
  cardName: string;
  /** Existing PSA cert — required in practice for RHLD. */
  certNumber?: string | null;
  /** Intake current grade (optional); PSA CSV overwrites after return. */
  grade?: string | null;
  isPaid: boolean;
  totalCost: number | null;
  receivedCost: number | null;
  psaUpgraded: boolean;
}

export interface AdminIntakePayload {
  batchReferenceCode: string;
  customerName: string;
  phoneNumber: string;
  items: AdminIntakeItemDraft[];
}

export interface AdminCreateBatchPayload {
  referenceCode: string;
  psaSubmissionNumber?: number | null;
  psaOrderNumber?: number | null;
  completedStepIndex?: number;
  publicBoardStatus?: PublicBoardStatus | null;
  intakeCutoffAt?: string | null;
  partnerId?: string;
}

export interface AdminUpdateItemPayload {
  cardName?: string;
  certNumber?: string | null;
  grade?: string | null;
  isPaid?: boolean;
  totalCost?: number | null;
  receivedCost?: number | null;
  psaUpgraded?: boolean;
}

export interface AdminApplyBatchGradesPayload {
  items: Array<{
    id: string;
    certNumber: string | null;
    grade: string | null;
  }>;
}

/** JSON base64 upload of pre-extracted images for one batch item. */
export interface AdminImportBatchImageEntry {
  seq?: number;
  contentType: string;
  /** Raw base64 (no data: prefix required). */
  data: string;
}

export interface AdminImportBatchImagesPayload {
  id: string;
  images: AdminImportBatchImageEntry[];
  force?: boolean;
}

export interface AdminImportBatchImagesResult {
  processed: Array<{
    itemId: string;
    skipped?: boolean;
    reason?: string;
    imageCount?: number;
    images?: AdminItemImage[];
  }>;
  failed: Array<{ itemId: string | null; error: string }>;
}

export interface AdminCreateOrderItemPayload {
  cardName: string;
  certNumber?: string | null;
  grade?: string | null;
  isPaid?: boolean;
  totalCost?: number | null;
  receivedCost?: number | null;
  psaUpgraded?: boolean;
}

/** Batch step index while cards may still be added/removed on an order. */
export const BATCH_CARD_EDIT_STEP = 0;

export interface AdminUpdateCustomerOrderPayload {
  pickedUp?: boolean;
  paymentMethod?: string | null;
  paymentNote?: string | null;
  /** ISO datetime or null to clear. */
  paidAt?: string | null;
}

export interface AdminUpdateBatchPayload {
  psaSubmissionNumber?: number | null;
  psaOrderNumber?: number | null;
  completedStepIndex?: number;
  notes?: string | null;
  estShippingDate?: string | null;
  publicBoardStatus?: PublicBoardStatus | null;
  intakeCutoffAt?: string | null;
  partnerId?: string;
}

export interface AdminReorderItemsPayload {
  itemIds: string[];
}

export interface AdminPaymentSummary {
  paidCount: number;
  totalCount: number;
  totalCostSum: number;
  receivedCostSum: number;
}

/** Fully paid via checkbox or received covering total (includes over-receive). */
export function isItemFullyPaid(item: AdminItem): boolean {
  if (item.isPaid) return true;
  if (item.totalCost == null) return false;
  return (item.receivedCost ?? 0) >= item.totalCost;
}

/** Received exceeds listed total — customer has credit on that line. */
export function isItemOverReceived(item: AdminItem): boolean {
  if (item.totalCost == null) return false;
  return (item.receivedCost ?? 0) > item.totalCost;
}

export function parseServicePlanLabel(referenceCode: string): GradingServicePlan | '—' {
  return parseBatchReferenceCode(referenceCode)?.plan ?? '—';
}

export function summarizePayment(items: AdminItem[]): AdminPaymentSummary {
  return items.reduce(
    (acc, item) => ({
      paidCount: acc.paidCount + (isItemFullyPaid(item) ? 1 : 0),
      totalCount: acc.totalCount + 1,
      totalCostSum: acc.totalCostSum + (item.totalCost ?? 0),
      receivedCostSum: acc.receivedCostSum + (item.receivedCost ?? 0),
    }),
    { paidCount: 0, totalCount: 0, totalCostSum: 0, receivedCostSum: 0 },
  );
}

export function formatPaymentSummary(summary: AdminPaymentSummary): string {
  const paid = `${summary.paidCount}/${summary.totalCount} paid`;
  const costs = `HKD ${summary.receivedCostSum} / ${summary.totalCostSum}`;
  return `${paid} · ${costs}`;
}

export const EMPTY_PAYMENT_SUMMARY: AdminPaymentSummary = {
  paidCount: 0,
  totalCount: 0,
  totalCostSum: 0,
  receivedCostSum: 0,
};

/** Proof image on a batch cost line. */
export interface AdminBatchCostImage {
  seq: number;
  contentType?: string | null;
  url: string;
}

/** Manual cost line on a batch (FY finance). */
export interface AdminBatchCost {
  id: string;
  submissionId: string;
  batchReferenceCode?: string;
  label: string;
  amountHkd: number;
  notes?: string | null;
  imageCount?: number;
  images?: AdminBatchCostImage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminCreateBatchCostPayload {
  label: string;
  amountHkd: number;
  notes?: string | null;
}

export interface AdminUpdateBatchCostPayload {
  label?: string;
  amountHkd?: number;
  notes?: string | null;
}

export interface AdminFyBatchRow {
  id: string;
  referenceCode: string;
  completedStepIndex: number;
  createdAt?: string;
  updatedAt?: string;
  partnerId?: string;
  partner?: AdminPartner;
  cardCount: number;
  orderCount: number;
  benefitHkd: number;
  listedTotalHkd: number;
  costHkd: number;
  profitHkd: number;
  costLineCount: number;
  proofImageCount: number;
  missingCosts: boolean;
}

export interface AdminFyMonthRow {
  month: string;
  benefitHkd: number;
  costHkd: number;
  profitHkd: number;
}

export interface AdminFyReportSummary {
  batchCount: number;
  totalBenefitHkd: number;
  totalCostHkd: number;
  totalProfitHkd: number;
  batchesMissingCosts: number;
}

export interface AdminFyReport {
  fy: number;
  range: { from: string; to: string };
  summary: AdminFyReportSummary;
  monthly: AdminFyMonthRow[];
  batches: AdminFyBatchRow[];
}

/** GET /grading/psa-sync/status — ops health for PSA poll job. */
export type AdminPsaSyncHealth = 'never' | 'stale' | 'ok';

export interface AdminPsaSyncStatus {
  configured: boolean;
  eligibleBatchCount: number;
  lastSyncedAt: string | null;
  status: AdminPsaSyncHealth;
}

export interface AdminPsaSyncRunSummary {
  processed: number;
  updated: number;
  skipped: number;
  errors: number;
  truncated: boolean;
  elapsedMs: number;
}

/** POST /grading/psa-sync/run — status fields + one-shot run summary. */
export interface AdminPsaSyncRunResult extends AdminPsaSyncStatus {
  ok: boolean;
  summary: AdminPsaSyncRunSummary;
}
