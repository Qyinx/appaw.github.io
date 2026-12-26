'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AdminPartnerPicker from '../components/AdminPartnerPicker';
import { useOpsMe } from '../components/OpsMeContext';
import { listPartners } from '@/lib/grading/admin-api';
import type { AdminPartner } from '@/lib/grading/admin-types';
import { formatPhoneDisplay, normalizePhone } from '@/lib/grading/phone';
import {
  createPregrade,
  customerViewUrl,
  listPregrades,
  publishPregrade,
  readStoredCustomerUrl,
  reissuePregrade,
  setPregradeStatus,
  writeStoredCustomerUrl,
} from '@/lib/grading/pregrade-api';
import { PREGRADE_STATUSES, type PregradeRecord, type PregradeStatus } from '@/lib/grading/pregrade-types';

const STATUS_LABEL: Record<PregradeStatus, string> = {
  received: 'Received',
  in_grading: 'In grading',
  awaiting_customer: 'Awaiting customer',
  confirmed: 'Confirmed · convert',
  converted: 'Converted',
  cancelled: 'Cancelled',
};

function viewHref(pathname: string, id: string) {
  const base = pathname.startsWith('/zh') ? '/zh/admin/psa-grading/pregrade/view/' : '/admin/psa-grading/pregrade/view/';
  return `${base}?id=${encodeURIComponent(id)}`;
}

function photosAndGradesReady(row: PregradeRecord) {
  return (
    row.dropoffCount >= 1 &&
    row.photoCardCount === row.dropoffCount &&
    row.cards.length === row.dropoffCount &&
    row.cards.every((card) => Boolean(card.frontUrl && card.backUrl && card.pregradeLevel))
  );
}

function nextStep(row: PregradeRecord) {
  if (row.status === 'cancelled' || row.status === 'converted') {
    return row.pendingPickupCount > 0 ? 'Customer pickup at shop' : 'Done';
  }
  if (row.status === 'confirmed') return 'Convert GO cards to order';
  if (row.status === 'awaiting_customer') return 'Send customer link, wait for confirm';
  if (photosAndGradesReady(row)) return 'Generate customer URL';
  if (row.dropoffCount < 1 || row.photoCardCount < row.dropoffCount) return 'Add front + back photos';
  return 'Grade each card';
}

const PHONE_HINT = 'Use an 8-digit HK mobile, or international number with country code, e.g. +86 138 0013 8000.';

/** Queue list shows last 4 digits only; full number stays in the record. */
function maskPhone(phone: string | undefined) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return phone;
  return `•••• ${digits.slice(-4)}`;
}

function CustomerUrlCell({
  row,
  url,
  canGrade,
  zh,
  onUrl,
  onError,
  onReload,
}: {
  row: PregradeRecord;
  url: string;
  canGrade: boolean;
  zh: boolean;
  onUrl: (url: string) => void;
  onError: (message: string) => void;
  onReload: () => Promise<void>;
}) {
  const [working, setWorking] = useState(false);
  const ready = photosAndGradesReady(row);
  const published = ['awaiting_customer', 'confirmed', 'converted'].includes(row.status);
  const canPublish = canGrade && ready && ['received', 'in_grading'].includes(row.status);
  const canReissue = canGrade && published;

  async function issue(kind: 'publish' | 'reissue') {
    setWorking(true);
    onError('');
    try {
      const result = kind === 'publish' ? await publishPregrade(row.id) : await reissuePregrade(row.id);
      onUrl(customerViewUrl(result.customerPath, zh));
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err));
    } finally {
      setWorking(false);
    }
  }

  if (row.status === 'cancelled') {
    return <span className="text-xs text-text-muted">—</span>;
  }

  return (
    <div className="space-y-1">
      {url ? (
        <>
          <input
            className="w-full border border-border-default bg-surface-bg px-2 py-1 text-[11px] font-mono"
            readOnly
            value={url}
          />
          <button
            type="button"
            className="btn btn-secondary min-h-[32px] text-xs"
            onClick={() => void navigator.clipboard.writeText(url)}
          >
            Copy
          </button>
        </>
      ) : published ? (
        <p className="text-xs text-text-muted">Link not stored. Reissue to get a new customer URL.</p>
      ) : (
        <p className="text-xs text-text-muted">{ready ? 'Ready to generate.' : 'Photos and grades first.'}</p>
      )}
      {canPublish ? (
        <button
          type="button"
          className="btn btn-primary min-h-[32px] text-xs"
          disabled={working}
          onClick={() => void issue('publish')}
        >
          {working ? 'Generating…' : 'Generate customer URL'}
        </button>
      ) : null}
      {canReissue ? (
        <button
          type="button"
          className="btn btn-secondary min-h-[32px] text-xs"
          disabled={working}
          onClick={() => void issue('reissue')}
        >
          {working ? 'Reissuing…' : 'Reissue customer URL'}
        </button>
      ) : null}
      {!canGrade && !url ? <p className="text-xs text-text-muted">Grader generates this URL.</p> : null}
    </div>
  );
}

