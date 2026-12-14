'use client';

import { Check, Clock, WarningTriangle } from 'iconoir-react';
import React from 'react';

import type { GradingSubmission } from '@/lib/grading/types';
import type { Translations } from '@/i18n/en';

type StatusCopy = Translations['psaGradingTrack']['results']['status'];

type Props = {
  submission: GradingSubmission;
  copy: StatusCopy;
  badgeRefs: React.MutableRefObject<HTMLSpanElement[]>;
};

function StatusBadge({
  tone,
  icon: Icon,
  label,
  badgeRef,
}: {
  tone: 'action' | 'neutral' | 'done';
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  badgeRef?: (el: HTMLSpanElement | null) => void;
}) {
  const toneClass = {
    action: 'grading-track-status-badge grading-track-status-badge--action',
    neutral: 'grading-track-status-badge grading-track-status-badge--neutral',
    done: 'grading-track-status-badge grading-track-status-badge--done',
  }[tone];

  return (
    <span ref={badgeRef} className={toneClass}>
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

export default function SubmissionStatusBadges({ submission, copy, badgeRefs }: Props) {
  const badges: Array<{
    key: string;
    show: boolean;
    tone: 'action' | 'neutral' | 'done';
    icon: React.ComponentType<{ className?: string }>;
    label: string;
  }> = [
    {
      key: 'problem',
      show: submission.problemOrder,
      tone: 'action',
      icon: WarningTriangle,
      label: copy.problemOrder,
    },
    {
      key: 'hold',
      show: submission.accountingHold,
      tone: 'action',
      icon: WarningTriangle,
      label: copy.accountingHold,
    },
    {
      key: 'label',
      show: submission.readyForLabelReview && !submission.gradesReady,
      tone: 'action',
      icon: Clock,
      label: copy.readyForLabelReview,
    },
    {
      key: 'grades',
      show: submission.gradesReady,
      tone: 'done',
      icon: Check,
      label: copy.gradesReady,
    },
  ];

  const visible = badges.filter((b) => b.show);
  if (!visible.length) return null;

  let badgeIndex = 0;

  return (
    <div className="flex flex-wrap gap-1.5" role="status" aria-live="polite">
      {visible.map((b) => {
        const idx = badgeIndex++;
        return (
          <StatusBadge
            key={b.key}
            tone={b.tone}
            icon={b.icon}
            label={b.label}
            badgeRef={(el) => {
              if (el) badgeRefs.current[idx] = el;
            }}
          />
        );
      })}
    </div>
  );
}
