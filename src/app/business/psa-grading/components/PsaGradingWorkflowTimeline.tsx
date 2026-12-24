'use client';

import { ArrowLeft, ArrowRight } from 'iconoir-react';
import React, { useCallback, useRef, useState } from 'react';
import LocalLink from '@/components/LocalLink';
import type { Translations } from '@/i18n/en';

type HowToCopy = Translations['psaGradingPage']['howTo'];

/**
 * Interactive PSA submission stepper.
 * Desktop: step list (left) + detail panel (right, sticky).
 * Mobile: horizontal step chips + detail below. All step copy stays in
 * the DOM (inactive panels use `hidden`) for indexing and no-JS reading
 * of the active panel.
 */
export default function PsaGradingWorkflowTimeline({ copy }: { copy: HowToCopy }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const total = copy.steps.length;

  const select = useCallback(
    (index: number, focus = false) => {
      const next = Math.max(0, Math.min(total - 1, index));
      setActive(next);
      if (focus) tabRefs.current[next]?.focus();
    },
    [total],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      select(active + 1, true);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      select(active - 1, true);
    }
  };

  return (
    <div className="psa-stepper">
      <div
        className="psa-stepper__progress"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={active + 1}
        aria-label={`${copy.stepLabel} ${active + 1} / ${total}`}
      >
        <span style={{ width: `${((active + 1) / total) * 100}%` }} />
      </div>

      <div className="psa-stepper__layout">
        <ol className="psa-stepper__list" aria-label={copy.title} onKeyDown={onKeyDown}>
          {copy.steps.map((step, index) => (
            <li key={step.title}>
              <button
                type="button"
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                className={`psa-stepper__tab${index === active ? ' is-active' : ''}${index < active ? ' is-done' : ''}`}
                aria-current={index === active ? 'step' : undefined}
                aria-controls={`psa-step-panel-${index}`}
                onClick={() => select(index)}
              >
                <span className="psa-stepper__num font-mono" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="psa-stepper__tab-title">{step.title}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="psa-stepper__panels">
          {copy.steps.map((step, index) => (
            <article
              key={step.title}
              id={`psa-step-panel-${index}`}
              className="psa-stepper__panel panel"
              hidden={index !== active}
            >
              <p className="font-mono text-xs uppercase tracking-wide text-text-muted">
                {copy.stepLabel} {index + 1} / {total} · {step.tagline}
              </p>
              <h3 className="psa-stepper__panel-title font-display">{step.title}</h3>
              <p className="psa-stepper__panel-body">{step.body}</p>
            </article>
          ))}

          <div className="psa-stepper__nav">
            <button
              type="button"
              className="btn btn-secondary min-h-[44px]"
              disabled={active === 0}
              onClick={() => select(active - 1)}
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{copy.stepLabel} {active}</span>
            </button>
            {active < total - 1 ? (
              <button
                type="button"
                className="btn btn-primary min-h-[44px]"
                onClick={() => select(active + 1)}
              >
                <span>{copy.stepLabel} {active + 2}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <LocalLink href="/business/psa-grading/track" className="btn btn-primary min-h-[44px]">
                <span>{copy.trackLink}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LocalLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