export default function PregradeListClient() {
  const me = useOpsMe();
  const pathname = usePathname();
  const router = useRouter();
  const [rows, setRows] = useState<PregradeRecord[]>([]);
  const [partners, setPartners] = useState<AdminPartner[]>([]);
  const [partnerId, setPartnerId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [filter, setFilter] = useState<PregradeStatus | 'all' | 'pickup'>('all');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [customerUrls, setCustomerUrls] = useState<Record<string, string>>({});
  const canGrade = me?.role === 'super_admin' || me?.role === 'grader';
  const zh = pathname.startsWith('/zh');

  const load = useCallback(async () => {
    setError('');
    try {
      const [pregrades, partnerRows] = await Promise.all([listPregrades(), listPartners()]);
      setRows(pregrades);
      setPartners(partnerRows);
      setPartnerId((current) => current || partnerRows[0]?.id || '');
      const stored: Record<string, string> = {};
      for (const row of pregrades) {
        const url = readStoredCustomerUrl(row.id);
        if (url) stored[row.id] = url;
      }
      setCustomerUrls(stored);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    if (filter === 'all') return rows;
    if (filter === 'pickup') return rows.filter((row) => row.pendingPickupCount > 0);
    return rows.filter((row) => row.status === filter);
  }, [filter, rows]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!normalizePhone(phoneNumber)) {
        throw new Error(PHONE_HINT);
      }
      const created = await createPregrade({
        partnerId,
        phoneNumber,
        customerName,
      });
      setCustomerName('');
      setPhoneNumber('');
      await load();
      router.push(viewHref(pathname, created.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pre-grade drop-off</h1>
        <ol className="text-sm text-text-secondary mt-2 list-decimal pl-5 space-y-1">
          <li>Shop receives cards: name and phone. Card count comes from photo upload.</li>
          <li>Open the row. Add front/back photos, then grade each card.</li>
          <li>Generate customer URL and send it. Customer confirms on their own page.</li>
          <li>Convert GO cards to an order. NO-GO cards pickup at the same shop.</li>
        </ol>
      </div>

      {error ? (
        <p className="text-sm text-accent-danger" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={(e) => void handleCreate(e)} className="border border-border-default p-4 space-y-3 max-w-xl">
        <p className="text-sm font-semibold">Receive cards</p>
        <AdminPartnerPicker partners={partners} value={partnerId} onChange={setPartnerId} hint="Shop that received the cards." />
        <label className="block text-sm">
          Customer name
          <input
            className="mt-1 w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          Phone
          <input
            className="mt-1 w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            onBlur={() => {
              if (!phoneNumber.trim()) return;
              setPhoneNumber((current) => formatPhoneDisplay(current));
            }}
            placeholder="9123 4567 or +86 138 0013 8000"
            inputMode="tel"
            required
          />
          <span className="mt-1 block text-xs text-text-muted">
            HK: 9123 4567. International: include country code, e.g. +86 138 0013 8000.
          </span>
        </label>
        <button type="submit" className="btn btn-primary min-h-[44px]" disabled={busy}>
          {busy ? 'Saving…' : 'Create drop-off'}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {(['all', 'received', 'in_grading', 'awaiting_customer', 'confirmed', 'converted', 'cancelled', 'pickup'] as const).map(
          (key) => (
            <button
              key={key}
              type="button"
              className={`px-3 py-2 text-sm border min-h-[40px] ${
                filter === key ? 'border-accent-brand bg-accent-brand/10' : 'border-border-default'
              }`}
              onClick={() => setFilter(key)}
            >
              {key === 'all' ? 'All' : key === 'pickup' ? 'Pending pickup' : STATUS_LABEL[key]}
            </button>
          ),
        )}
      </div>

      <div className="overflow-x-auto border border-border-default min-w-0 max-w-full">
        {/* min-width so auto layout cannot squeeze headers (Pickup)
            into mid-word breaks; wrapper scrolls sideways instead. */}
        <table className="w-full text-sm min-w-[1020px]">
          <thead className="bg-surface-panel text-left">
            <tr>
              <th className="p-2">Code</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Cards</th>
              <th className="p-2">Status</th>
              <th className="p-2">Next</th>
              {/* Inline nowrap: globals .admin-shell th (unlayered)
                  beats Tailwind whitespace utilities + anywhere. */}
              <th className="p-2 w-[6rem]" style={{ whiteSpace: 'nowrap', overflowWrap: 'normal', wordBreak: 'normal' }}>Pickup</th>
              <th className="p-2" style={{ whiteSpace: 'nowrap', overflowWrap: 'normal', wordBreak: 'normal' }}>Customer URL</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-t border-border-default">
                <td className="p-2 font-mono text-xs">{row.publicCode}</td>
                <td className="p-2">
                  {row.customerName}
                  <span className="block text-xs text-text-muted tabular-nums">
                    {maskPhone(row.phoneNumber)}
                  </span>
                </td>
                <td className="p-2">
                  {row.dropoffCount > 0 ? `${row.photoCardCount}/${row.dropoffCount}` : `${row.photoCardCount}/—`}
                </td>
                <td className="p-2">
                  {canGrade ? (
                    <select
                      className="border border-border-default bg-surface-bg px-2 py-1 text-sm min-h-[36px]"
                      value={row.status}
                      onChange={(e) => {
                        const next = e.target.value as PregradeStatus;
                        if (next === row.status) return;
                        const ok = window.confirm(
                          `Change ${row.publicCode} from ${STATUS_LABEL[row.status]} to ${STATUS_LABEL[next]}? Grading lock and customer link may change. Setting Converted does not create an order.`,
                        );
                        if (!ok) {
                          e.target.value = row.status;
                          return;
                        }
                        void (async () => {
                          setError('');
                          try {
                            await setPregradeStatus(row.id, next);
                            await load();
                          } catch (err) {
                            setError(err instanceof Error ? err.message : String(err));
                          }
                        })();
                      }}
                    >
                      {PREGRADE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABEL[status]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    STATUS_LABEL[row.status]
                  )}
                </td>
                <td className="p-2">{nextStep(row)}</td>
                <td className="p-2">{row.pendingPickupCount}</td>
                <td className="p-2 min-w-[220px]">
                  <CustomerUrlCell
                    row={row}
                    url={customerUrls[row.id] || ''}
                    canGrade={canGrade}
                    zh={zh}
                    onUrl={(url) => {
                      writeStoredCustomerUrl(row.id, url);
                      setCustomerUrls((prev) => ({ ...prev, [row.id]: url }));
                    }}
                    onError={setError}
                    onReload={load}
                  />
                </td>
                <td className="p-2">
                  <Link href={viewHref(pathname, row.id)} className="text-accent-link hover:underline">
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
