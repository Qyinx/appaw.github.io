'use client';

import React, { useEffect, useState } from 'react';
import { renderGuideParagraph } from '@/lib/guides/parseParagraphLinks';

import { PSA_HOW_TO_SCENES } from '@/lib/grading/how-to-scenes';
import { PSA_DROP_OFF_SECTION_HREF } from '@/lib/grading/psa-booking';
import { useLanguage } from '@/context/LanguageContext';
import type { Translations } from '@/i18n/en';
import PsaLogisticsFlow from './PsaLogisticsFlow';

type HowToCopy = Translations['psaGradingPage']['howTo'];
type HeroCopy = Translations['psaGradingPage']['hero'];
type AeoCopy = Translations['psaGradingPage']['aeo'];

type Props = {
  badge: string;
  hero: HeroCopy;
  howTo: HowToCopy;
  aeo?: AeoCopy;
};

export default function PsaGradingHowToSection({ badge, hero, aeo }: Props) {
  const { language } = useLanguage();
  const zh = language !== 'en';
  const [scrollLinked, setScrollLinked] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setScrollLinked(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const heroBlock = (
    <header className="how-to-scroll-section__hero" style={{paddingTop:'clamp(48px,8vh,84px)',paddingBottom:'clamp(36px,6vh,64px)',position:'relative'}}>
      <p style={{fontFamily:'var(--font-mono)',fontSize:11,letterSpacing:'.34em',color:'var(--ink-55)',display:'flex',alignItems:'center',gap:14}}><span style={{width:34,height:1,background:'var(--accent)',display:'inline-block'}}/>{badge}{zh ? ' — Hong Kong' : ''}</p>
      <h1 id="how-to-title" style={{fontFamily:'var(--font-serif)',fontWeight:600,fontSize:'clamp(44px,8vw,84px)',lineHeight:1.18,letterSpacing:'.04em',marginTop:24}}>
        {hero.title}
      </h1>
      <p style={{fontFamily:'var(--font-serif)',fontWeight:600,fontSize:'clamp(26px,4vw,40px)',lineHeight:1.35,letterSpacing:'.04em',marginTop:18}}>{zh ? <>珍藏，值得更透明的對待<span style={{color:'var(--accent)'}}>。</span></> : 'A collection deserves transparency.'}</p>
      <p style={{fontFamily:'var(--font-latin)',fontStyle:'italic',fontSize:'clamp(19px,2.6vw,26px)',color:'var(--ink-55)',marginTop:'clamp(20px,3vh,32px)',letterSpacing:'.02em',lineHeight:1.5}}>From your hand, to the grader, and home again.</p>
      <p style={{maxWidth:'34em',marginTop:'clamp(22px,3.4vh,36px)',fontSize:16.5,color:'var(--ink-70)'}}>{hero.definition}</p>
      <div style={{display:'flex',flexWrap:'wrap',gap:14,marginTop:32}}>
        <a href={PSA_DROP_OFF_SECTION_HREF} className="btn btn-primary min-h-[44px]"><span>{hero.ctaBook}</span><span aria-hidden="true">↓</span></a>
        <a href="#process" className="btn btn-secondary min-h-[44px]"><span>{zh ? '細閱流程' : 'Read the process'}</span><span aria-hidden="true">↓</span></a>
      </div>
      {aeo ? (<details className="mt-8 max-w-xl"><summary className="cursor-pointer text-sm font-semibold min-h-[44px] flex items-center">{aeo.title}</summary><p className="text-sm md:text-base leading-relaxed psa-grading-aeo-answer pb-2" style={{color:'var(--ink-70)'}}>{renderGuideParagraph(aeo.answer)}</p></details>) : null}
    </header>
  );

  return (
    <section
      id="how-to"
      className={`how-to-scroll-section scroll-chapter !border-t-0${scrollLinked ? '' : ' how-to-scroll-section--static'}`}
      aria-labelledby="how-to-title"
      style={{
        ['--how-to-scene-count' as string]: PSA_HOW_TO_SCENES.length,
        ['--how-to-rail-progress' as string]: '0',
      }}
    >
      <div className="how-to-scroll-section__hero-band bg-surface-bg border-b border-border-default">
        <div className="container-custom">{heroBlock}</div>
      </div>

      <div id="process"><PsaLogisticsFlow /></div>
    </section>
  );
}
