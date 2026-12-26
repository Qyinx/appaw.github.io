import React from 'react';
import type { GradingServicePlan } from '@/lib/grading/reference-code';
import { GRADING_SERVICE_PLAN_LABELS } from '@/lib/grading/reference-code';

type PlanOrUnknown = GradingServicePlan | '—';

/** Distinct hue per plan — shared by admin tables and customer track. */
export const SERVICE_PLAN_HUE: Record<PlanOrUnknown, string> = {
  VBLK: '#64748b', // slate — bulk
  VPLS: '#0ea5e9', // sky
  VMAX: '#16a34a', // green
  VAL: '#475569', // slate — value (economy)
  STD: '#E85D6F', // brand pink
  REG: '#7c3aed', // violet — priority
  EXP: '#d97706', // amber — express
  SPX: '#ea580c', // orange — super express
  WALK: '#c026d3', // fuchsia — Premier
  RHLD: '#5B6FD6', // indigo/link — reholder
  PRE1: '#0d9488', // teal
  PRE2: '#0891b2', // cyan
  PRE3: '#ca8a04', // gold
  '—': '#94a3b8',
};

type Props = {
  plan: PlanOrUnknown;
  className?: string;
  /** Override label (i18n). Defaults to English GRADING_SERVICE_PLAN_LABELS. */
  label?: string;
  /**
   * `hue` — legacy per-plan colours (admin tables).
   * `neutral` — charcoal outline + text (customer track / grand minimalism).
   */
  variant?: 'hue' | 'neutral';
  /**
   * When false, plan code (e.g. VBLK) stays out of visible label and accessible name.
   * Intentional on customer track — not truncation. Code remains in `title` tooltip.
   */
  showPlanCode?: boolean;
};

export default function ServicePlanBadge({
  plan,
  className = '',
  label,
  variant = 'hue',
  showPlanCode = true,
}: Props) {
  const resolvedLabel =
    label ?? (plan === '—' ? '—' : GRADING_SERVICE_PLAN_LABELS[plan]);
  const withCode =
    plan === '—' ? 'Unknown plan' : `${resolvedLabel} (${plan})`;
  const accessibleName = showPlanCode ? withCode : resolvedLabel;
  const hue = SERVICE_PLAN_HUE[plan];
  const neutral = variant === 'neutral';

  return (
    <span
      title={withCode}
      aria-label={accessibleName}
      data-plan={plan}
      className={`inline-flex max-w-full shrink items-center overflow-hidden text-ellipsis align-middle text-xs font-medium leading-snug px-1.5 py-0.5 border whitespace-nowrap box-border ${
        plan === 'PRE3' ? 'font-semibold' : ''
      } ${neutral ? 'text-text-primary border-border-strong bg-transparent' : ''} ${className}`}
      style={
        neutral
          ? undefined
          : {
              color: hue,
              borderColor: `color-mix(in srgb, ${hue} 50%, transparent)`,
              backgroundColor: `color-mix(in srgb, ${hue} 14%, transparent)`,
            }
      }
    >
      {resolvedLabel}
    </span>
  );
}
