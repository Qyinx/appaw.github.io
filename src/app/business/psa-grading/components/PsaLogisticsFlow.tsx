'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';

type Step = {
  t: string;
  en: string;
  s: string;
  es: string;
  st: string;
  d: string;
  n: string;
};

const ZH: Step[] = [
  {
    t: '門市親身託付',
    en: 'IN-STORE HANDOVER',
    s: '高清監控下當面點收，免填英文卡名及繁瑣表單',
    es: 'Checked in person under HD CCTV · no paperwork',
    st: '待託付',
    d: '預約後，攜卡親臨 POKU。我們即場與您逐張核對數量，確認無誤，方才收下。',
    n: '交卡前請置於卡套與硬卡夾之中',
  },
  {
    t: '專屬實拍預評',
    en: 'HD PRE-GRADING',
    s: '拍攝正反面，標示置中及局部微瑕',
    es: 'HD front & back photos with conservative flaw notes',
    st: '預評中',
    d: '我們逐張拍攝正反面，置中與局部微瑕一一標示，不誇大，亦不隱瞞，報告專屬呈上。',
    n: '初步評估僅屬保守參考，實際評級以 PSA 為準',
  },
  {
    t: '從容抉擇',
    en: 'GO / NO-GO REPORT',
    s: '手機檢視專屬報告，逐張決定送評或取回',
    es: 'Review online · send to PSA or collect raw, card by card',
    st: '待抉擇',
    d: '閱畢報告，送評與否全由您定奪。不送評的卡，安然奉還，不加催促。',
    n: '決定權始終在您手中',
  },
  {
    t: '簽署及過數生效',
    en: 'SIGN & PAY TO CONFIRM',
    s: '線上電子簽署，核實收妥款項後正式生效',
    es: 'E-signature · confirmed once payment is verified',
    st: '待簽署',
    d: '決定送評後，線上簽署並完成付款；我們核實收妥款項，委託方正式生效。',
    n: '生效之前，隨時可以更改決定',
  },
  {
    t: '批次追蹤',
    en: 'BATCH TRACKING',
    s: '編入批次啟程，進度隨時查看',
    es: 'In transit to PSA · progress visible at any time',
    st: '追蹤中',
    d: '生效的卡編入同一批次前往 PSA，進度可於網頁或 iOS 隨時查看。如 PSA 因卡的價值上調收費（upcharge），我們會即時通知補付差額，並附上依據。',
    n: 'Batch № 於編入時發出',
  },
  {
    t: '回港取卡',
    en: 'COLLECTION',
    s: '回港逐張檢查，十四日內親身取回',
    es: 'Checked on return · collect in person within 14 days',
    st: '待取卡',
    d: '卡回港後，我們逐張檢查封裝與標籤，確認妥當，再通知您於十四日內取回。取卡時，請攜同預約確認資料。',
    n: '檢查妥當，方才通知',
  },
];

