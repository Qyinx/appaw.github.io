'use client';

import React, { useEffect, useMemo, useState } from 'react';
import PregradeCardQueue from './PregradeCardQueue';
import PregradeGradePanel from './PregradeGradePanel';
import PregradePhotoStage from './PregradePhotoStage';
import { ZH } from '@/lib/grading/pregrade-display-zh';
import {
  LOCALIZED_ISSUES,
  type PregradeCard,
  type PregradeLevel,
  type PregradePin,
  type PregradePinSeverity,
} from '@/lib/grading/pregrade-types';

type DraftCard = PregradeCard & { frontSrc?: string; backSrc?: string };

type PinUndo = {
  cardId: string;
  pins: PregradePin[];
};

type Props = {
  cards: DraftCard[];
  activeId: string;
  canEdit: boolean;
  saveLabel: string;
  onSelectCard: (id: string) => void;
  onUpdateCard: (id: string, patch: Partial<DraftCard>) => void;
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

const OVERLAY_BTN =
  'min-h-[40px] border border-border-default bg-surface-panel px-3 text-sm text-text-primary';

export default function PregradeWorkbench({
  cards,
  activeId,
  canEdit,
  saveLabel,
  onSelectCard,
  onUpdateCard,
}: Props) {
  const active = cards.find((card) => card.id === activeId) || cards[0];
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [selectedPinId, setSelectedPinId] = useState('');
  const [hoverPinId, setHoverPinId] = useState('');
  const [popoverPinId, setPopoverPinId] = useState('');
  const [pendingPinId, setPendingPinId] = useState('');
  const [lastLabel, setLastLabel] = useState('');
  const [lastSeverity, setLastSeverity] = useState<PregradePinSeverity>('noticeable');
  const [repeatMode, setRepeatMode] = useState(false);
  const [undoStack, setUndoStack] = useState<PinUndo[]>([]);

  const activeIndex = cards.findIndex((card) => card.id === active?.id);

  const pushUndo = (card: DraftCard) => {
    setUndoStack((prev) => [...prev.slice(-29), { cardId: card.id, pins: card.pins.map((pin) => ({ ...pin })) }]);
  };

  const updatePins = (card: DraftCard, pins: PregradePin[]) => {
    onUpdateCard(card.id, { pins });
  };

  const dropPendingPin = () => {
    if (!pendingPinId) return;
    const card = cards.find((item) => item.pins.some((pin) => pin.id === pendingPinId));
    if (card) {
      updatePins(
        card,
        card.pins.filter((pin) => pin.id !== pendingPinId),
      );
    }
    setPendingPinId('');
  };

  const selectCard = (id: string) => {
    dropPendingPin();
    setSelectedPinId('');
    setPopoverPinId('');
    setPendingPinId('');
    setSide('front');
    onSelectCard(id);
  };

  const nextUngraded = () => {
    const start = Math.max(0, activeIndex);
    const found = [...cards.slice(start + 1), ...cards.slice(0, start + 1)].find((card) => !card.pregradeLevel);
    if (found) selectCard(found.id);
  };

  const confirmPopover = () => {
    const pin = active?.pins.find((item) => item.id === popoverPinId);
    if (pin && !pin.label) {
      cancelPopover();
      return;
    }
    setPendingPinId('');
    setPopoverPinId('');
  };

  const cancelPopover = () => {
    if (pendingPinId && active) {
      updatePins(
        active,
        active.pins.filter((pin) => pin.id !== pendingPinId),
      );
    }
    setPendingPinId('');
    setPopoverPinId('');
    setSelectedPinId('');
  };

  const placePin = (x: number, y: number, shiftKey: boolean) => {
    if (!active || !canEdit) return;
    pushUndo(active);
    const repeat = (shiftKey || repeatMode) && lastLabel;
    const pin: PregradePin = {
      id: crypto.randomUUID(),
      side,
      x,
      y,
      label: repeat ? lastLabel : '',
      severity: lastSeverity,
    };
    updatePins(active, [...active.pins, pin]);
    setSelectedPinId(pin.id);
    if (repeat) {
      setPendingPinId('');
      setPopoverPinId('');
      return;
    }
    setPendingPinId(pin.id);
    setPopoverPinId(pin.id);
  };

  const applyLabel = (label: string) => {
    if (!active || !popoverPinId) return;
    pushUndo(active);
    updatePins(
      active,
      active.pins.map((pin) => (pin.id === popoverPinId ? { ...pin, label } : pin)),
    );
    setLastLabel(label);
    setPendingPinId('');
  };

  const applySeverity = (severity: PregradePinSeverity) => {
    if (!active || !popoverPinId) return;
    pushUndo(active);
    updatePins(
      active,
      active.pins.map((pin) => (pin.id === popoverPinId ? { ...pin, severity } : pin)),
    );
    setLastSeverity(severity);
  };

  const deleteSelected = () => {
    if (!active || !selectedPinId || !canEdit) return;
    pushUndo(active);
    updatePins(
      active,
      active.pins.filter((pin) => pin.id !== selectedPinId),
    );
    setSelectedPinId('');
    setPopoverPinId('');
    setPendingPinId('');
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        const last = undoStack[undoStack.length - 1];
        if (!last) return;
        onUpdateCard(last.cardId, { pins: last.pins });
        setUndoStack((prev) => prev.slice(0, -1));
        setPopoverPinId('');
        setPendingPinId('');
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelPopover();
        return;
      }
      if (event.key === 'Delete') {
        if (!selectedPinId) return;
        event.preventDefault();
        deleteSelected();
        return;
      }
      if (event.key === 'f' || event.key === 'F') {
        setSide('front');
        return;
      }
      if (event.key === 'b' || event.key === 'B') {
        setSide('back');
        return;
      }
      if (event.key === 'ArrowLeft' && activeIndex > 0) {
        event.preventDefault();
        selectCard(cards[activeIndex - 1].id);
        return;
      }
      if (event.key === 'ArrowRight' && activeIndex < cards.length - 1) {
        event.preventDefault();
        selectCard(cards[activeIndex + 1].id);
        return;
      }
      if (popoverPinId && /^[1-7]$/.test(event.key)) {
        const label = LOCALIZED_ISSUES[Number(event.key) - 1];
        if (label) applyLabel(label);
        return;
      }
      if (popoverPinId) {
        const key = event.key.toLowerCase();
        if (key === 'm') {
          applySeverity('minor');
          return;
        }
        if (key === 'n') {
          applySeverity('noticeable');
          return;
        }
        if (key === 'j') {
          applySeverity('major');
          return;
        }
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        if (popoverPinId) {
          confirmPopover();
          return;
        }
        nextUngraded();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const photoSrc = useMemo(() => {
    if (!active) return undefined;
    return side === 'front' ? active.frontSrc : active.backSrc;
  }, [active, side]);

  if (!active) return <p className="text-sm text-text-muted">{ZH.noPhotosYet}</p>;

  return (
    <div
      className="grid h-full min-h-0 grid-cols-[200px_minmax(0,1fr)_292px] gap-2 px-2 pb-2"
      data-pregrade-bench=""
    >
      <PregradeCardQueue cards={cards} activeId={active.id} onSelect={selectCard} />
      <section className="relative flex min-h-0 min-w-0 flex-col">
        <div className="absolute right-2 top-2 z-40 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            className={`${OVERLAY_BTN} ${side === 'front' ? 'border-accent-brand bg-accent-brand/10' : ''}`}
            onClick={() => setSide('front')}
          >
            {ZH.front} · F
          </button>
          <button
            type="button"
            className={`${OVERLAY_BTN} ${side === 'back' ? 'border-accent-brand bg-accent-brand/10' : ''}`}
            onClick={() => setSide('back')}
          >
            {ZH.backSide} · B
          </button>
          <button
            type="button"
            className={OVERLAY_BTN}
            disabled={activeIndex <= 0}
            onClick={() => selectCard(cards[activeIndex - 1].id)}
          >
            ← {ZH.prev}
          </button>
          <button
            type="button"
            className={OVERLAY_BTN}
            disabled={activeIndex >= cards.length - 1}
            onClick={() => selectCard(cards[activeIndex + 1].id)}
          >
            {ZH.next} · →
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <PregradePhotoStage
            src={photoSrc}
            alt={`${ZH.card(active.index)} ${side === 'front' ? ZH.front : ZH.backSide}`}
            side={side}
            pins={active.pins}
            canEdit={canEdit}
            selectedPinId={selectedPinId}
            hoverPinId={hoverPinId}
            popoverPinId={popoverPinId}
            onPlace={placePin}
            onSelectPin={(id) => {
              setSelectedPinId(id);
              setPopoverPinId(id);
              setPendingPinId('');
            }}
            onMoveStart={() => pushUndo(active)}
            onMovePin={(id, x, y) => {
              updatePins(
                active,
                active.pins.map((pin) => (pin.id === id ? { ...pin, x, y } : pin)),
              );
            }}
            onHoverPin={setHoverPinId}
            onLabel={applyLabel}
            onSeverity={applySeverity}
            onCancelPopover={cancelPopover}
            onDeletePin={deleteSelected}
          />
        </div>
      </section>
      <PregradeGradePanel
        card={active}
        canEdit={canEdit}
        selectedPinId={selectedPinId}
        hoverPinId={hoverPinId}
        lastLabel={lastLabel}
        repeatMode={repeatMode}
        saveLabel={saveLabel}
        onRepeatMode={setRepeatMode}
        onGrade={(level: PregradeLevel) => onUpdateCard(active.id, { pregradeLevel: level })}
        onToggleIssue={(issue) =>
          onUpdateCard(active.id, {
            overallIssues: active.overallIssues.includes(issue)
              ? active.overallIssues.filter((item) => item !== issue)
              : [...active.overallIssues, issue],
          })
        }
        onNote={(value) => onUpdateCard(active.id, { optionalNote: value })}
        onSelectPin={(pin) => {
          setSide(pin.side);
          setSelectedPinId(pin.id);
          setPopoverPinId(pin.id);
        }}
        onHoverPin={setHoverPinId}
      />
    </div>
  );
}
