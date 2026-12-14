import type { Pool } from './types';

export type PresetKey = 'std' | 'vip' | 'flash';

interface PresetRow {
  zh: string;
  en: string;
  total: number;
  left: number;
  sL: number;
  sT: number;
  aL: number;
  aT: number;
  theme: string;
  hero: string;
  price: number;
  ebOn: boolean;
  ebM: 'pool' | 'person';
  ebQ: number;
  ebP: number;
  bOn: boolean;
  q1: number;
  p1: number;
  q2: number;
  p2: number;
  swOn: boolean;
  swT: number;
  swM: 'pct' | 'flat';
  swV: number;
  sFl: string;
  mFl: string;
  last: string;
}

const PRESETS: Record<PresetKey, PresetRow> = {
  std: {
    zh: '新開寶可夢殿堂池',
    en: 'POKEMON SAR',
    total: 100,
    left: 100,
    sL: 2,
    sT: 2,
    aL: 4,
    aT: 4,
    theme: 'moonbreon',
    hero: 'PSA10 頭獎 SAR',
    price: 150,
    ebOn: true,
    ebM: 'pool',
    ebQ: 20,
    ebP: 128,
    bOn: true,
    q1: 5,
    p1: 700,
    q2: 10,
    p2: 1350,
    swOn: true,
    swT: 15,
    swM: 'pct',
    swV: 90,
    sFl: '保底SR/AR',
    mFl: '10連必中SAR',
    last: '送日版原盒',
  },
  vip: {
    zh: '黑金PSA10高額VIP池',
    en: 'VIP VAULT',
    total: 30,
    left: 30,
    sL: 1,
    sT: 1,
    aL: 3,
    aT: 3,
    theme: 'vipslab',
    hero: 'PSA10 頂級神卡',
    price: 1200,
    ebOn: false,
    ebM: 'pool',
    ebQ: 5,
    ebP: 1100,
    bOn: true,
    q1: 3,
    p1: 3450,
    q2: 5,
    p2: 5600,
    swOn: true,
    swT: 8,
    swM: 'pct',
    swV: 90,
    sFl: '100%必中PSA10',
    mFl: '3連必中人氣角',
    last: '送PSA鋁框保護箱',
  },
  flash: {
    zh: '$50 極速破冰快閃池',
    en: 'FLASH 50',
    total: 200,
    left: 200,
    sL: 3,
    sT: 3,
    aL: 6,
    aT: 6,
    theme: 'pikachu',
    hero: 'PSA10 超電比卡超',
    price: 50,
    ebOn: true,
    ebM: 'person',
    ebQ: 3,
    ebP: 38,
    bOn: true,
    q1: 5,
    p1: 230,
    q2: 10,
    p2: 440,
    swOn: true,
    swT: 20,
    swM: 'pct',
    swV: 88,
    sFl: '保底AR/RR閃',
    mFl: '10連必中SR+',
    last: '送超電突圍原盒',
  },
};

export function poolFromPreset(key: PresetKey): Pool {
  const t = PRESETS[key];
  return {
    nameZh: t.zh,
    nameEn: t.en,
    theme: t.theme,
    heroCard: t.hero,
    customImg: '',
    status: 'LIVE',
    forceSnipe: false,
    total: t.total,
    left: t.left,
    sLeft: t.sL,
    sTotal: t.sT,
    aLeft: t.aL,
    aTotal: t.aT,
    price: t.price,
    eb: { on: t.ebOn, mode: t.ebM, quota: t.ebQ, price: t.ebP },
    bun: { on: t.bOn, q1: t.q1, p1: t.p1, q2: t.q2, p2: t.p2 },
    sw: { on: t.swOn, thresh: t.swT, mode: t.swM, val: t.swV },
    fl: { on: true, single: t.sFl, multi: t.mFl, last: t.last },
  };
}

export function poolFromPresetKey(key: PresetKey | 'copy'): Pool | null {
  if (key === 'copy') return null;
  return { ...poolFromPreset(key), customImg: '', forceSnipe: false };
}