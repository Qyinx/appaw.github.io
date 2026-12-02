import type { GuideContent, GuideLocale, GuideRegistryEntry } from './types';
import choose35ptEn from './content/en/choose-35pt-slab-protector';
import uvProtectionEn from './content/en/uv-protection-graded-cards';
import psa10CenteringEn from './content/en/psa-10-centering-requirements';
import gradeOrProtectEn from './content/en/grade-or-protect-first';
import identifyFakePsaEn from './content/en/identify-fake-psa-slabs';
import displayGradedEn from './content/en/display-graded-cards';
import psaReholderGuideEn from './content/en/psa-reholder-guide';
import psaReviewVsCrackEn from './content/en/psa-review-vs-crack';
import psaGradingStandardsEn from './content/en/psa-grading-standards';
import hongKongTcgGradingEn from './content/en/hong-kong-tcg-grading-guide';
import snkrBuybackEn from './content/en/psa-market-buyback-snkr';
import pokemonESeriesCenteringEn from './content/en/pokemon-e-series-centering';
import psa2026PolicyTimelineEn from './content/en/psa-2026-policy-timeline';
import psaHkSubmissionCenterVsProxyEn from './content/en/psa-hk-submission-center-vs-proxy';
import whichCardsWorthPsaGradingEn from './content/en/which-cards-worth-psa-grading';
import choose35ptZh from './content/zh/choose-35pt-slab-protector';
import uvProtectionZh from './content/zh/uv-protection-graded-cards';
import psa10CenteringZh from './content/zh/psa-10-centering-requirements';
import gradeOrProtectZh from './content/zh/grade-or-protect-first';
import identifyFakePsaZh from './content/zh/identify-fake-psa-slabs';
import displayGradedZh from './content/zh/display-graded-cards';
import psaReholderGuideZh from './content/zh/psa-reholder-guide';
import psaReviewVsCrackZh from './content/zh/psa-review-vs-crack';
import psaGradingStandardsZh from './content/zh/psa-grading-standards';
import hongKongTcgGradingZh from './content/zh/hong-kong-tcg-grading-guide';
import snkrBuybackZh from './content/zh/psa-market-buyback-snkr';
import pokemonESeriesCenteringZh from './content/zh/pokemon-e-series-centering';
import psa2026PolicyTimelineZh from './content/zh/psa-2026-policy-timeline';
import psaHkSubmissionCenterVsProxyZh from './content/zh/psa-hk-submission-center-vs-proxy';
import whichCardsWorthPsaGradingZh from './content/zh/which-cards-worth-psa-grading';

export const GUIDE_SLUGS = [
  'choose-35pt-slab-protector',
  'uv-protection-graded-cards',
  'psa-10-centering-requirements',
  'pokemon-e-series-centering',
  'grade-or-protect-first',
  'identify-fake-psa-slabs',
  'display-graded-cards',
  'psa-reholder-guide',
  'psa-review-vs-crack',
  'psa-grading-standards',
  'hong-kong-tcg-grading-guide',
  'psa-2026-policy-timeline',
  'psa-hk-submission-center-vs-proxy',
  'which-cards-worth-psa-grading',
  'psa-market-buyback-snkr',
] as const;

export type GuideSlug = (typeof GUIDE_SLUGS)[number];

/**
 * Routed and hreflang'd, but omitted from sitemap.xml, the guides index,
 * and llms.txt while the page stays noindex.
 */
export const NOINDEX_GUIDE_SLUGS = ['psa-market-buyback-snkr'] as const satisfies readonly GuideSlug[];

export function isNoindexGuideSlug(slug: string): boolean {
  return (NOINDEX_GUIDE_SLUGS as readonly string[]).includes(slug);
}

export function getIndexableGuideSlugs(): GuideSlug[] {
  return GUIDE_SLUGS.filter((slug) => !isNoindexGuideSlug(slug));
}

