'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import BatchReferencePicker from '../../components/BatchReferencePicker';
import { useOpsMe } from '../../components/OpsMeContext';
import { downloadIntakeDriveFile, listBatches, listIntakeDriveFolder } from '@/lib/grading/admin-api';
import type { AdminBatch } from '@/lib/grading/admin-types';
import { compressImage, orientCardPhotoPortrait } from '@/lib/compress-image';
import { HEIC_FILE_ACCEPT } from '@/lib/heic-jpeg';
import {
  cancelPregrade,
  clearStoredCustomerUrl,
  convertPregrade,
  customerViewUrl,
  fetchOpsImageBlob,
  getPregrade,
  handoverPregrade,
  patchPregrade,
  pickupPregradeCard,
  publishPregrade,
  readStoredCustomerUrl,
  reissuePregrade,
  savePregradeCards,
  unpublishPregrade,
  uploadPregradePhotos,
  writeStoredCustomerUrl,
} from '@/lib/grading/pregrade-api';
import {
  LOCALIZED_ISSUES,
  OVERALL_ISSUES,
  PREGRADE_LEVELS,
  type PregradeCard,
  type PregradeLevel,
  type PregradePin,
  type PregradeRecord,
} from '@/lib/grading/pregrade-types';

type DraftCard = PregradeCard & { frontSrc?: string; backSrc?: string };

async function filesToPayload(files: File[]) {
  if (files.length % 2 !== 0) throw new Error('Need an even number of photos: front then back.');
  const cards = [];
  for (let i = 0; i < files.length; i += 2) {
    const frontFile = await orientCardPhotoPortrait(files[i]);
    const backFile = await orientCardPhotoPortrait(files[i + 1]);
    const front = await compressImage(frontFile, 1600, 0.82);
    const back = await compressImage(backFile, 1600, 0.82);
    cards.push({
      front: { filename: files[i].name, contentType: front.mimeType, data: front.base64 },
      back: { filename: files[i + 1].name, contentType: back.mimeType, data: back.base64 },
    });
  }
  return cards;
}

