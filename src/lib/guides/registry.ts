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
import pokemonESeriesCenteringEn from './content/en/pokemon-e-series-centering';
import psa2026PolicyTimelineEn from './content/en/psa-2026-policy-timeline';
import psaHkSubmissionCenterVsProxyEn from './content/en/psa-hk-submission-center-vs-proxy';
import whichCardsWorthPsaGradingEn from './content/en/which-cards-worth-psa-grading';
import psaVsCgcVsBgsEn from './content/en/psa-vs-cgc-vs-bgs';
import storingSlabsHkHumidityEn from './content/en/storing-slabs-hong-kong-humidity';
import onePiecePsaChecklistEn from './content/en/one-piece-psa-grading-checklist';
import photographSlabsEn from './content/en/photograph-graded-slabs-for-listings';
import psa9Vs10En from './content/en/psa-9-vs-psa-10-price-gap';
import rawVsGradedEn from './content/en/raw-vs-graded-cards';
import packCardsEn from './content/en/how-to-pack-cards-for-grading';
import sleevesToploadersEn from './content/en/card-sleeves-and-toploaders-guide';
import uvFadingEn from './content/en/uv-light-card-fading-guide';
import displayHomeEn from './content/en/displaying-slabs-at-home-safely';
import pokemonCenteringEn from './content/en/pokemon-card-centering-guide';
import christmasGiftsEn from './content/en/christmas-gifts-for-graded-card-collectors';
import jpVsEnPokemonEn from './content/en/japanese-vs-english-pokemon-cards-grading';
import megaHyperRareGoldEn from './content/en/mega-hyper-rare-gold-card-deterioration';
import onePieceRarityEn from './content/en/one-piece-card-rarity-guide';
import resealedPacksEn from './content/en/how-to-spot-resealed-packs';
import sportsVsTcgEn from './content/en/grading-sports-cards-vs-tcg';
import psaProcessEn from './content/en/what-happens-during-psa-grading';
import psaTurnaroundEn from './content/en/how-long-psa-grading-takes';
import insuranceStorageEn from './content/en/insurance-storage-high-value-slabs';
import sellingGradedHkEn from './content/en/selling-graded-cards-hong-kong';
import buyingRawOnlineEn from './content/en/buying-raw-cards-online';
import cardConditionTermsEn from './content/en/card-condition-terms-explained';
import surfaceScratchesEn from './content/en/surface-scratches-on-slabs';
import magneticVsScrewDownEn from './content/en/magnetic-vs-screw-down-cases';
import cardThickness35ptEn from './content/en/card-thickness-35pt-vs-thicker-cases';
import protectingAutographPatchEn from './content/en/protecting-autograph-and-patch-cards';
import vintageCardsGradingEn from './content/en/vintage-cards-grading-checks';
import modernChaseTimingEn from './content/en/modern-chase-cards-grading-timing';
import psaLabelCertEn from './content/en/how-to-read-psa-label-cert-number';
import crossGradingEn from './content/en/cross-grading-between-companies';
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
import pokemonESeriesCenteringZh from './content/zh/pokemon-e-series-centering';
import psa2026PolicyTimelineZh from './content/zh/psa-2026-policy-timeline';
import psaHkSubmissionCenterVsProxyZh from './content/zh/psa-hk-submission-center-vs-proxy';
import whichCardsWorthPsaGradingZh from './content/zh/which-cards-worth-psa-grading';

