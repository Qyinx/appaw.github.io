import type { Pool, PoolEval, PoolStatus } from './types';

export function fmtMoney(v: number): string {
  return '$' + Math.max(0, Math.round(Number(v) || 0)).toLocaleString('en-US');
}

export function rowCode(i: number): string {
  return 'R' + String(i + 1).padStart(2, '0');
}

export function posterRatioClass(pool: Pool): 'ratio-ig' | 'ratio-a4' {
  const fmt = (pool && pool.posterFormat) || '';
  if (fmt === 'ig' || fmt === 'instagram' || fmt === '1:1') return 'ratio-ig';
  if (fmt === 'a4' || fmt === 'A4') return 'ratio-a4';
  return 'ratio-a4';
}

export function fitPosterImage(img: HTMLImageElement): void {
  if (img.classList.contains('ratio-ig') || img.classList.contains('ratio-a4')) {
    if (img.dataset.lockedRatio === '1') return;
  }
  if (!img.naturalWidth || !img.naturalHeight) return;
  if (img.dataset.lockedRatio === '1') return;
  const r = img.naturalWidth / img.naturalHeight;
  img.classList.remove('ratio-a4', 'ratio-ig');
  if (r >= 0.9 && r <= 1.15) img.classList.add('ratio-ig');
  else img.classList.add('ratio-a4');
}

export function evalPool(p: Pool): PoolEval {
  const total = Math.max(1, Number(p.total) || 1);
  const left = Math.max(0, Math.min(total, Number(p.left) || 0));
  const sold = total - left;
  const pct = left / total;
  const pctInt = Math.round(pct * 100);

  const sTotal = Math.max(0, Number(p.sTotal) || 0);
  const sLeft = Math.max(0, Math.min(sTotal, Number(p.sLeft) || 0));
  const aTotal = Math.max(0, Number(p.aTotal) || 0);
  const aLeft = Math.max(0, Math.min(aTotal, Number(p.aLeft) || 0));

  let st: PoolStatus = p.status || 'LIVE';
  if (left === 0) st = 'SOLD';
  const isSnipe = st === 'LIVE' && left > 0 && (p.forceSnipe || (pct <= 0.28 && sLeft > 0));

  let gaugeTier: PoolEval['gaugeTier'] = 'tier-healthy';
  if (isSnipe || pct <= 0.28) gaugeTier = 'tier-crit';
  else if (pct <= 0.6) gaugeTier = 'tier-mid';

  let sweepOn = false;
  let sweepPrice = 0;
  let sweepPer = p.price;
  if (p.sw?.on && st === 'LIVE' && left > 0 && left <= Number(p.sw.thresh || 15)) {
    sweepOn = true;
    const rawTotal = left * p.price;
    if (p.sw.mode === 'flat') {
      sweepPrice = Math.max(left, rawTotal - Number(p.sw.val || 0));
    } else {
      sweepPrice = Math.round((rawTotal * (Number(p.sw.val || 90) / 100)) / 10) * 10;
    }
    sweepPer = Math.round(sweepPrice / left);
  }

  let ebOn = false;
  let ebRem = 0;
  if (p.eb?.on && st !== 'SOLD') {
    if (p.eb.mode === 'pool') {
      ebRem = Math.max(0, Math.min(left, Number(p.eb.quota || 0) - sold));
      ebOn = ebRem > 0;
    } else {
      ebRem = Number(p.eb.quota || 3);
      ebOn = left > 0;
    }
  }

  const bundles: PoolEval['bundles'] = [];
  if (p.bun?.on) {
    const q1 = Number(p.bun.q1 || 0);
    const p1 = Number(p.bun.p1 || 0);
    if (q1 >= 2 && p1 > 0) {
      bundles.push({ q: q1, total: p1, unit: Math.round(p1 / q1), ok: left >= q1 });
    }
    const q2 = Number(p.bun.q2 || 0);
    const p2 = Number(p.bun.p2 || 0);
    if (q2 >= 2 && p2 > 0) {
      bundles.push({ q: q2, total: p2, unit: Math.round(p2 / q2), ok: left >= q2 });
    }
  }

  let tag: PoolEval['tag'] = { cls: 'pr-floor', kind: 'plain', text: '標準單抽池' };
  if (st === 'SOLD') {
    tag = { cls: '', kind: 'sold', text: '本輪完售' };
  } else if (st === 'PAUSE') {
    tag = { cls: '', kind: 'pause', text: '點算核對中' };
  } else if (sweepOn) {
    tag = { cls: 'pr-sweep', kind: 'sweep', text: '全包' + fmtMoney(sweepPrice) };
  } else if (ebOn && p.eb.mode === 'pool') {
    tag = {
      cls: 'pr-early',
      kind: 'early',
      text: '首' + p.eb.quota + '口' + fmtMoney(p.eb.price) + '[剩' + ebRem + ']',
    };
  } else if (ebOn && p.eb.mode === 'person') {
    tag = {
      cls: 'pr-early',
      kind: 'early',
      text: '每人首' + p.eb.quota + '口' + fmtMoney(p.eb.price),
    };
  } else if (bundles.length > 0 && bundles[0].ok) {
    tag = {
      cls: 'pr-bundle',
      kind: 'bundle',
      text: bundles[0].q + '連' + fmtMoney(bundles[0].total),
    };
  } else if (p.fl?.on && p.fl.single) {
    tag = { cls: 'pr-floor', kind: 'floor', text: p.fl.single };
  }

  return {
    total,
    left,
    sold,
    pct,
    pctInt,
    sTotal,
    sLeft,
    aTotal,
    aLeft,
    st,
    isSnipe,
    gaugeTier,
    sweepOn,
    sweepPrice,
    sweepPer,
    ebOn,
    ebRem,
    bundles,
    tag,
  };
}

export function filterGuaranteeSingle(single: string): string {
  const t = String(single || '').trim();
  if (!t) return '';
  if (/回購|買取|buy\s*back|\$\d+.*禮遇/i.test(t)) return '';
  if (/^保底\$\d+/.test(t)) return '';
  return t;
}