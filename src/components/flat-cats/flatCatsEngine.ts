/* Ported from gemini flat-cats demo. Animation math kept close to source. */
// @ts-nocheck — large DOM rig port; typed surface is createFlatCatsEngine exports only.
import type { FlatCatsMode } from './flatCatsLabels';

export type FlatCatsExternalState = {
  activeField?: 'email' | 'password' | null;
  isPasswordShown?: boolean;
  isError?: boolean;
  excitementBoost?: number;
};

export type FlatCatsEngineOptions = {
  toyEnabled?: boolean;
  reducedMotion?: boolean;
  onStatus?: (mode: FlatCatsMode, opts: { toyEnabled: boolean; inStage: boolean }) => string;
};

export type FlatCatsEngine = {
  destroy: () => void;
  setExternal: (next: FlatCatsExternalState) => void;
  setToyEnabled: (enabled: boolean) => void;
  getToyEnabled: () => boolean;
  recordActivity: () => void;
  triggerTypingAction: () => void;
  setPaused: (paused: boolean) => void;
  playEnter: () => void;
};

const IDLE_TIMEOUT_MS = 8000;
/** Sleep / idle breath does not need 60fps — save main-thread work. */
const SLEEP_FRAME_MS = 55;
/** Mobile / coarse-pointer devices: cap active animation at ~30fps. */
const MOBILE_FRAME_MS = 33;

function detectMobileLikeDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const noHover = window.matchMedia('(hover: none)').matches;
  const touchPoints = navigator.maxTouchPoints > 0;
  const narrow = window.matchMedia('(max-width: 768px)').matches;
  // Coarse pointer or no-hover touch devices; narrow+touch covers phones in desktop UA spoof.
  return coarse || (noHover && touchPoints) || (narrow && touchPoints);
}

