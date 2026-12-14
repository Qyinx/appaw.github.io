'use client';

import { ArrowRight } from 'iconoir-react';
import React from 'react';
import type { GradingRelatedSubmission } from '@/lib/grading/types';
import type { GradingServicePlan } from '@/lib/grading/reference-code';
import type { Translations } from '@/i18n/en';
import ServicePlanBadge from '@/components/grading/ServicePlanBadge';


type RelatedCopy = Translations['psaGradingTrack']['results']['relatedSubmissions'];
type ServicePlanCopy = Translations['psaGradingTrack']['servicePlan'];

type Props = {
  currentReferenceCode: string;
  related: GradingRelatedSubmission[];
  copy: RelatedCopy;
  servicePlanCopy: ServicePlanCopy;
  onSelectReference: (referenceCode: string) => void;
  switchDisabled?: boolean;
};

function planLabel(plan: GradingServicePlan, copy: ServicePlanCopy): string {
  const map: Record<GradingServicePlan, string> = {
    VBLK: copy.valueBulk,
    VPLS: copy.valuePlus,
    VMAX: copy.valueMax,
    VAL: copy.value,
    STD: copy.standard,
    REG: copy.priority,
    EXP: copy.express,
    SPX: copy.superExpress,
    WALK: copy.walkThrough,
    RHLD: copy.reholder,
    PRE1: copy.premium1,
    PRE2: copy.premium2,
    PRE3: copy.premium3,
  };
  return map[plan];
}

export default function RelatedSubmissionsStrip({
  currentReferenceCode,
  related,
  copy,
  servicePlanCopy,
  onSelectReference,
  switchDisabled = false,
}: Props) {
  const filtered = related.filter((r) => r.referenceCode !== currentReferenceCode);
  if (!filtered.length) return null;

  return (
    <div className="grading-track-related-strip border border-border-default p-4 md:p-5 space-y-3">
      <p className="text-sm font-medium text-text-primary">{copy.title}</p>
      <ul className="space-y-2">
        {filtered.map((item) => (
          <li key={item.referenceCode}>
            <button
              type="button"
              disabled={switchDisabled}
              onClick={() => onSelectReference(item.referenceCode)}
              className="grading-track-related-strip__item w-full text-left flex flex-wrap items-center gap-2 px-3 py-3 min-h-[44px] border border-border-default bg-surface-panel hover:border-accent-secondary/50 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border-default disabled:hover:bg-surface-panel"
            >
              <span className="font-mono text-sm text-accent-brand tabular-nums">
                {item.referenceCode}
              </span>
              <ServicePlanBadge
                plan={item.servicePlan}
                label={planLabel(item.servicePlan, servicePlanCopy)}
              />
              <span className="text-sm text-text-muted flex-1 min-w-[8rem]">{item.statusSummary}</span>
              <ArrowRight className="w-4 h-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span className="sr-only">{copy.switch}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
