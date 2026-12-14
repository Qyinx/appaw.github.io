'use client';

import {
  FireFlame,
  Flash,
  Lock,
  MapPin,
  Package,
  Pause,
  Play,
  Shield,
  Star,
  Xmark,
} from 'iconoir-react';
import Image from 'next/image';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import AdminDrawer from './AdminDrawer';
import PosterImage from './PosterImage';
import './oripa-column.css';
import { buildLiveFeed, type FeedTone, type LiveFeedItem } from './live-feed';
import { filterGuaranteeSingle, fmtMoney } from './pool-eval';
import { useOripaColumn } from './useOripaColumn';
import type { Pool, PromoTag } from './types';

const SHOP_LOC_ZH = '銅鑼灣';
const SHOP_LOC_EN = 'CWB';

function PromoPill({ tag }: { tag: PromoTag }) {
  let icon: ReactNode = null;
  switch (tag.kind) {
    case 'sweep':
      icon = <FireFlame width={11} height={11} className="inline-icon" />;
      break;
    case 'early':
      icon = <Flash width={11} height={11} className="inline-icon" />;
      break;
    case 'bundle':
      icon = <Package width={11} height={11} className="inline-icon" />;
      break;
    case 'floor':
      icon = <Shield width={11} height={11} className="inline-icon" />;
      break;
    case 'sold':
      icon = <Xmark width={11} height={11} className="inline-icon" />;
      break;
    case 'pause':
      icon = <Pause width={11} height={11} className="inline-icon" />;
      break;
    case 'plain':
      icon = null;
      break;
    default: {
      const _exhaustive: never = tag.kind;
      void _exhaustive;
      icon = null;
      break;
    }
  }
  return (
    <span className={`promo-pill ${tag.cls}`}>
      {icon}
      {tag.text}
    </span>
  );
}

function ChaseCell({
  sLeft,
  sTotal,
  aLeft,
  aTotal,
}: {
  sLeft: number;
  sTotal: number;
  aLeft: number;
  aTotal: number;
}) {
  const sZero = sLeft <= 0;
  const aZero = aLeft <= 0;
  const sHot = !sZero && sLeft <= 1;
  return (
    <div className="c-chase" aria-label={`S ${sLeft}/${sTotal}, A ${aLeft}/${aTotal}`}>
      <div className={`chase-row tier-s${sZero ? ' is-zero' : ''}${sHot ? ' is-hot' : ''}`}>
        <span className="chase-glyph" aria-hidden="true">
          S
        </span>
        <span className="chase-count">
          <strong>{sLeft}</strong>
          <i className="chase-slash">/</i>
          <small>{sTotal}</small>
        </span>
      </div>
      <div className="chase-seam" aria-hidden="true" />
      <div className={`chase-row tier-a${aZero ? ' is-zero' : ''}`}>
        <span className="chase-glyph" aria-hidden="true">
          A
        </span>
        <span className="chase-count">
          <strong>{aLeft}</strong>
          <i className="chase-slash">/</i>
          <small>{aTotal}</small>
        </span>
      </div>
    </div>
  );
}

function feedToneClass(tone: FeedTone): string {
  switch (tone) {
    case 'signal':
      return 'c-signal';
    case 'amber':
      return 'c-amber';
    case 'silver':
      return 'c-silver';
    case 'muted':
      return 'c-muted';
    case 'plain':
      return '';
    default: {
      const _exhaustive: never = tone;
      void _exhaustive;
      return '';
    }
  }
}

function feedBadgeIcon(kind: LiveFeedItem['kind']): ReactNode {
  switch (kind) {
    case 'snipe':
    case 'early':
      return <Flash width={12} height={12} className="inline-icon" />;
    case 'sweep':
      return <FireFlame width={12} height={12} className="inline-icon" />;
    case 's_remain':
      return <Star width={12} height={12} className="inline-icon" />;
    case 'a_remain':
    case 'live':
    case 'sold':
    case 'pause':
    case 'next':
    case 'ambient':
      return null;
    default: {
      const _exhaustive: never = kind;
      void _exhaustive;
      return null;
    }
  }
}

