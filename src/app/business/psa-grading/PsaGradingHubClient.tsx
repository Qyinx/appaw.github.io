'use client';

import { MapPin, Search } from 'iconoir-react';
import React, { useEffect, useRef } from 'react';

import { useLanguage } from '@/context/LanguageContext';
import Reveal from '@/components/ui/Reveal';
import { useRevealOnScroll } from '@/hooks/useRevealOnScroll';
import { useHowToBackgroundScrub } from '@/hooks/useHowToBackgroundScrub';
import ScrollChapter from '@/components/motion/ScrollChapter';
import ChapterNav from '@/components/motion/ChapterNav';
import LocalLink from '@/components/LocalLink';
import PsaPricingTable from './components/PsaPricingTable';
import PsaGradingHowToSection from './components/PsaGradingHowToSection';
import PsaGradingBookSection from './components/PsaGradingBookSection';
import PsaGradingFaqSection from './components/PsaGradingFaqSection';
import PsaAdvisorTeaser from './components/PsaAdvisorTeaser';
import PsaBatchProgressBoard from './components/PsaBatchProgressBoard';
import { PSA_HOW_TO_SCENES } from '@/lib/grading/how-to-scenes';
import { PSA_DROP_OFF_SECTION_HREF } from '@/lib/grading/psa-booking';
import { useSubHeader } from '@/hooks/useSubHeader';

export default function PsaGradingHubClient() {
  const { t } = useLanguage();
  const copy = t.psaGradingPage;
  const pageRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRevealOnScroll<HTMLDivElement>({ threshold: 0.08 });

  useHowToBackgroundScrub(pageRef, PSA_HOW_TO_SCENES.length);

  useEffect(() => {
    const scrollToHash = () => {
      const id = window.location.hash.replace(/^#/, '');
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const top = window.scrollY + el.getBoundingClientRect().top - margin;
      window.scrollTo({ top, behavior: 'instant' });
    };

    scrollToHash();
    const soon = window.setTimeout(scrollToHash, 250);
    const afterMap = window.setTimeout(scrollToHash, 800);
    const iframe = document.querySelector('#book iframe');
    iframe?.addEventListener('load', scrollToHash);
    return () => {
      window.clearTimeout(soon);
      window.clearTimeout(afterMap);
      iframe?.removeEventListener('load', scrollToHash);
    };
  }, []);

  const chapterNavItems = React.useMemo(
    () => [
      { id: 'how-to', label: copy.chapters.howTo },
      { id: 'advisor', label: copy.chapters.advisor },
      { id: 'pricing', label: copy.chapters.pricing },
      { id: 'batches', label: copy.chapters.batches },
      { id: 'book', label: copy.chapters.book },
      { id: 'faq', label: copy.chapters.faq },
    ],
    [copy.chapters],
  );

  useSubHeader({
    contentWidth: 'page',
    content: <ChapterNav items={chapterNavItems} />,
  });

  return (
    <div ref={pageRef} className="psa-grading-hub flex flex-col bg-surface-bg sticky-bottom-bar-spacer">
      <PsaGradingHowToSection badge={copy.badge} hero={copy.hero} howTo={copy.howTo} aeo={copy.aeo} />

      <PsaAdvisorTeaser copy={copy.advisorTeaser} />

      <ScrollChapter
        id="pricing"
        title={copy.pricing.title}
        className="relative overflow-x-clip bg-surface-bg !min-h-0"
      >
        <div ref={pricingRef.ref}>
          <Reveal visible={pricingRef.visible} dir="up" delay={40}>
            <PsaPricingTable copy={copy.pricing} />
          </Reveal>
        </div>
      </ScrollChapter>

      <PsaBatchProgressBoard />

      <PsaGradingBookSection
        copy={copy.bookSection}
        dropOffAddress={copy.dropOffAddress}
        hoursNote={copy.dropOff.hoursNote}
      />

      <section id="faq" className="scroll-mt-20 border-t border-border-default bg-surface-bg">
        <div className="container-custom py-10 md:py-14">
          <PsaGradingFaqSection copy={copy} />
        </div>
      </section>

      <footer className="container-custom py-6 text-xs text-text-muted border-t border-border-default">
        {copy.lastUpdatedLabel}: {copy.lastUpdated}
      </footer>

      <div
        className="sticky-bottom-bar md:hidden"
        aria-label={copy.mobileSticky.label}
      >
        <div className="flex gap-2">
          <a href={PSA_DROP_OFF_SECTION_HREF} className="btn btn-primary flex-1 min-h-[44px]">
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{copy.mobileSticky.book}</span>
          </a>
          <LocalLink href="/business/psa-grading/track" className="btn btn-secondary flex-1 min-h-[44px]">
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{copy.mobileSticky.track}</span>
          </LocalLink>
        </div>
      </div>
    </div>
  );
}
