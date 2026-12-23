'use client';

import type { ReactNode } from 'react';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';
import { hairlinePercent, type CustomerStep } from '@/lib/grading/pregrade-customer-flow';

export default function PregradeCustomerFrame({
  zh,
  step,
  decided,
  total,
  toast,
  showSteps,
  children,
}: {
  zh: boolean;
  step: CustomerStep;
  decided: number;
  total: number;
  toast: string;
  showSteps: boolean;
  children: ReactNode;
}) {
  const copy = customerCopy(zh);
  const names = [copy.stepOverview, copy.stepReview, copy.stepConfirm, copy.stepSign, copy.stepDone];
  return (
    <>
      <div className="pg-frame">
        <div className="pg-hairline" aria-hidden="true">
          <i style={{ width: `${hairlinePercent(step, decided, total)}%` }} />
        </div>
        {showSteps ? (
          <header className="pg-header">
            <nav className="pg-steps" aria-label={zh ? '進度' : 'Progress'}>
              {names.map((name, index) => {
                const n = (index + 1) as CustomerStep;
                const cls = n === step ? 'on' : n < step ? 'done' : '';
                return (
                  <div key={name} className={`pg-step ${cls}`}>
                    {n} {name}
                  </div>
                );
              })}
            </nav>
          </header>
        ) : null}
        <main className="pg-main">{children}</main>
      </div>
      <div className={`pg-toast${toast ? ' on' : ''}`} role="status">
        {toast}
      </div>
    </>
  );
}
