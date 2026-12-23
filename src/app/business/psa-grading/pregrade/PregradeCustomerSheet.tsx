'use client';

import { useEffect } from 'react';
import { customerBand } from '@/lib/grading/pregrade-customer-bands';
import {
  customerCopy,
  customerFaceLabel,
  customerFaceSplit,
  customerPinNumber,
  customerPinSheetDetail,
  customerSeverity,
} from '@/lib/grading/pregrade-customer-copy';
import { decisionCounts, decisionOf, type DecisionMap } from '@/lib/grading/pregrade-customer-flow';
import type { PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';
import { pinSeverity } from '@/lib/grading/pregrade-types';
import { BandChip } from './PregradeCustomerMarks';
import PregradeCustomerPhoto from './PregradeCustomerPhoto';

function sevClass(severity: ReturnType<typeof pinSeverity>) {
  if (severity === 'major') return 'sev2';
  if (severity === 'noticeable') return 'sev1';
  return 'sev0';
}

export default function PregradeCustomerSheet({
  open,
  cards,
  decisions,
  card,
  zh,
  canSign,
  face,
  selectedPinId,
  images,
  stamp,
  motion,
  completeArmed,
  onClose,
  onPrev,
  onNext,
  onFace,
  onSelectPin,
  onNeedFull,
  onDecide,
  onBackList,
  onConfirm,
}: {
  open: boolean;
  cards: PublicPregradeCard[];
  decisions: DecisionMap;
  card: PublicPregradeCard | null;
  zh: boolean;
  canSign: boolean;
  face: 'front' | 'back';
  selectedPinId: string;
  images: Record<string, string>;
  stamp: '' | 'GO' | 'NO-GO';
  motion: string;
  completeArmed: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onFace: (side: 'front' | 'back') => void;
  onSelectPin: (id: string) => void;
  onNeedFull: (side: 'front' | 'back') => void;
  onDecide: (decision: 'GO' | 'NO-GO') => void;
  onBackList: () => void;
  onConfirm: () => void;
}) {
  const copy = customerCopy(zh);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const body = document.body;
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      scrollY: window.scrollY,
    };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${previous.scrollY}px`;
    body.style.width = '100%';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = previous.htmlOverflow;
      body.style.overflow = previous.bodyOverflow;
      body.style.position = previous.bodyPosition;
      body.style.top = previous.bodyTop;
      body.style.width = previous.bodyWidth;
      window.scrollTo(0, previous.scrollY);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!card) return null;
  const band = customerBand(card);
  const counts = decisionCounts(cards, decisions);
  const decision = decisionOf(card, decisions);
  const sheetIdx = cards.findIndex((item) => item.id === card.id);
  const selected = card.pins.find((pin) => pin.id === selectedPinId);
  const faces = customerFaceSplit(card.pins);
  const src = images[`${card.id}:${face}:display`] || images[`${card.id}:${face}:full`] || '';
  const zoomSrc = images[`${card.id}:${face}:full`] || src;
  const allDone = counts.pend === 0;
  const showComplete = allDone && completeArmed && canSign;

  return (
    <>
      <div className={`pg-scrim${open ? ' on' : ''}`} onClick={onClose} />
      <div className={`pg-sheet${open ? ' on' : ''}`} role="dialog" aria-modal="true" aria-label={copy.stepReview}>
        <div className="pg-sheethead">
          <div className="pg-sh-side pg-sh-left">
            <button type="button" className="pg-sheetarrow" aria-label={copy.prevCard} onClick={onPrev}>
              ‹
            </button>
          </div>
          <div className="t">
            <div className="titlerow">
              <b>{copy.card(card.index)}</b>
              {band ? <BandChip band={band} zh={zh} size="sm" /> : null}
            </div>
          </div>
          <div className="pg-sh-side pg-sh-right">
            <button type="button" className="pg-sheetarrow" aria-label={copy.nextCard} onClick={onNext}>
              ›
            </button>
          </div>
          {allDone ? null : (
            <button type="button" className="pg-closebtn" aria-label={copy.close} onClick={onClose}>
              ✕
            </button>
          )}
        </div>
        <div className="pg-sheetbody">
          <div className="pg-sheetphoto">
            <div className="pg-facetoggle" role="tablist" aria-label={copy.stepReview}>
              <button type="button" className={face === 'front' ? 'on' : ''} onClick={() => onFace('front')}>
                {copy.faceFront(faces.front)}
              </button>
              <button type="button" className={face === 'back' ? 'on' : ''} onClick={() => onFace('back')}>
                {copy.faceBack(faces.back)}
              </button>
            </div>
            <div className="pg-cardstage">
              <div className="pg-cardwrap">
                <div className={`pg-playcard ${motion}`}>
                  <PregradeCustomerPhoto
                    src={src}
                    zoomSrc={zoomSrc}
                    alt={`${copy.card(card.index)} ${customerFaceLabel(face, zh)}`}
                    side={face}
                    pins={card.pins}
                    selectedPinId={selectedPinId}
                    zh={zh}
                    onSelectPin={onSelectPin}
                    onOpenZoom={() => onNeedFull(face)}
                  />
                </div>
                <div className={`pg-stamp${stamp === 'GO' ? ' go on' : stamp === 'NO-GO' ? ' not on' : ''}`} aria-hidden="true">
                  {stamp === 'GO' ? 'GO' : stamp === 'NO-GO' ? 'NO GO' : ''}
                </div>
              </div>
            </div>
          </div>
          <div className="pg-sheetpanel">
            <div className="pg-sevlegend" aria-label={copy.pinLegend}>
              <span>
                <i className="s0" />
                {copy.legendMinor}
              </span>
              <span>
                <i className="s1" />
                {copy.legendNoticeable}
              </span>
              <span>
                <i className="s2" />
                {copy.legendMajor}
              </span>
            </div>
            <div className="pg-pindetail">
              {selected ? (
                <>
                  <span className="pintext">{customerPinSheetDetail(selected, customerPinNumber(card.pins, selected.id), zh)}</span>
                  <span className={`sev ${sevClass(pinSeverity(selected))}`}>
                    <i />
                    {customerSeverity(selected, zh)}
                  </span>
                </>
              ) : card.pins.length === 0 ? (
                <span className="pintext">{copy.noPins}</span>
              ) : (
                <span className="pintext">{copy.pinCount(card.pins.length, faces.front, faces.back)}</span>
              )}
            </div>
            <div className="pg-sheetprogress">
              <div className="pg-sheetprogtext pg-num">{copy.progress(sheetIdx + 1, cards.length)}</div>
              <div className="pg-sheetprog" aria-hidden="true">
                <i style={{ width: `${cards.length ? ((sheetIdx + 1) / cards.length) * 100 : 0}%` }} />
              </div>
            </div>
            <div className="pg-sheetfoot">
              <div className={`pg-sheetcomplete${showComplete ? ' on' : ''}`} role="status">
                <span className="pg-sc-title">✓ {copy.allDecided}</span>
                <span className="pg-sc-revise">
                  <span>{copy.reviseThis}</span>
                  <button type="button" className={decision === 'NO-GO' ? 'picked' : ''} onClick={() => onDecide('NO-GO')}>
                    {decision === 'NO-GO' ? '✕ ' : ''}NO GO
                  </button>
                  <button type="button" className={decision === 'GO' ? 'picked' : ''} onClick={() => onDecide('GO')}>
                    {decision === 'GO' ? '✓ ' : ''}GO
                  </button>
                </span>
              </div>
              {canSign ? (
                <>
                  <div className="pg-decide" hidden={showComplete}>
                    <button type="button" className={`dnot${decision === 'NO-GO' ? ' picked' : ''}`} onClick={() => onDecide('NO-GO')}>
                      {decision === 'NO-GO' ? '✕ ' : ''}NO GO
                    </button>
                    <button type="button" className={`dgo${decision === 'GO' ? ' picked' : ''}`} onClick={() => onDecide('GO')}>
                      {decision === 'GO' ? '✓ ' : ''}GO
                    </button>
                  </div>
                  <div className="pg-decide exitdock" hidden={!showComplete}>
                    <button type="button" className="dnot" onClick={onBackList}>
                      {copy.backToList}
                    </button>
                    <button type="button" className="dgo" onClick={onConfirm}>
                      {copy.goConfirmArrow}
                    </button>
                  </div>
                </>
              ) : (
                <div className="pg-decide">
                  <button type="button" className="dnot" onClick={onBackList}>
                    {copy.backToList}
                  </button>
                  <button type="button" className="dgo" onClick={onNext}>
                    {copy.nextCard}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
