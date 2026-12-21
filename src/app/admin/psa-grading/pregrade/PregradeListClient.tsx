'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AdminPartnerPicker from '../components/AdminPartnerPicker';
import { useOpsMe } from '../components/OpsMeContext';
import { listPartners } from '@/lib/grading/admin-api';
import type { AdminPartner } from '@/lib/grading/admin-types';
import {
  createPregrade,
  customerViewUrl,
  fetchPaymentInstructions,
  listPregrades,
  patchPaymentInstructions,
  publishPregrade,
  readStoredCustomerUrl,
  reissuePregrade,
  writeStoredCustomerUrl,
} from '@/lib/grading/pregrade-api';
import type { PregradeRecord, PregradeStatus } from '@/lib/grading/pregrade-types';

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
    row.photoCardCount === row.dropoffCount &&
    row.cards.length === row.dropoffCount &&
    row.cards.every((card) => Boolean(card.frontUrl && card.backUrl && card.pregradeLevel))
  );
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
  const [dropoffCount, setDropoffCount] = useState('1');
  const [filter, setFilter] = useState<PregradeStatus | 'all' | 'pickup'>('all');
  const [instructions, setInstructions] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [customerUrls, setCustomerUrls] = useState<Record<string, string>>({});
  const canGrade = me?.role === 'super_admin' || me?.role === 'grader';
  const zh = pathname.startsWith('/zh');

  const load = useCallback(async () => {
    setError('');
    try {
      const [pregrades, partnerRows, pay] = await Promise.all([
        listPregrades(),
        listPartners(),
        fetchPaymentInstructions(),
      ]);
      setRows(pregrades);
      setPartners(partnerRows);
      setPartnerId((current) => current || partnerRows[0]?.id || '');
      setInstructions(pay);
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
      const created = await createPregrade({
        partnerId,
        phoneNumber,
        customerName,
        dropoffCount: Number(dropoffCount),
      });
      setCustomerName('');
      setPhoneNumber('');
      setDropoffCount('1');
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
        <p className="text-sm text-text-secondary mt-1">
          Partner shop intake. Staff URL only. Customer confirm uses a separate link.
        </p>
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
            required
          />
        </label>
        <label className="block text-sm">
          Card count
          <input
            type="number"
            min={1}
            max={80}
            className="mt-1 w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
            value={dropoffCount}
            onChange={(e) => setDropoffCount(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="btn btn-primary min-h-[44px]" disabled={busy}>
          {busy ? 'Saving…' : 'Create drop-off'}
        </button>
      </form>

      {me?.role === 'super_admin' ? (
        <div className="border border-border-default p-4 space-y-2 max-w-xl">
          <p className="text-sm font-semibold">Payment instructions</p>
          <textarea
            className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[88px] text-sm"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-secondary min-h-[40px] text-sm"
            onClick={() => {
              void patchPaymentInstructions(instructions)
                .then(setInstructions)
                .catch((e) => setError(e instanceof Error ? e.message : String(e)));
            }}
          >
            Save instructions
          </button>
        </div>
      ) : null}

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

      <div className="overflow-x-auto border border-border-default">
        <table className="w-full text-sm">
          <thead className="bg-surface-panel text-left">
            <tr>
              <th className="p-2">Code</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Cards</th>
              <th className="p-2">Status</th>
              <th className="p-2">Custody</th>
              <th className="p-2">Pickup</th>
              <th className="p-2">Customer URL</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-t border-border-default">
                <td className="p-2 font-mono text-xs">{row.publicCode}</td>
                <td className="p-2">
                  {row.customerName}
                  <span className="block text-xs text-text-muted">{row.phoneNumber}</span>
                </td>
                <td className="p-2">
                  {row.photoCardCount}/{row.dropoffCount}
                </td>
                <td className="p-2">{STATUS_LABEL[row.status]}</td>
                <td className="p-2">{row.custody === 'handed_to_appaw' ? 'Appaw' : 'Shop'}</td>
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
