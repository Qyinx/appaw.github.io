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
import { getPsaDefaultTotalCost } from '@/lib/grading/psa-pricing';
import { compressImage, orientCardPhotoPortrait } from '@/lib/compress-image';
import BatchReferencePicker from '../components/BatchReferencePicker';
import { useOpsMe } from '../components/OpsMeContext';
import { filterIntakeItemDraft, opsCapabilities } from '@/lib/grading/ops-capabilities';
import {
  bulkSaveIssue,
  cardCountFromSlots,
  cardsReadyForSave,
  type IntakeNameMap,
  type IntakePhotoSlot,
} from '@/lib/grading/intake-bulk';
import IntakeBulkPhotos from './IntakeBulkPhotos';

const CUSTOMER_SEARCH_DEBOUNCE_MS = 350;

const fieldClass =
  'w-full border border-border-strong bg-surface-bg px-3 py-2.5 text-sm min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link';

const labelClass = 'text-xs text-text-secondary uppercase tracking-wide block mb-1';

/** Stored raw photo size. */
const STORE_PHOTO_MAX_PX = 1600;
const STORE_PHOTO_QUALITY = 0.8;

function defaultTotalForBatch(batchReferenceCode: string): number | null {
  const plan = parseServicePlanLabel(batchReferenceCode);
  return plan === '—' ? null : getPsaDefaultTotalCost(plan);
}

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const phoneRef = useRef<HTMLInputElement>(null);
  const batchWasValidRef = useRef(isValidBatchReferenceCode(batchFromQuery));
  const appliedPhoneRef = useRef<string | null>(null);
  const slotsRef = useRef(slots);

  const customerNameId = useId();
  const phoneId = useId();

  const planDefaultTotal = useMemo(
    () => defaultTotalForBatch(batchReferenceCode),
    [batchReferenceCode],
  );

  const cardCount = cardCountFromSlots(slots);
  const photoIssue = bulkSaveIssue(slots, names);

  const missingReason = useMemo(() => {
    if (!batchReferenceCode.trim()) return 'Choose a batch.';
    if (!isValidBatchReferenceCode(batchReferenceCode)) return 'Enter a valid batch reference.';
    if (!customerName.trim()) return 'Enter the customer name.';
    if (!phoneNumber.trim()) return 'Enter the phone number.';
    if (photoIssue) return photoIssue;
    return '';
  }, [batchReferenceCode, customerName, phoneNumber, photoIssue]);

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

  const applyCustomer = (customer: AdminGradingCustomer) => {
    appliedPhoneRef.current = customer.phoneNumber;
    setCustomerName(customer.customerName);
    setPhoneNumber(customer.phoneNumber);
    setSelectedCustomerId(customer.id);
    setCustomerMatches([]);
    setCustomerSearchError('');
  };

  const save = async () => {
    if (missingReason || loading) return;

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
              isPaid: false,
              totalCost: planDefaultTotal,
              receivedCost: null,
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
      setTimeout(() => router.push('/admin/psa-grading'), photoFailures.length > 0 ? 2500 : 700);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const onPhoneKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (customerMatches.length === 1) applyCustomer(customerMatches[0]);
  };

  const phoneDigits = phoneNumber.replace(/\D/g, '').length;
  const showCustomerSearchHint = phoneDigits > 0 && phoneDigits < MIN_CUSTOMER_PHONE_SEARCH;
  const totalSum = planDefaultTotal != null ? planDefaultTotal * cardCount : null;

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <header>
        <h2 className="text-xl font-semibold text-text-primary">New intake</h2>
        <p className="text-sm text-text-muted mt-2 max-w-[65ch]">
          One customer, one batch. Upload raw photos as front, back, front, back. Copy a page collage into Gemini, paste the names, then save. Price and payment can wait.
        </p>
      </header>

      <section className="panel w-full p-5 space-y-4" aria-label="Customer">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelClass} htmlFor="intake-batch">
              Reference ID in PSA Batches
            </label>
            <BatchReferencePicker
              id="intake-batch"
              batches={batchOptions}
              value={batchReferenceCode}
              onChange={setBatchReferenceCode}
              loading={batchesLoading}
              autoFocus={!batchFromQuery}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor={customerNameId}>
              Customer name
            </label>
            <input
              id={customerNameId}
              value={customerName}
              disabled={loading}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setSelectedCustomerId(null);
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                e.preventDefault();
                phoneRef.current?.focus();
              }}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor={phoneId}>
              Phone number
            </label>
            <input
              ref={phoneRef}
              id={phoneId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phoneNumber}
              disabled={loading}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                setSelectedCustomerId(null);
              }}
              onKeyDown={onPhoneKeyDown}
              placeholder="+852… or 92851189"
              className={fieldClass}
            />
            {showCustomerSearchHint && (
              <p className="text-xs text-text-muted mt-1">
                Enter at least {MIN_CUSTOMER_PHONE_SEARCH} digits to find an existing customer.
              </p>
            )}
            {customerSearchLoading && (
              <p className="text-xs text-text-muted mt-1">Searching…</p>
            )}
            {selectedCustomerId && (
              <p className="text-xs text-accent-success mt-1">Existing customer selected.</p>
            )}
            {customerSearchError && (
              <p className="text-xs text-accent-danger mt-1">{customerSearchError}</p>
            )}
            {!customerSearchLoading &&
              customerSearchAttempted &&
              phoneDigits >= MIN_CUSTOMER_PHONE_SEARCH &&
              customerMatches.length === 0 &&
              !customerSearchError &&
              !selectedCustomerId && (
                <p className="text-xs text-text-muted mt-1">No existing customer for this phone.</p>
              )}
          </div>
        </div>

        {!customerSearchLoading && customerMatches.length > 0 && (
          <div className="border border-border-default bg-surface-bg">
            <p className="text-xs text-text-secondary uppercase tracking-wide px-3 py-2 border-b border-border-default">
              Matching customers ({customerMatches.length})
              {customerMatches.length === 1 ? ' — Enter to use' : ''}
            </p>
            <ul className="max-h-[8.25rem] overflow-y-auto divide-y divide-border-default/70">
              {customerMatches.map((customer) => (
                <li key={customer.id}>
                  <button
                    type="button"
                    className="w-full text-left px-3 py-2.5 hover:bg-surface-raised transition-colors flex flex-wrap items-center justify-between gap-2 min-h-[44px]"
                    onClick={() => applyCustomer(customer)}
                  >
                    <span className="font-medium text-text-primary">{customer.customerName}</span>
                    <span className="font-mono text-xs text-text-secondary">{customer.phoneNumber}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <IntakeBulkPhotos
        slots={slots}
        names={names}
        disabled={loading}
        onSlotsChange={setSlots}
        onNamesChange={setNames}
      />

      <section className="panel p-5 space-y-3" aria-label="Save intake">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-text-primary">
            Cards ({cardCount})
          </h3>
          {cardCount > 0 && totalSum != null && (
            <p className="text-sm font-mono tabular-nums text-text-secondary">
              Total {formatHkd(totalSum)} · unpaid · batch default
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            className="btn btn-primary min-h-[44px]"
            onClick={() => void save()}
            disabled={loading || Boolean(missingReason)}
          >
            {loading ? 'Saving…' : 'Save intake'}
          </button>
          <Link
            href="/admin/psa-grading"
            className="inline-flex items-center min-h-[44px] px-2 text-sm text-text-secondary hover:text-text-primary"
          >
            Cancel
          </Link>
          {missingReason && !loading && (
            <p className="text-sm text-text-muted">{missingReason}</p>
          )}
        </div>
        {message && (
          <p role="status" aria-live="polite" className="text-accent-success text-sm">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" aria-live="assertive" className="text-accent-danger text-sm">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
