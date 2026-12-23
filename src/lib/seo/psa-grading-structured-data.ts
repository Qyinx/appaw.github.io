import { flattenPsaFaqItems } from '@/lib/grading/psa-faq-types';
import { PSA_DROP_OFF_SECTION_HREF } from '@/lib/grading/psa-booking';
import { en, zh } from '@/i18n';
import { GRADING_SERVICE_PLAN_LABELS } from '@/lib/grading/reference-code';
import { getActivePsaPricingSchedule, getPsaDisplayFee, getPsaPricingRows } from '@/lib/grading/psa-pricing';
import { PSA_GRADING_ADVISOR_SEO, PSA_GRADING_SEO } from '@/lib/product-names';
import { SITE_ORIGIN } from '@/lib/seo/brand';
import {
  breadcrumbJsonLd,
  faqJsonLd,
  howToJsonLd,
  serviceJsonLd,
  webApplicationJsonLd,
  webPageJsonLd,
} from '@/lib/seo';

export type PsaGradingLocale = 'en' | 'zh';

function siteRoot(locale: PsaGradingLocale): string {
  return locale === 'zh' ? `${SITE_ORIGIN}/zh` : SITE_ORIGIN;
}

function hubUrl(locale: PsaGradingLocale): string {
  return `${siteRoot(locale)}/business/psa-grading/`;
}

function trackUrl(locale: PsaGradingLocale): string {
  return `${siteRoot(locale)}/business/psa-grading/track/`;
}

function advisorUrl(locale: PsaGradingLocale): string {
  return `${siteRoot(locale)}/business/psa-grading/advisor/`;
}

export function buildPsaGradingHubStructuredData(locale: PsaGradingLocale) {
  const copy = locale === 'zh' ? zh.psaGradingPage : en.psaGradingPage;
  const seo = PSA_GRADING_SEO[locale];
  const url = hubUrl(locale);

  const service = serviceJsonLd({
    name: seo.h1Keyword,
    description: copy.hero.definition,
    url,
    dateModified: seo.lastUpdated,
    provider: { '@type': 'Organization', name: 'Appaw Store', url: SITE_ORIGIN },
    serviceType: locale === 'zh' ? '香港PSA評級代送鑑定' : 'Hong Kong PSA grading submission',
    areaServed: { '@type': 'City', name: 'Hong Kong' },
    offers: getPsaPricingRows(getActivePsaPricingSchedule()).filter((row) => row.feeHkd != null).flatMap((row) => {
      const listFee = row.feeHkd!;
      const urlHash = `${url}#pricing`;

      if (row.feeTiers && row.feeTiers.length > 0) {
        return row.feeTiers.map((tier) => {
          const rangeLabel =
            tier.maxCards == null
              ? locale === 'zh'
                ? '5 張或以上'
                : '5+ cards'
              : locale === 'zh'
                ? '1–4 張'
                : '1–4 cards';
          return {
            '@type': 'Offer' as const,
            name: `PSA ${GRADING_SERVICE_PLAN_LABELS[row.plan]} (${rangeLabel})`,
            price: String(tier.feeHkd),
            priceCurrency: 'HKD',
            url: urlHash,
            availability: 'https://schema.org/InStock',
          };
        });
      }

      const displayFee = getPsaDisplayFee(row);
      const hasDiscount =
        row.discountedFeeHkd != null &&
        row.discountedFeeHkd > 0 &&
        row.discountedFeeHkd < listFee;

      return [
        {
          '@type': 'Offer' as const,
          name: `PSA ${GRADING_SERVICE_PLAN_LABELS[row.plan]}`,
          price: String(displayFee),
          priceCurrency: 'HKD',
          url: urlHash,
          availability: 'https://schema.org/InStock',
          ...(hasDiscount
            ? {
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  price: String(listFee),
                  priceCurrency: 'HKD',
                  priceType: 'https://schema.org/ListPrice',
                },
              }
            : {}),
        },
      ];
    }),
    potentialAction: {
      '@type': 'Action',
      target: `${url}${PSA_DROP_OFF_SECTION_HREF}`,
      name: locale === 'zh' ? '前往 POKU 交卡' : 'Drop off at POKU',
    },
  });

  const breadcrumb = breadcrumbJsonLd([
    { position: 1, name: locale === 'zh' ? '首頁' : 'Home', item: `${siteRoot(locale)}/` },
    { position: 2, name: locale === 'zh' ? '服務' : 'Services', item: `${siteRoot(locale)}/business/` },
    { position: 3, name: seo.breadcrumb, item: url },
  ]);

  const howTo = howToJsonLd({
    name: copy.howTo.title,
    description: copy.howTo.subtitle,
    step: copy.howTo.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.title,
      text: step.body,
    })),
  });

  const faq = faqJsonLd(flattenPsaFaqItems(copy.faq.groups));

  const webPage = webPageJsonLd({
    name: seo.title,
    description: seo.description,
    url,
    dateModified: seo.lastUpdated,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.psa-grading-aeo-answer', '.guide-aeo-answer'],
    },
  });

  return [service, breadcrumb, howTo, faq, webPage];
}

export function buildPsaGradingTrackStructuredData(locale: PsaGradingLocale) {
  const seo = PSA_GRADING_SEO[locale];
  const url = trackUrl(locale);

  const webApp = webApplicationJsonLd({
    name: seo.webAppName,
    description: seo.trackDescription,
    url,
    applicationCategory: 'BusinessApplication',
    featureList: seo.featureList,
  });

  const breadcrumb = breadcrumbJsonLd([
    { position: 1, name: locale === 'zh' ? '首頁' : 'Home', item: `${siteRoot(locale)}/` },
    { position: 2, name: locale === 'zh' ? '服務' : 'Services', item: `${siteRoot(locale)}/business/` },
    { position: 3, name: seo.breadcrumb, item: hubUrl(locale) },
    { position: 4, name: seo.trackBreadcrumb, item: url },
  ]);

  const webPage = webPageJsonLd({
    name: seo.trackTitle,
    description: seo.trackDescription,
    url,
    dateModified: seo.lastUpdated,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.psa-grading-track-aeo-answer'],
    },
  });

  return [webApp, breadcrumb, webPage];
}

export function buildPsaGradingAdvisorStructuredData(locale: PsaGradingLocale) {
  const copy = locale === 'zh' ? zh.psaGradingPage : en.psaGradingPage;
  const seo = PSA_GRADING_ADVISOR_SEO[locale];
  const hubSeo = PSA_GRADING_SEO[locale];
  const url = advisorUrl(locale);

  const breadcrumb = breadcrumbJsonLd([
    { position: 1, name: locale === 'zh' ? '首頁' : 'Home', item: `${siteRoot(locale)}/` },
    { position: 2, name: locale === 'zh' ? '服務' : 'Services', item: `${siteRoot(locale)}/business/` },
    { position: 3, name: hubSeo.breadcrumb, item: hubUrl(locale) },
    { position: 4, name: seo.breadcrumb, item: url },
  ]);

  const webPage = webPageJsonLd({
    name: seo.title,
    description: seo.description,
    url,
    dateModified: seo.lastUpdated,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.psa-grading-aeo-answer'],
    },
  });

  const faq = faqJsonLd(
    flattenPsaFaqItems(copy.faq.groups.filter((group) => group.id === 'advisor')),
  );

  return [breadcrumb, webPage, faq];
}
