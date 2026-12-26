'use client';

import { ArrowRight } from 'iconoir-react';
import React from 'react';
import LocalLink from '@/components/LocalLink';

import type { GuideCtaBlock } from '@/lib/guides/types';

type GuideMidCtaProps = {
  cta: GuideCtaBlock;
  label?: string;
};

export default function GuideMidCta({ cta, label = 'Next step' }: GuideMidCtaProps) {
  return (
    <aside
      className="guide-mid-cta panel p-6 md:p-8 my-10"
      aria-label={cta.title}
    >
      <p className="section-label mb-3 text-accent-secondary">{label}</p>
      <h3 className="text-lg md:text-xl font-bold font-display text-text-primary mb-2">{cta.title}</h3>
      <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-5 max-w-xl">{cta.body}</p>
      <div className="flex flex-wrap gap-3">
        <LocalLink
          href={cta.primary.href}
          className="btn btn-primary"
        >
          {cta.primary.label}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </LocalLink>
        {cta.secondary ? (
          <LocalLink
            href={cta.secondary.href}
            className="btn btn-secondary"
          >
            {cta.secondary.label}
          </LocalLink>
        ) : null}
      </div>
    </aside>
  );
}
