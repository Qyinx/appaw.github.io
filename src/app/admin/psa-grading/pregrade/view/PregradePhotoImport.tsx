'use client';

import React, { useEffect, useId, useState } from 'react';
import { compressImage, orientCardPhotoPortrait } from '@/lib/compress-image';
import { HEIC_FILE_ACCEPT, looksLikeHeicName } from '@/lib/heic-jpeg';
import { importDriveFolderResumable } from '@/lib/grading/drive-import';
import { cardIndexesReadyToSkip, driveSkipIdsForSavedCards } from '@/lib/grading/drive-import-skip';
import {
  clearDriveImportCache,
  fileFromDriveCache,
  listCachedDriveFileIds,
  readCachedDriveFile,
} from '@/lib/grading/drive-import-cache';
import { listIntakeDriveFolder } from '@/lib/grading/admin-api';
import { patchPregrade, uploadPregradePhotos } from '@/lib/grading/pregrade-api';
import { ZH } from '@/lib/grading/pregrade-display-zh';
import type { PregradeCard, PregradeRecord } from '@/lib/grading/pregrade-types';

type PendingSlot = {
  file: File | null;
  previewUrl: string | null;
};

type Props = {
  record: PregradeRecord;
  cards: PregradeCard[];
  driveUrl: string;
  disabled?: boolean;
  onDriveUrlChange: (value: string) => void;
  onSaved: () => Promise<void>;
};

const UPLOAD_ATTEMPTS = 3;
const MAX_CARDS = 80;
const MAX_PHOTOS = MAX_CARDS * 2;

function filesFromList(list: FileList | File[] | null): File[] {
  if (!list) return [];
  return Array.from(list).filter(
    (file) =>
      file.type.startsWith('image/') ||
      file.type === '' ||
      file.type === 'application/octet-stream' ||
      looksLikeHeicName(file.name),
  );
}

function releaseSlots(slots: PendingSlot[]) {
  for (const slot of slots) {
    if (slot.previewUrl) URL.revokeObjectURL(slot.previewUrl);
  }
}

function emptySlots(count: number): PendingSlot[] {
  return Array.from({ length: Math.max(0, count) }, () => ({ file: null, previewUrl: null }));
}

