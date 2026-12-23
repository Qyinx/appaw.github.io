'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  createIntake,
  listBatches,
  MIN_CUSTOMER_PHONE_SEARCH,
  searchCustomersByPhone,
  uploadIntakeItemImages,
} from '@/lib/grading/admin-api';
import type { AdminBatch, AdminGradingCustomer } from '@/lib/grading/admin-types';
import { parseServicePlanLabel } from '@/lib/grading/admin-types';
import { sortBatchesByStage } from '@/lib/grading/admin-utils';
import { isValidBatchReferenceCode } from '@/lib/grading/batch-reference-code';
import { formatHkd } from '@/lib/grading/admin-format';
import { getPsaFeeForCardCount, getPsaPricingRows } from '@/lib/grading/psa-pricing';
import { formatPhoneDisplay } from '@/lib/grading/phone';
import { GRADING_SERVICE_PLAN_LABELS } from '@/lib/grading/reference-code';
import { compressImage, orientCardPhotoPortrait } from '@/lib/compress-image';
import BatchReferencePicker from '../components/BatchReferencePicker';
import { useOpsMe } from '../components/OpsMeContext';
import { filterIntakeItemDraft, opsCapabilities } from '@/lib/grading/ops-capabilities';
import {
  cardCountFromSlots,
  cardsReadyForSave,
  filledNameCount,
  type IntakeNameMap,
  type IntakePhotoSlot,
} from '@/lib/grading/intake-bulk';
import {
  clearIntakeDraft,
  draftHasContent,
  photosFromSlots,
  readIntakeDraft,
  slotsFromDraftPhotos,
  writeIntakeDraft,
} from '@/lib/grading/intake-draft';
import { clearDriveImportCache } from '@/lib/grading/drive-import-cache';
import {
  currentIntakeStep,
  formatDraftClock,
  INTAKE_STEPS,
  intakeMissingReason,
  phoneFormatIssue,
} from '@/lib/grading/intake-workflow';
import IntakeBulkPhotos from './IntakeBulkPhotos';

const CUSTOMER_SEARCH_DEBOUNCE_MS = 350;
const DRAFT_SAVE_DEBOUNCE_MS = 700;

const fieldClass =
  'w-full border border-border-strong bg-surface-bg px-3 py-2.5 text-sm min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link';

const labelClass = 'mb-1 block text-[12px] font-medium text-text-primary';
const helperClass = 'mt-1 text-[12px] leading-snug text-text-secondary';

/** Stored raw photo size. */
const STORE_PHOTO_MAX_PX = 1600;
const STORE_PHOTO_QUALITY = 0.8;

function releaseSlots(slots: IntakePhotoSlot[]) {
  for (const slot of slots) {
    if (slot.previewUrl) URL.revokeObjectURL(slot.previewUrl);
  }
}

