'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BatchReferencePicker from '../../components/BatchReferencePicker';
import { useOpsMe } from '../../components/OpsMeContext';
import { listBatches } from '@/lib/grading/admin-api';
import { formatPhoneDisplay, normalizePhone } from '@/lib/grading/phone';
import type { AdminBatch } from '@/lib/grading/admin-types';
import {
  ZH,
  ZH_STATUS,
  photosDrawerClosedKey,
  zhStatus,
} from '@/lib/grading/pregrade-display-zh';
import PregradePhotoImport from './PregradePhotoImport';
import PregradeWorkbench from './PregradeWorkbench';
import {
  cancelPregrade,
  clearStoredCustomerUrl,
  convertPregrade,
  customerViewUrl,
  localizeCustomerViewUrl,
  fetchOpsImageBlob,
  getPregrade,
  handoverPregrade,
  markPregradeWhatsappSent,
  patchPregrade,
  pickupPregradeCard,
  publishPregrade,
  readStoredCustomerUrl,
  reissuePregrade,
  restorePregrade,
  savePregradeCards,
  setPregradeStatus,
  unpublishPregrade,
  writeStoredCustomerUrl,
} from '@/lib/grading/pregrade-api';
import {
  hkLocalPhoneForWhatsApp,
  readWhatsappLang,
  renderWhatsappTemplate,
  whatsappLangLabel,
  whatsappSendUrl,
  writeWhatsappLang,
  type PregradeWhatsappLang,
} from '@/lib/grading/pregrade-whatsapp';
import {
  PREGRADE_STATUSES,
  pinSeverity,
  type PregradeCard,
  type PregradeRecord,
  type PregradeStatus,
} from '@/lib/grading/pregrade-types';

type DraftCard = PregradeCard & { frontSrc?: string; backSrc?: string };

type DrawerKind = 'intake' | 'photos' | 'pickup' | 'convert' | null;
type PendingConfirm = 'cancel' | 'restore' | 'reissue' | 'unpublish' | 'convert';

