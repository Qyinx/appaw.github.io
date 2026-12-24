'use client';

import { ArrowRight, MapPin, Search } from 'iconoir-react';
import React from 'react';
import LocalLink from '@/components/LocalLink';
import { renderGuideParagraph } from '@/lib/guides/parseParagraphLinks';

import { PSA_DROP_OFF_SECTION_HREF } from '@/lib/grading/psa-booking';
import type { Translations } from '@/i18n/en';
import PsaGradingWorkflowTimeline from './PsaGradingWorkflowTimeline';

type HowToCopy = Translations['psaGradingPage']['howTo'];
type HeroCopy = Translations['psaGradingPage']['hero'];
type AeoCopy = Translations['psaGradingPage']['aeo'];

type Props = {
  badge: string;
  hero: HeroCopy;
  howTo: HowToCopy;
  aeo?: AeoCopy;
};

export default function PsaGradingHowToSection({ badge, hero, howTo, aeo }: Props) {

  const heroBlock = (
    <header className="how-to-scroll-section__hero">
      <p className="section-label mb-3">{badge}</p>
      <h1 id="how-to-title" className="how-to-scroll-section__hero-title">
        {hero.title}
      </h1>
      <p className="how-to-scroll-section__hero-definition text-text-secondary leading-relaxed max-w-xl psa-grading-aeo-answer">
        {hero.definition}
      </p>
      <dl className="mt-6 grid grid-cols-2 lg:grid-cols-4 border border-border-default bg-surface-panel max-w-3xl">
        {hero.facts.map((fact) => (
          <div
            key={fact.label}
            className="px-4 py-3 border-border-default odd:border-r lg:border-r lg:last:border-r-0 [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0"
          >
            <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-text-muted">
              {fact.label}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-text-primary leading-snug">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3 mt-4">
        <a href={PSA_DROP_OFF_SECTION_HREF} className="btn btn-primary group min-h-[44px]">
          <MapPin className="w-4 h-4" aria-hidden="true" />
          <span>{hero.ctaBook}</span>
        </a>
        <LocalLink href="/business/psa-grading/track" className="btn btn-secondary group min-h-[44px]">
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>{hero.ctaTrack}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" aria-hidden="true" />
        </LocalLink>
      </div>
      {aeo ? (
        <details className="mt-5 max-w-xl">
          <summary className="cursor-pointer text-sm font-semibold text-text-primary min-h-[44px] flex items-center">
            {aeo.title}
          </summary>
          <p className="text-sm md:text-base text-text-secondary leading-relaxed psa-grading-aeo-answer pb-2">
            {renderGuideParagraph(aeo.answer)}
          </p>
        </details>
      ) : null}
    </header>
  );

  return (
    <section
      id="how-to"
      className="scroll-chapter !border-t-0 psa-howto"
      aria-labelledby="how-to-title"
    >
      <div className="bg-surface-bg border-b border-border-default">
        <div className="container-custom psa-howto__hero">{heroBlock}</div>
      </div>
      <div className="container-custom psa-howto__workflow">
        <h2 className="chapter-title">{howTo.title}</h2>
        {howTo.subtitle ? (
          <p className="text-sm md:text-base text-text-secondary leading-relaxed max-w-2xl psa-howto__intro">
            {howTo.subtitle}
          </p>
        ) : null}
        <PsaGradingWorkflowTimeline copy={howTo} />
      </div>
    </section>
  );
}
