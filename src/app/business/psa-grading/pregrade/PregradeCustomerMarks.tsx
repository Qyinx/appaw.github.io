'use client';

import { bandLabel, type CustomerBand } from '@/lib/grading/pregrade-customer-bands';
import { customerCopy, customerDecisionLabel, type CustomerDecision } from '@/lib/grading/pregrade-customer-copy';
import { BAND_STYLE } from '@/lib/grading/pregrade-customer-flow';

export function BandChip({
  band,
  zh,
  size,
}: {
  band: CustomerBand;
  zh: boolean;
  size?: 'sm' | 'lg';
}) {
  const style = BAND_STYLE[band];
  return (
    <span className={`pg-bchip ${style.chip}${size ? ` ${size}` : ''}`}>
      <span>{bandLabel(band, zh)}</span>
    </span>
  );
}

export function DecisionState({
  decision,
  zh,
}: {
  decision: CustomerDecision | undefined;
  zh: boolean;
}) {
  const copy = customerCopy(zh);
  if (decision === 'GO') return <span className="pg-dstate go">GO</span>;
  if (decision === 'NO-GO') return <span className="pg-dstate not">NO GO</span>;
  return <span className="pg-dstate pend">{copy.pending}</span>;
}

export function DecisionMark({ decision }: { decision: CustomerDecision | null | undefined }) {
  if (!decision) return <span className="pg-dstate pend">—</span>;
  return <span className={`pg-dstate ${decision === 'GO' ? 'go' : 'not'}`}>{customerDecisionLabel(decision, true)}</span>;
}