const EN: Step[] = [
  {
    t: 'In-store handover',
    en: 'IN-STORE HANDOVER',
    s: 'Checked in person under HD CCTV · no paperwork',
    es: '高清監控下當面點收，免填英文卡名及繁瑣表單',
    st: 'Awaiting handover',
    d: 'After booking, bring your cards to POKU. We count every card with you in person, and only take them in once the count is confirmed.',
    n: 'Sleeve cards and place them in a hard holder before handover',
  },
  {
    t: 'HD pre-grading',
    en: 'HD PRE-GRADING',
    s: 'HD front & back photos with conservative flaw notes',
    es: '拍攝正反面，標示置中及局部微瑕',
    st: 'Pre-grading',
    d: 'We photograph the front and back of every card, marking centering and local flaws. Nothing is overstated or hidden. The report is yours.',
    n: 'Pre-grading is a conservative visual reference. PSA issues the official grade.',
  },
  {
    t: 'Go / No-go',
    en: 'GO / NO-GO REPORT',
    s: 'Review online · send to PSA or collect raw, card by card',
    es: '手機檢視專屬報告，逐張決定送評或取回',
    st: 'Awaiting decision',
    d: 'Read the report, then decide card by card. Cards you do not send are returned as they are. There is no pressure to submit.',
    n: 'The decision stays with you',
  },
  {
    t: 'Sign & pay to confirm',
    en: 'SIGN & PAY TO CONFIRM',
    s: 'E-signature · confirmed once payment is verified',
    es: '線上電子簽署，核實收妥款項後正式生效',
    st: 'Awaiting signature',
    d: 'If you proceed, sign online and complete payment. The submission takes effect only after we verify the payment.',
    n: 'You may change your decision until it takes effect',
  },
  {
    t: 'Batch tracking',
    en: 'BATCH TRACKING',
    s: 'In transit to PSA · progress visible at any time',
    es: '編入批次啟程，進度隨時查看',
    st: 'Tracking',
    d: 'Confirmed cards travel to PSA in one batch. Track progress on the web or iOS. If PSA raises the fee because of card value (upcharge), we notify you at once and show the basis.',
    n: 'Batch № is issued when the cards are assigned',
  },
  {
    t: 'Collection',
    en: 'COLLECTION',
    s: 'Checked on return · collect in person within 14 days',
    es: '回港逐張檢查，十四日內親身取回',
    st: 'Awaiting collection',
    d: 'When the cards return, we inspect every case and label, then notify you to collect in person within 14 days. Bring your booking confirmation.',
    n: 'We notify you only after the inspection is complete',
  },
];

const STEP_COUNT = ZH.length;
const ROUTE_D = 'M210 20 C120 140 300 220 210 320 C120 420 300 500 210 620';

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function readTrackProgress(track: HTMLElement, sticky: HTMLElement): number {
  const rect = track.getBoundingClientRect();
  const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
  const travel = rect.height - sticky.offsetHeight;
  if (travel <= 0) return 0;
  return clamp01((stickyTop - rect.top) / travel);
}

function offsetTopWithin(el: HTMLElement, ancestor: HTMLElement): number {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    y += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return y;
}

function followActiveStep(wrap: HTMLElement, list: HTMLElement): void {
  const step = list.querySelector<HTMLElement>('.plf-step.on');
  if (!step) {
    list.style.transform = 'translate3d(0,0,0)';
    return;
  }

  const cs = getComputedStyle(wrap);
  const padTop = Number.parseFloat(cs.paddingTop) || 0;
  const padBot = Number.parseFloat(cs.paddingBottom) || 0;
  const pad = 12;
  const viewTop = padTop + pad;
  const viewBot = wrap.clientHeight - padBot - pad;
  const viewH = Math.max(0, viewBot - viewTop);
  const stepTop = padTop + offsetTopWithin(step, list);
  const stepH = step.offsetHeight;
  const maxShift = Math.max(0, padTop + list.scrollHeight + padBot - wrap.clientHeight);
  let shift = 0;

  if (stepH >= viewH) {
    shift = stepTop - viewTop;
  } else {
    shift = stepTop + stepH / 2 - wrap.clientHeight / 2;
    const nextTop = stepTop - shift;
    const nextBot = nextTop + stepH;
    if (nextTop < viewTop) shift -= viewTop - nextTop;
    if (nextBot > viewBot) shift += nextBot - viewBot;
  }

  shift = Math.min(maxShift, Math.max(0, shift));
  list.style.transition = 'none';
  list.style.transform = `translate3d(0, ${-shift}px, 0)`;
}