import psaVsCgcVsBgsZh from './content/zh/psa-vs-cgc-vs-bgs';
import storingSlabsHkHumidityZh from './content/zh/storing-slabs-hong-kong-humidity';
import onePiecePsaChecklistZh from './content/zh/one-piece-psa-grading-checklist';
import photographSlabsZh from './content/zh/photograph-graded-slabs-for-listings';
import psa9Vs10Zh from './content/zh/psa-9-vs-psa-10-price-gap';
import rawVsGradedZh from './content/zh/raw-vs-graded-cards';
import packCardsZh from './content/zh/how-to-pack-cards-for-grading';
import sleevesToploadersZh from './content/zh/card-sleeves-and-toploaders-guide';
import uvFadingZh from './content/zh/uv-light-card-fading-guide';
import displayHomeZh from './content/zh/displaying-slabs-at-home-safely';
import pokemonCenteringZh from './content/zh/pokemon-card-centering-guide';
import christmasGiftsZh from './content/zh/christmas-gifts-for-graded-card-collectors';
import jpVsEnPokemonZh from './content/zh/japanese-vs-english-pokemon-cards-grading';
import megaHyperRareGoldZh from './content/zh/mega-hyper-rare-gold-card-deterioration';
import onePieceRarityZh from './content/zh/one-piece-card-rarity-guide';
import resealedPacksZh from './content/zh/how-to-spot-resealed-packs';
import sportsVsTcgZh from './content/zh/grading-sports-cards-vs-tcg';
import psaProcessZh from './content/zh/what-happens-during-psa-grading';
import psaTurnaroundZh from './content/zh/how-long-psa-grading-takes';
import insuranceStorageZh from './content/zh/insurance-storage-high-value-slabs';
import sellingGradedHkZh from './content/zh/selling-graded-cards-hong-kong';
import buyingRawOnlineZh from './content/zh/buying-raw-cards-online';
import cardConditionTermsZh from './content/zh/card-condition-terms-explained';
import surfaceScratchesZh from './content/zh/surface-scratches-on-slabs';
import magneticVsScrewDownZh from './content/zh/magnetic-vs-screw-down-cases';
import cardThickness35ptZh from './content/zh/card-thickness-35pt-vs-thicker-cases';
import protectingAutographPatchZh from './content/zh/protecting-autograph-and-patch-cards';
import vintageCardsGradingZh from './content/zh/vintage-cards-grading-checks';
import modernChaseTimingZh from './content/zh/modern-chase-cards-grading-timing';
import psaLabelCertZh from './content/zh/how-to-read-psa-label-cert-number';
import crossGradingZh from './content/zh/cross-grading-between-companies';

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
  'psa-vs-cgc-vs-bgs',
  'storing-slabs-hong-kong-humidity',
  'one-piece-psa-grading-checklist',
  'photograph-graded-slabs-for-listings',
  'psa-9-vs-psa-10-price-gap',
  'raw-vs-graded-cards',
  'how-to-pack-cards-for-grading',
  'card-sleeves-and-toploaders-guide',
  'uv-light-card-fading-guide',
  'displaying-slabs-at-home-safely',
  'pokemon-card-centering-guide',
  'christmas-gifts-for-graded-card-collectors',
  'japanese-vs-english-pokemon-cards-grading',
  'mega-hyper-rare-gold-card-deterioration',
  'one-piece-card-rarity-guide',
  'how-to-spot-resealed-packs',
  'grading-sports-cards-vs-tcg',
  'what-happens-during-psa-grading',
  'how-long-psa-grading-takes',
  'insurance-storage-high-value-slabs',
  'selling-graded-cards-hong-kong',
  'buying-raw-cards-online',
  'card-condition-terms-explained',
  'surface-scratches-on-slabs',
  'magnetic-vs-screw-down-cases',
  'card-thickness-35pt-vs-thicker-cases',
  'protecting-autograph-and-patch-cards',
  'vintage-cards-grading-checks',
  'modern-chase-cards-grading-timing',
  'how-to-read-psa-label-cert-number',
  'cross-grading-between-companies',
] as const;

export type GuideSlug = (typeof GUIDE_SLUGS)[number];

export function getIndexableGuideSlugs(): GuideSlug[] {
  return [...GUIDE_SLUGS];
}