function TickerFromFeed({ items }: { items: LiveFeedItem[] }) {
  return (
    <>
      {items.map((item) => {
        const tone = feedToneClass(item.tone);
        const icon = feedBadgeIcon(item.kind);
        return (
          <div key={item.key} className="tk-item">
            <span className={`ico-label${tone ? ` ${tone}` : ''}`}>
              {icon}
              {item.badge}
            </span>{' '}
            <span>{item.body}</span>
          </div>
        );
      })}
    </>
  );
}

function PosterEmpty({ minHeight }: { minHeight?: number | string }) {
  return (
    <div
      className="poster-empty"
      style={minHeight != null ? { minHeight } : undefined}
      aria-label="Rx Poster preparing"
    >
      <span className="poster-empty-zh">Rx Poster準備中</span>
      <span className="poster-empty-en">Rx Poster Preparing</span>
    </div>
  );
}

function StatusPill({ pool, ev }: { pool: Pool; ev: ReturnType<typeof useOripaColumn>['evalPool'] extends (p: Pool) => infer R ? R : never }) {
  if (ev.st === 'SOLD') return <span className="c-status-pill st-sold">完售</span>;
  if (ev.st === 'PAUSE') {
    return (
      <span className="c-status-pill st-pause">
        <Pause width={11} height={11} className="inline-icon" />
        點算
      </span>
    );
  }
  if (ev.st === 'NEXT') return <span className="c-status-pill st-next">預備</span>;
  if (ev.isSnipe) {
    return (
      <span className="c-status-pill st-snipe">
        <Flash width={11} height={11} className="inline-icon" />
        SNIPE
      </span>
    );
  }
  return <span className="c-status-pill st-live">發售</span>;
}

