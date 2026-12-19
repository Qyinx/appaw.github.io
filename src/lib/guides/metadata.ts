import type { Metadata } from 'next';
import { withLocaleAlternates, zhRouteMetadata } from '@/lib/seo/locale-metadata';
import { getGuideContent, GUIDE_SLUGS, type GuideSlug } from './registry';
import type { GuideContent, GuideLocale } from './types';

const GUIDE_KEYWORDS: Partial<Record<GuideSlug, string[]>> = {
  'psa-grading-standards': [
    'PSA grading standards',
    'PSA 10 Gem Mint',
    'PSA qualifier',
    'PSA OC off-center',
    'PSA grade scale',
    'graded card record sale',
    'PSA 10 評級標準',
    'PSA 10 門檻',
    'PSA 評級標準拆解',
    'PSA 10 55/45',
    'PSA 鑑定標準',
    'PSA 置中要求',
    'PSA Qualifier',
    '裸卡送鑑',
    'PSA評級代送鑑定',
    '香港PSA評級代送鑑定',
    'PSA 評級代送',
    '香港 PSA 評級代送',
    '寵物小精靈(寶可夢) PSA 鑑定',
  ],
  'identify-fake-psa-slabs': [
    'fake PSA slab',
    'PSA slab authentication',
    'PSA slab authentication guide',
    'PSA cert verification',
    'UV blacklight PSA slab',
    'PSA label hologram',
    'PSA microtext',
    'counterfeit graded card',
    'psacard cert lookup',
    '假 PSA 鑑定殼',
    'PSA 鑑定殼真偽驗證',
    'PSA 證書查詢',
    'UV 黑光燈 鑑定卡',
    '假鑑定卡辨識',
    'PSA 全息標籤',
  ],
  'psa-10-centering-requirements': [
    'PSA 10 centering',
    'PSA 55/45 centering',
    'PSA 10 vs PSA 9',
    'card centering tool',
    'Gem Mint centering',
    'PSA 10 置中',
    'PSA 55/45',
    'PSA 10 對中要求',
    '置中測量',
    '裸卡送鑑',
    'PSA評級代送鑑定',
    '香港PSA評級代送鑑定',
    'PSA 評級代送',
    '香港 PSA 評級代送',
  ],
  'pokemon-e-series-centering': [
    'Pokémon e-Series centering',
    'measure e-Reader centering',
    'dual-border centering',
    'PSA 10 45/55',
    'Pokémon e-Series 對中',
    'e-Reader 卡 量度對中',
    '雙框卡 對中',
    'PSA 10 對中 45/55',
  ],
  'grade-or-protect-first': [
    'grade vs protect cards',
    'when to submit PSA',
    'graded slab protection',
    'raw card grading',
    'PSA submit threshold',
    '裸卡送鑑',
    'PSA評級代送鑑定',
    '香港PSA評級代送鑑定',
    'PSA 評級代送',
    '香港 PSA 評級代送',
    '鑑定卡保護',
    '先送鑑還是保護',
    'PSA 10 保護殼',
  ],
  'uv-protection-graded-cards': [
    'UV protection graded cards',
    'PSA slab UV damage',
    'graded card humidity',
    'Hong Kong card storage',
    '鑑定卡防 UV',
    '鑑定卡防潮',
    '香港卡牌收納',
    'UV 保護殼',
  ],
  'display-graded-cards': [
    'display graded cards',
    'PSA slab display',
    'graded card shelf setup',
    'slab display case',
    '鑑定卡展示',
    'PSA 展示架',
    '鑑定卡陳列',
  ],
  'psa-review-vs-crack': [
    'PSA regrade',
    'PSA review',
    'crack and resubmit',
    'PSA crossover',
    'regrade downgrade risk',
    'PSA 重新評級',
    'PSA 升分',
    '原殼重評',
    '破殼重送',
    'Regrade 降分',
  ],
  'psa-reholder-guide': [
    'PSA reholder',
    'PSA regrade',
    'PSA slab refresh',
    'PSA label correction',
    'regrade downgrade risk',
    'PSA 換殼',
    '鑑定卡換殼',
    'PSA 重新評級',
    'PSA 標籤錯誤',
  ],
  'choose-35pt-slab-protector': [
    '35PT slab protector',
    'PSA slab case size',
    'graded card case fit',
    'PSA CGC protector',
    '35PT 保護殼',
    '鑑定卡保護殼',
    'PSA 磚尺寸',
    '35PT 鑑定殼',
  ],
  'psa-2026-policy-timeline': [
    'PSA 2026 changes',
    'PSA Value suspended 2026',
    'PSA Value reopened',
    'PSA Hong Kong submission center',
    'PSA APAC submission process',
    'PSA price increase 2026',
    'PSA Value 暫停',
    'PSA Value 重開',
    'PSA 加價 2026',
    'PSA 香港收件中心',
    'PSA 政策變動',
    'PSA 價目調整 2026',
  ],
  'which-cards-worth-psa-grading': [
    'which cards are worth grading PSA',
    'is it worth grading this card',
    'PSA 9 worth grading',
    'cards not worth grading',
    'Pokemon card worth PSA grading',
    '哪些卡值得提交 PSA 鑑定',
    '哪些卡值得送 PSA',
    '哪些卡值得送評',
    '這張卡應否送交鑑定',
    '值不值得送鑑定',
    '裸卡值得提交鑑定嗎',
    '什麼卡不要送 PSA',
    'PSA 9 還值不值得',
    '香港PSA評級代送鑑定',
    'PSA評級代送鑑定',
  ],
  'psa-hk-submission-center-vs-proxy': [
    'PSA Hong Kong Submission Center',
    'PSA HK submission center vs proxy',
    'PSA Tsim Sha Tsui submission',
    'PSA IP whitelist Hong Kong',
    'POKU PSA drop-off',
    'PSA 香港收件中心',
    'PSA 官方收件還是代送',
    '自己送 PSA 香港',
    '中港城 PSA',
    'PSA IP 白名單',
    '香港 PSA評級代送鑑定',
    'PSA評級代送鑑定',
  ],
  'hong-kong-tcg-grading-guide': [
    'Hong Kong TCG grading',
    'HK TCG grading submission',
    'PSA submission Hong Kong',
    'POKU PSA drop-off',
    'Pokémon TCG grading HK',
    'One Piece card grading HK',
    '香港 TCG 鑑定',
    'TCG 提交鑑定',
    '香港卡牌提交鑑定',
    '寵物小精靈(寶可夢) TCG 提交鑑定',
    'PSA評級代送鑑定',
    '香港PSA評級代送鑑定',
    'PSA 評級代送',
    '香港 PSA 評級代送',
  ],
  'psa-vs-cgc-vs-bgs': [
    'PSA vs CGC vs BGS',
    'which grading company is best',
    'BGS Black Label',
    'CGC Pristine 10',
    'PSA CGC BGS 比較',
    '邊間鑑定公司好',
  ],
  'storing-slabs-hong-kong-humidity': [
    'storing graded cards humidity',
    'slab storage Hong Kong',
    'graded card mould prevention',
    '鑑定卡防潮',
    '香港存放鑑定卡',
    '鑑定卡濕度',
  ],
  'one-piece-psa-grading-checklist': [
    'One Piece PSA grading',
    'One Piece card grading checklist',
    'One Piece PSA 10 centering',
    'One Piece 卡 PSA 鑑定',
    '航海王卡鑑定',
  ],
  'photograph-graded-slabs-for-listings': [
    'how to photograph graded cards',
    'slab listing photos',
    'photograph PSA slab for eBay',
    'graded card photography tips',
    '鑑定卡拍照',
    '鑑定卡刊登照片',
  ],
  'psa-9-vs-psa-10-price-gap': [
    'PSA 9 vs PSA 10 price',
    'PSA 10 premium',
    'is PSA 9 worth it',
    'PSA 9 vs 10 value',
    'PSA 9 與 PSA 10 價格',
    'PSA 10 溢價',
  ],
  'raw-vs-graded-cards': [
    'raw vs graded cards',
    'should I grade my card',
    'buy raw or graded',
    '裸卡還是鑑定卡',
    '裸卡送鑑定',
    '買裸卡定鑑定卡',
  ],
  'how-to-pack-cards-for-grading': [
    'how to pack cards for grading',
    'pack cards for PSA submission',
    'ship cards for grading safely',
    '包裝卡牌提交鑑定',
    '寄卡鑑定包裝',
    'PSA 提交包裝',
  ],

  'card-sleeves-and-toploaders-guide': [
    'card sleeves and toploaders',
    'penny sleeve vs perfect fit',
    'toploader size guide',
    'semi rigid card holder grading',
    '卡套點揀',
    'toploader 尺寸',
    '裸卡保護套',
  ],
  'uv-light-card-fading-guide': [
    'UV light card fading',
    'graded card fading sunlight',
    'protect cards from UV',
    'card display lighting',
    '卡牌褪色 UV',
    '鑑定卡防UV',
    '卡牌展示燈光',
  ],
  'displaying-slabs-at-home-safely': [
    'displaying slabs at home',
    'display graded cards safely',
    'slab display stand',
    'graded card display cabinet',
    '鑑定卡展示',
    '在家展示鑑定卡',
    '鑑定卡支架',
  ],
  'pokemon-card-centering-guide': [
    'Pokemon card centering',
    'how to measure card centering',
    'centering for grading',
    'Pokemon centering guide',
    '寶可夢卡置中',
    '置中測量',
    '送鑑置中',
  ],
  'christmas-gifts-for-graded-card-collectors': [
    'Christmas gifts for card collectors',
    'graded card gift ideas',
    'Pokemon Christmas card gift',
    'snowflake stamp Pikachu gift',
    '鑑定卡聖誕禮物',
    '卡牌收藏家禮物',
    '聖誕寶可夢卡',
  ],
  'japanese-vs-english-pokemon-cards-grading': [
    'Japanese vs English Pokemon cards',
    'Japanese Pokemon cards grading',
    'JP vs EN Pokemon card value',
    '日版英版寶可夢卡',
    '日版卡鑑定',
    '寶可夢卡語言版本比較',
  ],
  'mega-hyper-rare-gold-card-deterioration': [
    'Mega Hyper Rare gold card deterioration',
    'PSA stops grading Mega Hyper Rare',
    'Pokemon gold card fading',
    'Mega Hyper Rare 金卡劣化',
    'PSA 停收金卡',
    '寶可夢金卡褪色',
  ],
  'one-piece-card-rarity-guide': [
    'One Piece card rarity guide',
    'One Piece SEC SR parallel rarity',
    'One Piece manga rare parallel',
    'One Piece 卡稀有度',
    '海賊王卡稀有度',
    'One Piece 異圖版',
  ],
  'how-to-spot-resealed-packs': [
    'how to spot resealed packs',
    'resealed Pokemon packs signs',
    'resealed booster box check',
    '重封卡包點分辨',
    '密封卡盒真偽檢查',
    '買密封產品注意事項',
  ],
  'grading-sports-cards-vs-tcg': [
    'grading sports cards vs TCG',
    'sports card grading guide',
    'thick patch autograph card grading',
    '運動卡鑑定',
    '球星卡送評',
    'TCG 與運動卡評級分別',
  ],
};