export const GUIDE_REGISTRY: GuideRegistryEntry[] = [
  { slug: 'choose-35pt-slab-protector', published: '2026-06-07', updated: '2026-07-12' },
  { slug: 'uv-protection-graded-cards', published: '2026-06-07', updated: '2026-10-01' },
  { slug: 'psa-10-centering-requirements', published: '2026-06-07', updated: '2026-07-12' },
  { slug: 'pokemon-e-series-centering', published: '2026-10-13', updated: '2026-10-13' },
  { slug: 'grade-or-protect-first', published: '2026-06-07', updated: '2026-12-21' },
  { slug: 'identify-fake-psa-slabs', published: '2026-06-08', updated: '2026-07-12' },
  { slug: 'display-graded-cards', published: '2026-06-09', updated: '2026-07-12' },
  { slug: 'psa-reholder-guide', published: '2026-08-09', updated: '2026-10-05' },
  { slug: 'psa-review-vs-crack', published: '2026-08-09', updated: '2026-10-01' },
  { slug: 'psa-grading-standards', published: '2026-06-18', updated: '2026-07-12' },
  { slug: 'hong-kong-tcg-grading-guide', published: '2026-07-13', updated: '2026-12-21' },
  { slug: 'psa-2026-policy-timeline', published: '2026-10-29', updated: '2026-12-21' },
  { slug: 'psa-hk-submission-center-vs-proxy', published: '2026-12-02', updated: '2026-12-02' },
  { slug: 'which-cards-worth-psa-grading', published: '2026-12-02', updated: '2026-12-02' },
  { slug: 'psa-vs-cgc-vs-bgs', published: '2026-12-13', updated: '2026-12-13' },
  { slug: 'storing-slabs-hong-kong-humidity', published: '2026-12-13', updated: '2026-12-13' },
  { slug: 'one-piece-psa-grading-checklist', published: '2026-12-13', updated: '2026-12-13' },
  { slug: 'photograph-graded-slabs-for-listings', published: '2026-12-13', updated: '2026-12-13' },
  { slug: 'psa-9-vs-psa-10-price-gap', published: '2026-12-13', updated: '2026-12-13' },
  { slug: 'raw-vs-graded-cards', published: '2026-12-14', updated: '2026-12-14' },
  { slug: 'how-to-pack-cards-for-grading', published: '2026-12-14', updated: '2026-12-14' },
  { slug: 'card-sleeves-and-toploaders-guide', published: '2026-12-15', updated: '2026-12-15' },
  { slug: 'uv-light-card-fading-guide', published: '2026-12-15', updated: '2026-12-15' },
  { slug: 'displaying-slabs-at-home-safely', published: '2026-12-16', updated: '2026-12-16' },
  { slug: 'pokemon-card-centering-guide', published: '2026-12-16', updated: '2026-12-16' },
  { slug: 'christmas-gifts-for-graded-card-collectors', published: '2026-12-17', updated: '2026-12-17' },
  { slug: 'japanese-vs-english-pokemon-cards-grading', published: '2026-12-17', updated: '2026-12-17' },
  { slug: 'mega-hyper-rare-gold-card-deterioration', published: '2026-12-18', updated: '2026-12-18' },
  { slug: 'one-piece-card-rarity-guide', published: '2026-12-18', updated: '2026-12-18' },
  { slug: 'how-to-spot-resealed-packs', published: '2026-12-19', updated: '2026-12-19' },
  { slug: 'grading-sports-cards-vs-tcg', published: '2026-12-19', updated: '2026-12-19' },
  { slug: 'what-happens-during-psa-grading', published: '2026-12-20', updated: '2026-12-20' },
  { slug: 'how-long-psa-grading-takes', published: '2026-12-20', updated: '2026-12-20' },
  { slug: 'insurance-storage-high-value-slabs', published: '2026-12-21', updated: '2026-12-21' },
  { slug: 'selling-graded-cards-hong-kong', published: '2026-12-21', updated: '2026-12-21' },
  { slug: 'buying-raw-cards-online', published: '2026-12-22', updated: '2026-12-22' },
  { slug: 'card-condition-terms-explained', published: '2026-12-22', updated: '2026-12-22' },
  { slug: 'surface-scratches-on-slabs', published: '2026-12-23', updated: '2026-12-23' },
  { slug: 'magnetic-vs-screw-down-cases', published: '2026-12-23', updated: '2026-12-23' },
  { slug: 'card-thickness-35pt-vs-thicker-cases', published: '2026-12-24', updated: '2026-12-24' },
  { slug: 'protecting-autograph-and-patch-cards', published: '2026-12-24', updated: '2026-12-24' },
  { slug: 'vintage-cards-grading-checks', published: '2026-12-25', updated: '2026-12-25' },
  { slug: 'modern-chase-cards-grading-timing', published: '2026-12-25', updated: '2026-12-25' },
  { slug: 'how-to-read-psa-label-cert-number', published: '2026-12-26', updated: '2026-12-26' },
  { slug: 'cross-grading-between-companies', published: '2026-12-26', updated: '2026-12-26' },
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
    'psa-vs-cgc-vs-bgs': psaVsCgcVsBgsEn,
    'storing-slabs-hong-kong-humidity': storingSlabsHkHumidityEn,
    'one-piece-psa-grading-checklist': onePiecePsaChecklistEn,
    'photograph-graded-slabs-for-listings': photographSlabsEn,
    'psa-9-vs-psa-10-price-gap': psa9Vs10En,
    'raw-vs-graded-cards': rawVsGradedEn,
    'how-to-pack-cards-for-grading': packCardsEn,
    'card-sleeves-and-toploaders-guide': sleevesToploadersEn,
    'uv-light-card-fading-guide': uvFadingEn,
    'displaying-slabs-at-home-safely': displayHomeEn,
    'pokemon-card-centering-guide': pokemonCenteringEn,
    'christmas-gifts-for-graded-card-collectors': christmasGiftsEn,
    'japanese-vs-english-pokemon-cards-grading': jpVsEnPokemonEn,
    'mega-hyper-rare-gold-card-deterioration': megaHyperRareGoldEn,
    'one-piece-card-rarity-guide': onePieceRarityEn,
    'how-to-spot-resealed-packs': resealedPacksEn,
    'grading-sports-cards-vs-tcg': sportsVsTcgEn,
    'what-happens-during-psa-grading': psaProcessEn,
    'how-long-psa-grading-takes': psaTurnaroundEn,
    'insurance-storage-high-value-slabs': insuranceStorageEn,
    'selling-graded-cards-hong-kong': sellingGradedHkEn,
    'buying-raw-cards-online': buyingRawOnlineEn,
    'card-condition-terms-explained': cardConditionTermsEn,
    'surface-scratches-on-slabs': surfaceScratchesEn,
    'magnetic-vs-screw-down-cases': magneticVsScrewDownEn,
    'card-thickness-35pt-vs-thicker-cases': cardThickness35ptEn,
    'protecting-autograph-and-patch-cards': protectingAutographPatchEn,
    'vintage-cards-grading-checks': vintageCardsGradingEn,
    'modern-chase-cards-grading-timing': modernChaseTimingEn,
    'how-to-read-psa-label-cert-number': psaLabelCertEn,
    'cross-grading-between-companies': crossGradingEn,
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
    'psa-vs-cgc-vs-bgs': psaVsCgcVsBgsZh,
    'storing-slabs-hong-kong-humidity': storingSlabsHkHumidityZh,
    'one-piece-psa-grading-checklist': onePiecePsaChecklistZh,
    'photograph-graded-slabs-for-listings': photographSlabsZh,
    'psa-9-vs-psa-10-price-gap': psa9Vs10Zh,
    'raw-vs-graded-cards': rawVsGradedZh,
    'how-to-pack-cards-for-grading': packCardsZh,
    'card-sleeves-and-toploaders-guide': sleevesToploadersZh,
    'uv-light-card-fading-guide': uvFadingZh,
    'displaying-slabs-at-home-safely': displayHomeZh,
    'pokemon-card-centering-guide': pokemonCenteringZh,
    'christmas-gifts-for-graded-card-collectors': christmasGiftsZh,
    'japanese-vs-english-pokemon-cards-grading': jpVsEnPokemonZh,
    'mega-hyper-rare-gold-card-deterioration': megaHyperRareGoldZh,
    'one-piece-card-rarity-guide': onePieceRarityZh,
    'how-to-spot-resealed-packs': resealedPacksZh,
    'grading-sports-cards-vs-tcg': sportsVsTcgZh,
    'what-happens-during-psa-grading': psaProcessZh,
    'how-long-psa-grading-takes': psaTurnaroundZh,
    'insurance-storage-high-value-slabs': insuranceStorageZh,
    'selling-graded-cards-hong-kong': sellingGradedHkZh,
    'buying-raw-cards-online': buyingRawOnlineZh,
    'card-condition-terms-explained': cardConditionTermsZh,
    'surface-scratches-on-slabs': surfaceScratchesZh,
    'magnetic-vs-screw-down-cases': magneticVsScrewDownZh,
    'card-thickness-35pt-vs-thicker-cases': cardThickness35ptZh,
    'protecting-autograph-and-patch-cards': protectingAutographPatchZh,
    'vintage-cards-grading-checks': vintageCardsGradingZh,
    'modern-chase-cards-grading-timing': modernChaseTimingZh,
    'how-to-read-psa-label-cert-number': psaLabelCertZh,
    'cross-grading-between-companies': crossGradingZh,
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
