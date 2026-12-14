'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BIG_HIT_MS, FONT_MODES, RATIO_MODES, ROTATE_MS } from './constants';
import { FACTORY_DATA } from './factory-data';
import { evalPool, fmtMoney, rowCode } from './pool-eval';
import { cloneCols, loadSavedCols, persistCols } from './storage';
import type {
  AdminTab,
  BuilderMode,
  ColKey,
  ColsData,
  Pool,
  PoolStatus,
  PosterFit,
} from './types';

export function useOripaColumn() {
  const [cols, setCols] = useState<ColsData>(() => loadSavedCols());
  const [colKey, setColKey] = useState<ColKey>('A');
  const [focusIdx, setFocusIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [fontIdx, setFontIdx] = useState(0);
  const [ratioIdx, setRatioIdx] = useState(0);
  const [posterFit, setPosterFit] = useState<PosterFit>('contain');
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('ops');
  const [builderMode, setBuilderMode] = useState<BuilderMode>('edit');
  const [draftImg, setDraftImg] = useState('');
  const [ghostMap, setGhostMap] = useState<Record<string, number>>({});
  const [bigHitOpen, setBigHitOpen] = useState(false);
  const [clock, setClock] = useState('--:--:--');
  const [hydrated, setHydrated] = useState(false);

  const colsRef = useRef(cols);
  colsRef.current = cols;

  const rotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const posterRotFillRef = useRef<HTMLDivElement>(null);
  const fhGhostRef = useRef<HTMLDivElement>(null);
  const bhTimerRef = useRef<HTMLDivElement>(null);
  const stageHostRef = useRef<HTMLDivElement>(null);
  const tvFrameRef = useRef<HTMLDivElement>(null);

  const pools = cols[colKey] ?? [];
  const focusPool = pools[focusIdx];
  const focusEv = focusPool ? evalPool(focusPool) : null;

  useEffect(() => {
    setHydrated(true);
    setCols(loadSavedCols());
  }, []);

  const persist = useCallback((next: ColsData) => {
    setCols(next);
    persistCols(next);
  }, []);

  const curPools = useCallback(() => cols[colKey] ?? [], [cols, colKey]);

  const recordGhostBeforeChange = useCallback(
    (idx: number) => {
      const pool = curPools()[idx];
      if (!pool) return;
      const pctInt = Math.round((Math.max(0, pool.left) / Math.max(1, pool.total)) * 100);
      const key = colKey + '_' + idx;
      setGhostMap((prev) => ({
        ...prev,
        [key]: Math.max(prev[key] ?? 0, pctInt),
      }));
    },
    [colKey, curPools],
  );

  const resetRotProgress = useCallback(() => {
    const bar = posterRotFillRef.current;
    if (!bar) return;
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(0)';
    if (!autoRotate) return;
    void bar.offsetWidth;
    bar.style.transition = `transform ${ROTATE_MS}ms linear`;
    bar.style.transform = 'scaleX(1)';
  }, [autoRotate]);

  const scheduleRotation = useCallback(() => {
    if (rotTimer.current) clearTimeout(rotTimer.current);
    resetRotProgress();
    if (!autoRotate) return;

    rotTimer.current = setTimeout(() => {
      setFocusIdx((prev) => {
        const list = colsRef.current[colKey] ?? [];
        if (list.length <= 1) return prev;
        let next = (prev + 1) % list.length;
        for (let i = 0; i < list.length; i++) {
          const cand = (prev + 1 + i) % list.length;
          if (evalPool(list[cand]).st !== 'SOLD') {
            next = cand;
            break;
          }
        }
        return next;
      });
      scheduleRotation();
    }, ROTATE_MS);
  }, [autoRotate, colKey, resetRotProgress]);

  useEffect(() => {
    scheduleRotation();
    return () => {
      if (rotTimer.current) clearTimeout(rotTimer.current);
    };
  }, [scheduleRotation, focusIdx, colKey, autoRotate]);

  useEffect(() => {
    if (!focusEv || !fhGhostRef.current) return;
    const gKey = colKey + '_' + focusIdx;
    const prevGhost = ghostMap[gKey] !== undefined ? ghostMap[gKey] : focusEv.pctInt;
    const fhGhost = fhGhostRef.current;
    fhGhost.style.transition = 'none';
    fhGhost.style.width = `${prevGhost}%`;
    requestAnimationFrame(() => {
      void fhGhost.offsetWidth;
      fhGhost.style.transition = 'width 0.9s cubic-bezier(0.16, 1, 0.3, 1)';
      fhGhost.style.width = `${focusEv.pctInt}%`;
    });
  }, [focusEv?.pctInt, colKey, focusIdx, ghostMap]);

  useEffect(() => {
    const updates: Record<string, number> = {};
    document.querySelectorAll<HTMLElement>('[data-ghost-key]').forEach((gEl) => {
      const k = gEl.getAttribute('data-ghost-key');
      const target = Number(gEl.getAttribute('data-target-pct'));
      if (!k || Number.isNaN(target)) return;
      const stored = ghostMap[k];
      if (stored !== undefined && stored > target) {
        void gEl.offsetWidth;
        gEl.style.width = `${target}%`;
        updates[k] = target;
      }
    });
    if (Object.keys(updates).length > 0) {
      setGhostMap((prev) => ({ ...prev, ...updates }));
    }
  }, [pools, colKey, ghostMap]);

  const applyRatioFrame = useCallback(() => {
    const host = stageHostRef.current;
    const frame = tvFrameRef.current;
    if (!host || !frame) return;
    const mode = RATIO_MODES[ratioIdx];

    if (mode === '滿屏AUTO') {
      host.style.width = '100vw';
      host.style.height = '100vh';
      frame.style.width = '100%';
      frame.style.height = '100%';
      host.classList.remove('framed');
      return;
    }

    host.style.width = '';
    host.style.height = '';
    frame.style.width = '100%';
    frame.style.height = '100%';
    host.classList.add('framed');

    if (mode === '16:10') {
      const target = 16 / 10;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw / vh > target) {
        host.style.height = `${vh}px`;
        host.style.width = `${Math.round(vh * target)}px`;
      } else {
        host.style.width = `${vw}px`;
        host.style.height = `${Math.round(vw / target)}px`;
      }
    }
  }, [ratioIdx]);

  useEffect(() => {
    applyRatioFrame();
    window.addEventListener('resize', applyRatioFrame);
    return () => window.removeEventListener('resize', applyRatioFrame);
  }, [applyRatioFrame]);

  useEffect(() => {
    const tick = () => {
      try {
        setClock(
          new Date().toLocaleTimeString('en-GB', {
            timeZone: 'Asia/Hong_Kong',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        );
      } catch {
        setClock('LIVE HKT');
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const fm = FONT_MODES[fontIdx];
    document.documentElement.style.setProperty('--font-boost', String(fm.mult));
  }, [fontIdx]);

  const density = useMemo(() => {
    const count = Math.max(1, pools.length);
    if (count <= 7) return 'spacious';
    if (count <= 9) return 'medium';
    return 'compact';
  }, [pools.length]);

  const kpis = useMemo(() => {
    let liveN = 0;
    let snipeN = 0;
    let sHitsN = 0;
    let packsN = 0;
    pools.forEach((p) => {
      const ev = evalPool(p);
      if (ev.st === 'LIVE') liveN++;
      if (ev.isSnipe) snipeN++;
      if (ev.st !== 'SOLD') {
        sHitsN += ev.sLeft;
        packsN += ev.left;
      }
    });
    return { liveN, snipeN, sHitsN, packsN };
  }, [pools]);

  const focusRow = useCallback(
    (idx: number, lockRotation?: boolean) => {
      const list = curPools();
      if (idx < 0 || idx >= list.length) return;
      setFocusIdx(idx);
      if (lockRotation) setAutoRotate(false);
    },
    [curPools],
  );

  const switchCol = useCallback(
    (key: ColKey) => {
      setColKey(key);
      setFocusIdx(0);
      setAutoRotate(true);
      setBuilderMode('edit');
    },
    [],
  );

  const toggleAdmin = useCallback((openVal?: boolean) => {
    setAdminOpen((o) => (typeof openVal === 'boolean' ? openVal : !o));
  }, []);

  const closeBigHit = useCallback(() => {
    if (hitTimer.current) clearTimeout(hitTimer.current);
    setBigHitOpen(false);
  }, []);

  const triggerBigHit = useCallback(
    (deductS: boolean) => {
      const list = cols[colKey] ?? [];
      const p = list[focusIdx];
      if (!p) return;

      let nextCols = cols;
      if (deductS) {
        recordGhostBeforeChange(focusIdx);
        const copy = cloneCols(cols);
        const row = copy[colKey][focusIdx];
        if (row.sLeft > 0) row.sLeft -= 1;
        if (row.left > 0) row.left -= 1;
        if (row.left === 0) row.status = 'SOLD';
        nextCols = copy;
        persist(nextCols);
      }

      setBigHitOpen(true);
      const bar = bhTimerRef.current;
      if (bar) {
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(1)';
        void bar.offsetWidth;
        bar.style.transition = `transform ${BIG_HIT_MS}ms linear`;
        bar.style.transform = 'scaleX(0)';
      }
      if (hitTimer.current) clearTimeout(hitTimer.current);
      hitTimer.current = setTimeout(closeBigHit, BIG_HIT_MS);
    },
    [closeBigHit, colKey, cols, focusIdx, persist, recordGhostBeforeChange],
  );

  const patchFocusPool = useCallback(
    (patch: (p: Pool) => void) => {
      const copy = cloneCols(cols);
      const row = copy[colKey][focusIdx];
      if (!row) return;
      patch(row);
      persist(copy);
    },
    [colKey, cols, focusIdx, persist],
  );

  const setPoolStatus = useCallback(
    (st: PoolStatus) => {
      recordGhostBeforeChange(focusIdx);
      patchFocusPool((p) => {
        p.status = st;
        if (st === 'SOLD') p.left = 0;
        else if (st === 'LIVE' && p.left === 0) p.left = p.total;
      });
    },
    [focusIdx, patchFocusPool, recordGhostBeforeChange],
  );

  const deductPacks = useCallback(
    (amount: number) => {
      recordGhostBeforeChange(focusIdx);
      patchFocusPool((p) => {
        p.left = Math.max(0, Number(p.left) - amount);
        if (p.left === 0) p.status = 'SOLD';
        else if (p.status === 'NEXT') p.status = 'LIVE';
      });
    },
    [focusIdx, patchFocusPool, recordGhostBeforeChange],
  );

  const resetFactory = useCallback(() => {
    const next = cloneCols(FACTORY_DATA);
    persist(next);
    setGhostMap({});
    setFocusIdx(0);
  }, [persist]);

  return {
    hydrated,
    cols,
    persist,
    colKey,
    switchCol,
    focusIdx,
    focusRow,
    pools,
    focusPool,
    focusEv,
    density,
    kpis,
    autoRotate,
    setAutoRotate,
    fontIdx,
    setFontIdx,
    ratioIdx,
    setRatioIdx,
    posterFit,
    setPosterFit,
    adminOpen,
    adminTab,
    setAdminTab,
    toggleAdmin,
    builderMode,
    setBuilderMode,
    draftImg,
    setDraftImg,
    ghostMap,
    recordGhostBeforeChange,
    bigHitOpen,
    closeBigHit,
    triggerBigHit,
    clock,
    stageHostRef,
    tvFrameRef,
    posterRotFillRef,
    fhGhostRef,
    bhTimerRef,
    setPoolStatus,
    deductPacks,
    patchFocusPool,
    resetFactory,
    fmtMoney,
    rowCode,
    evalPool,
  };
}

export type OripaColumnApi = ReturnType<typeof useOripaColumn>;