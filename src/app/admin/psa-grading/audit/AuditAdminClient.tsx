'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { listOpsAuditLogs, type OpsAuditLog } from '@/lib/grading/admin-api';

/** Keep small — each page is one D1 read (limit+1, no COUNT). */
const PAGE_SIZE = 20;

type AuditCategory = 'price' | 'payment' | 'card' | 'batch' | 'store' | 'user' | 'other';

const ACTION_LABELS: Record<string, string> = {
  CARD_PRICE_UPDATED: 'Price changed',
  PAYMENT_STATUS_CHANGED: 'Payment updated',
  CARD_CREATED: 'Card added',
  CARD_DELETED: 'Card removed',
  BATCH_CREATED: 'Batch created',
  BATCH_UPDATED: 'Batch updated',
  BATCH_DELETED: 'Batch deleted',
  PARTNER_CREATED: 'Store created',
  PARTNER_UPDATED: 'Store updated',
  USER_CREATED: 'User created',
  USER_ROLE_CHANGED: 'User access changed',
  USER_PASSWORD_RESET: 'Password reset',
  USER_PASSWORD_CHANGED: 'Password changed',
};

const FIELD_LABELS: Record<string, string> = {
  totalCost: 'Total',
  receivedCost: 'Received',
  isPaid: 'Paid',
  cardName: 'Card',
  submissionOrder: '#',
  referenceCode: 'Batch',
  partnerId: 'Store',
  completedStepIndex: 'Step',
  publicBoardStatus: 'Board',
  notes: 'Notes',
  paymentMethod: 'Method',
  paymentNote: 'Note',
  paidAt: 'Paid at',
  email: 'Email',
  role: 'Role',
  isActive: 'Active',
  assignedPartnerIds: 'Stores',
  name: 'Name',
  slug: 'Slug',
  deletedItemCount: 'Deleted cards',
  itemId: 'Card id',
  orderId: 'Order',
  batchReferenceCode: 'Batch',
};

/** Category chrome — uses existing accent tokens (no purple). */
const CATEGORY_STYLE: Record<AuditCategory, { label: string; chip: string }> = {
  price: {
    label: 'Price',
    chip: 'text-accent-warn bg-accent-warn/10 border-accent-warn/35',
  },
  payment: {
    label: 'Payment',
    chip: 'text-accent-success bg-accent-success/10 border-accent-success/35',
  },
  card: {
    label: 'Card',
    chip: 'text-accent-brand bg-accent-brand/10 border-accent-brand/35',
  },
  batch: {
    label: 'Batch',
    chip: 'text-accent-link bg-accent-link/10 border-accent-link/35',
  },
  store: {
    label: 'Store',
    chip: 'text-text-secondary bg-surface-raised border-border-default',
  },
  user: {
    label: 'User',
    chip: 'text-accent-danger bg-accent-danger/10 border-accent-danger/30',
  },
  other: {
    label: 'Other',
    chip: 'text-text-muted bg-surface-bg border-border-default',
  },
};

type DiffRow = {
  key: string;
  label: string;
  before: string;
  after: string;
  changed: boolean;
};

function auditCategory(action: string, targetType: string): AuditCategory {
  if (action === 'CARD_PRICE_UPDATED') return 'price';
  if (action === 'PAYMENT_STATUS_CHANGED' || targetType === 'payment') return 'payment';
  if (action.startsWith('CARD_') || targetType === 'card') return 'card';
  if (action.startsWith('BATCH_') || targetType === 'batch') return 'batch';
  if (action.startsWith('PARTNER_') || targetType === 'partner') return 'store';
  if (action.startsWith('USER_') || targetType === 'user') return 'user';
  return 'other';
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return value.trim() || '—';
  if (Array.isArray(value)) {
    if (value.length === 0) return '—';
    return value.map((v) => formatValue(v)).join(', ');
  }
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function asRecord(data: unknown): Record<string, unknown> {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return data as Record<string, unknown>;
  }
  return {};
}

function buildDiffRows(beforeData: unknown, afterData: unknown): DiffRow[] {
  const before = asRecord(beforeData);
  const after = asRecord(afterData);
  const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)])).sort();
  if (keys.length === 0) {
    if (beforeData == null && afterData == null) return [];
    return [
      {
        key: '_',
        label: 'Value',
        before: formatValue(beforeData),
        after: formatValue(afterData),
        changed: formatValue(beforeData) !== formatValue(afterData),
      },
    ];
  }
  return keys.map((key) => {
    const b = formatValue(before[key]);
    const a = formatValue(after[key]);
    return {
      key,
      label: FIELD_LABELS[key] || key,
      before: b,
      after: a,
      changed: b !== a,
    };
  });
}

