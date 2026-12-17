'use client';

import React, { useEffect, useState } from 'react';
import type { AdminCustomerOrder } from '@/lib/grading/admin-types';
import { updateCustomerOrder } from '@/lib/grading/update-customer-order';

type Props = {
  order: AdminCustomerOrder;
  disabled?: boolean;
  onSaved: (order: AdminCustomerOrder) => void;
};

const fieldClass =
  'w-full border border-border-default bg-surface-bg px-3 py-2 text-sm min-h-[40px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link';

function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(local: string): string | null {
  const trimmed = local.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

/** UI-only payment meta editor. Backend enforces PAYMENT_WRITE_ROLES. */
export default function OrderPaymentMetaForm({ order, disabled, onSaved }: Props) {
  const [method, setMethod] = useState(order.paymentMethod ?? '');
  const [note, setNote] = useState(order.paymentNote ?? '');
  const [paidAtLocal, setPaidAtLocal] = useState(toLocalInput(order.paidAt));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMethod(order.paymentMethod ?? '');
    setNote(order.paymentNote ?? '');
    setPaidAtLocal(toLocalInput(order.paidAt));
  }, [order.paymentMethod, order.paymentNote, order.paidAt, order.id]);

  const save = async () => {
    setError('');
    setSaving(true);
    try {
      const updated = await updateCustomerOrder(order.id, {
        paymentMethod: method.trim() || null,
        paymentNote: note.trim() || null,
        paidAt: fromLocalInput(paidAtLocal),
      });
      onSaved(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3 border-t border-border-default pt-3">
      <p className="text-xs text-text-secondary uppercase tracking-wide">Payment meta</p>
      {order.paymentStatus && (
        <p className="text-sm text-text-primary">
          Status (from cards): <span className="font-mono">{order.paymentStatus}</span>
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs text-text-secondary uppercase tracking-wide block mb-1" htmlFor={`pay-method-${order.id}`}>
            Method
          </label>
          <input
            id={`pay-method-${order.id}`}
            type="text"
            value={method}
            disabled={disabled || saving}
            onChange={(e) => setMethod(e.target.value)}
            placeholder="FPS / Cash / PayMe"
            className={fieldClass}
          />
        </div>
        <div>
          <label className="text-xs text-text-secondary uppercase tracking-wide block mb-1" htmlFor={`pay-at-${order.id}`}>
            Paid at
          </label>
          <input
            id={`pay-at-${order.id}`}
            type="datetime-local"
            value={paidAtLocal}
            disabled={disabled || saving}
            onChange={(e) => setPaidAtLocal(e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>
      <div>
        <label className="text-xs text-text-secondary uppercase tracking-wide block mb-1" htmlFor={`pay-note-${order.id}`}>
          Note
        </label>
        <input
          id={`pay-note-${order.id}`}
          type="text"
          value={note}
          disabled={disabled || saving}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Receipt ref / remark"
          className={fieldClass}
        />
      </div>
      <button
        type="button"
        className="btn btn-secondary text-sm min-h-[40px]"
        disabled={disabled || saving}
        onClick={() => void save()}
      >
        {saving ? 'Saving…' : 'Save payment meta'}
      </button>
      {error && <p className="text-accent-danger text-sm">{error}</p>}
    </div>
  );
}
