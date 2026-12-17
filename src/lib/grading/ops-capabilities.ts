import type { GradingOpsUser } from './admin-api';
import type {
  AdminCreateOrderItemPayload,
  AdminIntakeItemDraft,
  AdminUpdateItemPayload,
} from './admin-types';

export type OpsCapabilities = {
  canWritePrice: boolean;
  /** Item isPaid / receivedCost + order payment meta. */
  canWritePayment: boolean;
  canWriteStructural: boolean;
  canCreateBatch: boolean;
  canManageOps: boolean;
  /** Dashboard HKD totals — managers; graders see unpaid counts instead. */
  canViewPaymentMoney: boolean;
};

/** UI-only capability flags. Backend still enforces every write. */
export function opsCapabilities(me: GradingOpsUser | null | undefined): OpsCapabilities {
  const role = me?.role;
  return {
    canWritePrice: role === 'super_admin' || role === 'grader',
    canWritePayment: role === 'super_admin' || role === 'grader' || role === 'store_manager',
    canWriteStructural: role === 'super_admin' || role === 'grader',
    canCreateBatch: role === 'super_admin' || role === 'store_manager',
    canManageOps: role === 'super_admin',
    canViewPaymentMoney: role === 'super_admin' || role === 'store_manager',
  };
}

/** Drop fields the role cannot write so UI drafts never trip a 403. */
export function filterItemWritePayload<T extends AdminUpdateItemPayload | AdminCreateOrderItemPayload>(
  payload: T,
  caps: OpsCapabilities,
): T {
  const next = { ...payload };
  if (!caps.canWritePrice) delete next.totalCost;
  if (!caps.canWritePayment) {
    delete next.isPaid;
    delete next.receivedCost;
  }
  if (!caps.canWriteStructural) {
    delete next.cardName;
    delete next.certNumber;
    delete next.grade;
    delete next.psaUpgraded;
  }
  return next;
}

export function filterIntakeItemDraft(
  draft: AdminIntakeItemDraft,
  caps: OpsCapabilities,
): AdminIntakeItemDraft {
  return {
    ...draft,
    totalCost: caps.canWritePrice ? draft.totalCost : null,
    isPaid: caps.canWritePayment ? draft.isPaid : false,
    receivedCost: caps.canWritePayment ? draft.receivedCost : null,
  };
}