function actionLabel(action: string): string {
  return ACTION_LABELS[action] || action.replace(/_/g, ' ').toLowerCase();
}

function formatWhen(iso: string): { short: string; full: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { short: iso, full: iso };
  const short = d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  return { short, full: d.toLocaleString() };
}

function AuditDiffTable({ beforeData, afterData }: { beforeData: unknown; afterData: unknown }) {
  const rows = useMemo(() => buildDiffRows(beforeData, afterData), [beforeData, afterData]);
  if (rows.length === 0) {
    return <span className="text-[11px] text-text-muted">No field snapshot</span>;
  }

  const changed = rows.filter((r) => r.changed);
  const show = changed.length > 0 ? changed : rows;

  return (
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr className="text-left text-text-muted">
          <th className="py-0.5 pr-3 font-medium w-[6.5rem]">Field</th>
          <th className="py-0.5 pr-3 font-medium min-w-[8rem]">Before</th>
          <th className="py-0.5 font-medium min-w-[8rem]">After</th>
        </tr>
      </thead>
      <tbody>
        {show.map((row) => (
          <tr key={row.key} className="align-top border-t border-border-default/50">
            <td className="py-1 pr-3 text-text-secondary whitespace-nowrap">{row.label}</td>
            <td
              className={`py-1 pr-3 font-mono tabular-nums break-all ${
                row.changed ? 'text-text-muted' : 'text-text-secondary'
              }`}
            >
              {row.before}
            </td>
            <td
              className={`py-1 font-mono tabular-nums break-all ${
                row.changed ? 'text-text-primary font-medium' : 'text-text-secondary'
              }`}
            >
              {row.after}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function AuditAdminClient() {
  const [logs, setLogs] = useState<OpsAuditLog[]>([]);
  const [action, setAction] = useState('');
  const [actionDraft, setActionDraft] = useState('');
  const [targetType, setTargetType] = useState('');
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const result = await listOpsAuditLogs({
        action: action || undefined,
        targetType: targetType || undefined,
        limit: PAGE_SIZE,
        offset,
      });
      setLogs(result.logs);
      setHasMore(result.page.hasMore);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [action, targetType, offset]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const pageStart = logs.length === 0 ? 0 : offset + 1;
  const pageEnd = offset + logs.length;
  const canPrev = offset > 0;
  const canNext = hasMore;
  const pageNum = Math.floor(offset / PAGE_SIZE) + 1;

  const applyFilters = () => {
    setAction(actionDraft.trim());
    setOffset(0);
  };

  return (
    <div className="space-y-4 min-w-0 max-w-full">
      <header className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">Audit log</h1>
            <p className="text-xs text-text-muted mt-0.5">
              Last 180 days · auto-cleaned daily · {PAGE_SIZE}/page (D1-light)
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" aria-hidden>
            {(Object.keys(CATEGORY_STYLE) as AuditCategory[])
              .filter((c) => c !== 'other')
              .map((c) => (
                <span
                  key={c}
                  className={`inline-flex px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide border ${CATEGORY_STYLE[c].chip}`}
                >
                  {CATEGORY_STYLE[c].label}
                </span>
              ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 items-end">
          <div className="min-w-[12rem] flex-1 max-w-md">
            <label
              htmlFor="audit-action"
              className="text-[10px] text-text-secondary uppercase tracking-wide block mb-0.5"
            >
              Action
            </label>
            <input
              id="audit-action"
              className="w-full border border-border-default bg-surface-bg px-2.5 py-2 min-h-[40px] text-sm"
              placeholder="CARD_PRICE_UPDATED"
              value={actionDraft}
              onChange={(e) => setActionDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyFilters();
              }}
            />
          </div>
          <div className="min-w-[8rem]">
            <label
              htmlFor="audit-target"
              className="text-[10px] text-text-secondary uppercase tracking-wide block mb-0.5"
            >
              Target
            </label>
            <select
              id="audit-target"
              className="w-full border border-border-default bg-surface-bg px-2.5 py-2 min-h-[40px] text-sm"
              value={targetType}
              onChange={(e) => {
                setTargetType(e.target.value);
                setOffset(0);
              }}
            >
              <option value="">All</option>
              <option value="card">card</option>
              <option value="batch">batch</option>
              <option value="payment">payment</option>
              <option value="partner">partner</option>
              <option value="user">user</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary text-sm min-h-[40px]"
            disabled={busy}
            onClick={applyFilters}
          >
            Apply
          </button>
          <button
            type="button"
            className="btn btn-secondary text-sm min-h-[40px]"
            disabled={busy}
            onClick={() => void reload()}
          >
            Refresh
          </button>
        </div>
      </header>

      {error && <p className="text-accent-danger text-sm">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
        <p className="tabular-nums font-mono">
          {busy
            ? 'Loading…'
            : logs.length === 0
              ? 'No events'
              : `${pageStart}–${pageEnd} · p.${pageNum}`}
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            className="btn btn-secondary text-xs min-h-[36px] px-3"
            disabled={busy || !canPrev}
            onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
          >
            Prev
          </button>
          <button
            type="button"
            className="btn btn-secondary text-xs min-h-[36px] px-3"
            disabled={busy || !canNext}
            onClick={() => setOffset((o) => o + PAGE_SIZE)}
          >
            Next
          </button>
        </div>
      </div>

      <section className="panel p-0 min-w-0 max-w-full overflow-hidden">
        {!busy && logs.length === 0 ? (
          <p className="text-sm text-text-muted p-4">No audit rows match.</p>
        ) : (
          <div className="overflow-x-auto max-h-[75vh] overflow-y-auto min-w-0 max-w-full">
            <table className="w-full text-sm min-w-[1040px]">
              <thead>
                <tr className="text-left border-b border-border-default">
                  <th className="sticky top-0 z-[1] py-2 px-3 bg-surface-panel whitespace-nowrap w-[7.5rem]">
                    When
                  </th>
                  {/* Inline nowrap: globals .admin-shell th (unlayered)
                      beats Tailwind whitespace-nowrap + anywhere. */}
                  <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel w-[7rem]" style={{ whiteSpace: 'nowrap', overflowWrap: 'normal', wordBreak: 'normal' }}>
                    Category
                  </th>
                  <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel whitespace-nowrap min-w-[8rem]">
                    Action
                  </th>
                  <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel min-w-[8rem]">
                    Actor
                  </th>
                  <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel whitespace-nowrap min-w-[9rem]">
                    Target
                  </th>
                  <th className="sticky top-0 z-[1] py-2 pr-3 bg-surface-panel min-w-[24rem]" style={{ whiteSpace: 'nowrap', overflowWrap: 'normal', wordBreak: 'normal' }}>
                    Changes
                  </th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const category = auditCategory(log.action, log.targetType);
                  const style = CATEGORY_STYLE[category];
                  const when = formatWhen(log.createdAt);
                  const actor =
                    log.actorDisplayName || log.actorEmail || log.actorId || 'Unknown';
                  const hasDiff = log.beforeData != null || log.afterData != null;

                  return (
                    <tr key={log.id} className="border-b border-border-default/70 align-top">
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <time
                          className="text-xs text-text-muted tabular-nums"
                          dateTime={log.createdAt}
                          title={when.full}
                        >
                          {when.short}
                        </time>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-flex px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide border ${style.chip}`}
                        >
                          {style.label}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-text-primary whitespace-nowrap">
                        {actionLabel(log.action)}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-text-secondary break-all max-w-[12rem]">
                        {actor}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs whitespace-nowrap">
                        {log.targetType}/{log.targetId}
                      </td>
                      <td className="py-2 pr-3 min-w-0">
                        {hasDiff ? (
                          <AuditDiffTable
                            beforeData={log.beforeData}
                            afterData={log.afterData}
                          />
                        ) : (
                          <span className="text-[11px] text-text-muted">
                            No field changes recorded
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {logs.length > 0 && (
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            className="btn btn-secondary text-xs min-h-[36px] px-3"
            disabled={busy || !canPrev}
            onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
          >
            Prev
          </button>
          <button
            type="button"
            className="btn btn-secondary text-xs min-h-[36px] px-3"
            disabled={busy || !canNext}
            onClick={() => setOffset((o) => o + PAGE_SIZE)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
