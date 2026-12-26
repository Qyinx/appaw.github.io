'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { orientCardPhotoPortrait } from '@/lib/compress-image';
import { importDriveFolderResumable } from '@/lib/grading/drive-import';
import { HEIC_FILE_ACCEPT, looksLikeHeicName } from '@/lib/heic-jpeg';
import {
  applyPasteNames,
  cardCountFromSlots,
  clampCols,
  clampPageSize,
  clearNamesInRange,
  deleteSlotById,
  filledNameCount,
  hasOddLeftover,
  INTAKE_BULK_DEFAULT_COLS,
  INTAKE_BULK_DEFAULT_PAGE_SIZE,
  INTAKE_GEMINI_PROMPT,
  insertBlankAfter,
  namesToLines,
  pageBounds,
  pairSlots,
  parsePsaPaste,
  reorderPairsOnPage,
  reorderSlotsOnPage,
  setCardName,
  type IntakeNameMap,
  type IntakePhotoSlot,
} from '@/lib/grading/intake-bulk';
import { duplicateNameCards, formatDraftClock } from '@/lib/grading/intake-workflow';

const fieldClass =
  'w-full border border-border-strong bg-surface-bg px-3 py-2 text-sm min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link';

const labelClass = 'block text-[12px] font-medium text-text-primary';
const helperClass = 'mt-1 text-[12px] leading-snug text-text-secondary';

type Scope = 'page' | 'all';

export type IntakeBulkPhotosHandle = {
  copyCollage: () => Promise<void>;
  focusPaste: () => void;
};

export type IntakeBulkPhotosProps = {
  slots: IntakePhotoSlot[];
  names: IntakeNameMap;
  disabled?: boolean;
  namesInvalid?: boolean;
  photosInvalid?: boolean;
  showPhotoWarnings?: boolean;
  blockingReason?: string;
  onSlotsChange: React.Dispatch<React.SetStateAction<IntakePhotoSlot[]>>;
  onNamesChange: React.Dispatch<React.SetStateAction<IntakeNameMap>>;
};

function releaseSlots(slots: IntakePhotoSlot[]) {
  for (const slot of slots) {
    if (slot.previewUrl) URL.revokeObjectURL(slot.previewUrl);
  }
}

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