function evenCount(count: number) {
  return count + (count % 2);
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function drivePhotoCountOk(count: number) {
  return count >= 2 && count <= MAX_PHOTOS && count % 2 === 0;
}

async function cardPayload(index: number, frontFile: File, backFile: File) {
  const frontReady = await orientCardPhotoPortrait(frontFile);
  const backReady = await orientCardPhotoPortrait(backFile);
  const front = await compressImage(frontReady, 1600, 0.82);
  const back = await compressImage(backReady, 1600, 0.82);
  return {
    index,
    front: { filename: frontFile.name, contentType: front.mimeType, data: front.base64 },
    back: { filename: backFile.name, contentType: back.mimeType, data: back.base64 },
  };
}

export default function PregradePhotoImport({
  record,
  cards,
  driveUrl,
  disabled = false,
  onDriveUrlChange,
  onSaved,
}: Props) {
  const fileId = useId();
  const driveId = useId();
  const declaredPhotos = record.dropoffCount * 2;
  const cacheScope = `pregrade:${record.id}`;
  const [slots, setSlots] = useState<PendingSlot[]>(() => emptySlots(declaredPhotos));
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cachedCount, setCachedCount] = useState(0);

  const savedCount = cards.filter((card) => card.frontUrl && card.backUrl).length;
  const pendingCount = slots.filter((slot) => slot.file).length;
  const slotPhotos = Math.max(declaredPhotos, evenCount(slots.length), savedCount * 2);
  const driveReady = Boolean(driveUrl.trim());
  const canResume = cachedCount > 0 || (savedCount > 0 && (record.dropoffCount === 0 || savedCount < record.dropoffCount));
  const countReady = record.dropoffCount > 0 && savedCount === record.dropoffCount && pendingCount === 0;

  useEffect(() => {
    setSlots((prev) => {
      if (prev.some((slot) => slot.file)) {
        if (prev.length >= declaredPhotos) return prev;
        return [...prev, ...emptySlots(declaredPhotos - prev.length)];
      }
      if (prev.length === declaredPhotos) return prev;
      releaseSlots(prev);
      return emptySlots(declaredPhotos);
    });
  }, [declaredPhotos]);

  useEffect(() => {
    return () => releaseSlots(slots);
    // Revoke previews only on unmount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const url = driveUrl.trim() || record.driveUrl || '';
    if (!url) {
      setCachedCount(0);
      return;
    }
    let cancelled = false;
    void listCachedDriveFileIds(cacheScope, url)
      .then(async (ids) => {
        if (cancelled) return;
        setCachedCount(ids.length);
        if (ids.length === 0 || pendingCount > 0) return;
        const listed = await listIntakeDriveFolder(url).catch(() => []);
        const restoreCount = declaredPhotos || listed.length;
        if (cancelled || !drivePhotoCountOk(listed.length) || listed.length !== restoreCount) return;
        const next = emptySlots(listed.length);
        for (let i = 0; i < listed.length; i += 1) {
          const cached = await readCachedDriveFile(cacheScope, url, listed[i].id);
          if (!cached) continue;
          const file = fileFromDriveCache(cached);
          next[i] = { file, previewUrl: URL.createObjectURL(file) };
        }
        if (!cancelled) {
          setSlots((prev) => {
            releaseSlots(prev);
            return next;
          });
        }
      })
      .catch(() => {
        if (!cancelled) setCachedCount(0);
      });
    return () => {
      cancelled = true;
    };
    // Restore cached Drive photos once per record/url.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheScope, driveUrl, declaredPhotos, record.driveUrl]);

  const addFiles = async (files: File[], replace: boolean) => {
    if (disabled || busy || files.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const oriented: File[] = [];
      for (const file of files) {
        oriented.push(await orientCardPhotoPortrait(file));
      }
      setSlots((prev) => {
        const next = replace ? emptySlots(declaredPhotos) : prev.map((slot) => ({ ...slot }));
        if (replace) releaseSlots(prev);
        let cursor = replace ? 0 : next.findIndex((slot) => !slot.file);
        if (cursor < 0) cursor = next.length;
        for (const file of oriented) {
          if (cursor >= MAX_PHOTOS) break;
          if (cursor >= next.length) next.push({ file: null, previewUrl: null });
          const previousPreview = next[cursor]?.previewUrl;
          if (previousPreview) URL.revokeObjectURL(previousPreview);
          next[cursor] = { file, previewUrl: URL.createObjectURL(file) };
          cursor += 1;
        }
        if (next.length % 2 === 1 && next.length < MAX_PHOTOS) {
          next.push({ file: null, previewUrl: null });
        }
        return next;
      });
      setProgress(ZH.addedPhotos(oriented.length));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const importDrive = async () => {
    const url = driveUrl.trim();
    if (!url) {
      setError(ZH.pasteDrive);
      return;
    }
    setBusy(true);
    setError('');
    try {
      setProgress(ZH.listingDrive);
      const listed = await listIntakeDriveFolder(url);
      if (!drivePhotoCountOk(listed.length)) {
        throw new Error(ZH.driveEvenCount(listed.length));
      }
      const skipIds = driveSkipIdsForSavedCards(listed, cards);
      const result = await importDriveFolderResumable({
        url,
        scope: cacheScope,
        skipIds,
        onProgress: (item) => {
          if (item.skipped) {
            setProgress(ZH.skippingSaved(item.index, item.total));
            return;
          }
          setProgress(
            item.fromCache
              ? ZH.cachedDrive(item.index, item.total)
              : ZH.downloadingDrive(item.index, item.total),
          );
        },
      });
      setSlots((prev) => {
        releaseSlots(prev);
        return result.files.map((file) =>
          file ? { file, previewUrl: URL.createObjectURL(file) } : { file: null, previewUrl: null },
        );
      });
      setCachedCount(result.downloaded + result.fromCache);
      if (result.error) {
        setError(`${result.error} ${ZH.driveResumeHint}`);
        return;
      }
      setProgress(ZH.driveReady(result.downloaded, result.fromCache, result.skipped));
    } catch (e) {
      setError(`${e instanceof Error ? e.message : String(e)} ${ZH.driveResumeHint}`);
    } finally {
      setBusy(false);
    }
  };

  const savePhotos = async () => {
    setBusy(true);
    setError('');
    try {
      const photoSlots = Math.max(declaredPhotos, evenCount(slots.length), savedCount * 2);
      const nextCount = photoSlots / 2;
      if (nextCount < 1) throw new Error(ZH.needPhotoPairs);
      if (nextCount > MAX_CARDS) throw new Error(ZH.tooManyCards);
      const localPairs = Array.from({ length: nextCount }, (_, i) => {
        const front = slots[i * 2]?.file;
        const back = slots[i * 2 + 1]?.file;
        if (!front || !back) return null;
        return { front, back, frontName: front.name, backName: back.name };
      });
      const skip = cardIndexesReadyToSkip(cards, localPairs);
      let uploaded = 0;
      let skipped = 0;
      for (let index = 1; index <= nextCount; index += 1) {
        if (skip.has(index)) {
          skipped += 1;
          setProgress(ZH.skippingSavedCard(index, nextCount));
          continue;
        }
        const pair = localPairs[index - 1];
        if (!pair) {
          throw new Error(ZH.cardNeedsPhotos(index));
        }
        setProgress(ZH.uploadingCard(index, nextCount));
        const payload = await cardPayload(index, pair.front, pair.back);
        let lastError: unknown;
        for (let attempt = 1; attempt <= UPLOAD_ATTEMPTS; attempt += 1) {
          try {
            await uploadPregradePhotos(record.id, [payload], driveUrl.trim() || undefined);
            lastError = null;
            break;
          } catch (e) {
            lastError = e;
            if (attempt < UPLOAD_ATTEMPTS) await wait(400 * attempt);
          }
        }
        if (lastError) {
          throw lastError instanceof Error ? lastError : new Error(String(lastError));
        }
        uploaded += 1;
      }
      if (record.dropoffCount !== nextCount) {
        await patchPregrade(record.id, { dropoffCount: nextCount });
      }
      if (driveUrl.trim()) await clearDriveImportCache(cacheScope, driveUrl.trim());
      setSlots((prev) => {
        releaseSlots(prev);
        return emptySlots(nextCount * 2);
      });
      setCachedCount(0);
      setProgress(ZH.savedCards(uploaded, skipped));
      await onSaved();
    } catch (e) {
      setError(
        `${e instanceof Error ? e.message : String(e)} ${ZH.savePhotosResume}`,
      );
      await onSaved();
    } finally {
      setBusy(false);
    }
  };

  const blocked = disabled || busy;

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold">
        {record.dropoffCount > 0 ? ZH.photosHeading(record.dropoffCount) : ZH.photosHeadingUnknown}
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm min-w-[16rem] flex-1" htmlFor={driveId}>
          {ZH.driveFolder}
          <input
            id={driveId}
            type="url"
            className="mt-1 w-full border border-border-default px-3 py-2 min-h-[44px] text-sm"
            placeholder="https://drive.google.com/drive/folders/…"
            value={driveUrl}
            disabled={blocked}
            onChange={(e) => onDriveUrlChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
              e.preventDefault();
              void importDrive();
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-secondary min-h-[44px] text-sm"
          disabled={blocked || !driveReady}
          onClick={() => void importDrive()}
        >
          {busy ? ZH.working : canResume ? ZH.resumeDrive : ZH.importDrive}
        </button>
        <label htmlFor={fileId} className="btn btn-secondary min-h-[44px] inline-flex cursor-pointer items-center text-sm">
          {ZH.uploadPhotos}
        </label>
        <input
          id={fileId}
          type="file"
          accept={HEIC_FILE_ACCEPT}
          multiple
          disabled={blocked}
          className="sr-only"
          onChange={(e) => {
            void addFiles(filesFromList(e.target.files), false);
            e.target.value = '';
          }}
        />
      </div>
      <p className="text-xs text-text-muted">
        {ZH.photoOrderHint}
      </p>
      <div
        className="border border-dashed border-border-default p-2 min-h-[8rem]"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (blocked) return;
          void addFiles(filesFromList(e.dataTransfer.files), false);
        }}
      >
        {slots.every((slot) => !slot.file) ? (
          <p className="p-4 text-sm text-text-secondary">
            {ZH.dropHint}
            {savedCount > 0 ? ` ${ZH.alreadySaved(savedCount)}` : ''}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {slots.map((slot, idx) => {
              const cardNumber = Math.floor(idx / 2) + 1;
              const label = `#${cardNumber}${idx % 2 === 0 ? 'F' : 'B'}`;
              return (
                <div key={`${label}-${idx}`} className="border border-border-default p-1">
                  <p className="font-mono text-xs mb-1">{label}</p>
                  {slot.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={slot.previewUrl} alt={label} className="h-28 w-full object-contain bg-surface-raised" />
                  ) : (
                    <p className="h-28 flex items-center justify-center text-xs text-text-muted">
                      {cards[cardNumber - 1]?.frontUrl && cards[cardNumber - 1]?.backUrl ? ZH.saved : ZH.empty}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary min-h-[44px] text-sm"
          disabled={blocked || countReady || (pendingCount === 0 && savedCount === 0)}
          onClick={() => void savePhotos()}
        >
          {ZH.savePhotos}
        </button>
        <p className="text-sm text-text-secondary self-center">
          {record.dropoffCount > 0
            ? ZH.savedPending(savedCount, record.dropoffCount, pendingCount, Math.max(declaredPhotos, slotPhotos))
            : ZH.savedPendingUnknown(savedCount, pendingCount)}
        </p>
      </div>
      {progress ? (
        <p className="text-sm text-text-secondary" role="status" aria-live="polite">
          {progress}
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-accent-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