export const GUIDE_REGISTRY: GuideRegistryEntry[] = [
  { slug: 'choose-35pt-slab-protector', published: '2026-06-07', updated: '2026-07-12' },
  { slug: 'uv-protection-graded-cards', published: '2026-06-07', updated: '2026-10-01' },
  { slug: 'psa-10-centering-requirements', published: '2026-06-07', updated: '2026-07-12' },
  { slug: 'pokemon-e-series-centering', published: '2026-10-13', updated: '2026-10-13' },
  { slug: 'grade-or-protect-first', published: '2026-06-07', updated: '2026-07-13' },
  { slug: 'identify-fake-psa-slabs', published: '2026-06-08', updated: '2026-07-12' },
  { slug: 'display-graded-cards', published: '2026-06-09', updated: '2026-07-12' },
  { slug: 'psa-reholder-guide', published: '2026-08-09', updated: '2026-10-05' },
  { slug: 'psa-review-vs-crack', published: '2026-08-09', updated: '2026-10-01' },
  { slug: 'psa-grading-standards', published: '2026-06-18', updated: '2026-07-12' },
  { slug: 'hong-kong-tcg-grading-guide', published: '2026-07-13', updated: '2026-07-14' },
  { slug: 'psa-2026-policy-timeline', published: '2026-10-29', updated: '2026-10-29' },
  { slug: 'psa-hk-submission-center-vs-proxy', published: '2026-12-02', updated: '2026-12-02' },
  { slug: 'which-cards-worth-psa-grading', published: '2026-12-02', updated: '2026-12-02' },
  { slug: 'psa-market-buyback-snkr', published: '2026-10-09', updated: '2026-10-10' },
];

const CONTENT: Record<GuideLocale, Record<GuideSlug, GuideContent>> = {
  en: {
    'choose-35pt-slab-protector': choose35ptEn,
    'uv-protection-graded-cards': uvProtectionEn,
    'psa-10-centering-requirements': psa10CenteringEn,
    'pokemon-e-series-centering': pokemonESeriesCenteringEn,
    'grade-or-protect-first': gradeOrProtectEn,
    'identify-fake-psa-slabs': identifyFakePsaEn,
    'display-graded-cards': displayGradedEn,
    'psa-reholder-guide': psaReholderGuideEn,
    'psa-review-vs-crack': psaReviewVsCrackEn,
    'psa-grading-standards': psaGradingStandardsEn,
    'hong-kong-tcg-grading-guide': hongKongTcgGradingEn,
    'psa-2026-policy-timeline': psa2026PolicyTimelineEn,
    'psa-hk-submission-center-vs-proxy': psaHkSubmissionCenterVsProxyEn,
    'which-cards-worth-psa-grading': whichCardsWorthPsaGradingEn,
    'psa-market-buyback-snkr': snkrBuybackEn,
  },
  zh: {
    'choose-35pt-slab-protector': choose35ptZh,
    'uv-protection-graded-cards': uvProtectionZh,
    'psa-10-centering-requirements': psa10CenteringZh,
    'pokemon-e-series-centering': pokemonESeriesCenteringZh,
    'grade-or-protect-first': gradeOrProtectZh,
    'identify-fake-psa-slabs': identifyFakePsaZh,
    'display-graded-cards': displayGradedZh,
    'psa-reholder-guide': psaReholderGuideZh,
    'psa-review-vs-crack': psaReviewVsCrackZh,
    'psa-grading-standards': psaGradingStandardsZh,
    'hong-kong-tcg-grading-guide': hongKongTcgGradingZh,
    'psa-2026-policy-timeline': psa2026PolicyTimelineZh,
    'psa-hk-submission-center-vs-proxy': psaHkSubmissionCenterVsProxyZh,
    'which-cards-worth-psa-grading': whichCardsWorthPsaGradingZh,
    'psa-market-buyback-snkr': snkrBuybackZh,
  },
};

export function isGuideSlug(slug: string): slug is GuideSlug {
  return (GUIDE_SLUGS as readonly string[]).includes(slug);
}

export function getGuideContent(slug: GuideSlug, locale: GuideLocale): GuideContent {
  return CONTENT[locale][slug];
}

export function getAllGuides(locale: GuideLocale): GuideContent[] {
  return getIndexableGuideSlugs().map((slug) => CONTENT[locale][slug]);
}

export function getRelatedGuides(slug: GuideSlug, locale: GuideLocale): GuideContent[] {
  const current = CONTENT[locale][slug];
  return current.relatedSlugs
    .filter(isGuideSlug)
    .map((related) => CONTENT[locale][related]);
}