function pendingConfirmCopy(kind: PendingConfirm): string {
  switch (kind) {
    case 'cancel':
      return ZH.cancelReturnConfirm;
    case 'restore':
      return ZH.restoreStageConfirm;
    case 'reissue':
      return ZH.reissueConfirm;
    case 'unpublish':
      return ZH.unpublishConfirm;
    case 'convert':
      return ZH.convertConfirm;
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled confirm: ${exhaustive}`);
    }
  }
}

const AUTOSAVE_MS = 700;
const CONTROLS_COL = 292;

function gradePayload(cards: DraftCard[]) {
  return cards.map((card) => ({
    id: card.id,
    pregradeLevel: card.pregradeLevel,
    overallIssues: card.overallIssues,
    optionalNote: card.optionalNote,
    pins: card.pins
      .filter((pin) => pin.label)
      .map((pin) => ({
        ...pin,
        severity: pinSeverity(pin),
      })),
  }));
}

function gradeSignature(cards: DraftCard[]) {
  return JSON.stringify(
    gradePayload(cards).map((card) => ({
      ...card,
      pins: card.pins.map((pin) => ({
        side: pin.side,
        x: pin.x,
        y: pin.y,
        label: pin.label,
        severity: pinSeverity(pin),
      })),
    })),
  );
}

function formatSavedClock(ms: number) {
  return new Date(ms).toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit' });
}

function formatPublishedAt(value: string | null) {
  if (!value) return '—';
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) return value;
  return new Date(ms).toLocaleString('zh-HK', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatWhatsappSentClock(value: string) {
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) return value;
  const date = new Date(ms);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function convertDisabledReason(status: PregradeStatus, goCount: number): string | null {
  switch (status) {
    case 'received':
    case 'in_grading':
      return ZH.convertNeedPublish;
    case 'awaiting_customer':
      return ZH.convertWaitCustomer;
    case 'confirmed':
      return goCount === 0 ? ZH.convertNoGo : null;
    case 'converted':
      return ZH.convertDone;
    case 'cancelled':
      return ZH.convertCancelled;
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

function isReturnable(card: DraftCard, status: PregradeStatus) {
  return (
    !card.submissionItemId &&
    (status === 'cancelled' ||
      card.decision === 'NO-GO' ||
      (['confirmed', 'converted'].includes(status) && card.decision !== 'GO'))
  );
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
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [batchCode, setBatchCode] = useState('BAT-');
  const [convertNames, setConvertNames] = useState<Record<string, string>>({});
  const [convertCosts, setConvertCosts] = useState<Record<string, string>>({});
  const [customerUrl, setCustomerUrl] = useState('');
  const [driveUrl, setDriveUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [drawer, setDrawer] = useState<DrawerKind>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [waLang, setWaLang] = useState<PregradeWhatsappLang>('zh');
  const [waPreview, setWaPreview] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'dirty' | 'saving' | 'saved'>('idle');
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const savedSignature = useRef('');
  const saveTimer = useRef<number | null>(null);
  const cardsRef = useRef(cards);
  const toastTimer = useRef<number | null>(null);
  const photosInitFor = useRef('');
  const savedAtRef = useRef<number | null>(null);
  cardsRef.current = cards;

  const whatsappFields = useCallback(
    (row: PregradeRecord, link: string) => ({
      name: row.customerName || '',
      count: row.dropoffCount,
      link,
    }),
    [],
  );

  const fillWhatsappPreview = useCallback(
    (lang: PregradeWhatsappLang, row: PregradeRecord, link: string) => {
      setWaPreview(renderWhatsappTemplate(lang, whatsappFields(row, link)));
    },
    [whatsappFields],
  );

  const showToast = (text: string) => {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  };

  const mergeSavedCards = (row: PregradeRecord) => {
    setRecord(row);
    setCards((prev) =>
      row.cards.map((card) => {
        const current = prev.find((item) => item.id === card.id);
        const used = new Set<string>();
        const pins = card.pins.map((pin) => {
          const match = current?.pins.find(
            (local) =>
              !used.has(local.id) &&
              local.side === pin.side &&
              local.x === pin.x &&
              local.y === pin.y &&
              local.label === pin.label,
          );
          if (match) used.add(match.id);
          return { ...pin, id: match?.id || pin.id, severity: pinSeverity(pin) };
        });
        const unlabeled = current?.pins.filter((pin) => !pin.label) ?? [];
        return {
          ...card,
          pins: [...pins, ...unlabeled],
          frontSrc: current?.frontSrc,
          backSrc: current?.backSrc,
        };
      }),
    );
  };

  const load = useCallback(async (options?: { keepImages?: boolean }) => {
    if (!id) return;
    setError('');
    const row = await getPregrade(id);
    setRecord(row);
    setPhoneNumber(row.phoneNumber || '');
    setCustomerName(row.customerName || '');
    setDriveUrl(row.driveUrl || '');
    setCustomerUrl(
      ['awaiting_customer', 'confirmed', 'converted'].includes(row.status) ? readStoredCustomerUrl(row.id) : '',
    );
    const prevById = new Map(cardsRef.current.map((card) => [card.id, card]));
    const next: DraftCard[] = [];
    for (const card of row.cards) {
      const current = prevById.get(card.id);
      const draft: DraftCard = {
        ...card,
        pins: card.pins.map((pin) => ({ ...pin, severity: pinSeverity(pin) })),
      };
      if (card.frontUrl) {
        draft.frontSrc =
          options?.keepImages && current?.frontSrc
            ? current.frontSrc
            : await fetchOpsImageBlob(card.frontUrl).catch(() => undefined);
      }
      if (card.backUrl) {
        draft.backSrc =
          options?.keepImages && current?.backSrc
            ? current.backSrc
            : await fetchOpsImageBlob(card.backUrl).catch(() => undefined);
      }
      next.push(draft);
    }
    setCards((prev) => {
      if (!options?.keepImages) {
        prev.forEach((card) => {
          if (card.frontSrc) URL.revokeObjectURL(card.frontSrc);
          if (card.backSrc) URL.revokeObjectURL(card.backSrc);
        });
      }
      return next;
    });
    const nextSignature = gradeSignature(next);
    const gradesChanged = Boolean(savedSignature.current) && savedSignature.current !== nextSignature;
    savedSignature.current = nextSignature;
    setSaveState('saved');
    if (!savedAtRef.current || gradesChanged) {
      const fromRecord = Date.parse(row.updatedAt);
      const stamp =
        !savedAtRef.current && !Number.isNaN(fromRecord) ? fromRecord : Date.now();
      savedAtRef.current = stamp;
      setSavedAt(stamp);
    }
    setActiveId((current) => current || next[0]?.id || '');
    const photosReady =
      row.dropoffCount >= 1 &&
      row.photoCardCount === row.dropoffCount &&
      next.every((card) => card.frontUrl && card.backUrl);
    if (photosInitFor.current !== row.id) {
      photosInitFor.current = row.id;
      const closed = window.localStorage.getItem(photosDrawerClosedKey(row.id)) === '1';
      setDrawer(!photosReady && !closed ? 'photos' : null);
    } else if (photosReady) {
      setDrawer((current) => (current === 'photos' ? null : current));
    }
    setConvertNames((prev) => {
      const names: Record<string, string> = {};
      row.cards
        .filter((card) => card.decision === 'GO' && !card.submissionItemId)
        .forEach((card) => {
          names[card.id] = prev[card.id] || ZH.card(card.index);
        });
      return names;
    });
    setConvertCosts((prev) => {
      const costs: Record<string, string> = {};
      row.cards
        .filter((card) => card.decision === 'GO' && !card.submissionItemId)
        .forEach((card) => {
          costs[card.id] = prev[card.id] || '';
        });
      return costs;
    });
  }, [id]);

  useEffect(() => {
    document.documentElement.classList.add('pregrade-bench-lock');
    return () => document.documentElement.classList.remove('pregrade-bench-lock');
  }, []);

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

  const openBatches = useMemo(
    () => batches.filter((batch) => batch.completedStepIndex === 0 && (!record || batch.partnerId === record.partnerId)),
    [batches, record],
  );
  const locked = record ? ['awaiting_customer', 'confirmed', 'converted', 'cancelled'].includes(record.status) : true;
  const goCards = cards.filter((card) => card.decision === 'GO' && !card.submissionItemId);
  const photosReady = Boolean(
    record &&
      record.dropoffCount >= 1 &&
      record.photoCardCount === record.dropoffCount &&
      cards.length === record.dropoffCount &&
      cards.every((card) => card.frontUrl && card.backUrl),
  );
  const ungradedCount = cards.filter((card) => !card.pregradeLevel).length;
  const gradedCount = cards.length - ungradedCount;

  const persistGrades = useCallback(async () => {
    if (!record || !canGrade || locked) return;
    const snapshot = cardsRef.current;
    const signature = gradeSignature(snapshot);
    if (signature === savedSignature.current) {
      setSaveState('saved');
      return;
    }
    setSaveState('saving');
    const saved = await savePregradeCards(record.id, gradePayload(snapshot));
    if (gradeSignature(cardsRef.current) !== signature) {
      savedSignature.current = signature;
      savedAtRef.current = Date.now();
      setSavedAt(savedAtRef.current);
      setSaveState('dirty');
      return;
    }
    mergeSavedCards(saved);
    savedSignature.current = gradeSignature(cardsRef.current);
    savedAtRef.current = Date.now();
    setSavedAt(savedAtRef.current);
    setSaveState('saved');
  }, [canGrade, locked, record]);

  useEffect(() => {
    if (!record || !canGrade || locked || !photosReady) return;
    const signature = gradeSignature(cards);
    if (!savedSignature.current) {
      savedSignature.current = signature;
      return;
    }
    if (signature === savedSignature.current) return;
    setSaveState('dirty');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void persistGrades().catch((e) => {
        setSaveState('dirty');
        setError(e instanceof Error ? e.message : String(e));
      });
    }, AUTOSAVE_MS);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [cards, canGrade, locked, persistGrades, photosReady, record]);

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

  const closeDrawer = () => {
    if (drawer === 'photos' && record) {
      window.localStorage.setItem(photosDrawerClosedKey(record.id), '1');
    }
    setDrawer(null);
  };

  const saveLabel =
    saveState === 'saving'
      ? ZH.saving
      : saveState === 'dirty'
        ? ZH.unsaved
        : savedAt
          ? `${ZH.saved} ${formatSavedClock(savedAt)}`
          : ZH.saved;

  useEffect(() => {
    if (!publishOpen || !record) return;
    const lang = readWhatsappLang();
    setWaLang(lang);
    fillWhatsappPreview(lang, record, localizeCustomerViewUrl(customerUrl, lang));
    void getPregrade(record.id)
      .then((row) => {
        setRecord((prev) =>
          prev
            ? {
                ...prev,
                phoneNumber: row.phoneNumber,
                customerName: row.customerName,
                whatsappSentAt: row.whatsappSentAt ?? null,
                whatsappSentLang: row.whatsappSentLang ?? null,
              }
            : row,
        );
      })
      .catch(() => undefined);
    // Fill preview when the popover opens or the customer link changes. Do not depend on record
    // object identity, or GET merge would wipe in-progress edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publishOpen, record?.id, customerUrl, fillWhatsappPreview]);

  if (!id) return <p className="p-3 text-sm text-accent-danger">{ZH.missingId}</p>;
  if (!record) return <p className="p-3 text-sm text-text-muted">{error || ZH.loading}</p>;

  const convertReason = convertDisabledReason(record.status, goCards.length);
  const waPhone = hkLocalPhoneForWhatsApp(record.phoneNumber);
  const waCanSend = Boolean(waPhone);
  const localizedCustomerUrl = customerUrl ? localizeCustomerViewUrl(customerUrl, waLang) : '';
  const sentLang = record.whatsappSentLang === 'en' || record.whatsappSentLang === 'zh' ? record.whatsappSentLang : null;
  const canPublishNow = ['received', 'in_grading'].includes(record.status);
  const published = ['awaiting_customer', 'confirmed', 'converted'].includes(record.status);
  const returnCards = cards.filter((card) => isReturnable(card, record.status));

  return (
    <div className="relative flex h-dvh min-h-0 flex-col overflow-hidden bg-surface-bg">
      <header className="relative z-50 flex min-h-12 shrink-0 items-center gap-2 border-b border-border-default px-2 py-1">
        <Link href={listHref} className="shrink-0 text-sm text-accent-link hover:underline">
          {ZH.back}
        </Link>
        <p className="min-w-0 truncate text-sm">
          <span className="font-semibold">{record.publicCode}</span>
          {record.customerName ? ` · ${record.customerName}` : ''}
          {` · ${zhStatus(record.status)}`}
        </p>
        <p className="shrink-0 text-sm text-text-secondary">{ZH.graded(gradedCount, cards.length || record.dropoffCount)}</p>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {record.pendingPickupCount > 0 ? (
            <button
              type="button"
              className="btn btn-secondary min-h-[36px] px-2 text-sm"
              onClick={() => {
                setMenuOpen(false);
                setPublishOpen(false);
                setDrawer('pickup');
              }}
            >
              {ZH.pickupBadge(record.pendingPickupCount)}
            </button>
          ) : null}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="btn btn-secondary min-h-[36px] px-2 text-sm"
              disabled={Boolean(convertReason) || busy}
              title={convertReason || ZH.convert}
              onClick={() => {
                if (convertReason) return;
                setMenuOpen(false);
                setPublishOpen(false);
                setDrawer('convert');
              }}
            >
              {ZH.convert}
            </button>
            {convertReason ? (
              <span className="max-w-[11rem] text-[11px] leading-none text-text-secondary">{convertReason}</span>
            ) : null}
          </div>
          {canGrade && canPublishNow ? (
            <button
              type="button"
              className={`min-h-[36px] px-2 text-sm ${ungradedCount === 0 ? 'btn btn-primary' : 'btn btn-secondary'}`}
              disabled={busy}
              onClick={() => {
                if (ungradedCount > 0) {
                  const first = cardsRef.current.find((card) => !card.pregradeLevel);
                  if (first) {
                    setActiveId(first.id);
                    showToast(ZH.jumpUngraded(first.index));
                  }
                  return;
                }
                void run(async () => {
                  if (saveTimer.current) window.clearTimeout(saveTimer.current);
                  await persistGrades();
                  const still = cardsRef.current.filter((card) => !card.pregradeLevel);
                  if (still.length > 0) {
                    setActiveId(still[0].id);
                    showToast(ZH.jumpUngraded(still[0].index));
                    return;
                  }
                  const result = await publishPregrade(record.id);
                  const url = customerViewUrl(result.customerPath, zh);
                  writeStoredCustomerUrl(record.id, url);
                  setCustomerUrl(url);
                  setMessage(ZH.publishedCopy);
                  setPublishOpen(true);
                  await load();
                });
              }}
            >
              {ungradedCount > 0 ? ZH.publishRemain(ungradedCount) : ZH.publish}
            </button>
          ) : null}
          {canGrade && published ? (
            <button
              type="button"
              className="btn btn-secondary min-h-[36px] px-2 text-sm"
              onClick={() => {
                setMenuOpen(false);
                setDrawer(null);
                setPublishOpen((open) => !open);
              }}
            >
              {ZH.customerLink}
            </button>
          ) : null}
          <div className="relative">
            <button
              type="button"
              className="btn btn-secondary min-h-[36px] min-w-[36px] px-2 text-sm"
              aria-expanded={menuOpen}
              onClick={() => {
                setPublishOpen(false);
                setMenuOpen((open) => !open);
              }}
            >
              {ZH.more}
            </button>
            {menuOpen ? (
              <div className="absolute right-0 top-full z-50 mt-1 w-56 border border-border-default bg-surface-panel p-1 shadow-lg">
                {canGrade ? (
                  <label className="block px-3 py-2 text-sm">
                    {ZH.changeStatus}
                    <select
                      className="mt-1 w-full border border-border-default bg-surface-bg px-2 py-1 text-sm min-h-[36px]"
                      value={record.status}
                      disabled={busy}
                      onChange={(e) => {
                        const next = e.target.value as PregradeStatus;
                        if (next === record.status) return;
                        const ok = window.confirm(ZH.changeStatusConfirm(ZH_STATUS[record.status], ZH_STATUS[next]));
                        if (!ok) {
                          e.target.value = record.status;
                          return;
                        }
                        void run(async () => {
                          await setPregradeStatus(record.id, next);
                          if (!['awaiting_customer', 'confirmed', 'converted'].includes(next)) {
                            clearStoredCustomerUrl(record.id);
                            setCustomerUrl('');
                            setPublishOpen(false);
                          }
                          setMenuOpen(false);
                          setMessage(ZH.statusChanged);
                          await load({ keepImages: true });
                        });
                      }}
                    >
                      {PREGRADE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {ZH_STATUS[status]}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                {!['confirmed', 'converted', 'cancelled'].includes(record.status) ? (
                  <button
                    type="button"
                    className="block min-h-[40px] w-full px-3 text-left text-sm hover:bg-surface-raised"
                    onClick={() => {
                      setMenuOpen(false);
                      setDrawer('intake');
                    }}
                  >
                    {ZH.intake}
                  </button>
                ) : null}
                {canGrade && !locked ? (
                  <button
                    type="button"
                    className="block min-h-[40px] w-full px-3 text-left text-sm hover:bg-surface-raised"
                    onClick={() => {
                      setMenuOpen(false);
                      setDrawer('photos');
                    }}
                  >
                    {ZH.photos}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="block min-h-[40px] w-full px-3 text-left text-sm hover:bg-surface-raised"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      const next = record.custody === 'at_shop' ? 'handed_to_appaw' : 'at_shop';
                      await handoverPregrade(record.id, next);
                      setMenuOpen(false);
                      await load();
                    })
                  }
                >
                  {record.custody === 'at_shop' ? ZH.handedAppaw : ZH.stillAtShop}
                </button>
                {!['confirmed', 'converted', 'cancelled'].includes(record.status) ? (
                  <button
                    type="button"
                    className="block min-h-[40px] w-full px-3 text-left text-sm hover:bg-surface-raised"
                    disabled={busy}
                    onClick={() => {
                      setMenuOpen(false);
                      setPublishOpen(false);
                      setPendingConfirm('cancel');
                    }}
                  >
                    {ZH.cancelReturn}
                  </button>
                ) : null}
                {record.status === 'cancelled' ? (
                  <button
                    type="button"
                    className="block min-h-[40px] w-full px-3 text-left text-sm hover:bg-surface-raised"
                    disabled={busy}
                    onClick={() => {
                      setMenuOpen(false);
                      setPublishOpen(false);
                      setPendingConfirm('restore');
                    }}
                  >
                    {ZH.restoreStage}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {publishOpen ? (
        <div className="absolute right-2 top-12 z-50 max-h-[calc(100vh-4rem)] w-[26rem] overflow-auto border border-border-default bg-surface-panel p-3 shadow-lg">
          <p className="text-sm font-semibold">{ZH.customerLink}</p>
          <p className="mt-1 text-xs text-text-secondary">
            {ZH.publishedAt} {formatPublishedAt(record.publishedAt)}
          </p>
          {localizedCustomerUrl ? (
            <>
              <input className="mt-2 w-full border border-border-default px-2 py-2 text-xs font-mono" readOnly value={localizedCustomerUrl} />
              <button
                type="button"
                className="btn btn-secondary mt-2 min-h-[36px] text-sm"
                onClick={() => void navigator.clipboard.writeText(localizedCustomerUrl)}
              >
                {ZH.copyLink}
              </button>
            </>
          ) : null}
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold">{ZH.messagePreview}</p>
            <div className="flex gap-1">
              {(['zh', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`min-h-[28px] px-2 text-xs ${waLang === lang ? 'btn btn-primary' : 'btn btn-secondary'}`}
                  onClick={() => {
                    setWaLang(lang);
                    writeWhatsappLang(lang);
                    fillWhatsappPreview(lang, record, localizeCustomerViewUrl(customerUrl, lang));
                  }}
                >
                  {lang === 'zh' ? ZH.whatsappLangZh : ZH.whatsappLangEn}
                </button>
              ))}
            </div>
          </div>
          <textarea
            className="mt-2 min-h-[9.5rem] w-full resize-y border border-border-default px-2 py-2 text-xs leading-5"
            value={waPreview}
            onChange={(event) => setWaPreview(event.target.value)}
          />
          <button
            type="button"
            className="btn btn-primary mt-2 min-h-[40px] w-full text-sm"
            disabled={!waCanSend || busy}
            title={!waPhone ? ZH.whatsappNoPhone : undefined}
            onClick={() => {
              const url = whatsappSendUrl(record.phoneNumber, waPreview);
              if (!url) return;
              window.open(url, '_blank', 'noopener,noreferrer');
              void run(async () => {
                const updated = await markPregradeWhatsappSent(record.id, waLang);
                setRecord((prev) =>
                  prev
                    ? {
                        ...prev,
                        whatsappSentAt: updated.whatsappSentAt ?? null,
                        whatsappSentLang: updated.whatsappSentLang ?? null,
                      }
                    : updated,
                );
              });
            }}
          >
            {ZH.whatsappSend}
          </button>
          {!waPhone ? <p className="mt-1 text-xs text-text-secondary">{ZH.whatsappNoPhone}</p> : null}
          {record.whatsappSentAt && sentLang ? (
            <p className="mt-1 text-xs text-text-secondary">
              {ZH.whatsappSent(formatWhatsappSentClock(record.whatsappSentAt), whatsappLangLabel(sentLang))}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border-default pt-2">
            <button
              type="button"
              className="min-h-[28px] text-xs text-text-secondary underline-offset-2 hover:underline"
              disabled={busy}
              onClick={() => {
                setPendingConfirm('reissue');
              }}
            >
              {ZH.reissue}
            </button>
            {record.status === 'awaiting_customer' ? (
              <button
                type="button"
                className="min-h-[28px] text-xs text-accent-danger underline-offset-2 hover:underline"
                disabled={busy}
                onClick={() => {
                  setPendingConfirm('unpublish');
                }}
              >
                {ZH.unpublish}
              </button>
            ) : null}
            <button
              type="button"
              className="ml-auto min-h-[28px] text-xs text-text-secondary underline-offset-2 hover:underline"
              onClick={() => setPublishOpen(false)}
            >
              {ZH.close}
            </button>
          </div>
        </div>
      ) : null}

      <div className="relative min-h-0 flex-1">
        {photosReady ? (
          <PregradeWorkbench
            cards={cards}
            activeId={activeId}
            canEdit={Boolean(canGrade && !locked)}
            saveLabel={saveLabel}
            onSelectCard={setActiveId}
            onUpdateCard={(cardId, patch) =>
              setCards((prev) => prev.map((card) => (card.id === cardId ? { ...card, ...patch } : card)))
            }
          />
        ) : (
          <p className="p-4 text-sm text-text-muted">{ZH.needPhotos}</p>
        )}

        {drawer ? (
          <aside
            className="absolute inset-y-0 right-0 z-40 flex flex-col border-l border-border-default bg-surface-panel shadow-lg"
            style={{ width: CONTROLS_COL }}
            data-pregrade-drawer={drawer}
          >
            <div className="flex items-center justify-between border-b border-border-default px-3 py-2">
              <p className="text-sm font-semibold">
                {drawer === 'intake'
                  ? ZH.intake
                  : drawer === 'photos'
                    ? ZH.photos
                    : drawer === 'pickup'
                      ? ZH.pickupBadge(record.pendingPickupCount)
                      : ZH.convert}
              </p>
              <button type="button" className="btn btn-secondary min-h-[36px] px-2 text-sm" onClick={closeDrawer}>
                {ZH.close}
              </button>
            </div>
            <div className="pregrade-scroll-contain min-h-0 flex-1 p-3">
              {drawer === 'intake' ? (
                <div className="grid gap-3">
                  <label className="text-sm">
                    {ZH.name}
                    <input
                      className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </label>
                  <label className="text-sm">
                    {ZH.phone}
                    <input
                      className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      onBlur={() => {
                        if (!phoneNumber.trim()) return;
                        setPhoneNumber((current) => formatPhoneDisplay(current));
                      }}
                      placeholder="9123 4567 / +86 138 0013 8000"
                      inputMode="tel"
                      disabled={!['received', 'in_grading'].includes(record.status)}
                    />
                  </label>
                  <p className="text-sm">
                    {ZH.dropoffCount}
                    <span className="mt-1 block text-text-secondary">
                      {record.dropoffCount > 0 ? record.dropoffCount : ZH.photosHeadingUnknown}
                    </span>
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary min-h-[40px] text-sm"
                    disabled={busy}
                    onClick={() =>
                      void run(async () => {
                        if (!normalizePhone(phoneNumber)) {
                          throw new Error(ZH.phoneInvalid);
                        }
                        await patchPregrade(record.id, {
                          customerName,
                          phoneNumber,
                          driveUrl,
                        });
                        await load();
                      })
                    }
                  >
                    {ZH.saveIntake}
                  </button>
                </div>
              ) : null}
              {drawer === 'photos' ? (
                <PregradePhotoImport
                  record={record}
                  cards={cards}
                  driveUrl={driveUrl}
                  disabled={busy}
                  onDriveUrlChange={setDriveUrl}
                  onSaved={load}
                />
              ) : null}
              {drawer === 'pickup' ? (
                <div className="space-y-2">
                  {returnCards.length === 0 ? <p className="text-sm text-text-muted">{ZH.noReturnWaiting}</p> : null}
                  {returnCards.map((card) => (
                    <div key={card.id} className="flex flex-col gap-2 border border-border-default p-2">
                      <p className="text-sm">
                        {ZH.card(card.index)} · {card.decision || ZH.returnCard} ·{' '}
                        {card.pickedUp ? ZH.pickedUp : ZH.waitingPickup}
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
                        {card.pickedUp ? ZH.undoPickup : ZH.markPicked}
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              {drawer === 'convert' ? (
                <div className="space-y-3">
                  <BatchReferencePicker batches={openBatches} value={batchCode} onChange={setBatchCode} />
                  {goCards.map((card) => (
                    <div key={card.id} className="grid gap-2">
                      <label className="text-sm">
                        {ZH.cardName(card.index)}
                        <input
                          className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px]"
                          value={convertNames[card.id] || ''}
                          onChange={(e) => setConvertNames((prev) => ({ ...prev, [card.id]: e.target.value }))}
                        />
                      </label>
                      <label className="text-sm">
                        {ZH.totalCost}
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
                    onClick={() => {
                      setPendingConfirm('convert');
                    }}
                  >
                    {ZH.convertGo}
                  </button>
                </div>
              ) : null}
            </div>
          </aside>
        ) : null}
      </div>

      {pendingConfirm ? (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/30 p-4">
          <div
            className="w-full max-w-sm border border-border-default bg-surface-panel p-4 shadow-lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pregrade-confirm-title"
          >
            <p id="pregrade-confirm-title" className="text-sm leading-6">
              {pendingConfirmCopy(pendingConfirm)}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="btn btn-secondary min-h-[40px] px-3 text-sm"
                disabled={busy}
                onClick={() => setPendingConfirm(null)}
              >
                {ZH.confirmBack}
              </button>
              <button
                type="button"
                className="btn btn-primary min-h-[40px] px-3 text-sm"
                disabled={busy}
                onClick={() => {
                  const kind = pendingConfirm;
                  if (!kind) return;
                  void run(async () => {
                    switch (kind) {
                      case 'cancel':
                        await cancelPregrade(record.id);
                        clearStoredCustomerUrl(record.id);
                        setCustomerUrl('');
                        setPublishOpen(false);
                        setPendingConfirm(null);
                        await load({ keepImages: true });
                        break;
                      case 'restore': {
                        const restored = await restorePregrade(record.id);
                        setPendingConfirm(null);
                        await load({ keepImages: true });
                        setMessage(
                          restored.status === 'awaiting_customer' ? ZH.restoredNeedReissue : ZH.restored,
                        );
                        break;
                      }
                      case 'reissue': {
                        const publishedLink = await reissuePregrade(record.id);
                        const url = customerViewUrl(publishedLink.customerPath, zh);
                        writeStoredCustomerUrl(record.id, url);
                        setCustomerUrl(url);
                        setPendingConfirm(null);
                        setMessage(ZH.reissued);
                        await load({ keepImages: true });
                        break;
                      }
                      case 'unpublish':
                        await unpublishPregrade(record.id);
                        clearStoredCustomerUrl(record.id);
                        setCustomerUrl('');
                        setPublishOpen(false);
                        setPendingConfirm(null);
                        await load({ keepImages: true });
                        break;
                      case 'convert': {
                        const result = await convertPregrade(record.id, {
                          batchReferenceCode: batchCode,
                          items: goCards.map((card) => ({
                            cardId: card.id,
                            cardName: convertNames[card.id] || ZH.card(card.index),
                            totalCost: convertCosts[card.id] ? Number(convertCosts[card.id]) : null,
                          })),
                        });
                        setPendingConfirm(null);
                        setMessage(ZH.convertedOrder(result.orderId, result.batchReferenceCode));
                        setDrawer(null);
                        await load({ keepImages: true });
                        break;
                      }
                      default: {
                        const exhaustive: never = kind;
                        throw new Error(`Unhandled confirm: ${exhaustive}`);
                      }
                    }
                  });
                }}
              >
                {ZH.confirmContinue}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {toast ? (
        <p
          className="pointer-events-none absolute left-1/2 top-14 z-50 -translate-x-1/2 border border-border-default bg-surface-panel px-3 py-2 text-sm shadow-lg"
          role="status"
        >
          {toast}
        </p>
      ) : null}
      {error ? (
        <p className="absolute left-3 top-14 z-50 max-w-md border border-accent-danger bg-surface-panel px-3 py-2 text-sm text-accent-danger" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="absolute left-3 top-14 z-40 max-w-md border border-border-default bg-surface-panel px-3 py-2 text-sm text-text-secondary">
          {message}
        </p>
      ) : null}
    </div>
  );
}
