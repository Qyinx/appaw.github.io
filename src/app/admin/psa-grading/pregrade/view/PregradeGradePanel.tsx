'use client';

import React from 'react';
import {
  ZH,
  zhLevel,
  zhOverallIssue,
  zhPinLabel,
  zhSeverity,
} from '@/lib/grading/pregrade-display-zh';
import {
  OVERALL_ISSUES,
  PREGRADE_LEVELS,
  pinSeverity,
  type PregradeCard,
  type PregradeLevel,
  type PregradePin,
} from '@/lib/grading/pregrade-types';

type Props = {
  card: PregradeCard;
  canEdit: boolean;
  selectedPinId: string;
  hoverPinId: string;
  lastLabel: string;
  repeatMode: boolean;
  saveLabel: string;
  onRepeatMode: (value: boolean) => void;
  onGrade: (level: PregradeLevel) => void;
  onToggleIssue: (issue: string) => void;
  onNote: (value: string) => void;
  onSelectPin: (pin: PregradePin) => void;
  onHoverPin: (id: string) => void;
};

export default function PregradeGradePanel({
  card,
  canEdit,
  selectedPinId,
  hoverPinId,
  lastLabel,
  repeatMode,
  saveLabel,
  onRepeatMode,
  onGrade,
  onToggleIssue,
  onNote,
  onSelectPin,
  onHoverPin,
}: Props) {
  return (
    <aside
      className="flex h-full min-h-0 flex-col gap-2 overflow-hidden border border-border-default bg-surface-panel p-2"
      data-pregrade-controls=""
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{ZH.card(card.index)}</p>
        <p className="text-xs text-text-secondary" role="status">
          {saveLabel}
        </p>
      </div>

      {canEdit ? (
        <div className="pregrade-scroll-contain max-h-[55%] min-h-0 shrink-0 space-y-2">
          <div>
            <p className="text-xs font-semibold text-text-muted">{ZH.locatedFlaws}</p>
            <p className="text-xs text-text-secondary">{ZH.clickHint}</p>
            <button
              type="button"
              className={`mt-2 min-h-[40px] w-full border px-3 text-sm ${
                repeatMode ? 'border-accent-brand bg-accent-brand/10' : 'border-border-default'
              }`}
              aria-pressed={repeatMode}
              onClick={() => onRepeatMode(!repeatMode)}
            >
              {ZH.repeatLast}
              {lastLabel ? ` · ${zhPinLabel(lastLabel)}` : ''}
            </button>
          </div>

          <div>
            <p className="text-xs font-semibold text-text-muted">{ZH.grade}</p>
            <div className="mt-2 grid gap-1">
              {PREGRADE_LEVELS.map((level) => {
                const selected = card.pregradeLevel === level.id;
                const danger = level.id === 'not_recommended';
                return (
                  <button
                    key={level.id}
                    type="button"
                    className={`min-h-[40px] border px-3 text-left text-sm ${
                      selected
                        ? danger
                          ? 'border-accent-danger bg-accent-danger/10'
                          : 'border-accent-brand bg-accent-brand/10'
                        : 'border-border-default'
                    }`}
                    onClick={() => onGrade(level.id)}
                  >
                    {zhLevel(level.id)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-text-muted">{ZH.wholeIssues}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {OVERALL_ISSUES.map((issue) => {
                const on = card.overallIssues.includes(issue);
                return (
                  <button
                    key={issue}
                    type="button"
                    className={`min-h-[40px] border px-3 text-sm ${on ? 'border-accent-brand bg-accent-brand/10' : 'border-border-default'}`}
                    onClick={() => onToggleIssue(issue)}
                  >
                    {zhOverallIssue(issue)}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block text-sm">
            {ZH.note}
            <textarea
              className="mt-1 w-full border border-border-default px-3 py-2 min-h-[64px] text-sm"
              placeholder={ZH.optionalNote}
              value={card.optionalNote}
              onChange={(event) => onNote(event.target.value)}
            />
          </label>
        </div>
      ) : (
        <div className="text-sm text-text-secondary space-y-1">
          <p>
            {ZH.grade}：{card.pregradeLevel ? zhLevel(card.pregradeLevel) : '—'}
          </p>
          <p>
            {ZH.wholeIssues}：{card.overallIssues.map(zhOverallIssue).join('、') || '—'}
          </p>
          <p>{card.optionalNote}</p>
        </div>
      )}

      <div className="flex min-h-[8rem] flex-1 flex-col">
        <p className="text-xs font-semibold text-text-muted">{ZH.pinsOnCard}</p>
        {card.pins.length === 0 ? (
          <p className="mt-2 text-sm text-text-muted">{ZH.noPins}</p>
        ) : (
          <ul className="pregrade-scroll-contain mt-2 min-h-0 flex-1 space-y-1" data-pregrade-pin-list="">
            {card.pins.map((pin, index) => (
              <li key={pin.id}>
                <button
                  type="button"
                  className={`flex min-h-[40px] w-full items-center justify-between gap-2 border px-2 text-left text-sm ${
                    pin.id === selectedPinId || pin.id === hoverPinId
                      ? 'border-accent-brand bg-accent-brand/10'
                      : 'border-border-default'
                  }`}
                  onMouseEnter={() => onHoverPin(pin.id)}
                  onMouseLeave={() => onHoverPin('')}
                  onClick={() => onSelectPin(pin)}
                >
                  <span>
                    {index + 1} · {zhPinLabel(pin.label)}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {pin.side === 'front' ? ZH.front : ZH.backSide} · {zhSeverity(pinSeverity(pin))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