export default function OripaColumnClient() {
  const api = useOripaColumn();
  const {
    hydrated,
    colKey,
    switchCol,
    focusIdx,
    focusRow,
    pools,
    focusPool,
    focusEv,
    density,
    autoRotate,
    setAutoRotate,
    posterFit,
    toggleAdmin,
    adminOpen,
    bigHitOpen,
    closeBigHit,
    triggerBigHit,
    clock,
    stageHostRef,
    tvFrameRef,
    posterRotFillRef,
    fhGhostRef,
    bhTimerRef,
    ghostMap,
    cols,
    evalPool,
    rowCode,
  } = api;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target && (e.target as HTMLElement).tagName) || '';
      const inInput = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') {
        if (bigHitOpen) closeBigHit();
        else if (adminOpen) toggleAdmin(false);
        return;
      }
      if (inInput) return;

      if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        toggleAdmin();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        triggerBigHit(false);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (pools.length) focusRow((focusIdx - 1 + pools.length) % pools.length, true);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (pools.length) focusRow((focusIdx + 1) % pools.length, true);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setAutoRotate((v) => !v);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [
    adminOpen,
    bigHitOpen,
    closeBigHit,
    focusIdx,
    focusRow,
    pools.length,
    setAutoRotate,
    toggleAdmin,
    triggerBigHit,
  ]);

  const [feedSeed, setFeedSeed] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setFeedSeed(Date.now()), 18000);
    return () => window.clearInterval(id);
  }, []);

  const feedItems = useMemo(
    () =>
      buildLiveFeed({
        pools,
        colKey,
        evalPool,
        rowCode,
        seed: feedSeed ^ (colKey.charCodeAt(0) << 12) ^ (pools.length * 997),
        maxItems: 8,
      }),
    [pools, colKey, evalPool, rowCode, feedSeed],
  );

  const tickerItems: ReactNode = <TickerFromFeed items={feedItems} />;

  if (!hydrated) {
    return <div className="oripa-column-root" aria-busy="true" />;
  }

  return (
    <div className="oripa-column-root">
      <TerminalStage
        stageHostRef={stageHostRef}
        tvFrameRef={tvFrameRef}
        density={density}
        colKey={colKey}
        cols={cols}
        switchCol={switchCol}
        clock={clock}
        focusPool={focusPool}
        focusEv={focusEv}
        focusIdx={focusIdx}
        posterFitMode={posterFit}
        posterRotFillRef={posterRotFillRef}
        fhGhostRef={fhGhostRef}
        autoRotate={autoRotate}
        onToggleRotate={() => setAutoRotate((v) => !v)}
        pools={pools}
        ghostMap={ghostMap}
        focusRow={focusRow}
        evalPool={evalPool}
        rowCode={rowCode}
        tickerItems={tickerItems}
      />

      <AdminDrawer api={api} onTriggerBigHit={triggerBigHit} />

      <div
        className={`big-hit-modal${bigHitOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        onClick={closeBigHit}
      >
        <div className="hazard-bar" />
        <div className="bh-stage" onClick={(e) => e.stopPropagation()}>
          <div className="bh-radar-ring" />
          <div className="bh-poster-card">
            {focusPool?.customImg ? (
              <PosterImage pool={focusPool} alt="Poster" />
            ) : (
              <PosterEmpty minHeight={280} />
            )}
          </div>
          {focusPool && focusEv && (
            <div className="bh-info">
              <span className="bh-tag">
                <Star width={14} height={14} className="inline-icon" />
                BIG HIT ALERT // 大獎開出
              </span>
              <div className="bh-loc">
                COL-{colKey} // {rowCode(focusIdx)} · {focusPool.nameEn}
              </div>
              <div className="bh-title">{focusPool.nameZh}</div>
              <div className="bh-chase">頭獎開出：{focusPool.heroCard || 'PSA 10 GRAND CHASE'}</div>
              <div className="bh-status-line">
                最新池況：剩餘 {focusEv.left}/{focusEv.total} 口 ｜ 大獎殘存 S:{focusEv.sLeft}/
                {focusEv.sTotal} · A:{focusEv.aLeft}/{focusEv.aTotal}
              </div>
            </div>
          )}
        </div>
        <div>
          <div className="bh-timer-rail">
            <div className="bh-timer-bar" ref={bhTimerRef} />
          </div>
          <div className="hazard-bar" />
        </div>
      </div>

    </div>
  );
}

function TerminalStage(props: {
  stageHostRef: React.RefObject<HTMLDivElement | null>;
  tvFrameRef: React.RefObject<HTMLDivElement | null>;
  density: string;
  colKey: 'A' | 'B';
  cols: { A: Pool[]; B: Pool[] };
  switchCol: (k: 'A' | 'B') => void;
  clock: string;
  focusPool: Pool | undefined;
  focusEv: ReturnType<typeof import('./pool-eval').evalPool> | null;
  focusIdx: number;
  posterFitMode: 'contain' | 'cover';
  posterRotFillRef: React.RefObject<HTMLDivElement | null>;
  fhGhostRef: React.RefObject<HTMLDivElement | null>;
  autoRotate: boolean;
  onToggleRotate: () => void;
  pools: Pool[];
  ghostMap: Record<string, number>;
  focusRow: (i: number, lock?: boolean) => void;
  evalPool: typeof import('./pool-eval').evalPool;
  rowCode: (i: number) => string;
  tickerItems: ReactNode;
}) {
  const {
    stageHostRef,
    tvFrameRef,
    density,
    colKey,
    cols,
    switchCol,
    clock,
    focusPool,
    focusEv,
    focusIdx,
    posterFitMode,
    posterRotFillRef,
    fhGhostRef,
    autoRotate,
    onToggleRotate,
    pools,
    ghostMap,
    focusRow,
    evalPool,
    rowCode,
    tickerItems,
  } = props;

  const spStatus = (() => {
    if (!focusEv) return { text: 'LIVE', style: {} as React.CSSProperties };
    if (focusEv.st === 'SOLD') {
      return { text: '已完售 SOLD', style: { color: 'var(--text-muted)', borderColor: 'var(--border-bright)' } };
    }
    if (focusEv.st === 'PAUSE') {
      return { text: '點算暫停 PAUSE', style: { color: 'var(--text-secondary)', borderColor: 'var(--border-bright)' } };
    }
    if (focusEv.st === 'NEXT') {
      return { text: '預備開池 NEXT', style: { color: 'var(--amber)', borderColor: 'var(--amber)' } };
    }
    if (focusEv.isSnipe) {
      return {
        text: '高狙擊 SNIPE',
        style: {
          color: 'var(--signal-bright)',
          borderColor: 'var(--signal)',
          boxShadow: 'var(--glow-signal-soft)',
          textShadow: 'var(--text-glow-signal)',
        },
      };
    }
    return { text: '發售中 LIVE', style: { color: 'var(--amber)', borderColor: 'var(--amber)' } };
  })();

  return (
    <div className="stage-host" ref={stageHostRef}>
      <div className="tv-frame" ref={tvFrameRef} data-density={density}>
        <header className="top-bar">
          <div className="tb-group tb-brand">
            <div className="brand-cluster">
              <Image
                className="brand-logo"
                src="/poku/dashboard/poku-logo.png"
                alt="POKU"
                width={240}
                height={240}
                priority
              />
              <div className="brand-pill">Pool Board</div>
            </div>
            <div className="col-switch" role="group" aria-label="Column">
              <button
                type="button"
                className={`col-btn${colKey === 'A' ? ' active' : ''}`}
                onClick={() => switchCol('A')}
              >
                COL-A · {cols.A.length}
              </button>
              <button
                type="button"
                className={`col-btn${colKey === 'B' ? ' active' : ''}`}
                onClick={() => switchCol('B')}
              >
                COL-B · {cols.B.length}
              </button>
            </div>
          </div>

          <div className="tb-group tb-meta">
            <div className="shop-loc" title="店鋪位置">
              <MapPin width={12} height={12} className="inline-icon" />
              <span className="shop-loc-zh">{SHOP_LOC_ZH}</span>
              <span className="shop-loc-en">{SHOP_LOC_EN}</span>
            </div>
            <span className="clock-box">{clock}</span>
          </div>
        </header>

        <main className="workspace">
          <aside className="left-column">
            <div className="poster-box">
              <div className="poster-hud-tl">
                <span className="hud-r-badge">{rowCode(focusIdx)}</span>
                <span className="hud-st-badge" style={spStatus.style}>
                  {focusEv?.isSnipe ? (
                    <Flash width={12} height={12} className="inline-icon" />
                  ) : null}
                  {spStatus.text}
                </span>
              </div>
              <div className="poster-hud-tr">
                <button
                  type="button"
                  className={`hud-pin-btn${!autoRotate ? ' locked' : ''}`}
                  onClick={onToggleRotate}
                >
                  {autoRotate ? (
                    <>
                      <Play width={12} height={12} className="inline-icon" />
                      輪播 6S
                    </>
                  ) : (
                    <>
                      <Lock width={12} height={12} className="inline-icon" />
                      鎖定中
                    </>
                  )}
                </button>
              </div>
              <div className={`poster-art fit-${posterFitMode}`}>
                {focusPool?.customImg ? (
                  <PosterImage pool={focusPool} alt={focusPool.nameZh} />
                ) : (
                  <PosterEmpty />
                )}
              </div>
              <div className="poster-foil" />
              <div className="poster-rot-track">
                <div className="poster-rot-fill" ref={posterRotFillRef} />
              </div>
            </div>

            {focusPool && focusEv && (
              <div className="focus-hud-card">
                <div className="fh-header">
                  <div className="fh-title">
                    {rowCode(focusIdx)} {focusPool.nameZh}
                  </div>
                  <div className="fh-hits-group">
                    <span className="fh-hit-pill">
                      <Star width={11} height={11} className="inline-icon" />
                      S:{focusEv.sLeft}/{focusEv.sTotal}
                    </span>
                    <span className="fh-hit-pill a-tier">
                      A:{focusEv.aLeft}/{focusEv.aTotal}
                    </span>
                  </div>
                </div>
                <div className="fh-gauge-row">
                  <div className="fh-rem-num">
                    {focusEv.left}
                    <small>/{focusEv.total}口</small>
                  </div>
                  <div className="plasma-gauge master-size" aria-hidden="true">
                    <div className="plasma-track" />
                    <div className="plasma-ghost" ref={fhGhostRef} />
                    <div className={`plasma-fill ${focusEv.gaugeTier}`} style={{ width: `${focusEv.pctInt}%` }}>
                      <div className="plasma-wave" />
                      <div className="plasma-tip" />
                    </div>
                  </div>
                  <div className="fh-pct-num">{focusEv.pctInt}%</div>
                </div>
                <PricingMatrix pool={focusPool} ev={focusEv} />
                <GuaranteeStrip pool={focusPool} />
              </div>
            )}
          </aside>

          <section className="right-board" aria-label="12-Row Pool Quote Board">
            <div className="board-head q-grid">
              <span className="ta-c">層號</span>
              <span className="ta-c">狀態</span>
              <span>獎池名稱</span>
              <span className="ta-c">S / A</span>
              <span>剩餘口數</span>
              <span className="ta-r">單抽</span>
              <span>優惠</span>
            </div>
            <div className="board-rows" style={{ gridTemplateRows: `repeat(${Math.max(1, pools.length)}, minmax(0, 1fr))` }}>
              {pools.map((p, idx) => {
                const ev = evalPool(p);
                const gKey = colKey + '_' + idx;
                const ghostPct = ghostMap[gKey] !== undefined ? ghostMap[gKey] : ev.pctInt;
                return (
                  <div
                    key={gKey}
                    className={[
                      'q-row',
                      'q-grid',
                      idx === focusIdx ? 'is-focused' : '',
                      ev.isSnipe ? 'is-snipe' : '',
                      ev.st === 'SOLD' || ev.st === 'PAUSE' ? 'is-dimmed' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => focusRow(idx, true)}
                    onKeyDown={(e) => e.key === 'Enter' && focusRow(idx, true)}
                    role="button"
                    tabIndex={0}
                  >
                    <span className="c-row-code">{rowCode(idx)}</span>
                    <StatusPill pool={p} ev={ev} />
                    <div className="c-pool-name">
                      <span className="p-name-zh">{p.nameZh}</span>
                      {p.nameEn ? <span className="p-name-en">{p.nameEn}</span> : null}
                    </div>
                    <ChaseCell
                      sLeft={ev.sLeft}
                      sTotal={ev.sTotal}
                      aLeft={ev.aLeft}
                      aTotal={ev.aTotal}
                    />
                    <div className="c-rem-cell">
                      <div className="plasma-gauge" aria-hidden="true">
                        <div className="plasma-track" />
                        <div
                          className="plasma-ghost"
                          data-ghost-key={gKey}
                          data-target-pct={ev.pctInt}
                          style={{ width: `${ghostPct}%` }}
                        />
                        <div className={`plasma-fill ${ev.gaugeTier}`} style={{ width: `${ev.pctInt}%` }}>
                          <div className="plasma-wave" />
                          {ev.pctInt > 0 ? <div className="plasma-tip" /> : null}
                        </div>
                      </div>
                      <span className={`c-rem-digits${ev.isSnipe ? ' crit' : ''}`}>
                        {ev.left}
                        <small>/{ev.total}</small>
                      </span>
                    </div>
                    <span className="c-unit-price">{fmtMoney(p.price)}</span>
                    <div className="c-promo-wrap">
                      <PromoPill tag={ev.tag} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>

        <footer className="bottom-ticker">
          <div className="tk-badge">LIVE FEED</div>
          <div className="tk-viewport">
            <div className="tk-track">
              <div className="tk-group">{tickerItems}</div>
              <div className="tk-group" aria-hidden="true">
                {tickerItems}
              </div>
            </div>
          </div>
          <div className="tk-end">
            <a className="tk-appaw" href="https://appaw.store/" target="_blank" rel="noopener noreferrer">
              Supported by <strong>Appaw Store</strong>
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

function PricingMatrix({
  pool,
  ev,
}: {
  pool: Pool;
  ev: ReturnType<typeof import('./pool-eval').evalPool>;
}) {
  return (
    <div className="price-matrix-2x2">
      <div className="pm-cell pm-base">
        <div className="pm-top">單抽 SINGLE</div>
        <div className="pm-val">
          {fmtMoney(pool.price)} <small>/口</small>
        </div>
      </div>
      {pool.eb?.on ? (
        <div className={`pm-cell pm-early${ev.ebOn ? '' : ' pm-inactive'}`}>
          <div className="pm-top">
            <Flash width={11} height={11} className="inline-icon" />
            <span>{pool.eb.mode === 'pool' ? `首${pool.eb.quota}口早鳥` : '新客破冰'}</span>
          </div>
          <div className="pm-val">
            {fmtMoney(pool.eb.price)} <small>/口</small>
          </div>
          <div className="pm-sub-note">
            {pool.eb.mode === 'pool'
              ? ev.ebOn
                ? `剩${ev.ebRem}口`
                : '已額滿'
              : `每人首${pool.eb.quota}口`}
          </div>
        </div>
      ) : (
        <div className="pm-cell pm-inactive">
          <div className="pm-top">首抽早鳥</div>
          <div className="pm-val">未設早鳥</div>
        </div>
      )}
      {ev.bundles.length > 0 ? (
        <div className={`pm-cell pm-bundle${ev.bundles[0].ok ? '' : ' pm-inactive'}`}>
          <div className="pm-top">{ev.bundles[0].q}連優惠</div>
          <div className="pm-val">
            {fmtMoney(ev.bundles[0].total)}{' '}
            <small>
              ({fmtMoney(ev.bundles[0].unit)}/口)
            </small>
          </div>
        </div>
      ) : (
        <div className="pm-cell pm-inactive">
          <div className="pm-top">多連優惠</div>
          <div className="pm-val">按單抽計</div>
        </div>
      )}
      {ev.sweepOn ? (
        <div className="pm-cell pm-sweep">
          <div className="pm-top">尾段全包 ({ev.left}口)</div>
          <div className="pm-val">{fmtMoney(ev.sweepPrice)}</div>
        </div>
      ) : (
        <div className="pm-cell pm-inactive">
          <div className="pm-top">尾段全包</div>
          <div className="pm-val">{pool.sw?.on ? '未達門檻' : '標準清台'}</div>
        </div>
      )}
    </div>
  );
}

function GuaranteeStrip({ pool }: { pool: Pool }) {
  const flParts: string[] = [];
  if (pool.fl?.on) {
    const single = filterGuaranteeSingle(pool.fl.single);
    if (single) flParts.push(single);
    if (pool.fl.multi) flParts.push(pool.fl.multi);
  }
  const leftGuar = flParts.length > 0 ? flParts.join(' · ') : '標準獎池保底配置';
  const rightLast = pool.fl?.on && pool.fl.last ? `尾賞: ${pool.fl.last}` : '';

  return (
    <div className="fh-guarantee-strip">
      <span className="fg-left">{leftGuar}</span>
      {rightLast ? <span className="fg-right">{rightLast}</span> : null}
    </div>
  );
}