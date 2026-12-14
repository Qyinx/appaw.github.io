import { fmtMoney } from './pool-eval';
import type { Pool, PoolEval } from './types';

export type FeedKind =
  | 'snipe'
  | 'sweep'
  | 'early'
  | 's_remain'
  | 'a_remain'
  | 'live'
  | 'sold'
  | 'pause'
  | 'next'
  | 'ambient';

export type FeedTone = 'signal' | 'amber' | 'silver' | 'muted' | 'plain';

export interface FeedPattern {
  id: string;
  kind: FeedKind;
  badge: string;
  tone: FeedTone;
  body: string;
}

export interface FeedSlots {
  col: string;
  rc: string;
  nameZh: string;
  nameEn: string;
  hero: string;
  left: string;
  total: string;
  sold: string;
  pct: string;
  sLeft: string;
  sTotal: string;
  aLeft: string;
  aTotal: string;
  price: string;
  sweepPrice: string;
  sweepPer: string;
  ebPrice: string;
  ebRem: string;
  ebQuota: string;
}

export interface LiveFeedItem {
  key: string;
  kind: FeedKind;
  tone: FeedTone;
  badge: string;
  body: string;
}

/** 24+ bilingual-ish storefront ticker patterns. Slots: {col}{rc}{nameZh}… */
export const FEED_PATTERNS: FeedPattern[] = [
  // —— SNIPE (critical remaining + S still in) ——
  {
    id: 'sn-01',
    kind: 'snipe',
    badge: '高狙擊警報',
    tone: 'signal',
    body: '{rc} {nameZh} 僅剩 {left}/{total} 口 · S賞仍在池 {sLeft}/{sTotal}',
  },
  {
    id: 'sn-02',
    kind: 'snipe',
    badge: 'SNIPE WINDOW',
    tone: 'signal',
    body: '{col} {rc} 進入狙擊窗 · {nameEn} 餘 {left} 口 · S {sLeft} 未出',
  },
  {
    id: 'sn-03',
    kind: 'snipe',
    badge: '尾段熱度',
    tone: 'signal',
    body: '現場注意：{nameZh} 已燒至 {pct}% 餘量 · 大獎線仍亮',
  },
  {
    id: 'sn-04',
    kind: 'snipe',
    badge: 'LAST CALL',
    tone: 'signal',
    body: '{rc} LAST CALL · {hero} 追逐線未斷 · 剩 {left} 口',
  },

  // —— SWEEP ——
  {
    id: 'sw-01',
    kind: 'sweep',
    badge: '尾段全包',
    tone: 'signal',
    body: '{rc} {nameZh} 全清 {left} 口只需 {sweepPrice}（均 {sweepPer}/口）',
  },
  {
    id: 'sw-02',
    kind: 'sweep',
    badge: 'CLEAR DEAL',
    tone: 'amber',
    body: '{col} 清台價啟動 · {nameEn} · {left} 口打包 {sweepPrice}',
  },
  {
    id: 'sw-03',
    kind: 'sweep',
    badge: '尾盤特價',
    tone: 'amber',
    body: '想一次清台？{rc} {nameZh} 現開全包 {sweepPrice}',
  },

  // —— EARLY BIRD ——
  {
    id: 'eb-01',
    kind: 'early',
    badge: '早鳥優惠',
    tone: 'silver',
    body: '{rc} {nameZh} 首抽 {ebPrice} · 早鳥名額剩 {ebRem} 口',
  },
  {
    id: 'eb-02',
    kind: 'early',
    badge: 'EARLY DROP',
    tone: 'silver',
    body: '{nameEn} 早鳥位仍開 · 首 {ebQuota} 口特惠 {ebPrice}',
  },
  {
    id: 'eb-03',
    kind: 'early',
    badge: '破冰價',
    tone: 'silver',
    body: '新客／首抽友好：{rc} {nameZh} 現以 {ebPrice} 起步',
  },

  // —— S still in pool ——
  {
    id: 'sr-01',
    kind: 's_remain',
    badge: 'S賞在池',
    tone: 'amber',
    body: '{rc} {nameZh} · S賞殘存 {sLeft}/{sTotal} · 頭獎線：{hero}',
  },
  {
    id: 'sr-02',
    kind: 's_remain',
    badge: 'CHASE LIVE',
    tone: 'amber',
    body: '{col} CHASE 未斷 · {nameEn} · S {sLeft} 仍在箱',
  },
  {
    id: 'sr-03',
    kind: 's_remain',
    badge: '大獎殘存',
    tone: 'amber',
    body: 'Pool Designer 提示：{rc} 大獎尚未開齊 · S {sLeft} / A {aLeft}',
  },

  // —— A remain ——
  {
    id: 'ar-01',
    kind: 'a_remain',
    badge: 'A賞在池',
    tone: 'plain',
    body: '{rc} {nameZh} · A賞尚餘 {aLeft}/{aTotal} · 單抽 {price}',
  },
  {
    id: 'ar-02',
    kind: 'a_remain',
    badge: 'A-LINE OPEN',
    tone: 'muted',
    body: '{nameEn} A 線未封 · 餘 {aLeft} · 現場即抽',
  },

  // —— LIVE healthy ——
  {
    id: 'lv-01',
    kind: 'live',
    badge: '發售中',
    tone: 'amber',
    body: '{rc} {nameZh} 開售中 · 餘 {left}/{total} 口 · {price}/口',
  },
  {
    id: 'lv-02',
    kind: 'live',
    badge: 'ON BOARD',
    tone: 'plain',
    body: '{col} {rc} ON BOARD · {nameEn} · 已出 {sold} 口',
  },
  {
    id: 'lv-03',
    kind: 'live',
    badge: '現場熱抽',
    tone: 'amber',
    body: '銅鑼灣機柱 · {nameZh} 現抽現結 · 追逐 {hero}',
  },
  {
    id: 'lv-04',
    kind: 'live',
    badge: 'POOL LIVE',
    tone: 'plain',
    body: '{rc} 池況穩定 · 剩餘 {pct}% · S {sLeft} · A {aLeft}',
  },

  // —— SOLD / PAUSE / NEXT ——
  {
    id: 'sd-01',
    kind: 'sold',
    badge: '本輪完售',
    tone: 'muted',
    body: '{rc} {nameZh} 本輪完售 · 下輪由 Pool Designer 重填',
  },
  {
    id: 'sd-02',
    kind: 'sold',
    badge: 'SOLD OUT',
    tone: 'muted',
    body: '{col} {rc} SOLD OUT · {nameEn} 已清台',
  },
  {
    id: 'ps-01',
    kind: 'pause',
    badge: '點算中',
    tone: 'muted',
    body: '{rc} {nameZh} 暫停點算 · 請稍候現場確認',
  },
  {
    id: 'nx-01',
    kind: 'next',
    badge: '預備開池',
    tone: 'amber',
    body: '{rc} 下一池預備中 · {nameZh} · 請留意開售燈號',
  },
  {
    id: 'nx-02',
    kind: 'next',
    badge: 'NEXT UP',
    tone: 'silver',
    body: 'NEXT UP {rc} · {nameEn} · 頭獎預告 {hero}',
  },

  // —— AMBIENT / brand (always available) ——
  {
    id: 'am-01',
    kind: 'ambient',
    badge: 'POOL DESIGNER',
    tone: 'amber',
    body: 'Pool Board 由 Pool Designer 策劃上架 · 現場支援即抽即結',
  },
  {
    id: 'am-02',
    kind: 'ambient',
    badge: 'CWB TERMINAL',
    tone: 'amber',
    body: 'POKU 銅鑼灣 · 機柱獎池實時看板 · Supported by Appaw Store',
  },
  {
    id: 'am-03',
    kind: 'ambient',
    badge: '現場指引',
    tone: 'plain',
    body: '掃碼／向店員報層號即可開抽 · 大獎開出全屏播報',
  },
  {
    id: 'am-04',
    kind: 'ambient',
    badge: 'BOARD TIP',
    tone: 'muted',
    body: '看左海報認池 · 看右表跟口數 · S/A 燈號即大獎殘存',
  },
  {
    id: 'am-05',
    kind: 'ambient',
    badge: 'NO BUYBACK',
    tone: 'muted',
    body: '本店為現場抽賞體驗 · 非回收／回購櫃檯',
  },
  {
    id: 'am-06',
    kind: 'ambient',
    badge: 'WELCOME',
    tone: 'amber',
    body: '歡迎蒞臨 POKU CWB · 今日 Pool Board 已上線',
  },
];