function guideOgImage(guide: GuideContent): string {
  if (guide.heroImage) {
    return guide.heroImage.replace('/images/', '/images-optimized/');
  }
  return '/images/og-image.png';
}

const guidesIndexBase: Metadata = {
  title: { absolute: 'Collector Guides – Slab Protection & Grading Tips | Appaw Store' },
  description:
    'Practical guides on 35PT slab protectors, UV storage, PSA 10 centering, PSA slab authentication, regrade vs reholder, and raw-to-protected-slab workflow. Stakes-first copy for Hong Kong and worldwide TCG collectors.',
  keywords: [
    'graded card display case',
    'display graded cards',
    'PSA slab display',
    'graded card case',
    'PSA card protector',
    '35PT slab case',
    'PSA centering guide',
    'UV protection graded cards',
    'PSA卡殼',
    '鑑定卡殼',
    'PSA卡保護殼',
    '鑑定卡保護',
    '鑑定卡防潮',
    'PSA 10 置中',
    'fake PSA slab',
    'PSA cert verification',
    'UV blacklight PSA authentication',
    'PSA label hologram',
    'PSA microtext CLCT',
    '假 PSA 鑑定殼',
    'PSA regrade',
    'PSA reholder',
    'regrade downgrade',
    'PSA 重新評級',
    'PSA 換殼',
  ],
  alternates: { canonical: '/guides/' },
  openGraph: {
    title: 'Collector Guides – Slab Protection & Grading Tips | Appaw Store',
    description:
      'Evergreen how-to guides on slab cases, UV storage, PSA 10 centering, PSA slab authentication (cert #43 UV, #27/#5xxxxxxx label eras), and grading decisions for Pokémon, sports, and TCG collectors.',
    url: 'https://appaw.store/guides/',
    type: 'website',
    images: [{ url: '/images/og-image.png', width: 1200, height: 630, alt: 'Appaw Store Collector Guides' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Collector Guides | Appaw Store',
    description: 'Slab protection, UV storage, PSA centering, and grading tips for TCG collectors.',
    images: ['/images/og-image.png'],
  },
};

export const guidesIndexMetadata = withLocaleAlternates(guidesIndexBase, '/guides/');

export const zhGuidesIndexMetadata = zhRouteMetadata(guidesIndexBase, '/guides/', {
  title: { absolute: '收藏指南 – 鑑定卡保護與置中技巧 | Appaw Store' },
  description:
    '35PT PSA卡殼、鑑定卡殼及 PSA卡保護殼選購指南，另含防 UV 收納、PSA 10 置中標準、PSA 鑑定殼真偽驗證（#43 UV、#27/#5xxxxxxx 標籤世代）、裸卡到受保護鑑定卡流程。適用香港及全球 TCG 收藏家。',
});

export function guideMetadata(slug: GuideSlug, locale: GuideLocale): Metadata {
  const guide = getGuideContent(slug, locale);
  const path = `/guides/${slug}/`;
  const ogImage = guideOgImage(guide);
  const keywords = GUIDE_KEYWORDS[slug];
  const description = guide.metaDescription ?? guide.lead;

  const base: Metadata = {
    title: { absolute: `${guide.title} | Appaw Store` },
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      title: guide.title,
      description,
      url: `https://appaw.store${path}`,
      type: 'article',
      locale: 'en_US',
      publishedTime: guide.published,
      modifiedTime: guide.updated,
      images: [{ url: ogImage, width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description,
      images: [ogImage],
    },
  };

  if (locale === 'zh') {
    return zhRouteMetadata(base, path, {
      title: { absolute: `${guide.title} | Appaw Store` },
      description,
    });
  }

  return withLocaleAlternates(base, path);
}

export function guideMetadataForSlug(slug: string): Metadata | undefined {
  if (!(GUIDE_SLUGS as readonly string[]).includes(slug)) return undefined;
  return guideMetadata(slug as GuideSlug, 'en');
}

export function zhGuideMetadataForSlug(slug: string): Metadata | undefined {
  if (!(GUIDE_SLUGS as readonly string[]).includes(slug)) return undefined;
  return guideMetadata(slug as GuideSlug, 'zh');
}
