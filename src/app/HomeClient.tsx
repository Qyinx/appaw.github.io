'use client';

import { ArrowRight, Eye, Lock, Shield } from 'iconoir-react';
import React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import LocalLink from '@/components/LocalLink';

import { useLanguage } from '@/context/LanguageContext';
import ShopNowButton from '@/components/ui/ShopNowButton';
import HomeHero from '@/components/home/HomeExhibit';
import Reveal from '@/components/ui/Reveal';
import { useRevealOnScroll } from '@/hooks/useRevealOnScroll';
import trackEvent from '@/lib/analytics';
import { getImagePath } from '@/lib/utils';

const RetailPartners = dynamic(() => import('@/components/RetailPartners'), {
  ssr: true,
  loading: () => null,
});

export default function HomeClient() {
  const { t } = useLanguage();
  const servicesReveal = useRevealOnScroll<HTMLElement>();
  const featuresReveal = useRevealOnScroll<HTMLElement>();
  const specsReveal = useRevealOnScroll<HTMLElement>();
  const ctaReveal = useRevealOnScroll<HTMLElement>();

  const handleShopClick = () => {
    trackEvent('cta_click', { category: 'homepage', action: 'shop_protectors', label: 'hero_shop_protectors' });
  };

  const handleCollectionClick = () => {
    trackEvent('cta_click', { category: 'homepage', action: 'view_collection', label: 'hero_view_collection' });
  };

  const handleCenteringClick = () => {
    trackEvent('cta_click', { category: 'homepage', action: 'analyze_centering', label: 'hero_analyze_centering' });
  };

  const handlePsaGradingClick = () => {
    trackEvent('cta_click', { category: 'homepage', action: 'psa_grading', label: 'homepage_psa_grading' });
  };

  const services = [
    {
      href: '/products/psa-protectors',
      onClick: handleShopClick,
      badge: t.home.services.protector.badge,
      title: t.business.cardProtector.title,
      description: t.home.services.protector.subtitle,
      cta: t.home.services.protector.cta,
    },
    {
      href: '/collection',
      onClick: handleCollectionClick,
      badge: t.home.services.collection.badge,
      title: t.home.services.collection.title,
      description: t.home.services.collection.description,
      cta: t.home.services.collection.cta,
    },
    {
      href: '/tools/card-centering',
      onClick: handleCenteringClick,
      badge: t.home.services.centering.badge,
      title: t.home.services.centering.title,
      description: t.home.services.centering.description,
      cta: t.home.services.centering.cta,
    },
  ];

  const featureSideCards = [
    { icon: Eye, ...t.home.features.trust },
    { icon: Lock, ...t.home.features.support },
  ];

  const specTiles = [
    {
      key: 'compatibility',
      label: t.home.specs.rows.compatibility,
      value: t.home.specs.rows.compatibilityValue,
      hint: t.home.specs.tiles.compatibility.hint,
    },
    {
      key: 'material',
      label: t.home.specs.rows.material,
      value: t.home.specs.rows.materialValue,
      hint: t.home.specs.tiles.material.hint,
    },
    {
      key: 'uvProtection',
      label: t.home.specs.rows.uvProtection,
      value: t.home.specs.rows.uvProtectionValue,
      hint: t.home.specs.tiles.uvProtection.hint,
    },
    {
      key: 'origin',
      label: t.home.specs.rows.origin,
      value: t.home.specs.rows.originValue,
      hint: t.home.specs.tiles.origin.hint,
    },
  ] as const;

  return (
    <div className="flex flex-col bg-surface-bg">
      <HomeHero
        onShopClick={handleShopClick}
        onCollectionClick={handleCollectionClick}
        onCenteringClick={handleCenteringClick}
      />

      <section ref={servicesReveal.ref} className="section-padding border-b border-border-default bg-surface-bg scroll-mt-20">
        <div className="container-custom">
          <Reveal visible={servicesReveal.visible} dir="up" className="mb-10 md:mb-14 max-w-2xl">
            <p className="section-label mb-4">{t.home.services.badge}</p>
            <h2 className="text-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold text-text-primary text-balance tracking-tight">
              {t.home.services.title}
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-0 border-t border-border-default">
            {services.map((service, i) => (
              <Reveal
                key={service.href}
                visible={servicesReveal.visible}
                dir="up"
                delay={i * 60}
                className="h-full"
              >
                <LocalLink
                  href={service.href}
                  onClick={service.onClick}
                  className="gallery-tile group flex h-full flex-col border-b border-border-default md:border-b-0 md:border-r md:last:border-r-0 py-8 md:py-10 md:px-8 px-0 transition-colors duration-300 hover:bg-surface-raised/60"
                >
                  <span className="mb-5 inline-block self-start font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-text-muted">
                    {service.badge}
                  </span>
                  <h3 className="mb-3 font-display text-xl font-bold tracking-tight text-text-primary">
                    {service.title}
                  </h3>
                  <p className="mb-8 flex-1 text-[0.9375rem] leading-relaxed text-text-secondary">
                    {service.description}
                  </p>
                  <span className="text-link text-sm font-semibold">
                    {service.cta}
                    <ArrowRight className="text-link__arrow h-4 w-4" aria-hidden="true" />
                  </span>
                </LocalLink>
              </Reveal>
            ))}
          </div>

          <Reveal visible={servicesReveal.visible} dir="up" delay={80} className="mt-10">
            <LocalLink
              href="/business/psa-grading"
              onClick={handlePsaGradingClick}
              className="gallery-tile group flex flex-col gap-6 border border-border-default px-6 py-8 transition-colors duration-300 hover:bg-surface-raised/60 md:flex-row md:items-center md:justify-between md:px-10"
            >
              <div className="max-w-xl">
                <span className="mb-3 inline-block font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-text-muted">
                  {t.home.services.psaGrading.badge}
                </span>
                <h3 className="mb-2 font-display text-xl font-bold tracking-tight text-text-primary md:text-2xl">
                  {t.home.services.psaGrading.title}
                </h3>
                <p className="text-[0.9375rem] leading-relaxed text-text-secondary">
                  {t.home.services.psaGrading.description}
                </p>
              </div>
              <span className="text-link shrink-0 text-sm font-semibold">
                {t.home.services.psaGrading.cta}
                <ArrowRight className="text-link__arrow h-4 w-4" aria-hidden="true" />
              </span>
            </LocalLink>
          </Reveal>

          <Reveal visible={servicesReveal.visible} dir="up" delay={140} className="mt-8">
            <LocalLink href="/guides" className="text-link text-sm text-text-secondary">
              <span>{t.home.services.guidesLink}</span>
              <span className="font-semibold">{t.home.services.guidesCta}</span>
              <ArrowRight className="text-link__arrow h-4 w-4" aria-hidden="true" />
            </LocalLink>
          </Reveal>
        </div>
      </section>

      <section
        ref={featuresReveal.ref}
        className="section-padding section-band-inverse border-b border-transparent"
      >
        <div className="container-custom">
          <Reveal visible={featuresReveal.visible} dir="up" className="mb-10 max-w-[65ch]">
            <h2 className="mb-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-tight text-balance text-text-on-inverse">
              {t.home.features.title}
            </h2>
            <p className="leading-relaxed text-text-on-inverse/75">{t.home.features.subtitle}</p>
          </Reveal>

          <div className="grid grid-cols-1 gap-px bg-white/10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Reveal
              visible={featuresReveal.visible}
              dir="up"
              className="gallery-tile relative min-h-[280px] overflow-hidden bg-surface-inverse md:min-h-[380px]"
            >
              <div className="relative z-[1] flex h-full flex-col p-6 md:p-10">
                <div className="mb-6 flex h-10 w-10 items-center justify-center border border-white/20">
                  <Shield className="h-4 w-4 text-text-on-inverse" aria-hidden="true" />
                </div>
                <h3 className="mb-3 max-w-[24ch] font-display text-xl font-bold tracking-tight text-text-on-inverse">
                  {t.home.features.quality.title}
                </h3>
                <p className="max-w-[42ch] flex-1 text-sm leading-relaxed text-text-on-inverse/75">
                  {t.home.features.quality.description}
                </p>
              </div>
              <div className="gallery-tile__media pointer-events-none absolute inset-y-0 right-0 w-[42%] max-w-[240px] opacity-90">
                <Image
                  src={getImagePath('/images/describe/color/color-gold.png')}
                  alt={t.business.cardProtector.title}
                  fill
                  className="object-contain object-right p-4"
                  sizes="240px"
                />
              </div>
            </Reveal>

            <div className="grid grid-rows-2 gap-px bg-white/10">
              {featureSideCards.map(({ icon: Icon, title, description }, i) => (
                <Reveal
                  key={title}
                  visible={featuresReveal.visible}
                  dir="up"
                  delay={(i + 1) * 60}
                  className="flex flex-col bg-surface-inverse p-6 md:p-8"
                >
                  <div className="mb-5 flex h-10 w-10 items-center justify-center border border-white/20">
                    <Icon className="h-4 w-4 text-text-on-inverse" aria-hidden="true" />
                  </div>
                  <h3 className="mb-3 font-display text-lg font-bold tracking-tight text-text-on-inverse">{title}</h3>
                  <p className="text-sm leading-relaxed text-text-on-inverse/75">{description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section ref={specsReveal.ref} className="section-padding border-b border-border-default bg-surface-bg">
        <div className="container-custom max-w-4xl">
          <Reveal visible={specsReveal.visible} dir="up" className="mb-12 max-w-[65ch]">
            <h2 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-tight text-text-primary text-balance">
              {t.home.specs.title}
            </h2>
          </Reveal>

          <div className="grid gap-0 border-t border-border-default sm:grid-cols-2">
            {specTiles.map(({ key, label, value, hint }, i) => (
              <Reveal
                key={key}
                visible={specsReveal.visible}
                dir="up"
                delay={i * 60}
                className="border-b border-border-default p-6 sm:odd:border-r md:p-8"
              >
                <p className="mb-3 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-text-muted">{label}</p>
                <p className="mb-2 font-display text-lg font-bold tracking-tight text-text-primary text-balance md:text-xl">{value}</p>
                <p className="text-sm leading-relaxed text-text-secondary">{hint}</p>
              </Reveal>
            ))}
          </div>

          <Reveal visible={specsReveal.visible} dir="up" delay={140} className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <ShopNowButton
              label={t.home.specs.cta}
              shopOptions={t.shopOptions}
              whatsappMessage={t.business.cardProtector.whatsappOrder}
              buttonClassName="btn btn-primary"
              magnetic
              onClick={handleShopClick}
            />
            <LocalLink
              href="/products/psa-protectors"
              onClick={handleShopClick}
              className="text-link text-sm font-semibold"
            >
              {t.home.specs.fullSpecsCta}
              <ArrowRight className="text-link__arrow h-4 w-4" aria-hidden="true" />
            </LocalLink>
          </Reveal>
        </div>
      </section>

      <RetailPartners />

      <section ref={ctaReveal.ref} className="section-padding border-t border-border-default bg-surface-raised">
        <Reveal visible={ctaReveal.visible} dir="up" className="container-custom mx-auto max-w-2xl text-center">
          <h2 className="mb-4 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-tight text-text-primary text-balance">
            {t.home.cta.title}
          </h2>
          <p className="mx-auto mb-10 max-w-[65ch] text-lg leading-relaxed text-text-secondary">{t.home.cta.description}</p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ShopNowButton
              label={t.home.cta.button}
              shopOptions={t.shopOptions}
              whatsappMessage={t.business.cardProtector.whatsappOrder}
              buttonClassName="btn btn-primary"
              chevronSize="w-4 h-4"
              magnetic
            />
            <LocalLink href="/business/psa-grading" onClick={handlePsaGradingClick} className="btn btn-secondary">
              {t.home.services.psaGrading.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LocalLink>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