const KIND_PRIORITY: FeedKind[] = [
  'snipe',
  'sweep',
  'early',
  's_remain',
  'a_remain',
  'live',
  'next',
  'pause',
  'sold',
  'ambient',
];

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pickOne<T>(list: T[], rand: () => number): T | null {
  if (!list.length) return null;
  return list[Math.floor(rand() * list.length)] ?? null;
}

function fillTemplate(template: string, slots: FeedSlots): string {
  return template.replace(/\{([a-zA-Z]+)\}/g, (_, key: string) => {
    const v = slots[key as keyof FeedSlots];
    return v != null ? String(v) : '';
  });
}

function slotsFor(
  pool: Pool,
  ev: PoolEval,
  colKey: string,
  rc: string,
): FeedSlots {
  return {
    col: `COL-${colKey}`,
    rc,
    nameZh: pool.nameZh || '獎池',
    nameEn: pool.nameEn || pool.nameZh || 'POOL',
    hero: pool.heroCard || 'GRAND CHASE',
    left: String(ev.left),
    total: String(ev.total),
    sold: String(ev.sold),
    pct: String(ev.pctInt),
    sLeft: String(ev.sLeft),
    sTotal: String(ev.sTotal),
    aLeft: String(ev.aLeft),
    aTotal: String(ev.aTotal),
    price: fmtMoney(pool.price),
    sweepPrice: fmtMoney(ev.sweepPrice),
    sweepPer: fmtMoney(ev.sweepPer),
    ebPrice: fmtMoney(pool.eb?.price || 0),
    ebRem: String(ev.ebRem),
    ebQuota: String(pool.eb?.quota || 0),
  };
}

