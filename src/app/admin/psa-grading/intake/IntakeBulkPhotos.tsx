'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { orientCardPhotoPortrait } from '@/lib/compress-image';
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

const fieldClass =
  'w-full border border-border-strong bg-surface-bg px-3 py-2 text-sm min-h-[44px] text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-link';

type Scope = 'page' | 'all';

export type IntakeBulkPhotosProps = {
  slots: IntakePhotoSlot[];
  names: IntakeNameMap;
  disabled?: boolean;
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
  return Array.from(list).filter((file) => file.type.startsWith('image/') || file.type === '');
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

export default function IntakeBulkPhotos({
  slots,
  names,
  disabled = false,
  onSlotsChange,
  onNamesChange,
}: IntakeBulkPhotosProps) {
  const fileId = useId();
  const pasteId = useId();
  const promptId = useId();
  const pageSizeId = useId();
  const colsId = useId();
  const gridRef = useRef<HTMLDivElement>(null);
  const dragIdRef = useRef<string | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(INTAKE_BULK_DEFAULT_PAGE_SIZE);
  const [cols, setCols] = useState(INTAKE_BULK_DEFAULT_COLS);
  const [frontOnly, setFrontOnly] = useState(true);
  const [fitScreen, setFitScreen] = useState(true);
  const [scope, setScope] = useState<Scope>('page');
  const [prompt, setPrompt] = useState(INTAKE_GEMINI_PROMPT);
  const [status, setStatus] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const totalCards = cardCountFromSlots(slots);
  const bounds = useMemo(
    () => pageBounds(totalCards, page, pageSize),
    [totalCards, page, pageSize],
  );
  const filled = filledNameCount(names, totalCards);
  const fit = fitScreen && frontOnly;
  const rangeStart = scope === 'page' ? bounds.startCard : 1;
  const rangeEnd = scope === 'page' ? bounds.endCard : totalCards;
  const pasteLines = namesToLines(names, rangeStart, rangeEnd);
  const pasteText = pasteLines.some((line) => line.trim())
    ? pasteLines.join('\n').replace(/\n+$/, '')
    : '';

  const addFiles = (files: File[]) => {
    if (disabled || files.length === 0) return;
    void (async () => {
      setStatus('Orienting photos…');
      const oriented: File[] = [];
      for (const file of files) {
        try {
          oriented.push(await orientCardPhotoPortrait(file));
        } catch {
          oriented.push(file);
        }
      }
      onSlotsChange((prev) => [...prev, ...slotsFromFiles(oriented)]);
      setStatus(`Added ${oriented.length} photo${oriented.length === 1 ? '' : 's'}.`);
    })();
  };

  const applyBulk = (nextSlots: IntakePhotoSlot[], nextNames: IntakeNameMap, released: IntakePhotoSlot[] = []) => {
    releaseSlots(released);
    onSlotsChange(nextSlots);
    onNamesChange(nextNames);
  };

  const onDropFiles = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    if (disabled) return;
    addFiles(filesFromList(event.dataTransfer.files));
  };

  const onSlotDragStart = (event: React.DragEvent, id: string) => {
    if (disabled) {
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
    if (!dragId || dragId === targetId || disabled) return;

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
    setStatus(ok ? 'Prompt copied.' : 'Could not copy the prompt.');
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
      setStatus('This page has no photos to copy.');
      return;
    }

    const colCount = clampCols(cols);
    const rows = Math.ceil(list.length / colCount);
    const cellW = 540;
    const cellH = 750;
    const canvas = document.createElement('canvas');
    canvas.width = colCount * cellW;
    canvas.height = rows * cellH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setStatus('Canvas not supported.');
      return;
    }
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
      const scale = Math.min((cellW - 12) / img.width, (cellH - 12) / img.height);
      ctx.drawImage(
        img,
        x + (cellW - img.width * scale) / 2,
        y + (cellH - img.height * scale) / 2,
        img.width * scale,
        img.height * scale,
      );
      ctx.fillStyle = '#111';
      ctx.fillRect(x + 8, y + 8, 102, 42);
      ctx.fillStyle = '#ffd600';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(list[i].badge, x + 16, y + 38);
    }

    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Collage failed');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setStatus(`Copied page ${bounds.page + 1} collage (#${bounds.startCard}–#${bounds.endCard}). Paste into Gemini.`);
    } catch {
      const opened = window.open('');
      if (opened) {
        opened.document.write(
          `<img src="${canvas.toDataURL('image/jpeg', 0.92)}" style="max-width:100%" alt="Intake collage"/>`,
        );
      }
      setStatus('Clipboard image blocked. Opened the collage in a new tab.');
    }
  };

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

  const colCount = clampCols(cols);
  const rows = Math.max(1, Math.ceil(visible.length / colCount));

  return (
    <section className="panel p-5 space-y-4" aria-label="Card photos">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={fileId} className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
            Raw photos
          </label>
          <input
            id={fileId}
            type="file"
            accept="image/*"
            multiple
            disabled={disabled}
            className="block w-full max-w-xs text-sm text-text-primary file:mr-3 file:border file:border-border-strong file:bg-surface-bg file:px-3 file:py-2 file:text-sm"
            onChange={(event) => {
              addFiles(filesFromList(event.target.files));
              event.target.value = '';
            }}
          />
        </div>
        <div className="flex items-center gap-2 min-h-[44px]">
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            disabled={disabled || bounds.page <= 0}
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
            disabled={disabled || bounds.page >= bounds.totalPages - 1}
            onClick={() => setPage(bounds.page + 1)}
          >
            Next
          </button>
        </div>
        <label className="text-xs text-text-secondary uppercase tracking-wide" htmlFor={pageSizeId}>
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
        <label className="text-xs text-text-secondary uppercase tracking-wide" htmlFor={colsId}>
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
        <label className="flex items-center gap-2 text-sm min-h-[44px]">
          <input
            type="checkbox"
            checked={frontOnly}
            disabled={disabled}
            onChange={(event) => setFrontOnly(event.target.checked)}
          />
          Fronts only
        </label>
        <label className="flex items-center gap-2 text-sm min-h-[44px]">
          <input
            type="checkbox"
            checked={fitScreen}
            disabled={disabled}
            onChange={(event) => setFitScreen(event.target.checked)}
          />
          Fit screen
        </label>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[16rem] flex-1 text-xs text-text-secondary uppercase tracking-wide" htmlFor={promptId}>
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
        <button type="button" className="btn btn-secondary min-h-[44px]" disabled={disabled} onClick={() => void copyPrompt()}>
          Copy prompt
        </button>
        <button type="button" className="btn btn-secondary min-h-[44px]" disabled={disabled} onClick={() => void copyCollage()}>
          Copy this page collage
        </button>
      </div>

      <p className="text-sm text-text-muted">
        Order is card 1 front, card 1 back, card 2 front, card 2 back. Drag a tile to fix order. Copy the collage into Chrome Ask Gemini, then paste names.
      </p>
      {hasOddLeftover(slots) && (
        <p className="text-sm text-accent-danger" role="alert">
          Photo count is odd. Add the missing back, or delete the leftover photo.
        </p>
      )}

      <div
        className={`grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)] ${fit ? 'lg:h-[min(42rem,calc(100dvh-18rem))]' : ''}`}
      >
        <div
          className={`min-h-[12rem] border border-dashed p-2 ${dragOver ? 'border-accent-link bg-surface-raised' : 'border-border-default'} ${fit ? 'overflow-hidden' : 'overflow-y-auto'}`}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDropFiles}
        >
          {visible.length === 0 ? (
            <p className="p-6 text-sm text-text-muted">Drop photos here, or use the file picker. First photo is card 1 front.</p>
          ) : (
            <div
              ref={gridRef}
              className="grid gap-2 w-full"
              style={{
                gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
                gridTemplateRows: fit ? `repeat(${Math.max(2, rows)}, minmax(0, 1fr))` : undefined,
                height: fit ? '100%' : undefined,
              }}
            >
              {visible.map(({ slot, cardNumber, isFront }) => {
                const label = frontOnly ? `#${cardNumber}` : `#${cardNumber}${isFront ? 'F' : 'B'}`;
                return (
                  <div
                    key={slot.id}
                    data-slot-id={slot.id}
                    data-card={cardNumber}
                    draggable={!disabled}
                    onDragStart={(event) => onSlotDragStart(event, slot.id)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => onSlotDrop(event, slot.id)}
                    className={`relative flex min-h-0 flex-col gap-1 border p-1 ${isFront ? 'border-border-default bg-surface-bg' : 'border-dashed border-border-default bg-surface-raised'} ${disabled ? '' : 'cursor-grab'}`}
                  >
                    <div className={`relative flex items-center justify-center overflow-hidden bg-surface-raised ${fit ? 'min-h-0 flex-1' : 'h-40'}`}>
                      <span className="absolute left-1 top-1 z-10 bg-text-primary px-1.5 py-0.5 font-mono text-xs font-bold text-accent-brand">
                        {label}
                      </span>
                      <div className="absolute right-1 top-1 z-10 flex gap-1">
                        {!frontOnly && (
                          <button
                            type="button"
                            className="bg-surface-bg px-1.5 text-xs min-h-[28px] border border-border-default"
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
                            + blank
                          </button>
                        )}
                        <button
                          type="button"
                          className="bg-surface-bg px-1.5 text-xs min-h-[28px] border border-border-default text-accent-danger"
                          disabled={disabled}
                          aria-label={`Delete ${label}`}
                          onClick={() => {
                            const result = deleteSlotById(slots, names, slot.id, frontOnly);
                            applyBulk(result.slots, result.names, result.released);
                          }}
                        >
                          Delete
                        </button>
                      </div>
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
                        <span className="text-xs text-text-muted">Empty slot</span>
                      )}
                    </div>
                    {isFront && (
                      <input
                        type="text"
                        value={names[cardNumber] || ''}
                        disabled={disabled}
                        placeholder="PSA name"
                        aria-label={`Card ${cardNumber} name`}
                        onChange={(event) => onNamesChange(setCardName(names, cardNumber, event.target.value))}
                        className="w-full border border-border-default bg-surface-bg px-1.5 py-1 text-xs min-h-[32px]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex min-h-[16rem] flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1">
              <button
                type="button"
                className={`btn min-h-[44px] ${scope === 'page' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setScope('page')}
              >
                This page{totalCards ? ` (#${bounds.startCard}–${bounds.endCard})` : ''}
              </button>
              <button
                type="button"
                className={`btn min-h-[44px] ${scope === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setScope('all')}
              >
                All
              </button>
            </div>
            <p className="text-sm font-semibold tabular-nums">
              Named {filled} / {totalCards}
            </p>
          </div>
          <label htmlFor={pasteId} className="sr-only">
            Paste PSA card names
          </label>
          <textarea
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
              onNamesChange(applyPasteNames(names, parsePsaPaste(event.target.value), rangeStart, rangeEnd));
            }}
            className="min-h-[12rem] flex-1 resize-none border border-border-strong bg-surface-bg p-3 font-mono text-sm leading-relaxed"
          />
          <button
            type="button"
            className="btn btn-secondary min-h-[44px]"
            disabled={disabled || totalCards === 0}
            onClick={() => onNamesChange(clearNamesInRange(names, rangeStart, rangeEnd))}
          >
            Clear names
          </button>
        </div>
      </div>

      {status && (
        <p role="status" aria-live="polite" className="text-sm text-text-secondary">
          {status}
        </p>
      )}
    </section>
  );
}
