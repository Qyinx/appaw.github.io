'use client';

import { ArrowRight } from 'iconoir-react';
import React from 'react';
import LocalLink from '@/components/LocalLink';

import type { GuideContent } from '@/lib/guides/types';

type GuideCtaProps = {
  cta: GuideContent['cta'];
};

export default function GuideCta({ cta }: GuideCtaProps) {
  return (
    <section className="panel p-8 md:p-10" aria-labelledby="guide-cta">
      <h2 id="guide-cta" className="text-xl md:text-2xl font-bold font-display text-text-primary mb-3">
        {cta.title}
      </h2>
      <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-6 max-w-xl">{cta.body}</p>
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
    </section>
  );
}