export default function PregradeViewClient() {
  const search = useSearchParams();
  const pathname = usePathname();
  const id = search.get('id') || '';
  const me = useOpsMe();
  const canGrade = me?.role === 'super_admin' || me?.role === 'grader';
  const zh = pathname.startsWith('/zh');
  const listHref = zh ? '/zh/admin/psa-grading/pregrade/' : '/admin/psa-grading/pregrade/';

  const [record, setRecord] = useState<PregradeRecord | null>(null);
  const [cards, setCards] = useState<DraftCard[]>([]);
  const [activeId, setActiveId] = useState('');
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [pinLabel, setPinLabel] = useState(LOCALIZED_ISSUES[0]);
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [batchCode, setBatchCode] = useState('BAT-');
  const [convertNames, setConvertNames] = useState<Record<string, string>>({});
  const [convertCosts, setConvertCosts] = useState<Record<string, string>>({});
  const [customerUrl, setCustomerUrl] = useState('');
  const [driveUrl, setDriveUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [dropoffCount, setDropoffCount] = useState('1');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setError('');
    const row = await getPregrade(id);
    setRecord(row);
    setPhoneNumber(row.phoneNumber || '');
    setCustomerName(row.customerName || '');
    setDropoffCount(String(row.dropoffCount));
    setDriveUrl(row.driveUrl || '');
    setCustomerUrl(
      ['awaiting_customer', 'confirmed', 'converted'].includes(row.status) ? readStoredCustomerUrl(row.id) : '',
    );
    const next: DraftCard[] = [];
    for (const card of row.cards) {
      const draft: DraftCard = { ...card };
      if (card.frontUrl) draft.frontSrc = await fetchOpsImageBlob(card.frontUrl).catch(() => undefined);
      if (card.backUrl) draft.backSrc = await fetchOpsImageBlob(card.backUrl).catch(() => undefined);
      next.push(draft);
    }
    setCards((prev) => {
      prev.forEach((card) => {
        if (card.frontSrc) URL.revokeObjectURL(card.frontSrc);
        if (card.backSrc) URL.revokeObjectURL(card.backSrc);
      });
      return next;
    });
    setActiveId((current) => current || next[0]?.id || '');
    const names: Record<string, string> = {};
    const costs: Record<string, string> = {};
    row.cards
      .filter((card) => card.decision === 'GO' && !card.submissionItemId)
      .forEach((card) => {
        names[card.id] = convertNames[card.id] || `Card ${card.index}`;
        costs[card.id] = convertCosts[card.id] || '';
      });
    setConvertNames(names);
    setConvertCosts(costs);
  }, [convertCosts, convertNames, id]);

  useEffect(() => {
    void load().catch((e) => setError(e instanceof Error ? e.message : String(e)));
    void listBatches(undefined, true)
      .then(setBatches)
      .catch(() => setBatches([]));
    return () => {
      setCards((prev) => {
        prev.forEach((card) => {
          if (card.frontSrc) URL.revokeObjectURL(card.frontSrc);
          if (card.backSrc) URL.revokeObjectURL(card.backSrc);
        });
        return prev;
      });
    };
    // load once per id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const active = cards.find((card) => card.id === activeId) || cards[0];
  const openBatches = useMemo(
    () => batches.filter((batch) => batch.completedStepIndex === 0 && (!record || batch.partnerId === record.partnerId)),
    [batches, record],
  );
  const locked = record ? ['awaiting_customer', 'confirmed', 'converted', 'cancelled'].includes(record.status) : true;
  const goCards = cards.filter((card) => card.decision === 'GO' && !card.submissionItemId);

  function updateActive(patch: Partial<DraftCard>) {
    if (!active) return;
    setCards((prev) => prev.map((card) => (card.id === active.id ? { ...card, ...patch } : card)));
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  if (!id) return <p className="text-sm text-accent-danger">Missing pre-grade id.</p>;
  if (!record) return <p className="text-sm text-text-muted">{error || 'Loading…'}</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={listHref} className="text-sm text-accent-link hover:underline">
            ← Pre-grade list
          </Link>
          <h1 className="text-2xl font-semibold mt-2">{record.publicCode}</h1>
          <p className="text-sm text-text-secondary">
            {record.customerName} · {record.phoneNumber} · {record.status} · custody{' '}
            {record.custody === 'handed_to_appaw' ? 'Appaw' : 'shop'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secondary min-h-[40px] text-sm"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                const next = record.custody === 'at_shop' ? 'handed_to_appaw' : 'at_shop';
                await handoverPregrade(record.id, next);
                await load();
              })
            }
          >
            {record.custody === 'at_shop' ? 'Mark handed to Appaw' : 'Mark still at shop'}
          </button>
          {!['confirmed', 'converted', 'cancelled'].includes(record.status) ? (
            <button
              type="button"
              className="btn btn-secondary min-h-[40px] text-sm"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await cancelPregrade(record.id);
                  await load();
                })
              }
            >
              Cancel and return
            </button>
          ) : null}
        </div>
      </div>

      {error ? (
        <p className="text-sm text-accent-danger" role="alert">
          {error}
        </p>
      ) : null}
      {message ? <p className="text-sm text-text-secondary">{message}</p> : null}

      {!['confirmed', 'converted', 'cancelled'].includes(record.status) ? (
        <div className="border border-border-default p-4 grid gap-3 md:grid-cols-3">
          <label className="text-sm">
            Name
            <input
              className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </label>
          <label className="text-sm">
            Phone
            <input
              className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={!['received', 'in_grading'].includes(record.status)}
            />
          </label>
          <label className="text-sm">
            Drop-off count
            <input
              className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
              value={dropoffCount}
              onChange={(e) => setDropoffCount(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn btn-secondary min-h-[40px] text-sm"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await patchPregrade(record.id, {
                  customerName,
                  phoneNumber,
                  dropoffCount: Number(dropoffCount),
                  driveUrl,
                });
                await load();
              })
            }
          >
            Save intake
          </button>
        </div>
      ) : null}

      {canGrade && !locked ? (
        <div className="border border-border-default p-4 space-y-3">
          <p className="text-sm font-semibold">Photos · {record.dropoffCount} cards, front then back</p>
          <input
            type="file"
            multiple
            accept={HEIC_FILE_ACCEPT}
            onChange={(e) => {
              const files = e.target.files ? Array.from(e.target.files) : [];
              if (!files.length) return;
              void run(async () => {
                const payload = await filesToPayload(files);
                if (payload.length !== record.dropoffCount) {
                  throw new Error(`Photo pairs (${payload.length}) must match drop-off count ${record.dropoffCount}.`);
                }
                await uploadPregradePhotos(record.id, payload, driveUrl || undefined);
                await load();
              });
            }}
          />
          <div className="flex flex-wrap gap-2">
            <input
              className="flex-1 min-w-[220px] border border-border-default px-3 py-2 min-h-[44px] text-sm"
              placeholder="Google Drive folder URL"
              value={driveUrl}
              onChange={(e) => setDriveUrl(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary min-h-[44px] text-sm"
              disabled={busy || !driveUrl.trim()}
              onClick={() =>
                void run(async () => {
                  const listed = await listIntakeDriveFolder(driveUrl.trim());
                  const files: File[] = [];
                  for (const item of listed) {
                    const blob = await downloadIntakeDriveFile(item.id);
                    files.push(new File([blob], item.name, { type: blob.type || 'image/jpeg' }));
                  }
                  const payload = await filesToPayload(files);
                  if (payload.length !== record.dropoffCount) {
                    throw new Error(`Drive pairs (${payload.length}) must match drop-off count ${record.dropoffCount}.`);
                  }
                  await uploadPregradePhotos(record.id, payload, driveUrl.trim());
                  await load();
                })
              }
            >
              Import Drive
            </button>
          </div>
        </div>
      ) : null}

      {active ? (
        <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
          <div className="space-y-2">
            {cards.map((card) => (
              <button
                key={card.id}
                type="button"
                className={`block w-full text-left border px-3 py-2 text-sm ${
                  card.id === active.id ? 'border-accent-brand' : 'border-border-default'
                }`}
                onClick={() => setActiveId(card.id)}
              >
                Card {card.index}
                {card.pregradeLevel ? ` · ${card.pregradeLevel}` : ''}
                {card.decision ? ` · ${card.decision}` : ''}
              </button>
            ))}
          </div>
          <div className="border border-border-default p-4 space-y-3">
            <div className="flex gap-2">
              <button type="button" className="btn btn-secondary text-sm min-h-[40px]" onClick={() => setSide('front')}>
                Front
              </button>
              <button type="button" className="btn btn-secondary text-sm min-h-[40px]" onClick={() => setSide('back')}>
                Back
              </button>
            </div>
            <div className="relative inline-block max-w-full">
              {((side === 'front' ? active.frontSrc : active.backSrc) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={side === 'front' ? active.frontSrc : active.backSrc}
                  alt={`Card ${active.index} ${side}`}
                  className="max-h-[480px] cursor-crosshair"
                  onClick={(e) => {
                    if (!canGrade || locked) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pin: PregradePin = {
                      id: crypto.randomUUID(),
                      side,
                      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
                      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
                      label: pinLabel,
                    };
                    updateActive({ pins: [...active.pins, pin] });
                  }}
                />
              )) || <p className="text-sm text-text-muted">No photo</p>}
              {active.pins
                .filter((pin) => pin.side === side)
                .map((pin) => (
                  <span
                    key={pin.id}
                    className="absolute w-3 h-3 rounded-full bg-accent-danger -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    title={pin.label}
                  />
                ))}
            </div>
            {canGrade && !locked ? (
              <>
                <label className="block text-sm">
                  Pin label
                  <select
                    className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
                    value={pinLabel}
                    onChange={(e) => setPinLabel(e.target.value)}
                  >
                    {LOCALIZED_ISSUES.map((label) => (
                      <option key={label}>{label}</option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-wrap gap-2">
                  {PREGRADE_LEVELS.map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      className={`px-3 py-2 text-sm border ${
                        active.pregradeLevel === level.id ? 'border-accent-brand bg-accent-brand/10' : 'border-border-default'
                      }`}
                      onClick={() => updateActive({ pregradeLevel: level.id as PregradeLevel })}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {OVERALL_ISSUES.map((issue) => {
                    const on = active.overallIssues.includes(issue);
                    return (
                      <button
                        key={issue}
                        type="button"
                        className={`px-3 py-2 text-sm border ${on ? 'border-accent-brand' : 'border-border-default'}`}
                        onClick={() =>
                          updateActive({
                            overallIssues: on
                              ? active.overallIssues.filter((item) => item !== issue)
                              : [...active.overallIssues, issue],
                          })
                        }
                      >
                        {issue}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  className="w-full border border-border-default px-3 py-2 min-h-[72px] text-sm"
                  placeholder="Optional note"
                  value={active.optionalNote}
                  onChange={(e) => updateActive({ optionalNote: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-primary min-h-[44px]"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await savePregradeCards(
                        record.id,
                        cards.map((card) => ({
                          id: card.id,
                          pregradeLevel: card.pregradeLevel,
                          overallIssues: card.overallIssues,
                          optionalNote: card.optionalNote,
                          pins: card.pins,
                        })),
                      );
                      setMessage('Grades saved.');
                      await load();
                    })
                  }
                >
                  Save grades
                </button>
              </>
            ) : (
              <div className="text-sm text-text-secondary space-y-1">
                <p>Level: {active.pregradeLevel || '—'}</p>
                <p>Issues: {active.overallIssues.join(', ') || '—'}</p>
                <p>{active.optionalNote}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-text-muted">No photos yet.</p>
      )}

      {canGrade && record.status !== 'cancelled' ? (
        <div className="border border-border-default p-4 space-y-3">
          <p className="text-sm font-semibold">Customer link</p>
          {['received', 'in_grading'].includes(record.status) ? (
            <button
              type="button"
              className="btn btn-primary min-h-[44px]"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  const published = await publishPregrade(record.id);
                  const url = customerViewUrl(published.customerPath, zh);
                  writeStoredCustomerUrl(record.id, url);
                  setCustomerUrl(url);
                  setMessage('Published. Copy the customer link now; it is not stored in the database.');
                  await load();
                })
              }
            >
              Publish customer link
            </button>
          ) : null}
          {['awaiting_customer', 'confirmed', 'converted'].includes(record.status) ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-secondary min-h-[44px]"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    const published = await reissuePregrade(record.id);
                    const url = customerViewUrl(published.customerPath, zh);
                    writeStoredCustomerUrl(record.id, url);
                    setCustomerUrl(url);
                    setMessage('Link reissued. Old link no longer works.');
                    await load();
                  })
                }
              >
                Reissue link
              </button>
              {record.status === 'awaiting_customer' ? (
                <button
                  type="button"
                  className="btn btn-secondary min-h-[44px]"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await unpublishPregrade(record.id);
                      clearStoredCustomerUrl(record.id);
                      setCustomerUrl('');
                      await load();
                    })
                  }
                >
                  Unpublish
                </button>
              ) : null}
            </div>
          ) : null}
          {customerUrl ? (
            <div className="space-y-2">
              <input className="w-full border border-border-default px-3 py-2 text-xs font-mono" readOnly value={customerUrl} />
              <button
                type="button"
                className="btn btn-secondary min-h-[40px] text-sm"
                onClick={() => void navigator.clipboard.writeText(customerUrl)}
              >
                Copy link
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {canGrade && ['confirmed', 'converted'].includes(record.status) && goCards.length ? (
        <div className="border border-border-default p-4 space-y-3">
          <p className="text-sm font-semibold">Convert GO cards to order</p>
          <BatchReferencePicker batches={openBatches} value={batchCode} onChange={setBatchCode} />
          {goCards.map((card) => (
            <div key={card.id} className="grid gap-2 md:grid-cols-2">
              <label className="text-sm">
                Card {card.index} name
                <input
                  className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
                  value={convertNames[card.id] || ''}
                  onChange={(e) => setConvertNames((prev) => ({ ...prev, [card.id]: e.target.value }))}
                />
              </label>
              <label className="text-sm">
                Total cost HKD
                <input
                  className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
                  value={convertCosts[card.id] || ''}
                  onChange={(e) => setConvertCosts((prev) => ({ ...prev, [card.id]: e.target.value }))}
                />
              </label>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-primary min-h-[44px]"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                const result = await convertPregrade(record.id, {
                  batchReferenceCode: batchCode,
                  items: goCards.map((card) => ({
                    cardId: card.id,
                    cardName: convertNames[card.id] || `Card ${card.index}`,
                    totalCost: convertCosts[card.id] ? Number(convertCosts[card.id]) : null,
                  })),
                });
                setMessage(`Converted to order ${result.orderId} on ${result.batchReferenceCode}.`);
                await load();
              })
            }
          >
            Convert GO cards
          </button>
        </div>
      ) : null}

      <div className="border border-border-default p-4 space-y-2">
        <p className="text-sm font-semibold">Per-card pickup at drop-off shop</p>
        {cards.map((card) => {
          const returnable =
            !card.submissionItemId &&
            (record.status === 'cancelled' ||
              card.decision === 'NO-GO' ||
              (['confirmed', 'converted'].includes(record.status) && card.decision !== 'GO'));
          if (!returnable) return null;
          return (
            <div key={card.id} className="flex flex-wrap items-center justify-between gap-2 border border-border-default p-2">
              <p className="text-sm">
                Card {card.index} · {card.decision || 'return'} · {card.pickedUp ? 'picked up' : 'waiting'}
              </p>
              <button
                type="button"
                className="btn btn-secondary min-h-[40px] text-sm"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await pickupPregradeCard(record.id, card.id, !card.pickedUp);
                    await load();
                  })
                }
              >
                {card.pickedUp ? 'Undo pickup' : 'Mark picked up'}
              </button>
            </div>
          );
        })}
        {record.pendingPickupCount === 0 ? <p className="text-sm text-text-muted">No return cards waiting.</p> : null}
      </div>
    </div>
  );
}