export default function PsaLogisticsFlow() {
  const { language } = useLanguage();
  const zh = language !== 'en';
  const steps = zh ? ZH : EN;
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const listWrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [p, setP] = useState(0);
  const routeRef = useRef<SVGPathElement>(null);
  const [nodes, setNodes] = useState<{x:number;y:number}[]>([]);
  const [obj, setObj] = useState({x:210,y:70});
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setIsMobile(mq.matches);
      setReducedMotion(rm.matches);
    };
    sync();
    mq.addEventListener('change', sync);
    rm.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      rm.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const track = trackRef.current;
      const sticky = stickyRef.current;
      if (!track || !sticky) return;
      setP(readTrackProgress(track, sticky));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const path = routeRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    setNodes(Array.from({length: STEP_COUNT}, (_, i) => {
      const pt = path.getPointAtLength(len * ((i + 0.5) / STEP_COUNT));
      return { x: pt.x, y: pt.y };
    }));
    const pt = path.getPointAtLength(len * Math.min(0.985, Math.max(0.015, p)));
    setObj({ x: pt.x, y: pt.y });
  }, [p]);

  const active = Math.min(STEP_COUNT - 1, Math.floor(p * STEP_COUNT));
  const stage =
    active < 2 ? 'raw' : active === 2 ? 'choice' : active === 3 ? 'sleeve' : active === 4 ? 'package' : 'slab';

  useLayoutEffect(() => {
    const wrap = listWrapRef.current;
    const list = listRef.current;
    if (!wrap || !list) return;
    if (isMobile || reducedMotion) {
      list.style.transform = '';
      return;
    }
    followActiveStep(wrap, list);
    const ro = new ResizeObserver(() => followActiveStep(wrap, list));
    ro.observe(wrap);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active, language, isMobile, reducedMotion]);

  return (
    <div className="plf">
      <style>{`
 .plf{--rice:#F4F1EA;--ink:#111;--org:#F0441E;--gold:#A38655;background:var(--rice);color:var(--ink);font-family:"Noto Sans TC",sans-serif}
 .plf-head{max-width:1180px;margin:auto;padding:96px 24px 40px}
 .plf-kick{font-size:12px;letter-spacing:.28em;color:var(--gold);text-transform:uppercase}
 .plf-head h2{font-family:"Noto Serif TC",serif;font-size:clamp(34px,5vw,58px);font-weight:600;letter-spacing:.06em;margin:18px 0 10px}
 .plf-sub{font-family:Georgia,serif;font-style:italic;color:#777}
 .plf-intro{max-width:640px;line-height:1.9;color:#444;margin-top:22px}
 .plf-track{position:relative;height:420vh;max-width:1180px;margin:auto}
 .plf-sticky{position:sticky;top:var(--site-sticky-below-header);height:calc(100dvh - var(--site-sticky-below-header));display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr);align-items:stretch;overflow:hidden;min-height:0}
 .plf-stage{position:relative;height:100%;min-height:0;display:grid;place-items:center;overflow:hidden}
 .plf-stage svg{height:92%;width:min(92vw,460px);max-height:100%}
 .plf-list-wrap{min-width:0;min-height:0;height:100%;overflow:hidden;padding:24px 24px 24px 8px}
 .plf-list{display:grid;gap:0;will-change:transform;position:relative;padding-left:clamp(38px,4vw,64px);margin:0;list-style:none}
 .plf-rail{position:absolute;left:10px;top:14px;bottom:14px;width:1px;background:#ddd6c8}
 .plf-rail-fill{position:absolute;left:0;top:0;width:100%;background:var(--org)}
 .plf-step{position:relative;border-top:1px solid #e7e0d2}
 .plf-step:last-child{border-bottom:1px solid #e7e0d2}
 .plf-node{position:absolute;left:calc(-1 * clamp(38px,4vw,64px) + 3.5px);top:34px;width:13px;height:13px;border-radius:50%;background:var(--rice);border:1.5px solid rgba(17,17,17,.4);z-index:1;transition:background .5s,border-color .5s,box-shadow .5s}
 .plf-step.passed .plf-node{background:var(--ink);border-color:var(--ink)}
 .plf-step.on .plf-node{background:var(--org);border-color:var(--org);box-shadow:0 0 0 6px rgba(240,68,30,.14)}
 .plf-step-heading{margin:0;font:inherit}
 .plf-step-btn{width:100%;display:grid;grid-template-columns:62px 1fr auto;align-items:start;gap:6px clamp(16px,3vw,28px);text-align:left;padding:18px 4px 2px;min-height:60px;background:none;border:0;cursor:pointer;font:inherit;color:inherit}
 .plf-num{font-family:var(--font-numeric,"Cormorant Garamond",Georgia,serif);font-weight:700;font-size:50px;line-height:1.05;letter-spacing:.01em;font-variant-numeric:lining-nums tabular-nums;color:#B9975B;transition:color .45s}
 .plf-step.on .plf-num{color:var(--org)}
 .plf-head-main{display:block;min-width:0}
 .plf-step-title{display:block;font-family:"Noto Sans TC",sans-serif;font-weight:700;font-size:clamp(22px,3vw,29px);letter-spacing:.05em;line-height:1.35;margin:0;transition:color .45s}
 .plf-step:not(.on) .plf-step-title{color:rgba(17,17,17,.55)}
 .plf-en{font-family:var(--font-mono,serif);font-size:13px;font-weight:700;letter-spacing:.26em;color:rgba(17,17,17,.55);text-transform:uppercase;margin-left:14px;white-space:nowrap}
 .plf-short{display:block;margin:0;padding:0 4px 8px calc(66px + clamp(16px,3vw,28px));font-size:14.5px;line-height:1.65;color:rgba(17,17,17,.7);letter-spacing:.03em}
 .plf-eshort{display:block;font-size:12.5px;color:rgba(17,17,17,.4);letter-spacing:.04em}
 .plf-head-right{display:flex;align-items:center;gap:14px}
 .plf-pill{font-family:var(--font-mono,serif);font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;border:1px solid #ddd6c8;border-radius:999px;padding:5px 12px;color:rgba(17,17,17,.55);white-space:nowrap;align-self:center;transition:border-color .45s,color .45s}
 .plf-step.on .plf-pill{border-color:var(--org);color:var(--org)}
 .plf-plus{font-family:var(--font-mono,monospace);font-size:16px;color:rgba(17,17,17,.4);align-self:center;transition:transform .5s,color .5s}
 .plf-step.on .plf-plus{transform:rotate(45deg);color:var(--org)}
 .plf-detail{display:none;padding:4px 4px 18px;max-width:38em;color:rgba(17,17,17,.7);font-size:16px;line-height:1.9}
 .plf-step.on .plf-detail{display:block}
 .plf-note{display:flex;flex-wrap:wrap;gap:6px 22px;margin-top:12px;padding-top:10px;border-top:1px solid #e7e0d2;font-family:var(--font-mono,serif);font-size:12.5px;font-weight:700;letter-spacing:.18em;color:rgba(17,17,17,.55);text-transform:uppercase}
 .plf-mobile{display:none}
 .plf-foot{max-width:1180px;margin:auto;padding:28px 24px 72px;color:#777;font-size:13px;line-height:1.9;border-top:1px solid #e3dccf}
 @media (prefers-reduced-motion:reduce){
  .plf-track{height:auto}
  .plf-sticky{position:relative;top:auto;height:auto;overflow:visible}
  .plf-list{transform:none!important;transition:none}
  .plf-step{opacity:1}
  .plf-detail{display:block}
 }
 @media(max-width:767px){
  .plf-head{padding:64px 20px 16px}
  .plf-track{height:348vh}
  .plf-sticky{grid-template-columns:1fr}
  .plf-list-wrap{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
  .plf-list{transform:none!important}
  .plf-detail{display:block}
  .plf-mobile{display:block;position:absolute;left:0;right:0;bottom:0;padding:56px 24px calc(96px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--rice) 38%)}
  .plf-mobile .plf-num{font-size:26px;letter-spacing:.08em;margin:0}
  .plf-mobile-title{font-family:"Noto Serif TC",serif;font-size:30px;font-weight:600;margin:6px 0}
  .plf-mobile p{line-height:1.8;color:#444}
 }
 @media (prefers-reduced-motion:reduce){
  .plf-mobile{display:none}
  .plf-detail{display:block}
  .plf-stage{place-items:start center}
  .plf-stage svg{height:auto;max-height:80vh}
 }
 @media (max-width:767px) and (prefers-reduced-motion:reduce){
  .plf-track{height:auto}
  .plf-sticky{position:relative;top:auto;height:auto;overflow:visible}
  .plf-stage svg{max-height:46vh}
  .plf-list-wrap{position:relative;width:auto;height:auto;padding:24px 20px;margin:0;overflow:visible;clip:auto;clip-path:none;white-space:normal;border:0}
  .plf-short{padding-left:4px}
 }
      `}</style>
      <div className="plf-head">
        <p className="plf-kick">{zh ? '其一 / 01 · Process' : '01 · Process'}</p>
        <h2>{zh ? '送評流程' : 'How it works'}</h2>
        <p className="plf-sub">Elevated pre-grading experience.</p>
        <p className="plf-intro">
          {zh
            ? '門市託付 × 數碼實拍預評 · In-store drop-off × HD digital pre-grading。由託付至取卡，每一步我們都會向您交代，隨捲動逐一展開。'
            : 'In-store drop-off × HD digital pre-grading. Every step, accounted for.'}
        </p>
      </div>
      <div className="plf-track" ref={trackRef}>
        <div className="plf-sticky" ref={stickyRef}>
          <div className="plf-stage">
            <svg
              viewBox="0 0 420 640"
              width="min(92vw,460px)"
              height="92%"
              aria-hidden="true"
              focusable={false}
            >
              <g transform={isMobile ? `translate(210 252) scale(2.2) translate(${-obj.x} ${-obj.y})` : undefined} style={{transition:'transform .18s linear'}}>
              <path
                d={ROUTE_D}
                fill="none"
                stroke="#ddd6c8" strokeWidth="2" vectorEffect="non-scaling-stroke"
              />
              <path
                ref={routeRef}
                d={ROUTE_D}
                fill="none"
                stroke="#F0441E"
                strokeWidth="3" vectorEffect="non-scaling-stroke"
                pathLength={100}
                strokeDasharray={100}
                strokeDashoffset={100 - p * 100}
              />
              {nodes.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={(i === active ? 8 : 5) / (isMobile ? 2.2 : 1)}
                  fill={i <= active ? '#F0441E' : '#fff'}
                  stroke="#A38655" vectorEffect="non-scaling-stroke"
                />
              ))}
              </g>
              <g transform={isMobile ? 'translate(210 252) scale(1.05)' : `translate(${obj.x} ${obj.y}) scale(0.82)`} style={{transition:'transform .18s linear'}}>
                <ellipse cx="0" cy="92" rx="52" ry="8" fill="#000" opacity=".12" />
                {stage === 'package' ? (
                  <g>
                    <rect x="-34" y="-34" width="68" height="68" fill="#fff" stroke="#111" strokeWidth="2.5" />
                    <path d="M0 -34 V34" stroke="#A38655" strokeWidth="3" />
                    <rect x="-18" y="6" width="36" height="20" fill="none" stroke="#A38655" />
                  </g>
                ) : stage === 'slab' ? (
                  <g>
                    <rect x="-42" y="-70" width="84" height="140" rx="8" fill="#fff" stroke="#111" strokeWidth="2.5" />
                    <path d="M-42 -66 H42" stroke="#C0392B" strokeWidth="5" />
                    <path d="M-42 -42 H42" stroke="#111" />
                    <text x="16" y="-46" fontSize="20" fontWeight="700">
                      10
                    </text>
                    <text x="-36" y="-48" fontSize="11">
                      PSA
                    </text>
                    <rect x="-30" y="-34" width="60" height="92" fill="#FAF7F1" stroke="#A38655" />
                    <circle cx="0" cy="8" r="16" fill="none" stroke="#A38655" />
                  </g>
                ) : (
                  <g>
                    {stage === 'sleeve' && (
                      <rect x="-46" y="-66" width="92" height="132" fill="#fff" opacity=".65" stroke="#111" strokeWidth="2.5" />
                    )}
                    <rect x="-36" y="-54" width="72" height="108" rx="6" fill="#fff" stroke="#111" strokeWidth="2.5" />
                    <rect x="-26" y="-42" width="52" height="58" fill="#FAF7F1" stroke="#A38655" />
                    <circle cx="0" cy="-12" r="14" fill="none" stroke="#A38655" />
                    <path d="M-24 34 H24 M-24 44 H14" stroke="#bbb" />
                  </g>
                )}
                {stage === 'choice' && (
                  <>
                    <text x="-104" y="6" fontSize="22" fontWeight="700" fill="#A38655">
                      GO
                    </text>
                    <text x="54" y="6" fontSize="22" fontWeight="700" fill="#888">
                      NO GO
                    </text>
                  </>
                )}
              </g>
            </svg>
            <div className="plf-mobile" aria-hidden="true">
              <p className="plf-num">
                0{active + 1} / 06 · {steps[active].st}
              </p>
              <p className="plf-mobile-title">{steps[active].t}</p>
              <p>{steps[active].s}</p>
              <p>{steps[active].d}</p>
            </div>
          </div>
          <div className="plf-list-wrap" ref={listWrapRef}>
            <ol className="plf-list" ref={listRef}>
              <div className="plf-rail" aria-hidden="true"><div className="plf-rail-fill" style={{height:`${p*100}%`}} /></div>
              {steps.map((s, i) => (
                <li key={s.en} className={`plf-step${i === active ? ' on' : i < active ? ' passed' : ''}`}>
                  <span className="plf-node" aria-hidden="true" />
                  <h3 className="plf-step-heading">
                    <button type="button" id={`plf-step-btn-${i}`} className="plf-step-btn" aria-expanded={reducedMotion || i===active} aria-controls={`plf-step-detail-${i}`} aria-label={zh ? `第 ${i+1} 步：${s.t}（${s.st}）` : `Step ${i+1}: ${s.t} (${s.st})`} tabIndex={isMobile && !reducedMotion ? -1 : 0} onClick={()=>{
                      const track=trackRef.current; if(!track) return;
                      const top=track.getBoundingClientRect().top+window.scrollY;
                      const travel=track.offsetHeight-window.innerHeight;
                      window.scrollTo({top:top+travel*((i+0.5)/STEP_COUNT),behavior:reducedMotion?'auto':'smooth'});
                    }}>
                      <span className="plf-num" aria-hidden="true">0{i+1}</span>
                      <span className="plf-head-main">
                        <span className="plf-step-title">{s.t}<span className="plf-en" aria-hidden="true">{s.en}</span></span>
                      </span>
                      <span className="plf-head-right" aria-hidden="true"><span className="plf-pill">{s.st}</span><span className="plf-plus">+</span></span>
                    </button>
                  </h3>
                  <p className="plf-short">{s.s}<span className="plf-eshort" aria-hidden="true">{s.es}</span></p>
                  <div className="plf-detail" id={`plf-step-detail-${i}`} aria-labelledby={`plf-step-btn-${i}`}><p style={{margin:0}}>{s.d}</p><p className="plf-note"><span>{zh?'節點':'Node'} <b>0{i+1} · {s.t}</b></span><span>{s.n}</span></p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <p className="plf-foot">
        {zh ? '只限門市親身交收 · In-store handover only' : 'In-store handover only'}
        <br />
        {zh
          ? '預評僅屬肉眼保守參考，最終評級以 PSA 官方為準 · Visual reference only; final grades are determined by PSA'
          : 'Visual reference only; final grades are determined by PSA'}
      </p>
    </div>
  );
}