function slotsFromFiles(files: File[]): IntakePhotoSlot[] {
  return files.map((file) => ({
    id: crypto.randomUUID(),
    file,
    previewUrl: URL.createObjectURL(file),
  }));
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

function AutoGrowName({
  cardNumber,
  value,
  disabled,
  unnamed,
  duplicate,
  onChange,
  onBlur,
}: {
  cardNumber: number;
  value: string;
  disabled: boolean;
  unnamed: boolean;
  duplicate: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const grow = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${Math.max(44, el.scrollHeight)}px`;
  };

  useEffect(() => {
    grow();
  }, [value]);

  useEffect(() => {
    window.addEventListener('resize', grow);
    return () => window.removeEventListener('resize', grow);
  }, []);

  return (
    <textarea
      ref={ref}
      rows={2}
      value={value}
      disabled={disabled}
      placeholder="2021 Pokemon Celebrations #025 Mew-Holo"
      aria-label={`Card ${cardNumber} name`}
      aria-invalid={unnamed || duplicate || undefined}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      className={`w-full resize-none overflow-hidden whitespace-pre-wrap break-words border bg-surface-bg px-1.5 py-1 text-[12px] leading-snug min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link ${
        unnamed || duplicate ? 'border-accent-danger' : 'border-border-default'
      }`}
    />
  );
}

function SelectedMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const IntakeBulkPhotos = React.forwardRef<IntakeBulkPhotosHandle, IntakeBulkPhotosProps>(
  function IntakeBulkPhotos(
    {
      slots,
      names,
      disabled = false,
      namesInvalid = false,
      photosInvalid = false,
      showPhotoWarnings = false,
      blockingReason = '',
      onSlotsChange,
      onNamesChange,
    },
    ref,
  ) {
    const fileId = useId();
    const pasteId = useId();
    const promptId = useId();
    const pageSizeId = useId();
    const colsId = useId();
    const settingsId = useId();
    const gridRef = useRef<HTMLDivElement>(null);
    const pasteRef = useRef<HTMLTextAreaElement>(null);
    const dragIdRef = useRef<string | null>(null);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(INTAKE_BULK_DEFAULT_PAGE_SIZE);
    const [cols, setCols] = useState(INTAKE_BULK_DEFAULT_COLS);
    const [viewportWidth, setViewportWidth] = useState(1280);
    const [frontOnly, setFrontOnly] = useState(true);
    const [fitScreen, setFitScreen] = useState(true);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [scope, setScope] = useState<Scope>('page');
    const [prompt, setPrompt] = useState(INTAKE_GEMINI_PROMPT);
    const [toast, setToast] = useState<{ message: string; time: string } | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const [driveUrl, setDriveUrl] = useState('');
    const [importing, setImporting] = useState(false);
    const driveId = useId();
    const driveHintId = useId();
    const namesReasonId = useId();
    const importedDriveIdsRef = useRef<Set<string>>(new Set());
    const [driveImportedCount, setDriveImportedCount] = useState(0);
    const [touchedNameCards, setTouchedNameCards] = useState<ReadonlySet<number>>(new Set());
    const [namesBulkTouched, setNamesBulkTouched] = useState(false);

    const totalCards = cardCountFromSlots(slots);
    const bounds = useMemo(
      () => pageBounds(totalCards, page, pageSize),
      [totalCards, page, pageSize],
    );
    const filled = filledNameCount(names, totalCards);
    // Prefilled names can outnumber the photo cards (continued draft, or
    // photos deleted after naming). Count them separately so the Named
    // tally always reconciles with the names actually present.
    const prefilledWithoutPhotos = Object.entries(names).filter(
      ([card, name]) => Number(card) > totalCards && name.trim(),
    ).length;
    const dupes = useMemo(() => duplicateNameCards(names, totalCards), [names, totalCards]);
    const fit = fitScreen && frontOnly;
    const rangeStart = scope === 'page' ? bounds.startCard : 1;
    const rangeEnd = scope === 'page' ? bounds.endCard : totalCards;
    const pasteLines = namesToLines(names, rangeStart, rangeEnd);
    const pasteText = pasteLines.some((line) => line.trim())
      ? pasteLines.join('\n').replace(/\n+$/, '')
      : '';

    const showToast = (message: string) => {
      setToast({ message, time: formatDraftClock(Date.now()) });
    };

    useEffect(() => {
      if (!toast) return;
      const handle = window.setTimeout(() => setToast(null), 4000);
      return () => window.clearTimeout(handle);
    }, [toast]);

    useEffect(() => {
      const sync = () => setViewportWidth(window.innerWidth);
      sync();
      window.addEventListener('resize', sync);
      return () => window.removeEventListener('resize', sync);
    }, []);

    const addFiles = async (files: File[]) => {
      if (disabled || files.length === 0) return;
      showToast(files.length === 1 ? 'Preparing photo…' : `Preparing ${files.length} photos…`);
      const oriented: File[] = [];
      const failed: string[] = [];
      for (const file of files) {
        try {
          oriented.push(await orientCardPhotoPortrait(file));
        } catch {
          failed.push(file.name || 'photo');
        }
      }
      if (oriented.length > 0) {
        onSlotsChange((prev) => [...prev, ...slotsFromFiles(oriented)]);
      }
      if (failed.length > 0) {
        showToast(
          `Added ${oriented.length} photo${oriented.length === 1 ? '' : 's'}. Could not read ${failed.join(', ')}.`,
        );
        return;
      }
      showToast(`Added ${oriented.length} photo${oriented.length === 1 ? '' : 's'}.`);
    };

    const importDriveFolder = async () => {
      if (disabled || importing) return;
      const url = driveUrl.trim();
      if (!url) {
        showToast('Paste a public Google Drive folder link.');
        return;
      }
      setImporting(true);
      try {
        showToast('Listing Drive folder…');
        const result = await importDriveFolderResumable({
          url,
          scope: 'intake',
          skipIds: importedDriveIdsRef.current,
          onProgress: (item) => {
            if (item.skipped) {
              showToast(`Skipping imported Drive photo ${item.index} / ${item.total}…`);
              return;
            }
            showToast(
              item.fromCache
                ? `Using cached Drive photo ${item.index} / ${item.total}…`
                : `Downloading Drive photo ${item.index} / ${item.total}…`,
            );
          },
        });
        if (result.listed.length === 0) {
          showToast('No image files in that Drive folder.');
          return;
        }
        const files = result.files.filter((file): file is File => Boolean(file));
        result.listed.forEach((item, index) => {
          if (result.files[index] || importedDriveIdsRef.current.has(item.id)) {
            importedDriveIdsRef.current.add(item.id);
          }
        });
        setDriveImportedCount(importedDriveIdsRef.current.size);
        if (files.length > 0) await addFiles(files);
        if (result.error) {
          showToast(
            `${result.error} Kept ${files.length} photo${files.length === 1 ? '' : 's'}. Resume Drive import to continue.`,
          );
          return;
        }
        if (files.length === 0) {
          showToast('All Drive photos already imported.');
          return;
        }
        showToast(
          `Drive import: ${result.downloaded} downloaded, ${result.fromCache} cached, ${result.skipped} skipped.`,
        );
      } catch (error) {
        showToast(error instanceof Error ? error.message : String(error));
      } finally {
        setImporting(false);
      }
    };

    const applyBulk = (
      nextSlots: IntakePhotoSlot[],
      nextNames: IntakeNameMap,
      released: IntakePhotoSlot[] = [],
    ) => {
      releaseSlots(released);
      onSlotsChange(nextSlots);
      onNamesChange(nextNames);
    };

    const onDropFiles = (event: React.DragEvent) => {
      event.preventDefault();
      setDragOver(false);
      if (disabled || importing) return;
      void addFiles(filesFromList(event.dataTransfer.files));
    };

    const onSlotDragStart = (event: React.DragEvent, id: string) => {
      if (disabled || importing) {
        event.preventDefault();
        return;
      }
      dragIdRef.current = id;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
    };

    const onSlotDrop = (event: React.DragEvent, targetId: string) => {
      event.preventDefault();
      event.stopPropagation();
      const dragId = dragIdRef.current || event.dataTransfer.getData('text/plain');
      dragIdRef.current = null;
      if (!dragId || dragId === targetId || disabled || importing) return;

      const grid = gridRef.current;
      if (!grid) return;
      const nodes = Array.from(grid.querySelectorAll<HTMLElement>('[data-slot-id]'));
      const ids = nodes.map((node) => node.dataset.slotId || '');
      const from = ids.indexOf(dragId);
      const to = ids.indexOf(targetId);
      if (from < 0 || to < 0) return;
      ids.splice(from, 1);
      ids.splice(to, 0, dragId);

      if (frontOnly) {
        const cardOrder = ids.map((id) => {
          const node = nodes.find((item) => item.dataset.slotId === id);
          return Number(node?.dataset.card || 0);
        });
        const next = reorderPairsOnPage(slots, names, bounds.startCard, bounds.endCard, cardOrder);
        onSlotsChange(next.slots);
        onNamesChange(next.names);
        return;
      }

      const startIdx = (bounds.startCard - 1) * 2;
      const endIdx = Math.min(slots.length, bounds.endCard * 2);
      onSlotsChange(reorderSlotsOnPage(slots, startIdx, endIdx, ids));
    };

    const copyPrompt = async () => {
      const ok = await copyText(prompt);
      showToast(ok ? 'Prompt copied.' : 'Could not copy the prompt.');
    };

    const pasteNamesFromClipboard = async () => {
      if (busy || totalCards === 0) return;
      try {
        const text = await navigator.clipboard.readText();
        if (!text.trim()) {
          showToast('Clipboard has no names.');
          pasteRef.current?.focus();
          return;
        }
        setNamesBulkTouched(true);
        onNamesChange(applyPasteNames(names, parsePsaPaste(text), rangeStart, rangeEnd));
        showToast('Names pasted from clipboard.');
      } catch {
        showToast('Clipboard blocked. Paste names manually.');
        pasteRef.current?.focus();
      }
    };

    const copyCollage = async () => {
      const cards = pairSlots(slots);
      const list: Array<{ badge: string; url: string }> = [];
      for (let cardNumber = bounds.startCard; cardNumber <= bounds.endCard; cardNumber += 1) {
        const card = cards[cardNumber - 1];
        if (!card) continue;
        if (frontOnly) {
          if (card.front?.previewUrl) list.push({ badge: `#${cardNumber}`, url: card.front.previewUrl });
        } else {
          if (card.front?.previewUrl) list.push({ badge: `#${cardNumber}F`, url: card.front.previewUrl });
          if (card.back?.previewUrl) list.push({ badge: `#${cardNumber}B`, url: card.back.previewUrl });
        }
      }
      if (list.length === 0) {
        showToast('This page has no photos to copy.');
        return;
      }

      const colCount = clampCols(cols);
      const rows = Math.ceil(list.length / colCount);
      // AI vision downscales the whole collage, so each card needs enough
      // pixels of its own: 1080x1500 per card (was 540x750). Cap the total
      // canvas so a large page cannot exhaust memory or the clipboard.
      const targetCellW = 1080;
      const targetCellH = 1500;
      const maxCanvasPixels = 40_000_000;
      const budgetScale = Math.min(
        1,
        Math.sqrt(maxCanvasPixels / (colCount * targetCellW * rows * targetCellH)),
      );
      const cellW = Math.round(targetCellW * budgetScale);
      const cellH = Math.round(targetCellH * budgetScale);
      const badgeScale = cellW / 540;
      const canvas = document.createElement('canvas');
      canvas.width = colCount * cellW;
      canvas.height = rows * cellH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        showToast('Canvas not supported.');
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < list.length; i += 1) {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error('Image load failed'));
          image.src = list[i].url;
        });
        const x = (i % colCount) * cellW;
        const y = Math.floor(i / colCount) * cellH;
        const inset = Math.round(12 * badgeScale);
        const scale = Math.min((cellW - inset) / img.width, (cellH - inset) / img.height);
        ctx.drawImage(
          img,
          x + (cellW - img.width * scale) / 2,
          y + (cellH - img.height * scale) / 2,
          img.width * scale,
          img.height * scale,
        );
        ctx.fillStyle = '#111';
        ctx.fillRect(
          x + Math.round(8 * badgeScale),
          y + Math.round(8 * badgeScale),
          Math.round(102 * badgeScale),
          Math.round(42 * badgeScale),
        );
        ctx.fillStyle = '#ffd600';
        ctx.font = `bold ${Math.round(26 * badgeScale)}px sans-serif`;
        ctx.fillText(
          list[i].badge,
          x + Math.round(16 * badgeScale),
          y + Math.round(38 * badgeScale),
        );
      }

      try {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('Collage failed');
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast(
          `Copied page ${bounds.page + 1} collage (#${bounds.startCard}–#${bounds.endCard}, ${canvas.width}×${canvas.height}). Paste into Gemini.`,
        );
      } catch {
        const opened = window.open('');
        if (opened) {
          opened.document.write(
            `<img src="${canvas.toDataURL('image/jpeg', 0.95)}" style="max-width:100%" alt="Intake collage"/>`,
          );
        }
        showToast('Clipboard image blocked. Opened the collage in a new tab.');
      }
    };

    React.useImperativeHandle(ref, () => ({
      copyCollage,
      focusPaste: () => pasteRef.current?.focus(),
    }));

    useEffect(() => {
      const onKeyDown = (event: KeyboardEvent) => {
        if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key.toLowerCase() !== 'c') return;
        event.preventDefault();
        void copyCollage();
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    });

    const visible: Array<{
      slot: IntakePhotoSlot;
      cardNumber: number;
      isFront: boolean;
    }> = [];
    if (totalCards > 0) {
      const startIdx = (bounds.startCard - 1) * 2;
      const endIdx = Math.min(slots.length, bounds.endCard * 2);
      for (let idx = startIdx; idx < endIdx; idx += 1) {
        const slot = slots[idx];
        if (!slot) continue;
        const cardNumber = Math.floor(idx / 2) + 1;
        const isFront = idx % 2 === 0;
        if (frontOnly && !isFront) continue;
        visible.push({ slot, cardNumber, isFront });
      }
    }

    const maxColsForWidth = viewportWidth < 480 ? 2 : viewportWidth < 900 ? 3 : clampCols(cols);
    const colCount = Math.min(clampCols(cols), maxColsForWidth);
    const busy = disabled || importing;
    const driveReady = Boolean(driveUrl.trim());

    const confirmDelete = (label: string, cardNumber: number) => {
      const message = frontOnly
        ? `Delete card ${cardNumber} and both photos?`
        : `Delete ${label}?`;
      return window.confirm(message);
    };

    return (
      <section
        id="intake-step-photos"
        className={`panel scroll-mt-24 p-3 space-y-3 ${photosInvalid ? 'outline outline-1 outline-accent-danger' : ''}`}
        aria-label="Card photos"
      >
        <div className="flex flex-wrap items-end gap-2">
          <label className={`${labelClass} min-w-[16rem] flex-1`} htmlFor={driveId}>
            Drive folder
            <input
              id={driveId}
              type="url"
              value={driveUrl}
              disabled={busy}
              placeholder="https://drive.google.com/drive/folders/…"
              aria-describedby={!driveReady ? driveHintId : undefined}
              onChange={(event) => setDriveUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
                event.preventDefault();
                void importDriveFolder();
              }}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            disabled={busy || !driveReady}
            aria-describedby={!driveReady ? driveHintId : undefined}
            onClick={() => void importDriveFolder()}
          >
            {importing ? 'Importing…' : driveImportedCount > 0 ? 'Resume Drive import' : 'Import Drive'}
          </button>
          <label
            htmlFor={fileId}
            className="btn btn-secondary min-h-[44px] inline-flex cursor-pointer items-center"
          >
            Upload photos
          </label>
          <input
            id={fileId}
            type="file"
            accept={HEIC_FILE_ACCEPT}
            multiple
            disabled={busy}
            className="sr-only"
            onChange={(event) => {
              void addFiles(filesFromList(event.target.files));
              event.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            disabled={busy}
            onClick={() => void copyCollage()}
          >
            Copy collage
          </button>
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            disabled={busy}
            onClick={() => void copyPrompt()}
          >
            Copy prompt
          </button>
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            disabled={busy || totalCards === 0}
            onClick={() => void pasteNamesFromClipboard()}
          >
            Paste names from clipboard
          </button>
        </div>
        {!driveReady && (
          <p id={driveHintId} className={helperClass}>
            Paste a Drive folder link first.
          </p>
        )}
        <p className={helperClass}>
          Order is front, back, front, back. Public Drive folders only. Shortcut: Alt+C copies the collage.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 min-h-[44px]">
            <button
              type="button"
              className="btn btn-secondary min-h-[44px]"
              disabled={busy || bounds.page <= 0}
              onClick={() => setPage(bounds.page - 1)}
            >
              Prev
            </button>
            <span className="font-mono text-sm tabular-nums">
              {bounds.page + 1} / {bounds.totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary min-h-[44px]"
              disabled={busy || bounds.page >= bounds.totalPages - 1}
              onClick={() => setPage(bounds.page + 1)}
            >
              Next
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-intake-toggle min-h-[44px]"
            aria-pressed={frontOnly}
            disabled={busy}
            onClick={() => setFrontOnly((value) => !value)}
          >
            {frontOnly ? <SelectedMark /> : null}
            Fronts only
          </button>
          <button
            type="button"
            className={`btn min-h-[44px] ${settingsOpen ? 'border-text-primary bg-surface-raised text-text-primary' : 'btn-secondary'}`}
            aria-expanded={settingsOpen}
            aria-controls={settingsId}
            disabled={busy}
            onClick={() => setSettingsOpen((value) => !value)}
          >
            Display & prompt settings
          </button>
        </div>
        {settingsOpen && (
          <div id={settingsId} className="flex flex-wrap items-end gap-3 border border-border-default bg-surface-bg p-3">
            <label className={labelClass} htmlFor={pageSizeId}>
              Per page
              <input
                id={pageSizeId}
                type="number"
                min={1}
                max={100}
                value={pageSize}
                disabled={disabled}
                onChange={(event) => {
                  setPageSize(clampPageSize(Number(event.target.value)));
                  setPage(0);
                }}
                className={`${fieldClass} mt-1 w-20`}
              />
            </label>
            <label className={labelClass} htmlFor={colsId}>
              Columns
              <input
                id={colsId}
                type="number"
                min={1}
                max={12}
                value={cols}
                disabled={disabled}
                onChange={(event) => setCols(clampCols(Number(event.target.value)))}
                className={`${fieldClass} mt-1 w-20`}
              />
            </label>
            <button
              type="button"
              className={`btn min-h-[44px] ${fitScreen ? 'border-text-primary bg-surface-raised text-text-primary' : 'btn-secondary'}`}
              aria-pressed={fitScreen}
              disabled={disabled}
              onClick={() => setFitScreen((value) => !value)}
            >
              Fit screen
            </button>
            <label className={`${labelClass} min-w-[16rem] flex-1`} htmlFor={promptId}>
              Gemini prompt
              <input
                id={promptId}
                type="text"
                value={prompt}
                disabled={disabled}
                onChange={(event) => setPrompt(event.target.value)}
                className={`${fieldClass} mt-1`}
              />
            </label>
          </div>
        )}

        {showPhotoWarnings && hasOddLeftover(slots) && (
          <p className="text-sm text-accent-danger" role="alert">
            Photo count is odd. Add the missing back, or delete the leftover photo.
          </p>
        )}
        {frontOnly && totalCards > 0 && (
          <p className={helperClass}>Backs hidden. Photo badges keep F so staff can see fronts only.</p>
        )}

        <div
          id="intake-step-names"
          className="grid scroll-mt-24 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]"
        >
          <div
            className={`border border-dashed p-2 ${visible.length === 0 ? 'min-h-[12rem]' : ''} ${dragOver ? 'border-accent-link bg-surface-raised' : 'border-border-default'}`}
            onDragOver={(event) => {
              event.preventDefault();
              if (!disabled) setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDropFiles}
          >
            {visible.length === 0 ? (
              <p className="p-6 text-sm text-text-secondary">
                Drop photos here, import a Drive folder, or upload photos. First photo is card 1 front.
              </p>
            ) : (
              <div
                ref={gridRef}
                className="grid items-start gap-2 w-full"
                style={{
                  gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
                }}
              >
                {visible.map(({ slot, cardNumber, isFront }) => {
                  const label = `#${cardNumber}${isFront ? 'F' : 'B'}`;
                  const name = names[cardNumber] || '';
                  const unnamed = isFront && !name.trim();
                  const duplicate = isFront && dupes.has(cardNumber);
                  // Red states wait until this card's name was touched, names
                  // were bulk-edited, or a save was attempted (namesInvalid),
                  // so prefilled drafts do not open covered in errors.
                  const nameWarningsLive =
                    namesInvalid || namesBulkTouched || touchedNameCards.has(cardNumber);
                  const showUnnamed = unnamed && nameWarningsLive;
                  const showDuplicate = duplicate && nameWarningsLive;
                  return (
                    <div
                      key={slot.id}
                      data-slot-id={slot.id}
                      data-card={cardNumber}
                      draggable={!disabled}
                      onDragStart={(event) => onSlotDragStart(event, slot.id)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => onSlotDrop(event, slot.id)}
                      className={`group relative flex min-h-0 flex-col gap-1 border p-1 ${isFront ? 'border-border-default bg-surface-bg' : 'border-dashed border-border-default bg-surface-raised'} ${disabled ? '' : 'cursor-grab'}`}
                    >
                      <div className={`relative flex items-center justify-center overflow-hidden bg-surface-raised ${fit ? 'h-32' : 'h-40'}`}>
                        <span className="absolute left-1 top-1 z-10 bg-[#111111] px-1.5 py-0.5 font-mono text-xs font-bold text-[#F4F1EA]">
                          {label}
                        </span>
                        {slot.previewUrl ? (
                          // Blob preview of a photo just picked. next/image cannot load blob: URLs.
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={slot.previewUrl}
                            alt={isFront ? `Card ${cardNumber} front raw photo` : `Card ${cardNumber} back raw photo`}
                            className="h-full w-full object-contain"
                            draggable={false}
                          />
                        ) : (
                          <span className="text-[12px] text-text-secondary">Empty slot</span>
                        )}
                      </div>
                      <div className="intake-photo-actions flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          className="min-h-[32px] min-w-[32px] border border-border-strong bg-surface-bg px-2 text-[12px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
                          disabled={disabled}
                          onClick={() =>
                            onSlotsChange(
                              insertBlankAfter(slots, slot.id, {
                                id: crypto.randomUUID(),
                                file: null,
                                previewUrl: null,
                              }),
                            )
                          }
                        >
                          Insert blank after
                        </button>
                        <button
                          type="button"
                          className="min-h-[32px] min-w-[32px] border border-border-strong bg-surface-bg px-2 text-[12px] text-accent-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
                          disabled={disabled}
                          aria-label={`Delete ${label}`}
                          onClick={() => {
                            if (!confirmDelete(label, cardNumber)) return;
                            const result = deleteSlotById(slots, names, slot.id, frontOnly);
                            applyBulk(result.slots, result.names, result.released);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                      {isFront && (
                        <>
                          <p className={`text-[12px] ${showUnnamed || showDuplicate ? 'text-accent-danger' : 'text-text-secondary'}`}>
                            {unnamed ? 'Unnamed' : duplicate ? 'Duplicate name' : 'Named'}
                          </p>
                          <AutoGrowName
                            cardNumber={cardNumber}
                            value={name}
                            disabled={disabled}
                            unnamed={showUnnamed}
                            duplicate={showDuplicate}
                            onChange={(value) => onNamesChange(setCardName(names, cardNumber, value))}
                            onBlur={() =>
                              setTouchedNameCards((current) => {
                                if (current.has(cardNumber)) return current;
                                const next = new Set(current);
                                next.add(cardNumber);
                                return next;
                              })
                            }
                          />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div id="intake-step-verify" className="flex scroll-mt-24 flex-col gap-2">
            {blockingReason ? (
              <p id={namesReasonId} className="text-sm text-text-primary" role="status">
                {blockingReason}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-2 min-h-[44px]">
              <div className="flex gap-1">
                <button
                  type="button"
                  className={`btn min-h-[44px] ${scope === 'page' ? 'border-text-primary bg-surface-raised text-text-primary' : 'btn-secondary'}`}
                  onClick={() => setScope('page')}
                >
                  This page{totalCards ? ` (#${bounds.startCard}–${bounds.endCard})` : ''}
                </button>
                <button
                  type="button"
                  className={`btn min-h-[44px] ${scope === 'all' ? 'border-text-primary bg-surface-raised text-text-primary' : 'btn-secondary'}`}
                  onClick={() => setScope('all')}
                >
                  All
                </button>
              </div>
              <p className="text-sm font-semibold tabular-nums text-text-primary">
                Named {filled} / {totalCards}
                {prefilledWithoutPhotos > 0 ? (
                  <span className="font-normal text-text-secondary">
                    {' '}
                    (+{prefilledWithoutPhotos} prefilled without photos)
                  </span>
                ) : null}
              </p>
            </div>
            <label htmlFor={pasteId} className={labelClass}>
              or paste names manually
            </label>
            <textarea
              ref={pasteRef}
              id={pasteId}
              value={pasteText}
              disabled={disabled || totalCards === 0}
              placeholder={
                totalCards
                  ? scope === 'page'
                    ? `Paste ${Math.max(0, bounds.endCard - bounds.startCard + 1)} names for this page`
                    : `Paste ${totalCards} names`
                  : 'Upload photos first'
              }
              onChange={(event) => {
                setNamesBulkTouched(true);
                onNamesChange(applyPasteNames(names, parsePsaPaste(event.target.value), rangeStart, rangeEnd));
              }}
              onPaste={() => showToast('Names pasted.')}
              className="min-h-[8rem] resize-y border border-border-strong bg-surface-bg p-3 font-mono text-sm leading-relaxed text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link"
            />
            <button
              type="button"
              className="btn btn-secondary min-h-[44px]"
              disabled={disabled || totalCards === 0}
              onClick={() => {
                if (!window.confirm('Clear names for this range?')) return;
                setNamesBulkTouched(true);
                onNamesChange(clearNamesInRange(names, rangeStart, rangeEnd));
                showToast('Names cleared.');
              }}
            >
              Clear names
            </button>
          </div>
        </div>

        {toast && (
          <p role="status" aria-live="polite" className="text-[12px] text-text-secondary">
            {toast.time} · {toast.message}
          </p>
        )}
      </section>
    );
  },
);

export default IntakeBulkPhotos;