function kindsForPool(pool: Pool, ev: PoolEval): FeedKind[] {
  const kinds: FeedKind[] = [];
  if (ev.st === 'SOLD') {
    kinds.push('sold');
    return kinds;
  }
  if (ev.st === 'PAUSE') {
    kinds.push('pause');
    return kinds;
  }
  if (ev.st === 'NEXT') {
    kinds.push('next');
    return kinds;
  }
  // LIVE
  if (ev.isSnipe) kinds.push('snipe');
  if (ev.sweepOn) kinds.push('sweep');
  if (ev.ebOn) kinds.push('early');
  if (ev.sLeft > 0) kinds.push('s_remain');
  if (ev.aLeft > 0) kinds.push('a_remain');
  kinds.push('live');
  return kinds;
}

const PATTERNS_BY_KIND: Record<FeedKind, FeedPattern[]> = KIND_PRIORITY.reduce(
  (acc, kind) => {
    acc[kind] = FEED_PATTERNS.filter((p) => p.kind === kind);
    return acc;
  },
  {} as Record<FeedKind, FeedPattern[]>,
);

export function buildLiveFeed(args: {
  pools: Pool[];
  colKey: string;
  evalPool: (p: Pool) => PoolEval;
  rowCode: (i: number) => string;
  seed?: number;
  maxItems?: number;
}): LiveFeedItem[] {
  const { pools, colKey, evalPool, rowCode } = args;
  const maxItems = args.maxItems ?? 8;
  const seed =
    args.seed ??
    (Date.now() ^ (pools.length * 2654435761) ^ (colKey.charCodeAt(0) << 8));
  const rand = mulberry32(seed);

  type Candidate = {
    kind: FeedKind;
    pattern: FeedPattern;
    slots: FeedSlots;
    poolIdx: number;
  };

  const candidates: Candidate[] = [];

  pools.forEach((pool, idx) => {
    const ev = evalPool(pool);
    const rc = rowCode(idx);
    const slots = slotsFor(pool, ev, colKey, rc);
    const kinds = kindsForPool(pool, ev);
    for (const kind of kinds) {
      const bag = PATTERNS_BY_KIND[kind];
      const pattern = pickOne(bag, rand);
      if (!pattern) continue;
      candidates.push({ kind, pattern, slots, poolIdx: idx });
    }
  });

  // Ambient always available
  for (const pattern of PATTERNS_BY_KIND.ambient) {
    candidates.push({
      kind: 'ambient',
      pattern,
      slots: {
        col: `COL-${colKey}`,
        rc: '—',
        nameZh: 'Pool Board',
        nameEn: 'Pool Board',
        hero: 'GRAND CHASE',
        left: '0',
        total: '0',
        sold: '0',
        pct: '0',
        sLeft: '0',
        sTotal: '0',
        aLeft: '0',
        aTotal: '0',
        price: fmtMoney(0),
        sweepPrice: fmtMoney(0),
        sweepPer: fmtMoney(0),
        ebPrice: fmtMoney(0),
        ebRem: '0',
        ebQuota: '0',
      },
      poolIdx: -1,
    });
  }

  // Prefer high-priority kinds; within kind shuffle via rand pick without replacement
  const selected: LiveFeedItem[] = [];
  const usedPatternIds = new Set<string>();
  const usedPoolKind = new Set<string>();

  for (const kind of KIND_PRIORITY) {
    if (selected.length >= maxItems) break;
    const bag = candidates.filter((c) => c.kind === kind);
    // shuffle bag
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = bag[i]!;
      bag[i] = bag[j]!;
      bag[j] = tmp;
    }
    for (const c of bag) {
      if (selected.length >= maxItems) break;
      const poolKindKey = `${c.poolIdx}:${c.kind}`;
      if (c.poolIdx >= 0 && usedPoolKind.has(poolKindKey)) continue;
      if (usedPatternIds.has(c.pattern.id) && c.kind === 'ambient') continue;
      // allow one ambient reuse only if starving
      if (usedPatternIds.has(c.pattern.id) && c.kind !== 'ambient') continue;

      usedPatternIds.add(c.pattern.id);
      if (c.poolIdx >= 0) usedPoolKind.add(poolKindKey);

      selected.push({
        key: `${c.pattern.id}-${c.poolIdx}-${selected.length}`,
        kind: c.pattern.kind,
        tone: c.pattern.tone,
        badge: c.pattern.badge,
        body: fillTemplate(c.pattern.body, c.slots),
      });
    }
  }

  // Light final shuffle but keep first signal items sticky-ish: only shuffle tail
  if (selected.length > 3) {
    const head = selected.slice(0, 2);
    const tail = selected.slice(2);
    for (let i = tail.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = tail[i]!;
      tail[i] = tail[j]!;
      tail[j] = tmp;
    }
    return head.concat(tail);
  }

  return selected;
}
