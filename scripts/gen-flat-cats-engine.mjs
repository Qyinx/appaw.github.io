import fs from 'node:fs';

const outDir = 'd:/Projects/appaw-store/src/components/flat-cats';
const raw = fs.readFileSync(`${outDir}/_extracted-script.txt`, 'utf8');

function sliceBetween(startMark, endMark) {
  const a = raw.indexOf(startMark);
  const b = raw.indexOf(endMark, a);
  if (a < 0 || b < 0) throw new Error(`slice fail: ${startMark} .. ${endMark}`);
  return raw.slice(a, b);
}

const helpers = sliceBetween('const clamp =', 'function bindCat');
const bindCatBlock = sliceBetween('function bindCat', 'function spawnParticle');
const spawnParticleFn = sliceBetween('function spawnParticle', 'const state =');
const stateBlock = sliceBetween('const state =', 'function playIntro');
const updateCatRigFn = sliceBetween(
  '// 更新單隻純色貓骨架與極簡眼睛',
  'const startTime = performance.now()',
);
let animateFn = raw.slice(raw.indexOf('function animate(now)'));
animateFn = animateFn.slice(0, animateFn.indexOf('requestAnimationFrame(animate);') + 'requestAnimationFrame(animate);'.length);
// close animate function brace that follows
const afterRaf = raw.indexOf('requestAnimationFrame(animate);', raw.indexOf('function animate(now)'));
const closeBrace = raw.indexOf('\n    }', afterRaf);
animateFn = raw.slice(raw.indexOf('function animate(now)'), closeBrace + '\n    }'.length);

let body = [helpers, bindCatBlock, spawnParticleFn, stateBlock, updateCatRigFn, animateFn].join('\n');

body = body
  .replace(/document\.getElementById\(id\)/g, "svgEl.querySelector('#' + id)")
  .replace(/document\.getElementById\('([^']+)'\)/g, "svgEl.querySelector('#$1')")
  .replace(/particlesLayer\.appendChild/g, 'particlesLayerEl.appendChild')
  .replace(
    /const state = \{[\s\S]*?toyVelX: 0\n    \};/,
    `const state = {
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
    };`,
  )
  // Drop leftover form-ish refs inside stateBlock (recordActivity stays; anything after target until end of slice is recordActivity only ideally)
  .replace(/const target = \{ \.\.\.cur \};/, `const target = { ...cur };

    function getMode() {
      if (external.isPasswordShown) return 'lookaway';
      if (external.isError) return 'error';
      if (state.isSleeping) return 'sleep';
      if (external.activeField) return 'peeking';
      return 'tracking';
    }`)
  .replace(
    /if \(!state\.isSleeping && !state\.isPasswordShown && !state\.isError && \(now - state\.lastActivityTime > IDLE_TIMEOUT_MS\)\)/,
    'if (!state.isSleeping && !external.isPasswordShown && !external.isError && (now - state.lastActivityTime > IDLE_TIMEOUT_MS))',
  )
  .replace(/updateStatusText\(mode\);/, `{
        const label = onStatus?.(mode as FlatCatsMode, { toyEnabled: state.toyEnabled, inStage: state.inStage });
        if (statusBadgeEl && label && statusBadgeEl.textContent !== label) statusBadgeEl.textContent = label;
      }`)
  .replace(
    /const isEmail = state\.activeField === 'email';/,
    "const isEmail = external.activeField === 'email';",
  )
  .replace(
    /target\.lean = \(isEmail \? 16 : 20\) \+ state\.excitementBoost;/,
    'target.lean = (isEmail ? 16 : 20) + external.excitementBoost;',
  )
  .replace(/requestAnimationFrame\(animate\);/, 'rafId = requestAnimationFrame(animate);')
  .replace(
    /function animate\(now\) \{/,
    `function animate(now: number) {
      if (paused || reducedMotion) { rafId = 0; return; }`,
  );

// Deduplicate getMode if stateBlock somehow included it — shouldn't
const getModeCount = body.split('function getMode').length - 1;
console.log('getMode count', getModeCount);

const file = `/* Ported from gemini flat-cats demo. Animation math kept close to source. */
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
  let paused = false;
  let rafId = 0;
  let enteringTimer: ReturnType<typeof setTimeout> | null = null;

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

${body}

  function triggerTypingAction() {
    recordActivity();
    state.swatImpulse = 1;
    state.kneadStep = (state.kneadStep + 1) % 2;
    state.kneadImpulse = 1;
    const keys = Object.keys(cats) as Array<keyof typeof cats>;
    cats[keys[Math.floor(Math.random() * keys.length)]].twitchR = 5.5;
  }

  function onPointerMove(e: PointerEvent) {
    if (paused || reducedMotion) return;
    recordActivity();
    const rect = stageEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.6;
    state.mouseX = clamp(-1, (e.clientX - cx) / 260, 1);
    state.mouseY = clamp(-1, (e.clientY - cy) / 220, 1);
    const inside =
      e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top && e.clientY <= rect.bottom;
    state.inStage = inside;
    if (inside) {
      const svgRect = svgEl.getBoundingClientRect();
      const newSvgX = ((e.clientX - svgRect.left) / svgRect.width) * 430;
      const newSvgY = ((e.clientY - svgRect.top) / svgRect.height) * 385;
      state.toyVelX = clamp(-28, (newSvgX - state.svgMouseX) * 1.4, 28);
      state.svgMouseX = newSvgX;
      state.svgMouseY = newSvgY;
    }
  }

  const onKey = () => recordActivity();
  const onDown = () => recordActivity();
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('keydown', onKey);
  window.addEventListener('pointerdown', onDown);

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
      paused = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (enteringTimer) clearTimeout(enteringTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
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
      const was = paused;
      paused = next;
      if (was && !paused && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    },
    playEnter,
  };
}
`;

fs.writeFileSync(`${outDir}/flatCatsEngine.ts`, file);
console.log('wrote', file.length);
for (const n of [
  'function getMode',
  'function animate',
  'function updateCatRig',
  'function playIntro',
  'emailInput',
  'VALID_PASSWORD',
  'updateStatusText',
]) {
  console.log(n, (file.match(new RegExp(n, 'g')) || []).length);
}