export function createFlatCatsEngine(
  root: HTMLElement,
  options: FlatCatsEngineOptions = {},
): FlatCatsEngine {
  const stageEl = root;
  const svgEl = root.querySelector<SVGSVGElement>('#catSvg');
  const particlesLayerEl = root.querySelector('#particlesLayer');
  const statusBadgeEl = root.querySelector('#statusBadge');
  if (!svgEl || !particlesLayerEl) {
    throw new Error('FlatCatsStage: missing #catSvg or #particlesLayer');
  }

  const onStatus = options.onStatus;
  const reducedMotion = Boolean(options.reducedMotion);
  let offscreen = false;
  let pageHidden = document.hidden;
  let rafId = 0;
  let enteringTimer: ReturnType<typeof setTimeout> | null = null;
  const particleTimers = new Set<ReturnType<typeof setTimeout>>();
  let stageRect = stageEl.getBoundingClientRect();
  let svgRect = svgEl.getBoundingClientRect();
  let pointerRaf = 0;
  let pendingPointer: { clientX: number; clientY: number } | null = null;
  let lastFrameAt = 0;
  const mobileLike = detectMobileLikeDevice();

  const isPaused = () => offscreen || pageHidden || reducedMotion;

  function frameBudgetMs(mode: FlatCatsMode | string): number {
    if (mode === 'sleep') return SLEEP_FRAME_MS;
    if (mobileLike) return MOBILE_FRAME_MS;
    return 0;
  }

  const external: {
    activeField: 'email' | 'password' | null;
    isPasswordShown: boolean;
    isError: boolean;
    excitementBoost: number;
  } = {
    activeField: null,
    isPasswordShown: false,
    isError: false,
    excitementBoost: 0,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const asEl = (v: Element | null): any => v;

const clamp = (min, val, max) => Math.max(min, Math.min(max, val));

    // 建立 Rive 扁平風格貓頭輪廓 (緬因貓帶臉頰毛簇，其餘為上窄下圓麻糬臉)
    function buildFlatCatHeadPath(hx, hy, rx, ry, fluff, turnX) {
      const rShift = turnX * 0.14;
      const topY = hy - ry;
      const botY = hy + ry * 0.96;
      const cheekY = hy + ry * 0.24;

      if (fluff > 0.8) {
        const lx = hx - rx + rShift * 0.5;
        const rxp = hx + rx + rShift * 0.5;
        return (
          `M ${hx} ${topY} ` +
          `C ${hx + rx * 0.65} ${topY}, ${rxp * 0.99} ${hy - ry * 0.52}, ${rxp} ${hy - ry * 0.04} ` +
          `L ${rxp + 9} ${hy + ry * 0.14} L ${rxp + 2} ${hy + ry * 0.28} ` +
          `L ${rxp + 8} ${hy + ry * 0.44} ` +
          `C ${hx + rx * 0.82} ${hy + ry * 0.88}, ${hx + rx * 0.42} ${botY}, ${hx + rShift} ${botY} ` +
          `C ${hx - rx * 0.42} ${botY}, ${hx - rx * 0.82} ${hy + ry * 0.88}, ${lx - 8} ${hy + ry * 0.44} ` +
          `L ${lx - 2} ${hy + ry * 0.28} L ${lx - 9} ${hy + ry * 0.14} ` +
          `L ${lx} ${hy - ry * 0.04} ` +
          `C ${lx * 1.01} ${hy - ry * 0.52}, ${hx - rx * 0.65} ${topY}, ${hx} ${topY} Z`
        );
      }

      const wTop = rx * 0.86;
      const wCheek = rx * (1.06 + fluff * 0.05);
      return (
        `M ${hx} ${topY} ` +
        `C ${hx + wTop * 0.75} ${topY}, ${hx + wCheek} ${hy - ry * 0.45}, ${hx + wCheek + rShift * 0.4} ${cheekY} ` +
        `C ${hx + wCheek + rShift * 0.4} ${hy + ry * 0.76}, ${hx + rx * 0.52} ${botY}, ${hx + rShift * 0.6} ${botY} ` +
        `C ${hx - rx * 0.52} ${botY}, ${hx - wCheek + rShift * 0.4} ${hy + ry * 0.76}, ${hx - wCheek + rShift * 0.4} ${cheekY} ` +
        `C ${hx - wCheek} ${hy - ry * 0.45}, ${hx - wTop * 0.75} ${topY}, ${hx} ${topY} Z`
      );
    }

    
function bindCat(id, cfg) {
      const root = svgEl.querySelector('#' + id);
      const cat = {
        id,
        root,
        cfg,
        body: root.querySelector('.body'),
        head: root.querySelector('.head'),
        earL: root.querySelector('.ear-l'),
        earR: root.querySelector('.ear-r'),
        earInL: root.querySelector('.ear-in-l'),
        earInR: root.querySelector('.ear-in-r'),
        muzzlePad: root.querySelector('.muzzle-pad'),
        eyesOpen: root.querySelector('.eyes-open'),
        scleraL: root.querySelector('.sclera-l'), // 只有黑貓有純黃底圓
        scleraR: root.querySelector('.sclera-r'),
        eyeDotL: root.querySelector('.eye-dot-l'),
        eyeDotR: root.querySelector('.eye-dot-r'),
        eyelidL: root.querySelector('.eyelid-l'),
        eyelidR: root.querySelector('.eyelid-r'),
        sleepEyes: root.querySelector('.sleep-eyes'),
        happyEyes: root.querySelector('.happy-eyes'),
        whiskers: root.querySelector('.whiskers'),
        nose: root.querySelector('.nose'),
        mouth: root.querySelector('.mouth'),
        hissGroup: root.querySelector('.hiss-group'),
        hissMouth: root.querySelector('.hiss-mouth'),
        hissFangs: root.querySelector('.hiss-fangs'),
        blink: 0,
        nextBlink: Math.random() * 180 + 60,
        twitchL: 0,
        twitchR: 0,
        nextTwitch: Math.random() * 200 + 80,
        petTimer: 0,
        lastHx: cfg.baseX,
        lastHy: cfg.headY
      };

      root.addEventListener('click', () => {
        cat.petTimer = 95;
        spawnParticle(cat.lastHx - 12, cat.lastHy - cfg.ry - 8, '♥', '#FF4D6D', 'fx-heart', 19);
        setTimeout(() => spawnParticle(cat.lastHx + 14, cat.lastHy - cfg.ry - 14, '♥', '#FF758F', 'fx-heart', 16), 130);
      });

      return cat;
    }

    const cats = {
      maine: bindCat('catMaine', {
        baseX: 128, headY: 148, rx: 43, ry: 35, bodyHalfW: 48, eyeSpan: 15.5,
        dotRx: 4.3, dotRy: 5.2, leanMul: 0.90, phase: 0, fluff: 1.0, squareMuzzle: true, hasSclera: false
      }),
      black: bindCat('catBlack', {
        baseX: 242, headY: 190, rx: 39, ry: 32, bodyHalfW: 40, eyeSpan: 15.0,
        scleraR: 8.4, dotRx: 4.3, dotRy: 4.6, leanMul: 0.76, phase: 1.7, fluff: 0.30, squareMuzzle: false, hasSclera: true
      }),
      ginger: bindCat('catGinger', {
        baseX: 112, headY: 276, rx: 45, ry: 36, bodyHalfW: 55, eyeSpan: 16.0,
        dotRx: 4.3, dotRy: 5.1, leanMul: 0.48, phase: 3.2, fluff: 0.35, squareMuzzle: false, hasSclera: false
      }),
      cream: bindCat('catCream', {
        baseX: 292, headY: 268, rx: 42, ry: 34, bodyHalfW: 48, eyeSpan: 15.5,
        dotRx: 4.3, dotRy: 5.1, leanMul: 0.60, phase: 4.8, fluff: 0.30, squareMuzzle: false, hasSclera: false
      })
    };

    const extra = {
      // 1. 緬因貓純色部件
      maineTail: svgEl.querySelector('#maineTail'),
      maineTailTip: svgEl.querySelector('#maineTailTip'),
      maineRuffOuter: svgEl.querySelector('#maineRuffOuter'),
      maineRuffInner: svgEl.querySelector('#maineRuffInner'),
      maineTuftL: svgEl.querySelector('#maineTuftL'),
      maineTuftR: svgEl.querySelector('#maineTuftR'),
      maineEarFurL: svgEl.querySelector('#maineEarFurL'),
      maineEarFurR: svgEl.querySelector('#maineEarFurR'),
      maineTabby: svgEl.querySelector('#maineTabby'),
      maineChin: svgEl.querySelector('#maineChin'),

      // 2. 純黑貓部件
      blackTail: svgEl.querySelector('#blackTail'),
      blackChestTuft: svgEl.querySelector('#blackChestTuft'),

      // 3. 肥橘貓部件 + 睡眠鼻涕泡
      gingerBelly: svgEl.querySelector('#gingerBelly'),
      gingerBlaze: svgEl.querySelector('#gingerBlaze'),
      gingerStripes: svgEl.querySelector('#gingerStripes'),
      sleepBubbleGroup: svgEl.querySelector('#sleepBubbleGroup'),
      sleepBubble: svgEl.querySelector('#sleepBubble'),
      sleepBubbleShine: svgEl.querySelector('#sleepBubbleShine'),
      gingerArmL: svgEl.querySelector('#gingerArmL'),
      gingerArmR: svgEl.querySelector('#gingerArmR'),
      gingerPawL: svgEl.querySelector('#gingerPawL'),
      gingerPawR: svgEl.querySelector('#gingerPawR'),

      // 4. 奶油小貓部件 + 拍打/遮眼雙爪
      creamTail: svgEl.querySelector('#creamTail'),
      creamNeckShade: svgEl.querySelector('#creamNeckShade'),
      creamCollar: svgEl.querySelector('#creamCollar'),
      creamBell: svgEl.querySelector('#creamBell'),
      creamBlushL: svgEl.querySelector('#creamBlushL'),
      creamBlushR: svgEl.querySelector('#creamBlushR'),
      creamArmL: svgEl.querySelector('#creamArmL'),
      creamArmR: svgEl.querySelector('#creamArmR'),
      creamPawL: svgEl.querySelector('#creamPawL'),
      creamPawR: svgEl.querySelector('#creamPawR'),
      creamPawToes: svgEl.querySelector('#creamPawToes'),
      creamToeBeans: svgEl.querySelector('#creamToeBeans'),

      // 逗貓毛球
      toyLayer: svgEl.querySelector('#toyLayer'),
      toyString: svgEl.querySelector('#toyString'),
      toyBall: svgEl.querySelector('#toyBall')
    };

    
function spawnParticle(x, y, symbol, color, cls, size = 17) {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', x);
      text.setAttribute('y', y);
      text.setAttribute('fill', color);
      text.setAttribute('font-size', size);
      text.setAttribute('class', cls);
      text.textContent = symbol;
      particlesLayerEl.appendChild(text);
      const delay = cls === 'fx-zzz' ? 2300 : 1050;
      const timer = setTimeout(() => {
        particleTimers.delete(timer);
        text.remove();
      }, delay);
      particleTimers.add(timer);
    }

    function refreshLayoutRects() {
      stageRect = stageEl.getBoundingClientRect();
      svgRect = svgEl.getBoundingClientRect();
    }

    
const state = {
      isSleeping: false,
      lastActivityTime: performance.now(),
      sleepGraceUntil: 0,
      wakeJolt: 0,
      nextZzzTime: 0,
      excitementBoost: 0,
      swatImpulse: 0,
      kneadStep: 0,
      kneadImpulse: 0,
      mouseX: 0,
      mouseY: 0,
      svgMouseX: 215,
      svgMouseY: 160,
      inStage: false,
      toyEnabled: options.toyEnabled !== false,
      toyVelX: 0
    };

    const cur = {
      lean: 0, faceX: 0, faceY: 0, pupilX: 0, pupilY: 0,
      eyeScale: 1.0, earFlat: 0, coverEyes: 0, duck: 0,
      sleep: 0, lidDrop: 0, swat: 0, swatTargetX: 372, swatTargetY: 282
    };
    const target = { ...cur };

    function getMode() {
      if (external.isPasswordShown) return 'lookaway';
      if (external.isError) return 'error';
      if (state.isSleeping) return 'sleep';
      if (external.activeField) return 'peeking';
      return 'tracking';
    }

    function recordActivity(now = performance.now()) {
      if (now < state.sleepGraceUntil) return;
      state.lastActivityTime = now;

      if (state.isSleeping) {
        state.isSleeping = false;
        state.wakeJolt = 1.0;
        cats.maine.twitchL = -7;
        cats.black.twitchR = 7;
        cats.cream.twitchR = 7;
        spawnParticle(cats.maine.lastHx, cats.maine.lastHy - 54, '!', '#F7882F', 'fx-wake', 22);
        spawnParticle(cats.black.lastHx + 6, cats.black.lastHy - 46, '!', '#FFD24C', 'fx-wake', 21);
      }
    }

    
// 更新單隻純色貓骨架與極簡眼睛
    function updateCatRig(cat, mode, time) {
      const c = cat.cfg;
      const breathFreq = mode === 'sleep' ? 1.15 : 2.4;
      const breathAmp = mode === 'sleep' ? 2.5 : 1.3;
      const breath = Math.sin(time * breathFreq + c.phase) * breathAmp;

      const purrShake = cat.petTimer > 0 ? Math.sin(time * 38) * 0.85 : 0;
      const hissShake = mode === 'error' ? Math.sin(time * 46 + c.phase) * 0.85 : 0;
      const wakeBounce = -Math.sin(state.wakeJolt * Math.PI) * 10;

      cat.nextBlink--;
      if (cat.nextBlink <= 0 && cur.sleep < 0.4) {
        cat.blink = 1;
        cat.nextBlink = Math.random() * 210 + 85;
      } else {
        cat.blink *= 0.72;
      }

      cat.nextTwitch--;
      if (cat.nextTwitch <= 0 && mode !== 'error' && mode !== 'sleep') {
        if (Math.random() > 0.5) cat.twitchL = -5.5;
        else cat.twitchR = 5.5;
        cat.nextTwitch = Math.random() * 230 + 95;
      }
      cat.twitchL *= 0.82;
      cat.twitchR *= 0.82;

      if (cat.petTimer > 0) cat.petTimer--;

      const L = cur.lean * c.leanMul;
      const hx = c.baseX + L + purrShake + hissShake;
      const hy = c.headY + cur.duck * c.leanMul + cur.sleep * 11 + breath + wakeBounce;
      cat.lastHx = hx;
      cat.lastHy = hy;

      const bw = c.bodyHalfW;
      const neckW = c.rx * 0.78;
      cat.body.setAttribute(
        'd',
        `M ${c.baseX - bw} 354 C ${c.baseX - bw + L * 0.25} ${(354 + hy) * 0.55}, ${hx - neckW * 1.1} ${hy + 28}, ${hx - neckW} ${hy + 14} ` +
        `L ${hx + neckW} ${hy + 14} C ${hx + neckW * 1.1} ${hy + 28}, ${c.baseX + bw + L * 0.25} ${(354 + hy) * 0.55}, ${c.baseX + bw} 354 Z`
      );

      // 前排兩隻貓（大橘 & 糯米）喺開密碼時正面舉雙爪遮眼；後排（緬因 & 黑貓）擰頭望左上角
      const coversOwnEyes = (cat.id === 'catGinger' || cat.id === 'catCream');
      const localFaceX = (mode === 'lookaway' && coversOwnEyes) ? cur.faceX * 0.12 : cur.faceX;
      const earShiftX = -localFaceX * 0.22;

      cat.head.setAttribute('d', buildFlatCatHeadPath(hx, hy, c.rx, c.ry, c.fluff, localFaceX));

      // 動態貓耳（正常豎耳 <-> 飛機耳）
      const rx = c.rx, ry = c.ry, flat = cur.earFlat;
      const tallBonus = cat.id === 'catMaine' ? 0.18 : 0;
      const ehx = hx + earShiftX;

      const elTipX = ehx - rx * (0.88 + flat * 0.56) + cat.twitchL;
      const elTipY = hy - ry * (1.62 + tallBonus - flat * 1.12);
      cat.earL.setAttribute(
        'd',
        `M ${ehx - rx * 0.85} ${hy - ry * 0.18} Q ${ehx - rx * (1.04 + flat * 0.3)} ${hy - ry * (1.02 - flat * 0.48)} ${elTipX} ${elTipY} ` +
        `Q ${ehx - rx * (0.46 + flat * 0.2)} ${hy - ry * (1.24 - flat * 0.45)} ${ehx - rx * 0.18} ${hy - ry * 0.86} Z`
      );
      cat.earInL.setAttribute(
        'd',
        `M ${ehx - rx * 0.73} ${hy - ry * 0.32} L ${elTipX + rx * 0.1} ${elTipY + ry * 0.24} L ${ehx - rx * 0.30} ${hy - ry * 0.78} Z`
      );

      const erTipX = ehx + rx * (0.88 + flat * 0.56) + cat.twitchR;
      const erTipY = hy - ry * (1.62 + tallBonus - flat * 1.12);
      cat.earR.setAttribute(
        'd',
        `M ${ehx + rx * 0.85} ${hy - ry * 0.18} Q ${ehx + rx * (1.04 + flat * 0.3)} ${hy - ry * (1.02 - flat * 0.48)} ${erTipX} ${erTipY} ` +
        `Q ${ehx + rx * (0.46 + flat * 0.2)} ${hy - ry * (1.24 - flat * 0.45)} ${ehx + rx * 0.18} ${hy - ry * 0.86} Z`
      );
      cat.earInR.setAttribute(
        'd',
        `M ${ehx + rx * 0.73} ${hy - ry * 0.32} L ${erTipX - rx * 0.1} ${erTipY + ry * 0.24} L ${ehx + rx * 0.30} ${hy - ry * 0.78} Z`
      );

      const fx = hx + localFaceX * 0.86;
      const fy = hy + cur.faceY * 0.75 + 2;

      // 純色花生嘴墊 (緬因貓用方正大口套)
      const mx = hx + localFaceX * 0.98;
      const my = fy + 9;
      if (c.squareMuzzle) {
        cat.muzzlePad.setAttribute(
          'd',
          `M ${mx} ${my - 3} C ${mx - 16} ${my - 4}, ${mx - 17} ${my + 11}, ${mx - 6} ${my + 11} ` +
          `Q ${mx} ${my + 9} ${mx + 6} ${my + 11} C ${mx + 17} ${my + 11}, ${mx + 16} ${my - 4}, ${mx} ${my - 3} Z`
        );
      } else {
        cat.muzzlePad.setAttribute(
          'd',
          `M ${mx} ${my - 2} C ${mx - 11} ${my - 3}, ${mx - 11} ${my + 7.5}, ${mx - 3} ${my + 7.5} ` +
          `Q ${mx} ${my + 5.8} ${mx + 3} ${my + 7.5} C ${mx + 11} ${my + 7.5}, ${mx + 11} ${my - 3}, ${mx} ${my - 2} Z`
        );
      }

      // 極簡眼睛渲染 (黑貓：純黃圓底+單黑點；其餘三隻：純黑豆豆眼)
      const eyeY = fy - 2.5;
      const span = c.eyeSpan;

      if (cat.petTimer > 0) {
        cat.eyesOpen.setAttribute('opacity', '0');
        cat.sleepEyes.setAttribute('opacity', '0');
        cat.happyEyes.setAttribute('opacity', '1');
        cat.happyEyes.setAttribute(
          'd',
          `M ${fx - span - 6} ${eyeY + 2} Q ${fx - span} ${eyeY - 7} ${fx - span + 6} ${eyeY + 2} ` +
          `M ${fx + span - 6} ${eyeY + 2} Q ${fx + span} ${eyeY - 7} ${fx + span + 6} ${eyeY + 2}`
        );
      } else if (cur.sleep > 0.62) {
        cat.eyesOpen.setAttribute('opacity', '0');
        cat.happyEyes.setAttribute('opacity', '0');
        cat.sleepEyes.setAttribute('opacity', '1');
        cat.sleepEyes.setAttribute(
          'd',
          `M ${fx - span - 6} ${eyeY - 1} Q ${fx - span} ${eyeY + 6} ${fx - span + 6} ${eyeY - 1} ` +
          `M ${fx + span - 6} ${eyeY - 1} Q ${fx + span} ${eyeY + 6} ${fx + span + 6} ${eyeY - 1}`
        );
      } else {
        cat.eyesOpen.setAttribute('opacity', '1');
        cat.happyEyes.setAttribute('opacity', '0');
        cat.sleepEyes.setAttribute('opacity', '0');

        const pxOff = (mode === 'lookaway' && coversOwnEyes) ? 0 : cur.pupilX;
        const pyOff = (mode === 'lookaway' && coversOwnEyes) ? 0 : cur.pupilY;
        const blinkScale = 1 - cat.blink * 0.9;
        let lidMaskR = 9.5;

        if (c.hasSclera) {
          // 純黑貓：純黃圓底 + 單粒純黑圓點瞳孔
          const sRy = Math.max(0.9, c.scleraR * blinkScale);
          cat.scleraL.setAttribute('cx', fx - span);
          cat.scleraL.setAttribute('cy', eyeY);
          cat.scleraL.setAttribute('ry', sRy);

          cat.scleraR.setAttribute('cx', fx + span);
          cat.scleraR.setAttribute('cy', eyeY);
          cat.scleraR.setAttribute('ry', sRy);

          const pRx = mode === 'error' ? 2.1 : c.dotRx * cur.eyeScale;
          const pRy = Math.min(sRy * 0.85, c.dotRy * cur.eyeScale);
          cat.eyeDotL.setAttribute('cx', fx - span + pxOff * 0.95);
          cat.eyeDotL.setAttribute('cy', eyeY + pyOff * 0.95);
          cat.eyeDotL.setAttribute('rx', pRx);
          cat.eyeDotL.setAttribute('ry', pRy);

          cat.eyeDotR.setAttribute('cx', fx + span + pxOff * 0.95);
          cat.eyeDotR.setAttribute('cy', eyeY + pyOff * 0.95);
          cat.eyeDotR.setAttribute('rx', pRx);
          cat.eyeDotR.setAttribute('ry', pRy);
          lidMaskR = c.scleraR + 1.2;
        } else {
          // 淺色貓：極簡純黑豆豆眼 (隨視線微幅位移與興奮放大)
          const dRx = c.dotRx * cur.eyeScale;
          const dRy = Math.max(0.8, c.dotRy * cur.eyeScale * blinkScale);
          const gx = pxOff * 1.15;
          const gy = pyOff * 1.05;

          cat.eyeDotL.setAttribute('cx', fx - span + gx);
          cat.eyeDotL.setAttribute('cy', eyeY + gy);
          cat.eyeDotL.setAttribute('rx', dRx);
          cat.eyeDotL.setAttribute('ry', dRy);

          cat.eyeDotR.setAttribute('cx', fx + span + gx);
          cat.eyeDotR.setAttribute('cy', eyeY + gy);
          cat.eyeDotR.setAttribute('rx', dRx);
          cat.eyeDotR.setAttribute('ry', dRy);
          lidMaskR = 8.5;
        }

        // 純色眼皮裁切 (錯誤時斜怒眉 / 入睡前半合眼)
        const lxCenter = c.hasSclera ? fx - span : fx - span + pxOff * 1.15;
        const rxCenter = c.hasSclera ? fx + span : fx + span + pxOff * 1.15;
        const eyCenter = c.hasSclera ? eyeY : eyeY + pyOff * 1.05;

        if (mode === 'error') {
          cat.eyelidL.setAttribute('d', `M ${lxCenter - lidMaskR} ${eyCenter - lidMaskR} L ${lxCenter + lidMaskR} ${eyCenter - lidMaskR} L ${lxCenter + lidMaskR} ${eyCenter + 1.2} L ${lxCenter - lidMaskR} ${eyCenter - 4.5} Z`);
          cat.eyelidR.setAttribute('d', `M ${rxCenter - lidMaskR} ${eyCenter - lidMaskR} L ${rxCenter + lidMaskR} ${eyCenter - lidMaskR} L ${rxCenter + lidMaskR} ${eyCenter - 4.5} L ${rxCenter - lidMaskR} ${eyCenter + 1.2} Z`);
        } else if (cur.lidDrop > 0.05) {
          const dropY = eyCenter - lidMaskR + cur.lidDrop * (lidMaskR * 1.7);
          cat.eyelidL.setAttribute('d', `M ${lxCenter - lidMaskR} ${eyCenter - lidMaskR} L ${lxCenter + lidMaskR} ${eyCenter - lidMaskR} L ${lxCenter + lidMaskR} ${dropY} L ${lxCenter - lidMaskR} ${dropY} Z`);
          cat.eyelidR.setAttribute('d', `M ${rxCenter - lidMaskR} ${eyCenter - lidMaskR} L ${rxCenter + lidMaskR} ${eyCenter - lidMaskR} L ${rxCenter + lidMaskR} ${dropY} L ${rxCenter - lidMaskR} ${dropY} Z`);
        } else {
          cat.eyelidL.setAttribute('d', '');
          cat.eyelidR.setAttribute('d', '');
        }
      }

      // 鼻哥與嘴型
      cat.nose.setAttribute(
        'd',
        `M ${mx - 3.8} ${fy + 5.2} Q ${mx} ${fy + 3.8} ${mx + 3.8} ${fy + 5.2} Q ${mx} ${fy + 9.2} ${mx - 3.8} ${fy + 5.2} Z`
      );

      if (mode === 'error' && cat.petTimer === 0) {
        cat.mouth.setAttribute('opacity', '0');
        cat.hissGroup.setAttribute('opacity', '1');
        cat.hissMouth.setAttribute(
          'd',
          `M ${mx - 8} ${my + 5} Q ${mx} ${my - 3.5} ${mx + 8} ${my + 5} Q ${mx} ${my + 10} ${mx - 8} ${my + 5} Z`
        );
        cat.hissFangs.setAttribute(
          'd',
          `M ${mx - 5} ${my + 1.8} L ${mx - 3.3} ${my + 5.6} L ${mx - 1.6} ${my + 1.4} Z ` +
          `M ${mx + 1.6} ${my + 1.4} L ${mx + 3.3} ${my + 5.6} L ${mx + 5} ${my + 1.8} Z`
        );
      } else {
        cat.hissGroup.setAttribute('opacity', '0');
        cat.mouth.setAttribute('opacity', '1');
        if ((mode === 'lookaway' && !coversOwnEyes) || cur.sleep > 0.65) {
          const rMouth = cur.sleep > 0.65 ? 1.8 + Math.sin(time * 1.15) * 0.45 : 2.3;
          cat.mouth.setAttribute(
            'd',
            `M ${mx - rMouth} ${my + 3.5} A ${rMouth} ${rMouth} 0 1 0 ${mx + rMouth} ${my + 3.5} A ${rMouth} ${rMouth} 0 1 0 ${mx - rMouth} ${my + 3.5}`
          );
        } else {
          cat.mouth.setAttribute(
            'd',
            `M ${mx - 7.2} ${my + 2} Q ${mx - 3.6} ${my + 6.5} ${mx} ${my + 1.6} Q ${mx + 3.6} ${my + 6.5} ${mx + 7.2} ${my + 2}`
          );
        }
      }

      // 鬍鬚
      const wy = fy + 8;
      const droop = flat * 5 + cur.sleep * 3;
      const wLen = cat.id === 'catMaine' ? 1.24 : 1.08;
      cat.whiskers.setAttribute(
        'd',
        `M ${mx - rx * 0.46} ${wy - 1.5} L ${mx - rx * wLen} ${wy - 4.5 + droop} ` +
        `M ${mx - rx * 0.46} ${wy + 2.2} L ${mx - rx * (wLen - 0.05)} ${wy + 5.5 + droop} ` +
        `M ${mx + rx * 0.46} ${wy - 1.5} L ${mx + rx * wLen} ${wy - 4.5 + droop} ` +
        `M ${mx + rx * 0.46} ${wy + 2.2} L ${mx + rx * (wLen - 0.05)} ${wy + 5.5 + droop}`
      );

      return { hx, hy, fx, fy, mx, my, elTipX, elTipY, erTipX, erTipY };
    }

  const startTime = performance.now();

  function ensureLoop() {
    if (isPaused() || rafId) return;
    rafId = requestAnimationFrame(animate);
  }

  function animate(now: number) {
      if (offscreen || pageHidden) {
        rafId = 0;
        return;
      }

      if (!state.isSleeping && !external.isPasswordShown && !external.isError && (now - state.lastActivityTime > IDLE_TIMEOUT_MS)) {
        state.isSleeping = true;
      }

      const mode = getMode();
      const minFrameMs = frameBudgetMs(mode);
      // Sleep ~18fps; mobile active ~30fps; desktop active uncapped.
      if (minFrameMs > 0 && lastFrameAt > 0 && now - lastFrameAt < minFrameMs) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      lastFrameAt = now;

      const time = (now - startTime) * 0.001;
      {
        const label = onStatus?.(mode as FlatCatsMode, { toyEnabled: state.toyEnabled, inStage: state.inStage });
        if (statusBadgeEl && label && statusBadgeEl.textContent !== label) statusBadgeEl.textContent = label;
      }

      if (mode === 'sleep' && now > state.nextZzzTime) {
        state.nextZzzTime = now + 1350;
        const zTarget = Math.random() > 0.5 ? cats.maine : cats.black;
        spawnParticle(zTarget.lastHx + 18, zTarget.lastHy - 34, 'Zzz', '#5C6673', 'fx-zzz', 15);
      }

      if (mode === 'lookaway') {
        target.lean = -7;
        target.faceX = -17;
        target.faceY = -4;
        target.pupilX = -3.4;
        target.pupilY = -2.6;
        target.eyeScale = 1.0;
        target.earFlat = 0.08;
        target.coverEyes = 1;
        target.duck = 0;
        target.sleep = 0;
        target.lidDrop = 0;
      } else if (mode === 'error') {
        target.lean = -15;
        target.faceX = -5;
        target.faceY = 2;
        target.pupilX = -1.2;
        target.pupilY = -0.8;
        target.eyeScale = 0.92;
        target.earFlat = 1.0;
        target.coverEyes = 0;
        target.duck = 11;
        target.sleep = 0;
        target.lidDrop = 0;
      } else if (mode === 'sleep') {
        target.lean = -2;
        target.faceX = 0;
        target.faceY = 5;
        target.pupilX = 0;
        target.pupilY = 2;
        target.eyeScale = 0.9;
        target.earFlat = 0.28;
        target.coverEyes = 0;
        target.duck = 5;
        target.sleep = 1;
        target.lidDrop = 0.95;
      } else if (mode === 'peeking') {
        const isEmail = external.activeField === 'email';
        target.lean = (isEmail ? 16 : 20) + external.excitementBoost;
        target.faceX = 11;
        target.faceY = isEmail ? -2 : 2;
        target.pupilX = 3.2;
        target.pupilY = isEmail ? -1.0 : 1.2;
        target.eyeScale = 1.22; // 好奇興奮放大圓豆眼
        target.earFlat = 0;
        target.coverEyes = 0;
        target.duck = -3;
        target.sleep = 0;
        target.lidDrop = 0;
      } else {
        target.lean = state.mouseX * 13;
        target.faceX = state.mouseX * 10.5;
        target.faceY = state.mouseY * 6.5;
        target.pupilX = state.mouseX * 3.3;
        target.pupilY = state.mouseY * 2.7;
        const playActive = state.toyEnabled && state.inStage;
        target.eyeScale = playActive ? 1.20 : 1.0;
        target.earFlat = 0;
        target.coverEyes = 0;
        target.duck = playActive ? -2 : 0;
        target.sleep = 0;
        const idleElapsed = now - state.lastActivityTime;
        target.lidDrop = idleElapsed > (IDLE_TIMEOUT_MS - 2200)
          ? clamp(0, (idleElapsed - (IDLE_TIMEOUT_MS - 2200)) / 2200, 0.65)
          : 0;
      }

      state.swatImpulse *= 0.84;
      state.kneadImpulse *= 0.86;
      state.wakeJolt *= 0.82;
      state.toyVelX *= 0.88;

      const distToToy = Math.hypot(state.svgMouseX - 305, state.svgMouseY - 280);
      const swattingToy = (mode === 'tracking' && state.toyEnabled && state.inStage && distToToy < 135);

      if (swattingToy) {
        target.swat = 0.88;
        target.swatTargetX = clamp(245, state.svgMouseX - 6, 385);
        target.swatTargetY = clamp(205, state.svgMouseY + 12, 330);
      } else if (mode === 'peeking') {
        target.swat = 0.36 + state.swatImpulse * 0.64;
        target.swatTargetX = 376;
        target.swatTargetY = 282;
      } else {
        target.swat = 0;
      }

      const ease = 0.13;
      for (const k in cur) {
        cur[k] += (target[k] - cur[k]) * ease;
      }

      const pMaine = updateCatRig(cats.maine, mode, time);
      const pBlack = updateCatRig(cats.black, mode, time);
      const pGinger = updateCatRig(cats.ginger, mode, time);
      const pCream = updateCatRig(cats.cream, mode, time);

      /* --- 1. 銀灰緬因貓特徵 (大蓬鬆尾、雙層純色獅子圍脖、聰明毛) --- */
      const tailSpeed = mode === 'sleep' ? 0.8 : (mode === 'peeking' ? 5.0 : 2.1);
      const wagM = Math.sin(time * tailSpeed) * (mode === 'sleep' ? 4 : (mode === 'error' ? 5 : 17));
      const puff = cur.earFlat * 10;
      const tipX = 50 + wagM * 1.25;
      const tipY = 156 + cur.sleep * 36 - cur.earFlat * 14;
      extra.maineTail.setAttribute(
        'd',
        `M 98 338 C ${48 + wagM * 0.4 - puff} 312, ${18 + wagM * 0.8 - puff} 238, ${tipX - 14} ${tipY + 20} ` +
        `L ${tipX - 20} ${tipY + 8} L ${tipX - 9} ${tipY + 10} ` +
        `Q ${tipX} ${tipY - 12} ${tipX + 14} ${tipY + 6} ` +
        `L ${tipX + 20} ${tipY + 16} ` +
        `C ${84 + wagM * 0.7 + puff} 236, ${88 + wagM * 0.3 + puff} 298, 118 338 Z`
      );
      extra.maineTailTip.setAttribute(
        'd',
        `M ${tipX - 10} ${tipY + 16} Q ${tipX} ${tipY - 10} ${tipX + 13} ${tipY + 10} Q ${tipX + 2} ${tipY + 26} ${tipX - 10} ${tipY + 16} Z`
      );

      const rxM = pMaine.hx + cur.faceX * 0.16;
      const ryM = pMaine.hy + 22;
      extra.maineRuffOuter.setAttribute(
        'd',
        `M ${rxM - 42} ${ryM - 4} L ${rxM - 56} ${ryM + 12} L ${rxM - 47} ${ryM + 19} ` +
        `L ${rxM - 54} ${ryM + 36} L ${rxM - 38} ${ryM + 41} L ${rxM - 30} ${ryM + 60} ` +
        `Q ${rxM} ${ryM + 50} ${rxM + 2} ${ryM + 68} Q ${rxM + 16} ${ryM + 52} ${rxM + 30} ${ryM + 60} ` +
        `L ${rxM + 38} ${ryM + 41} L ${rxM + 54} ${ryM + 36} L ${rxM + 47} ${ryM + 19} ` +
        `L ${rxM + 56} ${ryM + 12} L ${rxM + 42} ${ryM - 4} Z`
      );
      extra.maineRuffInner.setAttribute(
        'd',
        `M ${rxM - 28} ${ryM + 4} L ${rxM - 36} ${ryM + 24} L ${rxM - 18} ${ryM + 40} L ${rxM} ${ryM + 48} L ${rxM + 18} ${ryM + 40} L ${rxM + 36} ${ryM + 24} L ${rxM + 28} ${ryM + 4} Z`
      );

      const tlX = pMaine.elTipX, tlY = pMaine.elTipY;
      const trX = pMaine.erTipX, trY = pMaine.erTipY;
      extra.maineTuftL.setAttribute('d', `M ${tlX - 3} ${tlY + 3} Q ${tlX - 6} ${tlY - 10} ${tlX - 8} ${tlY - 16} Q ${tlX - 1} ${tlY - 9} ${tlX + 3} ${tlY + 2} Z`);
      extra.maineTuftR.setAttribute('d', `M ${trX - 3} ${trY + 2} Q ${trX + 1} ${trY - 9} ${trX + 8} ${trY - 16} Q ${trX + 6} ${trY - 10} ${trX + 3} ${trY + 3} Z`);
      extra.maineEarFurL.setAttribute('d', `M ${pMaine.hx - 24} ${pMaine.hy - 24} Q ${tlX + 12} ${tlY + 20} ${tlX + 2} ${tlY + 18}`);
      extra.maineEarFurR.setAttribute('d', `M ${pMaine.hx + 24} ${pMaine.hy - 24} Q ${trX - 12} ${trY + 20} ${trX - 2} ${trY + 18}`);

      const mtx = pMaine.fx, mty = pMaine.hy - 19;
      extra.maineTabby.setAttribute(
        'd',
        `M ${mtx - 13} ${mty + 2} L ${mtx - 8} ${mty - 8} L ${mtx} ${mty - 1} L ${mtx + 8} ${mty - 8} L ${mtx + 13} ${mty + 2}`
      );
      extra.maineChin.setAttribute(
        'd',
        `M ${pMaine.mx - 11} ${pMaine.my + 8} Q ${pMaine.mx} ${pMaine.my + 21} ${pMaine.mx + 11} ${pMaine.my + 8} Z`
      );

      /* --- 2. 純黑貓「墨墨」修長黑尾與胸毛 --- */
      const wagB = Math.sin(time * (tailSpeed * 1.05) + 1.2) * (mode === 'sleep' ? 3 : (mode === 'error' ? 4 : 15));
      const bVib = mode === 'error' ? Math.sin(time * 48) * 2.5 : 0;
      extra.blackTail.setAttribute('stroke-width', (13 + cur.earFlat * 8).toFixed(1));
      extra.blackTail.setAttribute(
        'd',
        `M 270 322 C ${312 + wagB * 0.4} 298, ${324 + wagB} 225, ${298 - wagB * 0.8 + bVib} ${178 + cur.sleep * 32 - cur.earFlat * 15}`
      );
      const bcx = pBlack.hx + cur.faceX * 0.2, bcy = pBlack.hy + 36;
      extra.blackChestTuft.setAttribute(
        'd',
        `M ${bcx - 14} ${bcy} L ${bcx - 18} ${bcy + 12} L ${bcx - 6} ${bcy + 10} L ${bcx} ${bcy + 20} L ${bcx + 6} ${bcy + 10} L ${bcx + 18} ${bcy + 12} L ${bcx + 14} ${bcy} Z`
      );

      /* --- 3. 純色肥橘貓（白鼻樑、踩奶、雙爪遮眼、睡眠鼻涕泡） --- */
      const cCov = cur.coverEyes;
      extra.gingerBelly.setAttribute('cx', 112 + cur.lean * 0.2);
      // 保持鼻樑白斑窄身設計，唔影響兩側純橘色眼皮遮罩
      extra.gingerBlaze.setAttribute(
        'd',
        `M ${pGinger.fx} ${pGinger.fy - 9} L ${pGinger.mx - 8.5} ${pGinger.my + 7} L ${pGinger.mx + 8.5} ${pGinger.my + 7} Z`
      );
      const gsx = pGinger.fx, gsy = pGinger.hy - 23;
      extra.gingerStripes.setAttribute(
        'd',
        `M ${gsx - 10} ${gsy + 2} L ${gsx - 7} ${gsy - 7} M ${gsx} ${gsy + 1} L ${gsx} ${gsy - 9} M ${gsx + 10} ${gsy + 2} L ${gsx + 7} ${gsy - 7}`
      );

      const bubbleOpacity = clamp(0, (cur.sleep - 0.65) * 3, 1);
      extra.sleepBubbleGroup.setAttribute('opacity', bubbleOpacity.toFixed(2));
      if (bubbleOpacity > 0.02) {
        const bR = 8.5 + Math.sin(time * 1.15) * 3.2;
        const bx = pGinger.mx + 11, by = pGinger.fy + 4;
        extra.sleepBubble.setAttribute('cx', bx);
        extra.sleepBubble.setAttribute('cy', by);
        extra.sleepBubble.setAttribute('r', bR.toFixed(1));
        extra.sleepBubbleShine.setAttribute('cx', bx - bR * 0.35);
        extra.sleepBubbleShine.setAttribute('cy', by - bR * 0.35);
      }

      const kneadL = state.kneadStep === 0 ? state.kneadImpulse * 9 : 0;
      const kneadR = state.kneadStep === 1 ? state.kneadImpulse * 9 : 0;
      const gRestLX = 86 + cur.lean * 0.15, gRestLY = 353 - kneadL;
      const gRestRX = 138 + cur.lean * 0.15, gRestRY = 353 - kneadR;

      const gPawLX = gRestLX * (1 - cCov) + (pGinger.fx - 15) * cCov;
      const gPawLY = gRestLY * (1 - cCov) + (pGinger.fy - 2) * cCov;
      const gPawRX = gRestRX * (1 - cCov) + (pGinger.fx + 15) * cCov;
      const gPawRY = gRestRY * (1 - cCov) + (pGinger.fy - 2) * cCov;

      extra.gingerPawL.setAttribute('transform', `translate(${gPawLX}, ${gPawLY}) rotate(${20 * cCov})`);
      extra.gingerPawR.setAttribute('transform', `translate(${gPawRX}, ${gPawRY}) rotate(${-20 * cCov})`);
      extra.gingerArmL.setAttribute('opacity', clamp(0, cCov * 1.4, 1).toFixed(2));
      extra.gingerArmR.setAttribute('opacity', clamp(0, cCov * 1.4, 1).toFixed(2));
      extra.gingerArmL.setAttribute('d', `M ${pGinger.hx - 32} 342 Q ${pGinger.hx - 35} ${gPawLY + 22} ${gPawLX} ${gPawLY + 4}`);
      extra.gingerArmR.setAttribute('d', `M ${pGinger.hx + 32} 342 Q ${pGinger.hx + 35} ${gPawRY + 22} ${gPawRX} ${gPawRY + 4}`);

      /* --- 4. 奶油小貓「糯米」（搖鈴鐺、伸肉球拍毛球/拍字、開密碼雙爪遮眼） --- */
      const wagC = Math.cos(time * (tailSpeed * 1.15)) * (mode === 'sleep' ? 3 : (mode === 'error' ? 4 : 16));
      const cEndX = 364 - wagC * 0.9;
      const cEndY = 246 + cur.sleep * 34 - cur.earFlat * 14;
      extra.creamTail.setAttribute('stroke-width', (13 + cur.earFlat * 7).toFixed(1));
      extra.creamTail.setAttribute('d', `M 326 338 C ${368 + wagC * 0.5} 330, ${386 + wagC} 278, ${cEndX} ${cEndY}`);

      extra.creamNeckShade.setAttribute('cx', pCream.hx);
      extra.creamNeckShade.setAttribute('cy', pCream.hy + 33);
      extra.creamBlushL.setAttribute('cx', pCream.fx - 22);
      extra.creamBlushL.setAttribute('cy', pCream.fy + 6);
      extra.creamBlushR.setAttribute('cx', pCream.fx + 22);
      extra.creamBlushR.setAttribute('cy', pCream.fy + 6);

      extra.creamCollar.setAttribute(
        'd',
        `M ${pCream.hx - 27} ${pCream.hy + 29} Q ${pCream.hx} ${pCream.hy + 37} ${pCream.hx + 27} ${pCream.hy + 29}`
      );
      const bellSwing = cur.lean * 0.6 + Math.sin(time * 5) * (cur.swat * 12);
      extra.creamBell.setAttribute('transform', `translate(${pCream.hx + cur.faceX * 0.25}, ${pCream.hy + 36}) rotate(${bellSwing})`);

      // 左爪：平時搭窗台，開密碼時舉起遮左眼
      const cRestLX = 266 + cur.lean * 0.18, cRestLY = 353;
      const cPawLX = cRestLX * (1 - cCov) + (pCream.fx - 14) * cCov;
      const cPawLY = cRestLY * (1 - cCov) + (pCream.fy - 2) * cCov;
      extra.creamPawL.setAttribute('transform', `translate(${cPawLX}, ${cPawLY}) rotate(${18 * cCov})`);
      extra.creamArmL.setAttribute('opacity', clamp(0, cCov * 1.4, 1).toFixed(2));
      extra.creamArmL.setAttribute('d', `M ${pCream.hx - 28} 340 Q ${pCream.hx - 32} ${cPawLY + 20} ${cPawLX} ${cPawLY + 4}`);

      // 右爪：支援拍打毛球 / 打字拍輸入框，開密碼時無縫切換為遮右眼
      const sw = cur.swat * (1 - cCov);
      const swatBounce = swattingToy
        ? Math.sin(time * 16) * 8
        : Math.sin(state.swatImpulse * Math.PI) * 18;
      const cSwatRX = (318 + cur.lean * 0.18) * (1 - sw) + (cur.swatTargetX + swatBounce * 0.6) * sw;
      const cSwatRY = 353 * (1 - sw) + (cur.swatTargetY - swatBounce * 0.6) * sw;

      const cPawRX = cSwatRX * (1 - cCov) + (pCream.fx + 14) * cCov;
      const cPawRY = cSwatRY * (1 - cCov) + (pCream.fy - 2) * cCov;
      const rRot = sw * 55 - cCov * 18;

      extra.creamPawR.setAttribute('transform', `translate(${cPawRX}, ${cPawRY}) rotate(${rRot})`);
      extra.creamToeBeans.setAttribute('opacity', clamp(0, (sw - 0.15) * 2, 1).toFixed(2));
      extra.creamPawToes.setAttribute('opacity', clamp(0, 1 - sw * 2, 1).toFixed(2));

      const showArmR = Math.max(sw, cCov);
      extra.creamArmR.setAttribute('opacity', clamp(0, showArmR * 1.6, 1).toFixed(2));
      extra.creamArmR.setAttribute('d', `M ${pCream.hx + 25} 330 Q ${pCream.hx + 36} ${cPawRY + 18} ${cPawRX - 2} ${cPawRY + 3}`);

      /* --- 5. Play Time 純色逗貓毛線球 --- */
      const showToy = state.toyEnabled && state.inStage && mode !== 'sleep';
      extra.toyLayer.setAttribute('opacity', showToy ? '1' : '0');
      if (showToy) {
        const tx = state.svgMouseX;
        const ty = state.svgMouseY;
        const hitJolt = swattingToy ? Math.sin(time * 16) * 10 : 0;
        const bx = tx - state.toyVelX * 0.6 + hitJolt;
        const by = ty + 18;
        extra.toyString.setAttribute('d', `M ${tx} ${Math.max(0, ty - 75)} Q ${tx} ${ty - 20} ${bx} ${by}`);
        extra.toyBall.setAttribute('transform', `translate(${bx}, ${by}) rotate(${-state.toyVelX * 1.3 + hitJolt * 2})`);
      }

      if (reducedMotion || offscreen || pageHidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
    }

  function triggerTypingAction() {
    recordActivity();
    state.swatImpulse = 1;
    state.kneadStep = (state.kneadStep + 1) % 2;
    state.kneadImpulse = 1;
    const keys = Object.keys(cats) as Array<keyof typeof cats>;
    cats[keys[Math.floor(Math.random() * keys.length)]].twitchR = 5.5;
  }

  function applyPointer(clientX: number, clientY: number, inside: boolean) {
    const cx = stageRect.left + stageRect.width * 0.5;
    const cy = stageRect.top + stageRect.height * 0.6;
    state.mouseX = clamp(-1, (clientX - cx) / 260, 1);
    state.mouseY = clamp(-1, (clientY - cy) / 220, 1);
    state.inStage = inside;
    if (!inside) return;
    recordActivity();
    if (svgRect.width > 0 && svgRect.height > 0) {
      const newSvgX = ((clientX - svgRect.left) / svgRect.width) * 430;
      const newSvgY = ((clientY - svgRect.top) / svgRect.height) * 385;
      state.toyVelX = clamp(-28, (newSvgX - state.svgMouseX) * 1.4, 28);
      state.svgMouseX = newSvgX;
      state.svgMouseY = newSvgY;
    }
  }

  function onPointerMove(e: PointerEvent) {
    if (isPaused()) return;
    pendingPointer = { clientX: e.clientX, clientY: e.clientY };
    if (pointerRaf) return;
    pointerRaf = requestAnimationFrame(() => {
      pointerRaf = 0;
      if (!pendingPointer || isPaused()) return;
      applyPointer(pendingPointer.clientX, pendingPointer.clientY, true);
      pendingPointer = null;
    });
  }

  function onPointerLeave() {
    state.inStage = false;
    pendingPointer = null;
  }

  function onPointerEnter() {
    if (isPaused()) return;
    refreshLayoutRects();
  }

  const onKey = () => {
    if (isPaused()) return;
    recordActivity();
  };
  const onStageDown = () => {
    if (isPaused()) return;
    refreshLayoutRects();
    recordActivity();
  };
  const onVisibility = () => {
    pageHidden = document.hidden;
    if (pageHidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      return;
    }
    refreshLayoutRects();
    ensureLoop();
  };
  const onResize = () => {
    if (isPaused()) return;
    refreshLayoutRects();
  };

  // Pointer only on stage — avoids page-wide move work; form typing still wakes via keydown.
  stageEl.addEventListener('pointermove', onPointerMove, { passive: true });
  stageEl.addEventListener('pointerleave', onPointerLeave);
  stageEl.addEventListener('pointerenter', onPointerEnter);
  stageEl.addEventListener('pointerdown', onStageDown, { passive: true });
  window.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', onResize, { passive: true, capture: true });

  function playEnter() {
    root.classList.add('flat-cats-stage--entering');
    if (enteringTimer) clearTimeout(enteringTimer);
    enteringTimer = setTimeout(() => {
      root.classList.remove('flat-cats-stage--entering');
      enteringTimer = null;
    }, reducedMotion ? 0 : 1200);
  }

  // silence unused helper in generated path
  void asEl;

  if (!reducedMotion) {
    playEnter();
    rafId = requestAnimationFrame(animate);
  } else {
    animate(performance.now());
    rafId = 0;
  }

  return {
    destroy() {
      offscreen = true;
      pageHidden = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (pointerRaf) cancelAnimationFrame(pointerRaf);
      pointerRaf = 0;
      pendingPointer = null;
      if (enteringTimer) clearTimeout(enteringTimer);
      for (const timer of particleTimers) clearTimeout(timer);
      particleTimers.clear();
      particlesLayerEl.replaceChildren();
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('pointerenter', onPointerEnter);
      stageEl.removeEventListener('pointerdown', onStageDown);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    },
    setExternal(next) {
      if (next.activeField !== undefined) external.activeField = next.activeField;
      if (next.isPasswordShown !== undefined) external.isPasswordShown = next.isPasswordShown;
      if (next.isError !== undefined) external.isError = next.isError;
      if (next.excitementBoost !== undefined) external.excitementBoost = next.excitementBoost;
      if (next.isError || next.activeField || next.isPasswordShown) recordActivity();
    },
    setToyEnabled(enabled) {
      state.toyEnabled = enabled;
      root.classList.toggle('flat-cats-stage--toy-cursor', enabled);
    },
    getToyEnabled() {
      return state.toyEnabled;
    },
    recordActivity: () => recordActivity(),
    triggerTypingAction,
    setPaused(next) {
      offscreen = next;
      if (offscreen) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        return;
      }
      refreshLayoutRects();
      ensureLoop();
    },
    playEnter,
  };
}