export default function GradingIntakeClient() {
  const router = useRouter();
  const me = useOpsMe();
  const caps = useMemo(() => opsCapabilities(me), [me]);
  const searchParams = useSearchParams();
  const batchFromQuery = (searchParams.get('batch') ?? '').trim().toUpperCase();
  const [batchReferenceCode, setBatchReferenceCode] = useState(batchFromQuery);
  const [batchOptions, setBatchOptions] = useState<AdminBatch[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(true);
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerMatches, setCustomerMatches] = useState<AdminGradingCustomer[]>([]);
  const [customerSearchLoading, setCustomerSearchLoading] = useState(false);
  const [customerSearchError, setCustomerSearchError] = useState('');
  const [customerSearchAttempted, setCustomerSearchAttempted] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [slots, setSlots] = useState<IntakePhotoSlot[]>([]);
  const [names, setNames] = useState<IntakeNameMap>({});
  const [isPaid, setIsPaid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [draftReady, setDraftReady] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const [savedClean, setSavedClean] = useState(false);
  const [saveAttempted, setSaveAttempted] = useState(false);
  const [photosResetKey, setPhotosResetKey] = useState(0);

  const phoneRef = useRef<HTMLInputElement>(null);
  const batchWasValidRef = useRef(isValidBatchReferenceCode(batchFromQuery));
  const appliedPhoneRef = useRef<string | null>(null);
  const slotsRef = useRef(slots);
  const skipDraftRef = useRef(false);
  const draftWriteGenRef = useRef(0);

  const customerNameId = useId();
  const phoneId = useId();
  const phoneHintId = useId();
  const batchErrorId = useId();
  const nameErrorId = useId();
  const phoneErrorId = useId();
  const paymentLabelId = useId();

  const plan = parseServicePlanLabel(batchReferenceCode);
  const cardCount = cardCountFromSlots(slots);
  const perCardFee =
    plan === '—' ? null : getPsaFeeForCardCount(plan, Math.max(cardCount, 1));
  const pricingRow = plan === '—' ? null : getPsaPricingRows().find((row) => row.plan === plan) ?? null;
  const feeStartsFrom = Boolean(pricingRow?.feeStartsFrom);
  const totalSum = perCardFee != null ? perCardFee * cardCount : null;
  const missing = intakeMissingReason({
    batchReferenceCode,
    customerName,
    phoneNumber,
    slots,
    names,
  });
  const step = currentIntakeStep({
    batchReferenceCode,
    customerName,
    phoneNumber,
    slots,
    names,
  });
  const dirty =
    !savedClean &&
    (Boolean(customerName.trim()) ||
      Boolean(phoneNumber.trim()) ||
      slots.length > 0 ||
      Object.values(names).some((name) => name.trim()) ||
      (Boolean(batchReferenceCode.trim()) && batchReferenceCode !== batchFromQuery) ||
      isPaid);

  useEffect(() => {
    let cancelled = false;
    void listBatches()
      .then((batches) => {
        if (!cancelled) setBatchOptions(sortBatchesByStage(batches));
      })
      .catch(() => {
        if (!cancelled) setBatchOptions([]);
      })
      .finally(() => {
        if (!cancelled) setBatchesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void readIntakeDraft()
      .then((draft) => {
        if (cancelled || !draft || !draftHasContent(draft)) return;
        skipDraftRef.current = true;
        setBatchReferenceCode(draft.batchReferenceCode || batchFromQuery);
        setCustomerName(draft.customerName);
        setPhoneNumber(formatPhoneDisplay(draft.phoneNumber));
        setIsPaid(draft.isPaid);
        setNames(draft.names);
        setSlots(slotsFromDraftPhotos(draft.photos));
        setDraftSavedAt(draft.savedAt);
      })
      .catch(() => {
        /* Draft restore is best-effort. */
      })
      .finally(() => {
        if (!cancelled) setDraftReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [batchFromQuery]);

  useEffect(() => {
    if (!isValidBatchReferenceCode(batchFromQuery)) return;
    phoneRef.current?.focus();
  }, [batchFromQuery]);

  useEffect(() => {
    const valid = isValidBatchReferenceCode(batchReferenceCode);
    const becameValid = valid && !batchWasValidRef.current;
    batchWasValidRef.current = valid;
    if (!becameValid || customerName.trim() || phoneNumber.trim()) return;
    phoneRef.current?.focus();
  }, [batchReferenceCode, customerName, phoneNumber]);

  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);

  useEffect(
    () => () => {
      releaseSlots(slotsRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!draftReady) return;
    if (skipDraftRef.current) {
      skipDraftRef.current = false;
      return;
    }
    if (savedClean) return;
    const handle = window.setTimeout(() => {
      const gen = draftWriteGenRef.current;
      void (async () => {
        const photos = await photosFromSlots(slots);
        if (gen !== draftWriteGenRef.current) return;
        const record = {
          savedAt: Date.now(),
          batchReferenceCode,
          customerName,
          phoneNumber,
          isPaid,
          names,
          photos,
        };
        if (!draftHasContent(record)) {
          await clearIntakeDraft();
          if (gen !== draftWriteGenRef.current) return;
          setDraftSavedAt(null);
          return;
        }
        await writeIntakeDraft(record);
        if (gen !== draftWriteGenRef.current) {
          await clearIntakeDraft();
          return;
        }
        setDraftSavedAt(record.savedAt);
      })().catch(() => {
        /* Keep working if IndexedDB is blocked. */
      });
    }, DRAFT_SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [
    batchReferenceCode,
    customerName,
    phoneNumber,
    isPaid,
    names,
    slots,
    draftReady,
    savedClean,
  ]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest('a');
      if (!link || link.target === '_blank' || event.defaultPrevented) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      if (!window.confirm('Leave this intake? A local draft stays on this device.')) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);

  const runCustomerSearch = useCallback(async (query: string) => {
    const trimmed = query.trim();
    const digitCount = trimmed.replace(/\D/g, '').length;
    if (digitCount < MIN_CUSTOMER_PHONE_SEARCH) {
      setCustomerMatches([]);
      setCustomerSearchError('');
      setCustomerSearchAttempted(false);
      setCustomerSearchLoading(false);
      return;
    }

    setCustomerSearchLoading(true);
    setCustomerSearchError('');
    try {
      const matches = await searchCustomersByPhone(trimmed);
      setCustomerMatches(matches);
      setCustomerSearchAttempted(true);
    } catch (e) {
      setCustomerMatches([]);
      setCustomerSearchAttempted(true);
      setCustomerSearchError(e instanceof Error ? e.message : String(e));
    } finally {
      setCustomerSearchLoading(false);
    }
  }, []);

  useEffect(() => {
    if (appliedPhoneRef.current !== null && appliedPhoneRef.current === phoneNumber) {
      appliedPhoneRef.current = null;
      return;
    }
    appliedPhoneRef.current = null;
    setSelectedCustomerId(null);
    setCustomerSearchAttempted(false);
    const handle = window.setTimeout(() => {
      void runCustomerSearch(phoneNumber);
    }, CUSTOMER_SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [phoneNumber, runCustomerSearch]);

  useEffect(() => {
    const formatted = formatPhoneDisplay(phoneNumber);
    if (!phoneNumber.trim() || formatted === phoneNumber) return;
    const handle = window.setTimeout(() => {
      setPhoneNumber((current) => formatPhoneDisplay(current));
    }, 400);
    return () => window.clearTimeout(handle);
  }, [phoneNumber]);

  const applyCustomer = (customer: AdminGradingCustomer) => {
    const formatted = formatPhoneDisplay(customer.phoneNumber);
    appliedPhoneRef.current = formatted;
    setCustomerName(customer.customerName);
    setPhoneNumber(formatted);
    setSelectedCustomerId(customer.id);
    setCustomerMatches([]);
    setCustomerSearchError('');
  };

  const save = async () => {
    if (missing.reason || loading) {
      setSaveAttempted(true);
      return;
    }

    const cards = cardsReadyForSave(slots, names);
    if (cards.length === 0) return;

    setError('');
    setMessage('');
    setLoading(true);
    try {
      const result = await createIntake({
        batchReferenceCode: batchReferenceCode.trim().toUpperCase(),
        customerName: customerName.trim(),
        phoneNumber: phoneNumber.trim(),
        items: cards.map((card) =>
          filterIntakeItemDraft(
            {
              cardName: card.cardName,
              certNumber: null,
              grade: null,
              isPaid,
              totalCost: perCardFee,
              receivedCost: isPaid ? perCardFee : null,
              psaUpgraded: false,
            },
            caps,
          ),
        ),
      });
      const photoFailures: string[] = [];
      const createdItems = result.items ?? [];
      for (let index = 0; index < cards.length; index += 1) {
        const card = cards[index];
        const created = createdItems[index];
        if (!created?.id) {
          photoFailures.push(card.cardName);
          continue;
        }
        try {
          const frontFile = await orientCardPhotoPortrait(card.front);
          const front = await compressImage(frontFile, STORE_PHOTO_MAX_PX, STORE_PHOTO_QUALITY);
          const images = [{ seq: 1, contentType: front.mimeType, data: front.base64 }];
          if (card.back) {
            const backFile = await orientCardPhotoPortrait(card.back);
            const back = await compressImage(backFile, STORE_PHOTO_MAX_PX, STORE_PHOTO_QUALITY);
            images.push({ seq: 0, contentType: back.mimeType, data: back.base64 });
          }
          await uploadIntakeItemImages(result.customerOrder.id, created.id, images);
        } catch {
          photoFailures.push(card.cardName);
        }
      }
      if (photoFailures.length > 0) {
        setError(
          `Order ${result.customerOrder.id} was saved, but photos did not store for ${photoFailures.join(', ')}.`,
        );
      } else {
        setMessage(`Customer order saved. ID: ${result.customerOrder.id}`);
      }
      releaseSlots(slots);
      setSlots([]);
      setNames({});
      setCustomerName('');
      setPhoneNumber('');
      setCustomerMatches([]);
      setSelectedCustomerId(null);
      setIsPaid(false);
      setSavedClean(true);
      setSaveAttempted(false);
      draftWriteGenRef.current += 1;
      skipDraftRef.current = true;
      await clearIntakeDraft();
      await clearDriveImportCache('intake');
      setDraftSavedAt(null);
      setTimeout(() => router.push('/admin/psa-grading'), photoFailures.length > 0 ? 2500 : 700);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const discardDraft = async () => {
    if (loading) return;
    if (!window.confirm('Discard this draft? Photos and names on this device will be removed.')) {
      return;
    }
    draftWriteGenRef.current += 1;
    skipDraftRef.current = true;
    releaseSlots(slots);
    setSlots([]);
    setNames({});
    setCustomerName('');
    setPhoneNumber('');
    setCustomerMatches([]);
    setCustomerSearchError('');
    setCustomerSearchAttempted(false);
    setSelectedCustomerId(null);
    setIsPaid(false);
    setBatchReferenceCode(batchFromQuery);
    setSaveAttempted(false);
    setError('');
    setMessage('');
    setDraftSavedAt(null);
    setPhotosResetKey((key) => key + 1);
    await clearIntakeDraft();
    await clearDriveImportCache('intake');
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
      event.preventDefault();
      void save();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const onPhoneKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (customerMatches.length === 1) applyCustomer(customerMatches[0]);
  };

  const phoneDigits = phoneNumber.replace(/\D/g, '').length;
  const showCustomerSearchHint = phoneDigits > 0 && phoneDigits < MIN_CUSTOMER_PHONE_SEARCH;
  const phoneIssue = phoneFormatIssue(phoneNumber);
  const showBatchError = missing.field === 'batch';
  const showNameError = missing.field === 'customerName';
  const showPhoneError = missing.field === 'phoneNumber' || Boolean(phoneIssue && phoneNumber.trim());
  const planLabel = plan === '—' ? null : GRADING_SERVICE_PLAN_LABELS[plan];
  const namedCount = filledNameCount(names, cardCount);
  const namesPartial = cardCount > 0 && namedCount > 0 && namedCount < cardCount;
  const namesInvalid = (saveAttempted && missing.field === 'names') || namesPartial;
  const photosInvalid = saveAttempted && missing.field === 'photos';
  const saveBlocked = Boolean(missing.reason);

  const scrollToStep = (stepId: number) => {
    const targetId =
      stepId === 1
        ? 'intake-step-customer'
        : stepId === 2
          ? 'intake-step-photos'
          : stepId === 3
            ? 'intake-step-names'
            : stepId === 4
              ? 'intake-step-verify'
              : 'intake-step-save';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 pb-40">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-text-primary">New intake</h2>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[12px] text-text-secondary">
            {draftSavedAt ? `Draft saved ${formatDraftClock(draftSavedAt)}` : 'Draft autosaves on this device.'}
          </p>
          {dirty || draftSavedAt ? (
            <button
              type="button"
              className="btn btn-secondary min-h-[44px]"
              disabled={loading}
              onClick={() => void discardDraft()}
            >
              Discard draft
            </button>
          ) : null}
        </div>
      </header>

      <ol className="flex flex-wrap gap-2" aria-label="Intake steps">
        {INTAKE_STEPS.map((item) => {
          const current = item.id === step;
          const done = item.id < step;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                onClick={() => scrollToStep(item.id)}
                className={`inline-flex min-h-[32px] items-center gap-1 border px-2 py-1 text-[12px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link ${
                  current
                    ? 'border-text-primary bg-text-primary font-semibold text-surface-bg'
                    : done
                      ? 'border-border-default bg-transparent text-text-secondary'
                      : 'border-border-default text-text-secondary'
                }`}
              >
                {done ? (
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                    <path
                      d="M3.5 8.5 6.5 11.5 12.5 4.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
                {item.id} {item.label}
              </button>
            </li>
          );
        })}
      </ol>

      <section id="intake-step-customer" className="panel w-full scroll-mt-24 p-3 space-y-2" aria-label="Customer">
        <div className="grid gap-3 lg:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,1fr)_minmax(10rem,1fr)]">
          <div>
            <label className={labelClass} htmlFor="intake-batch">
              Batch <span aria-hidden="true">*</span>
              <span className="sr-only">required</span>
            </label>
            <BatchReferencePicker
              id="intake-batch"
              batches={batchOptions}
              value={batchReferenceCode}
              onChange={setBatchReferenceCode}
              loading={batchesLoading}
              autoFocus={!batchFromQuery}
              invalid={showBatchError}
              describedBy={showBatchError ? batchErrorId : undefined}
            />
            {showBatchError && (
              <p id={batchErrorId} className="mt-1 text-[12px] text-accent-danger">
                {missing.field === 'batch' ? missing.reason : 'Choose a batch.'}
              </p>
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor={customerNameId}>
              Customer name <span aria-hidden="true">*</span>
              <span className="sr-only">required</span>
            </label>
            <input
              id={customerNameId}
              value={customerName}
              disabled={loading}
              aria-invalid={showNameError || undefined}
              aria-describedby={showNameError ? nameErrorId : undefined}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setSelectedCustomerId(null);
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                e.preventDefault();
                phoneRef.current?.focus();
              }}
              className={`${fieldClass} ${showNameError ? 'border-accent-danger' : ''}`}
            />
            {showNameError && (
              <p id={nameErrorId} className="mt-1 text-[12px] text-accent-danger">
                Enter the customer name.
              </p>
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor={phoneId}>
              Phone number <span aria-hidden="true">*</span>
              <span className="sr-only">required</span>
            </label>
            <input
              ref={phoneRef}
              id={phoneId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phoneNumber}
              disabled={loading}
              aria-invalid={showPhoneError || undefined}
              aria-describedby={`${phoneHintId}${showPhoneError ? ` ${phoneErrorId}` : ''}`}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                setSelectedCustomerId(null);
              }}
              onBlur={() => {
                if (!phoneNumber.trim()) return;
                setPhoneNumber((current) => formatPhoneDisplay(current));
              }}
              onKeyDown={onPhoneKeyDown}
              className={`${fieldClass} ${showPhoneError ? 'border-accent-danger' : ''}`}
            />
            <p id={phoneHintId} className={helperClass}>
              Example: 9123 4567, or international with country code such as +86 138 0013 8000.
            </p>
            {showPhoneError && (
              <p id={phoneErrorId} className="mt-1 text-[12px] text-accent-danger">
                {phoneNumber.trim() ? phoneIssue : 'Enter the phone number.'}
              </p>
            )}
            {showCustomerSearchHint && (
              <p className={helperClass}>
                Enter at least {MIN_CUSTOMER_PHONE_SEARCH} digits to find an existing customer.
              </p>
            )}
            {customerSearchLoading && <p className={helperClass}>Searching…</p>}
            {selectedCustomerId && (
              <p className="mt-1 text-[12px] text-accent-success">Existing customer selected.</p>
            )}
            {customerSearchError && (
              <p className="mt-1 text-[12px] text-accent-danger">{customerSearchError}</p>
            )}
            {!customerSearchLoading &&
              customerSearchAttempted &&
              phoneDigits >= MIN_CUSTOMER_PHONE_SEARCH &&
              customerMatches.length === 0 &&
              !customerSearchError &&
              !selectedCustomerId && (
                <p className={helperClass}>No existing customer for this phone.</p>
              )}
          </div>
        </div>

        {!customerSearchLoading && customerMatches.length > 0 && (
          <div className="border border-border-default bg-surface-bg">
            <p className="border-b border-border-default px-3 py-2 text-[12px] text-text-secondary">
              Matching customers ({customerMatches.length})
              {customerMatches.length === 1 ? ' — Enter to use' : ''}
            </p>
            <ul className="max-h-[8.25rem] overflow-y-auto divide-y divide-border-default/70">
              {customerMatches.map((customer) => (
                <li key={customer.id}>
                  <button
                    type="button"
                    className="flex min-h-[44px] w-full flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
                    onClick={() => applyCustomer(customer)}
                  >
                    <span className="font-medium text-text-primary">{customer.customerName}</span>
                    <span className="font-mono text-[12px] text-text-secondary">{customer.phoneNumber}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <IntakeBulkPhotos
        key={photosResetKey}
        slots={slots}
        names={names}
        disabled={loading}
        namesInvalid={namesInvalid}
        photosInvalid={photosInvalid}
        blockingReason={missing.reason}
        onSlotsChange={setSlots}
        onNamesChange={setNames}
      />

      <section id="intake-step-save" className="panel scroll-mt-24 p-3 space-y-2" aria-label="Price and payment">
        <h3 className="text-sm font-semibold text-text-primary">Price</h3>
        {planLabel && perCardFee != null ? (
          <ul className="space-y-1 text-sm text-text-primary">
            <li>
              {planLabel} service {feeStartsFrom ? 'from ' : ''}
              {formatHkd(perCardFee)} per card
            </li>
            <li>
              {cardCount} {cardCount === 1 ? 'card' : 'cards'} × {formatHkd(perCardFee)} ={' '}
              {formatHkd(totalSum ?? 0)}
            </li>
            <li className={helperClass}>
              Estimate from the batch service level. Final fees can be edited on the order after save.
            </li>
          </ul>
        ) : (
          <p className="text-sm text-text-secondary">
            Choose a batch to estimate the total. Pricing is set from the batch service level, then can be edited on the order.
          </p>
        )}
        <div>
          <p id={paymentLabelId} className={labelClass}>
            Payment status
          </p>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby={paymentLabelId}>
            <button
              type="button"
              className="btn btn-secondary btn-intake-toggle min-h-[44px]"
              aria-pressed={!isPaid}
              disabled={loading || !caps.canWritePayment}
              onClick={() => setIsPaid(false)}
            >
              {!isPaid ? (
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none">
                  <path
                    d="M3.5 8.5 6.5 11.5 12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
              Unpaid
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-intake-toggle min-h-[44px]"
              aria-pressed={isPaid}
              disabled={loading || !caps.canWritePayment}
              onClick={() => setIsPaid(true)}
            >
              {isPaid ? (
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none">
                  <path
                    d="M3.5 8.5 6.5 11.5 12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
              Paid
            </button>
          </div>
        </div>
      </section>

      <div className="intake-save-bar sticky-bottom-bar">
        <div className="mx-auto flex w-full max-w-none flex-wrap items-center gap-x-4 gap-y-2 px-[var(--space-page-x)]">
          <p className="text-sm font-semibold text-text-primary">
            {cardCount} {cardCount === 1 ? 'card' : 'cards'}
          </p>
          <p className="font-mono text-sm tabular-nums text-text-primary">
            {totalSum != null
              ? `${feeStartsFrom ? 'From ' : ''}${formatHkd(totalSum)} estimate`
              : 'Total after batch'}
          </p>
          <p className="text-sm text-text-secondary">{isPaid ? 'Paid' : 'Unpaid'}</p>
          <button
            type="button"
            className="btn btn-primary min-h-[44px]"
            onClick={() => void save()}
            disabled={loading}
            aria-disabled={saveBlocked || loading || undefined}
          >
            {loading ? 'Saving…' : 'Save intake'}
          </button>
          <Link
            href="/admin/psa-grading"
            className="inline-flex min-h-[44px] items-center px-2 text-sm text-text-secondary hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
          >
            Cancel
          </Link>
          {missing.reason && !loading && (
            <p className="text-sm text-text-primary" role="status">
              {missing.reason}
            </p>
          )}
        </div>
        {message && (
          <p role="status" aria-live="polite" className="mt-1 px-[var(--space-page-x)] text-sm text-accent-success">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" aria-live="assertive" className="mt-1 px-[var(--space-page-x)] text-sm text-accent-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
