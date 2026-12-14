'use client';

import {
  EditPencil,
  FireFlame,
  Flash,
  Gift,
  Lock,
  Package,
  Plus,
  Shield,
  Settings,
  Sparks,
  SystemRestart,
  Xmark,
} from 'iconoir-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { poolFromPreset, poolFromPresetKey } from './builder-presets';
import { cloneCols } from './storage';
import { evalPool, fmtMoney, rowCode } from './pool-eval';
import type { OripaColumnApi } from './useOripaColumn';
import type { Pool, PoolStatus } from './types';

const ICON_SIZE = 15;

function ModIcon({ kind }: { kind: 'early' | 'bundle' | 'sweep' | 'floor' }) {
  const cls = 'inline-icon';
  switch (kind) {
    case 'early':
      return <Flash width={ICON_SIZE} height={ICON_SIZE} className={cls} />;
    case 'bundle':
      return <Package width={ICON_SIZE} height={ICON_SIZE} className={cls} />;
    case 'sweep':
      return <FireFlame width={ICON_SIZE} height={ICON_SIZE} className={cls} />;
    case 'floor':
      return <Shield width={ICON_SIZE} height={ICON_SIZE} className={cls} />;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

type BuilderFields = {
  nameZh: string;
  nameEn: string;
  total: number;
  left: number;
  sLeft: number;
  sTotal: number;
  aLeft: number;
  aTotal: number;
  theme: string;
  heroCard: string;
  price: number;
  status: PoolStatus;
  ebOn: boolean;
  ebMode: 'pool' | 'person';
  ebQuota: number;
  ebPrice: number;
  bunOn: boolean;
  b1Qty: number;
  b1Price: number;
  b2Qty: number;
  b2Price: number;
  swOn: boolean;
  swThresh: number;
  swMode: 'pct' | 'flat';
  swVal: number;
  flOn: boolean;
  floorSingle: string;
  floorMulti: string;
  lastOne: string;
};

function poolToFields(p: Pool): BuilderFields {
  return {
    nameZh: p.nameZh || '',
    nameEn: p.nameEn || '',
    total: p.total,
    left: p.left,
    sLeft: p.sLeft,
    sTotal: p.sTotal,
    aLeft: p.aLeft,
    aTotal: p.aTotal,
    theme: p.theme || 'charizard',
    heroCard: p.heroCard || '',
    price: p.price,
    status: p.status || 'LIVE',
    ebOn: Boolean(p.eb?.on),
    ebMode: p.eb?.mode || 'pool',
    ebQuota: p.eb?.quota ?? 20,
    ebPrice: p.eb?.price ?? 128,
    bunOn: Boolean(p.bun?.on),
    b1Qty: p.bun?.q1 ?? 5,
    b1Price: p.bun?.p1 ?? 700,
    b2Qty: p.bun?.q2 ?? 0,
    b2Price: p.bun?.p2 ?? 0,
    swOn: Boolean(p.sw?.on),
    swThresh: p.sw?.thresh ?? 15,
    swMode: p.sw?.mode || 'pct',
    swVal: p.sw?.val ?? 90,
    flOn: Boolean(p.fl?.on),
    floorSingle: p.fl?.single || '',
    floorMulti: p.fl?.multi || '',
    lastOne: p.fl?.last || '',
  };
}

export default function AdminDrawer({
  api,
  onTriggerBigHit,
}: {
  api: OripaColumnApi;
  onTriggerBigHit: (deductS: boolean) => void;
}) {
  const {
    adminOpen,
    adminTab,
    setAdminTab,
    toggleAdmin,
    builderMode,
    setBuilderMode,
    focusIdx,
    focusPool,
    focusRow,
    pools,
    colKey,
    cols,
    persist,
    draftImg,
    setDraftImg,
    setPoolStatus,
    deductPacks,
    patchFocusPool,
    recordGhostBeforeChange,
    resetFactory,
  } = api;

  const [fields, setFields] = useState<BuilderFields>(() => {
    if (focusPool) return poolToFields(focusPool);
    const preset = poolFromPreset('std');
    return poolToFields({
      ...preset,
      customImg: '',
      forceSnipe: false,
      status: 'LIVE',
    });
  });
  const [imgStatus, setImgStatus] = useState('目前使用：內建高精細金屬卡磚海報');
  const resetArmRef = useRef(false);
  const delArmRef = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const delTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!adminOpen || builderMode !== 'edit' || !focusPool) return;
    setFields(poolToFields(focusPool));
    setDraftImg(focusPool.customImg || '');
    setImgStatus(
      focusPool.customImg
        ? '目前使用：自訂上傳海報圖片 ✓'
        : '目前使用：內建高精細金屬卡磚海報',
    );
  }, [adminOpen, builderMode, focusPool, focusIdx, setDraftImg]);

  const ev = focusPool ? evalPool(focusPool) : null;
  const rc = rowCode(focusIdx);

  const setF = useCallback(<K extends keyof BuilderFields>(key: K, val: BuilderFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: val }));
  }, []);

  const previews = (() => {
    const total = Math.max(1, fields.total);
    const left = Math.max(0, Math.min(total, fields.left));
    const sold = total - left;
    const base = Math.max(1, fields.price);
    let early = '--';
    if (fields.ebMode === 'pool') {
      const rem = Math.max(0, Math.min(left, fields.ebQuota - sold));
      early =
        '看板標籤：首' +
        fields.ebQuota +
        '口' +
        fmtMoney(fields.ebPrice) +
        (rem > 0 ? '[剩' + rem + ']' : ' (已額滿)');
    } else {
      early = '看板標籤：每人首' + fields.ebQuota + '口' + fmtMoney(fields.ebPrice);
    }
    const q1 = Math.max(2, fields.b1Qty);
    const p1 = Math.max(1, fields.b1Price);
    let bundle =
      q1 + '連 = ' + fmtMoney(p1) + ' (折實 ' + fmtMoney(Math.round(p1 / q1)) + '/口)';
    if (fields.b2Qty >= 2 && fields.b2Price > 0) {
      bundle +=
        ' ｜ ' +
        fields.b2Qty +
        '連 = ' +
        fmtMoney(fields.b2Price) +
        ' (折實 ' +
        fmtMoney(Math.round(fields.b2Price / fields.b2Qty)) +
        '/口)';
    }
    const thresh = Math.max(1, fields.swThresh);
    const sampleLeft = left > 0 && left <= thresh ? left : thresh;
    const raw = sampleLeft * base;
    const clearSum =
      fields.swMode === 'flat'
        ? Math.max(sampleLeft, raw - fields.swVal)
        : Math.round((raw * (fields.swVal / 100)) / 10) * 10;
    const sweep =
      '當剩 ' +
      sampleLeft +
      ' 口時，看板自動顯示：全包' +
      fmtMoney(clearSum) +
      ' (均 ' +
      fmtMoney(Math.round(clearSum / sampleLeft)) +
      '/口)';
    return { early, bundle, sweep };
  })();

  const saveBuilder = () => {
    const total = Math.max(1, fields.total);
    const left = Math.max(0, Math.min(total, fields.left));
    const sTotal = Math.max(0, fields.sTotal);
    const sLeft = Math.max(0, Math.min(sTotal, fields.sLeft));
    const aTotal = Math.max(0, fields.aTotal);
    const aLeft = Math.max(0, Math.min(aTotal, fields.aLeft));
    const obj: Pool = {
      nameZh: (fields.nameZh || '未命名獎池').trim(),
      nameEn: (fields.nameEn || 'POOL').trim(),
      theme: fields.theme,
      heroCard: fields.heroCard.trim(),
      customImg: draftImg || '',
      status: left === 0 ? 'SOLD' : fields.status,
      forceSnipe:
        builderMode === 'edit' && pools[focusIdx] ? Boolean(pools[focusIdx].forceSnipe) : false,
      total,
      left,
      sLeft,
      sTotal,
      aLeft,
      aTotal,
      price: Math.max(1, fields.price),
      eb: {
        on: fields.ebOn,
        mode: fields.ebMode,
        quota: Math.max(1, fields.ebQuota),
        price: Math.max(1, fields.ebPrice),
      },
      bun: {
        on: fields.bunOn,
        q1: Math.max(2, fields.b1Qty),
        p1: Math.max(1, fields.b1Price),
        q2: Math.max(0, fields.b2Qty),
        p2: Math.max(0, fields.b2Price),
      },
      sw: {
        on: fields.swOn,
        thresh: Math.max(1, fields.swThresh),
        mode: fields.swMode,
        val: Math.max(1, fields.swVal),
      },
      fl: {
        on: fields.flOn,
        single: fields.floorSingle.trim(),
        multi: fields.floorMulti.trim(),
        last: fields.lastOne.trim(),
      },
    };
    const copy = cloneCols(cols);
    const list = copy[colKey];
    if (builderMode === 'add' && list.length < 12) {
      list.push(obj);
      persist(copy);
      focusRow(list.length - 1, true);
    } else {
      recordGhostBeforeChange(focusIdx);
      list[focusIdx] = obj;
      persist(copy);
    }
    setBuilderMode('edit');
  };

  const onPosterFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setDraftImg(canvas.toDataURL('image/jpeg', 0.84));
        setImgStatus('已載入自訂海報：' + file.name + ' (按儲存生效)');
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  if (!adminOpen) return null;

  const statusBtnClass = (st: PoolStatus) => {
    if (!ev || ev.st !== st) return 'op-btn';
    if (st === 'LIVE') return 'op-btn on-green';
    if (st === 'NEXT') return 'op-btn on-amber';
    if (st === 'SOLD') return 'op-btn on-red';
    return 'op-btn on-cyan';
  };

  return (
    <>
      <div className="adm-backdrop open" onClick={() => toggleAdmin(false)} role="presentation" />
      <aside className="adm-drawer open" aria-label="POKU Admin Console">
        <div className="adm-top">
          <span className="adm-top-title">
            <Settings width={16} height={16} className="inline-icon" />
            POKU POOL 戰術後台 // STAFF CONSOLE
          </span>
          <button type="button" className="adm-close-btn" onClick={() => toggleAdmin(false)}>
            <Xmark width={14} height={14} className="inline-icon" />
            關閉 ESC
          </button>
        </div>

        <div className="adm-tabs">
          <button
            type="button"
            className={`adm-tab${adminTab === 'ops' ? ' active' : ''}`}
            onClick={() => setAdminTab('ops')}
          >
            <Flash width={14} height={14} className="inline-icon" />
            現場快速控台 (LIVE OPS)
          </button>
          <button
            type="button"
            className={`adm-tab${adminTab === 'builder' ? ' active' : ''}`}
            onClick={() => {
              setAdminTab('builder');
              if (builderMode === 'edit' && focusPool) setFields(poolToFields(focusPool));
            }}
          >
            <Plus width={14} height={14} className="inline-icon" />
            新增 / 編輯獎池 (BUILDER)
          </button>
        </div>

        <div className="adm-body">
          {adminTab === 'ops' && focusPool && ev && (
            <div className="adm-pane active" id="paneOps">
              <div className="adm-box">
                <div className="adm-lbl">
                  <span>1. 選擇操作層號 (R01–R12)</span>
                  <span className="c-amber">{rc} · {focusPool.nameZh}</span>
                </div>
                <div className="slot-selector-grid">
                  {pools.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`slot-btn${i === focusIdx ? ' active' : ''}`}
                      onClick={() => focusRow(i, true)}
                    >
                      {rowCode(i)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="adm-box">
                <div className="adm-lbl">
                  <span>2. 一鍵切換狀態 (STATUS)</span>
                  <label style={{ color: 'var(--red)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(focusPool.forceSnipe)}
                      onChange={(e) =>
                        patchFocusPool((p) => {
                          p.forceSnipe = e.target.checked;
                        })
                      }
                      style={{ verticalAlign: 'middle' }}
                    />{' '}
                    <span className="ico-label">
                      強制亮起
                      <Flash width={12} height={12} className="inline-icon" />
                      SNIPE
                    </span>
                  </label>
                </div>
                <div className="g-4">
                  {(['LIVE', 'PAUSE', 'NEXT', 'SOLD'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={statusBtnClass(st)}
                      onClick={() => setPoolStatus(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="adm-box">
                <div className="adm-lbl">
                  <span>3. 免打字扣減口數</span>
                  <span className="c-green">
                    剩餘 {ev.left} / {ev.total} 口 ({ev.pctInt}%)
                  </span>
                </div>
                <div className="g-3" style={{ marginBottom: 6 }}>
                  {[1, 5, 10].map((n) => (
                    <button key={n} type="button" className="op-btn on-green" onClick={() => deductPacks(n)}>
                      -{n}
                    </button>
                  ))}
                </div>
                <div className="g-3">
                  <button
                    type="button"
                    className="op-btn on-red"
                    onClick={() => {
                      recordGhostBeforeChange(focusIdx);
                      patchFocusPool((p) => {
                        p.left = 0;
                        p.sLeft = 0;
                        p.aLeft = 0;
                        p.status = 'SOLD';
                      });
                    }}
                  >
                    <FireFlame width={14} height={14} className="inline-icon" />
                    一鍵全包清台
                  </button>
                  <button
                    type="button"
                    className="op-btn"
                    onClick={() =>
                      patchFocusPool((p) => {
                        p.left = Math.min(p.total, Number(p.left) + 1);
                        if (p.left > 0 && p.status === 'SOLD') p.status = 'LIVE';
                      })
                    }
                  >
                    +1 復原口數
                  </button>
                  <button
                    type="button"
                    className="op-btn"
                    onClick={() =>
                      patchFocusPool((p) => {
                        p.left = p.total;
                        p.sLeft = p.sTotal;
                        p.aLeft = p.aTotal;
                        p.status = 'LIVE';
                      })
                    }
                  >
                    <SystemRestart width={14} height={14} className="inline-icon" />
                    重置滿池
                  </button>
                </div>
              </div>

              <div className="adm-box">
                <div className="adm-lbl">
                  <span>4. S賞 / A賞 大獎殘存與全屏播報</span>
                  <span className="c-amber">
                    S: {ev.sLeft}/{ev.sTotal} | A: {ev.aLeft}/{ev.aTotal}
                  </span>
                </div>
                <div className="g-4" style={{ marginBottom: 8 }}>
                  <button type="button" className="op-btn" onClick={() => patchFocusPool((p) => { p.sLeft = Math.max(0, p.sLeft - 1); })}>
                    S賞 -1
                  </button>
                  <button type="button" className="op-btn" onClick={() => patchFocusPool((p) => { p.sLeft = Math.min(p.sTotal, p.sLeft + 1); })}>
                    S賞 +1
                  </button>
                  <button type="button" className="op-btn" onClick={() => patchFocusPool((p) => { p.aLeft = Math.max(0, p.aLeft - 1); })}>
                    A賞 -1
                  </button>
                  <button type="button" className="op-btn" onClick={() => patchFocusPool((p) => { p.aLeft = Math.min(p.aTotal, p.aLeft + 1); })}>
                    A賞 +1
                  </button>
                </div>
                <button
                  type="button"
                  className="op-btn on-amber"
                  style={{ width: '100%', padding: 12 }}
                  onClick={() => {
                    toggleAdmin(false);
                    onTriggerBigHit(true);
                  }}
                >
                  <Sparks width={16} height={16} className="inline-icon" />
                  抽出 S 賞並觸發 10 秒全屏大獎播報 [H]
                </button>
              </div>

              <div className="adm-box" style={{ marginBottom: 0 }}>
                <div className="adm-lbl">
                  <span>預設資料與儲存</span>
                  <span>LOCALSTORAGE 自動保存</span>
                </div>
                <div className="g-2">
                  <button
                    type="button"
                    className="op-btn"
                    onClick={() => {
                      setBuilderMode('edit');
                      setAdminTab('builder');
                    }}
                  >
                    <EditPencil width={14} height={14} className="inline-icon" />
                    編輯此池計價 / 海報
                  </button>
                  <button
                    type="button"
                    className="op-btn"
                    onClick={() => {
                      if (!resetArmRef.current) {
                        resetArmRef.current = true;
                        if (resetTimer.current) clearTimeout(resetTimer.current);
                        resetTimer.current = setTimeout(() => {
                          resetArmRef.current = false;
                        }, 3000);
                        return;
                      }
                      resetArmRef.current = false;
                      resetFactory();
                    }}
                  >
                    <SystemRestart width={14} height={14} className="inline-icon" />
                    還原出廠示範數據
                  </button>
                </div>
              </div>
            </div>
          )}

          {adminTab === 'builder' && (
            <div className="adm-pane active" id="paneBuilder">
              {/* Builder abbreviated — key fields from original */}
              <div className="adm-box">
                <div className="adm-lbl">
                  <span>快速範本 &amp; 行數管理</span>
                </div>
                <div className="g-2" style={{ marginBottom: 8 }}>
                  <button
                    type="button"
                    className={`op-btn${builderMode === 'edit' ? ' on-amber' : ''}`}
                    onClick={() => setBuilderMode('edit')}
                  >
                    <EditPencil width={14} height={14} className="inline-icon" />
                    編輯當前層 ({rc})
                  </button>
                  <button
                    type="button"
                    className={`op-btn${builderMode === 'add' ? ' on-amber' : ''}`}
                    onClick={() => {
                      if (pools.length >= 12) return;
                      setBuilderMode('add');
                      const preset = poolFromPreset('std');
                      setFields(poolToFields({ ...preset, customImg: '', forceSnipe: false } as Pool));
                    }}
                  >
                    <Plus width={14} height={14} className="inline-icon" />
                    新增一行獎池
                  </button>
                </div>
                <div className="chip-bar">
                  {(['std', 'vip', 'flash', 'copy'] as const).map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      className="chip-btn"
                      onClick={() => {
                        if (tpl === 'copy' && focusPool) {
                          const next = poolToFields(focusPool);
                          next.nameZh += ' (新)';
                          setFields(next);
                          return;
                        }
                        const row = poolFromPresetKey(tpl);
                        if (row) setFields(poolToFields(row));
                      }}
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="adm-box">
                <div className="adm-lbl">
                  <span>A. 獎池基本資料 &amp; 專屬海報</span>
                </div>
                <div className="f-grid-2">
                  <div className="f-grp">
                    <label>中文主池名</label>
                    <input className="f-in" value={fields.nameZh} onChange={(e) => setF('nameZh', e.target.value)} />
                  </div>
                  <div className="f-grp">
                    <label>英文簡標</label>
                    <input className="f-in" value={fields.nameEn} onChange={(e) => setF('nameEn', e.target.value)} />
                  </div>
                </div>
                <div className="f-grid-2">
                  <div className="f-grp">
                    <label>總口數</label>
                    <input type="number" className="f-in" value={fields.total} onChange={(e) => setF('total', Number(e.target.value))} />
                  </div>
                  <div className="f-grp">
                    <label>剩餘口數</label>
                    <input type="number" className="f-in" value={fields.left} onChange={(e) => setF('left', Number(e.target.value))} />
                  </div>
                </div>
                <div className="f-grid-2">
                  <div className="f-grp">
                    <label>S賞 (殘存 / 總數)</label>
                    <div className="g-2">
                      <input type="number" className="f-in" value={fields.sLeft} onChange={(e) => setF('sLeft', Number(e.target.value))} />
                      <input type="number" className="f-in" value={fields.sTotal} onChange={(e) => setF('sTotal', Number(e.target.value))} />
                    </div>
                  </div>
                  <div className="f-grp">
                    <label>A賞 (殘存 / 總數)</label>
                    <div className="g-2">
                      <input type="number" className="f-in" value={fields.aLeft} onChange={(e) => setF('aLeft', Number(e.target.value))} />
                      <input type="number" className="f-in" value={fields.aTotal} onChange={(e) => setF('aTotal', Number(e.target.value))} />
                    </div>
                  </div>
                </div>
                <div className="f-grp">
                  <label>海報頭獎主卡字樣</label>
                  <input className="f-in" value={fields.heroCard} onChange={(e) => setF('heroCard', e.target.value)} />
                </div>
                <div className="f-grid-2">
                  <div className="f-grp">
                    <label>單抽基準價 ($)</label>
                    <input type="number" className="f-in" value={fields.price} onChange={(e) => setF('price', Number(e.target.value))} />
                  </div>
                  <div className="f-grp">
                    <label>狀態</label>
                    <select className="f-in" value={fields.status} onChange={(e) => setF('status', e.target.value as PoolStatus)}>
                      <option value="LIVE">LIVE</option>
                      <option value="PAUSE">PAUSE</option>
                      <option value="NEXT">NEXT</option>
                      <option value="SOLD">SOLD</option>
                    </select>
                  </div>
                </div>
                <div className="f-grp">
                  <label>上傳自訂海報</label>
                  <input type="file" className="f-in" accept="image/*" onChange={(e) => onPosterFile(e.target.files?.[0])} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{imgStatus}</span>
                </div>
              </div>

              <div className={`mod-card${fields.ebOn ? ' on' : ''}`}>
                <ModHead label="1. 首抽早鳥價" kind="early" on={() => setF('ebOn', !fields.ebOn)} />
                {fields.ebOn && (
                  <div className="mod-body">
                    <EbFields fields={fields} setF={setF} />
                    <div className="calc-preview">{previews.early}</div>
                  </div>
                )}
              </div>

              <div className={`mod-card${fields.bunOn ? ' on' : ''}`}>
                <ModHead label="2. 多連抽階梯價" kind="bundle" on={() => setF('bunOn', !fields.bunOn)} />
                {fields.bunOn && (
                  <div className="mod-body">
                    <ModNumber label="階梯1 連抽" value={fields.b1Qty} onChange={(v) => setF('b1Qty', v)} />
                    <ModNumber label="階梯1 總價" value={fields.b1Price} onChange={(v) => setF('b1Price', v)} />
                    <ModNumber label="階梯2 連抽" value={fields.b2Qty} onChange={(v) => setF('b2Qty', v)} />
                    <ModNumber label="階梯2 總價" value={fields.b2Price} onChange={(v) => setF('b2Price', v)} />
                    <div className="calc-preview">{previews.bundle}</div>
                  </div>
                )}
              </div>

              <div className={`mod-card${fields.swOn ? ' on' : ''}`}>
                <ModHead label="3. 尾段全包清台價" kind="sweep" on={() => setF('swOn', !fields.swOn)} />
                {fields.swOn && (
                  <div className="mod-body">
                    <ModNumber label="觸發門檻 (剩餘口數)" value={fields.swThresh} onChange={(v) => setF('swThresh', v)} />
                    <ModSelect label="全包公式" value={fields.swMode} onChange={(v) => setF('swMode', v as 'pct' | 'flat')}>
                      <option value="pct">按剩餘口數 × 折數 %</option>
                      <option value="flat">原總價固定直減 $</option>
                    </ModSelect>
                    <ModNumber label="折數 % 或直減 $" value={fields.swVal} onChange={(v) => setF('swVal', v)} />
                    <div className="calc-preview">{previews.sweep}</div>
                  </div>
                )}
              </div>

              <div className={`mod-card${fields.flOn ? ' on' : ''}`}>
                <ModHead label="4. 保底與尾賞" kind="floor" on={() => setF('flOn', !fields.flOn)} />
                {fields.flOn && (
                  <div className="mod-body">
                    <div className="f-grp">
                      <label className="ico-label">
                        <Shield width={12} height={12} className="inline-icon" />
                        單抽保底
                      </label>
                      <input className="f-in" value={fields.floorSingle} onChange={(e) => setF('floorSingle', e.target.value)} />
                    </div>
                    <div className="f-grp">
                      <label className="ico-label">
                        <Lock width={12} height={12} className="inline-icon" />
                        連抽必中
                      </label>
                      <input className="f-in" value={fields.floorMulti} onChange={(e) => setF('floorMulti', e.target.value)} />
                    </div>
                    <div className="f-grp">
                      <label className="ico-label">
                        <Gift width={12} height={12} className="inline-icon" />
                        尾賞
                      </label>
                      <input className="f-in" value={fields.lastOne} onChange={(e) => setF('lastOne', e.target.value)} />
                    </div>
                  </div>
                )}
              </div>

              <ButtonRow
                saveBuilder={saveBuilder}
                canDelete={builderMode === 'edit' && pools.length > 1}
                onDelete={() => {
                  if (!delArmRef.current) {
                    delArmRef.current = true;
                    if (delTimer.current) clearTimeout(delTimer.current);
                    delTimer.current = setTimeout(() => {
                      delArmRef.current = false;
                    }, 3000);
                    return;
                  }
                  delArmRef.current = false;
                  const copy = cloneCols(cols);
                  copy[colKey].splice(focusIdx, 1);
                  persist(copy);
                  focusRow(Math.max(0, focusIdx - 1), true);
                  setBuilderMode('edit');
                }}
              />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function ModHead({
  label,
  kind,
  on,
}: {
  label: string;
  kind: 'early' | 'bundle' | 'sweep' | 'floor';
  on: () => void;
}) {
  return (
    <div className="mod-head" onClick={on} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && on()}>
      <span className="ico-label">
        <ModIcon kind={kind} />
        {label}
      </span>
    </div>
  );
}

function EbFields({
  fields,
  setF,
}: {
  fields: BuilderFields;
  setF: <K extends keyof BuilderFields>(key: K, val: BuilderFields[K]) => void;
}) {
  return (
    <div className="f-grid-2">
      <ModSelect label="首抽模式" value={fields.ebMode} onChange={(v) => setF('ebMode', v as 'pool' | 'person')}>
        <option value="pool">全池首 N 口</option>
        <option value="person">每人限首 N 口</option>
      </ModSelect>
      <ModNumber label="首 N 口名額" value={fields.ebQuota} onChange={(v) => setF('ebQuota', v)} />
      <ModNumber label="早鳥特價" value={fields.ebPrice} onChange={(v) => setF('ebPrice', v)} />
    </div>
  );
}

function ModSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="f-grp">
      <label>{label}</label>
      <select className="f-in" value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  );
}

function ModNumber({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="f-grp">
      <label>{label}</label>
      <input type="number" className="f-in" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function ButtonRow({
  saveBuilder,
  canDelete,
  onDelete,
}: {
  saveBuilder: () => void;
  canDelete: boolean;
  onDelete: () => void;
}) {
  return (
    <div className="g-2" style={{ marginTop: 12 }}>
      <button type="button" className="op-btn on-green" style={{ padding: 12 }} onClick={saveBuilder}>
        儲存並更新看板
      </button>
      {canDelete && (
        <button type="button" className="op-btn on-red" style={{ padding: 12 }} onClick={onDelete}>
          刪除此行獎池
        </button>
      )}
    </div>
  );
}