import { CENTERING_SEO, HOME_SEO, PRODUCT_NAME } from '@/lib/product-names';
import type { ClientPageMeta } from '@/lib/seo/client-metadata';

type LocaleMeta = { en: ClientPageMeta; zh: ClientPageMeta };

/** Client-side title/description overrides keyed by English route path. */
export const PAGE_META: Record<string, LocaleMeta> = {
  '/': HOME_SEO,
  '/about': {
    en: {
      title: 'About Appaw Store – Hong Kong PSA Card Protectors & Grading',
      description:
        'Appaw Store makes UV glass protectors for PSA and CGC slabs and handles face-to-face PSA grading submission in Hong Kong. Overseas orders via Etsy.',
    },
    zh: {
      title: '關於 Appaw Store – 香港鑑定卡保護殼及 PSA 代送評級',
      description:
        'Appaw Store 提供磁吸防UV鑑定卡保護殼與 PSA 代送評級。抗UV強化玻璃、N52 磁吸閉合；海外訂單經 Etsy 寄送。',
    },
  },
  '/products/psa-protectors': {
    en: { title: PRODUCT_NAME.en.metaTitle, description: PRODUCT_NAME.en.metaDescription },
    zh: { title: PRODUCT_NAME.zh.metaTitle, description: PRODUCT_NAME.zh.metaDescription },
  },
  '/business': {
    en: {
      title: 'Services – Graded Slab Protector & PSA Submission',
      description:
        'Appaw Store services: graded slab UV glass protectors, and PSA grading submission at POKU in Causeway Bay.',
    },
    zh: {
      title: '服務 – 鑑定卡保護殼及 PSA評級代送鑑定 | Appaw Store',
      description: 'Appaw Store 服務：磁吸防UV鑑定卡保護殼，以及銅鑼灣 POKU 的 PSA 代送評級。',
    },
  },
  '/tools/card-centering': {
    en: { title: CENTERING_SEO.en.title, description: CENTERING_SEO.en.description },
    zh: { title: CENTERING_SEO.zh.title, description: CENTERING_SEO.zh.description },
  },
  '/privacy': {
    en: {
      title: 'Privacy Policy | Appaw Store',
      description: 'How Appaw Store collects, uses, and protects data, including analytics and purchases handled through Etsy and Carousell.',
    },
    zh: {
      title: '私隱政策 | Appaw Store',
      description: '了解 Appaw Store 如何收集、使用及保護資料。',
    },
  },
  '/support': {
    en: {
      title: 'Support – Card Centering Tools | Appaw Store',
      description:
        'Help with the Card Centering Tools iOS and Android app. Contact Appaw Store by email or WhatsApp.',
    },
    zh: {
      title: '支援 – 卡牌置中 | Appaw Store',
      description: '「卡牌置中」iOS／Android App 支援頁。以電郵或 WhatsApp 聯絡 Appaw Store。',
    },
  },
  '/terms': {
    en: {
      title: 'Terms of Service | Appaw Store',
      description:
        'Terms of service for Appaw Store covering PSA grading submission, payment at POKU, storage and pickup, and protectors.',
    },
    zh: {
      title: '服務條款 | Appaw Store',
      description: 'Appaw Store 服務條款，說明 PSA 代送評級、於 POKU 繳費、保管與取件，以及鑑定卡保護殼。',
    },
  },
  '/collection': {
    en: {
      title: 'My Collection — Track Graded Cards & Portfolios | Appaw Store',
      description: 'Catalogue and value a graded card collection. Record buy prices, grades, and cert numbers in one place.',
    },
    zh: {
      title: '我的收藏 — 鑑定卡管理工具 | Appaw Store',
      description: '整理鑑定卡收藏，記錄買入價、PSA、BGS 及 CGC 評級、證書編號與掛牌價，並按組合分類。',
    },
  },
};
