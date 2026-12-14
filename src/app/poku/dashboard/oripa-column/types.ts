export type PoolStatus = 'LIVE' | 'PAUSE' | 'NEXT' | 'SOLD';

export type ColKey = 'A' | 'B';

export interface EarlyBirdConfig {
  on: boolean;
  mode: 'pool' | 'person';
  quota: number;
  price: number;
}

export interface BundleConfig {
  on: boolean;
  q1: number;
  p1: number;
  q2: number;
  p2: number;
}

export interface SweepConfig {
  on: boolean;
  thresh: number;
  mode: 'pct' | 'flat';
  val: number;
}

export interface FloorConfig {
  on: boolean;
  single: string;
  multi: string;
  last: string;
}

export interface Pool {
  nameZh: string;
  nameEn: string;
  theme: string;
  heroCard: string;
  customImg: string;
  posterFormat?: string;
  status: PoolStatus;
  forceSnipe: boolean;
  total: number;
  left: number;
  sLeft: number;
  sTotal: number;
  aLeft: number;
  aTotal: number;
  price: number;
  eb: EarlyBirdConfig;
  bun: BundleConfig;
  sw: SweepConfig;
  fl: FloorConfig;
}

export type ColsData = Record<ColKey, Pool[]>;

export type PromoKind = 'sweep' | 'early' | 'bundle' | 'floor' | 'sold' | 'pause' | 'plain';

export interface PromoTag {
  cls: string;
  kind: PromoKind;
  text: string;
}

export interface BundleQuote {
  q: number;
  total: number;
  unit: number;
  ok: boolean;
}

export interface PoolEval {
  total: number;
  left: number;
  sold: number;
  pct: number;
  pctInt: number;
  sTotal: number;
  sLeft: number;
  aTotal: number;
  aLeft: number;
  st: PoolStatus;
  isSnipe: boolean;
  gaugeTier: 'tier-healthy' | 'tier-mid' | 'tier-crit';
  sweepOn: boolean;
  sweepPrice: number;
  sweepPer: number;
  ebOn: boolean;
  ebRem: number;
  bundles: BundleQuote[];
  tag: PromoTag;
}

export type BuilderMode = 'edit' | 'add';

export type AdminTab = 'ops' | 'builder';

export type PosterFit = 'contain' | 'cover';

export type RatioMode = '16:9' | '滿屏AUTO' | '16:10';