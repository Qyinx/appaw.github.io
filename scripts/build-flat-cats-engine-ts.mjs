import fs from 'node:fs';

const outDir = 'd:/Projects/appaw-store/src/components/flat-cats';
let script = fs.readFileSync(`${outDir}/_extracted-script.txt`, 'utf8');

// Drop demo-only constants / form / toolbar wiring; keep core animation.
const dropBlocks = [
  /const VALID_PASSWORD[\s\S]*?const IDLE_TIMEOUT_MS = 8000;/,
  /const appFrame[\s\S]*?const loginForm = document\.getElementById\('loginForm'\);/,
  /function playIntro\(\) \{[\s\S]*?\n    \}/,
  /function triggerTypingAction\(\) \{[\s\S]*?\n    \}/,
  /emailInput\.addEventListener[\s\S]*?loginForm\.addEventListener\('submit',[\s\S]*?\n    \}\);/,
  /function updateStatusText\(mode\) \{[\s\S]*?\n    \}/,
  /\/\/ 測試列按鈕綁定[\s\S]*?playIntro\(\);\s*\n\s*requestAnimationFrame\(animate\);/,
];

for (const re of dropBlocks) {
  if (!re.test(script)) {
    console.warn('pattern miss', re.toString().slice(0, 60));
  }
  script = script.replace(re, '');
}

script = script
  .replace(/document\.getElementById\('([^']+)'\)/g, "root.querySelector('#$1')")
  .replace(/const charStage = root\.querySelector\('#charStage'\);/, '')
  .replace(/const catSvg = root\.querySelector\('#catSvg'\);/, '')
  .replace(/const statusBadge = root\.querySelector\('#statusBadge'\);/, '')
  .replace(/const toyToggleBtn = root\.querySelector\('#toyToggleBtn'\);/, '')
  .replace(/const particlesLayer = root\.querySelector\('#particlesLayer'\);/, '')
  .replace(/toyToggleBtn\.addEventListener\([\s\S]*?\n    \}\);/, '')
  .replace(/window\.addEventListener\('mousemove',[\s\S]*?\n    \}\);/, '')
  .replace(/window\.addEventListener\('keydown', \(\) => recordActivity\(\)\);/, '')
  .replace(/window\.addEventListener\('mousedown', \(\) => recordActivity\(\)\);/, '')
  .replace(
    /function getMode\(\) \{[\s\S]*?\n    \}/,
    `function getMode() {
      if (external.isPasswordShown) return 'lookaway';
      if (external.isError) return 'error';
      if (state.isSleeping) return 'sleep';
      if (external.activeField) return 'peeking';
      return 'tracking';
    }`,
  )
  .replace(/state\.activeField/g, 'external.activeField')
  .replace(/state\.isPasswordShown/g, 'external.isPasswordShown')
  .replace(/state\.isError/g, 'external.isError')
  .replace(
    /const state = \{[\s\S]*?toyVelX: 0\n    \};/,
    `const state = {
      isSleeping: false,
      lastActivityTime: performance.now(),
      sleepGraceUntil: 0,
      wakeJolt: 0,
      nextZzzTime: 0,
      excitementBoost: external.excitementBoost ?? 0,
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
  .replace(
    /if \(!state\.isSleeping && !state\.isPasswordShown && !state\.isError && \(now - state\.lastActivityTime > IDLE_TIMEOUT_MS\)\)/,
    'if (!state.isSleeping && !external.isPasswordShown && !external.isError && (now - state.lastActivityTime > IDLE_TIMEOUT_MS))',
  )
  .replace(
    /updateStatusText\(mode\);/,
    `const label = onStatus?.(mode, { toyEnabled: state.toyEnabled, inStage: state.inStage });
      if (statusBadgeEl && label && statusBadgeEl.textContent !== label) statusBadgeEl.textContent = label;`,
  )
  .replace(
    /const isEmail = state\.activeField === 'email';/,
    "const isEmail = external.activeField === 'email';",
  )
  .replace(
    /target\.lean = \(isEmail \? 16 : 20\) \+ state\.excitementBoost;/,
    'target.lean = (isEmail ? 16 : 20) + (external.excitementBoost ?? 0);',
  )
  .replace(/requestAnimationFrame\(animate\);(\s*)$/, 'rafId = requestAnimationFrame(animate);$1')
  .replace(
    /const startTime = performance\.now\(\);\s*\n\s*function animate\(now\)/,
    `function onPointerMove(e) {
      if (paused || reducedMotion) return;
      recordActivity();
      const rect = stageEl.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.6;
      const clientX = 'clientX' in e ? e.clientX : e.touches[0].clientX;
      const clientY = 'clientY' in e ? e.clientY : e.touches[0].clientY;
      state.mouseX = clamp(-1, (clientX - cx) / 260, 1);
      state.mouseY = clamp(-1, (clientY - cy) / 220, 1);
      const inside =
        clientX >= rect.left && clientX <= rect.right &&
        clientY >= rect.top && clientY <= rect.bottom;
      state.inStage = inside;
      if (inside) {
        const svgRect = svgEl.getBoundingClientRect();
        const newSvgX = ((clientX - svgRect.left) / svgRect.width) * 430;
        const newSvgY = ((clientY - svgRect.top) / svgRect.height) * 385;
        state.toyVelX = clamp(-28, (newSvgX - state.svgMouseX) * 1.4, 28);
        state.svgMouseX = newSvgX;
        state.svgMouseY = newSvgY;
      }
    }

    const startTime = performance.now();

    function animate(now)`,
  );

const header = `/* Ported from gemini flat-cats demo animation engine. */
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
  const particlesLayer = root.querySelector('#particlesLayer');
  const statusBadgeEl = root.querySelector('#statusBadge');
  if (!svgEl || !particlesLayer) {
    throw new Error('FlatCatsStage: missing #catSvg or #particlesLayer');
  }

  const onStatus = options.onStatus;
  let reducedMotion = Boolean(options.reducedMotion);
  let paused = false;
  let rafId = 0;
  let enteringTimer: ReturnType<typeof setTimeout> | null = null;

  const external: Required<FlatCatsExternalState> = {
    activeField: null,
    isPasswordShown: false,
    isError: false,
    excitementBoost: 0,
  };

`;

const footer = `
  function triggerTypingAction() {
    recordActivity();
    state.swatImpulse = 1;
    state.kneadStep = (state.kneadStep + 1) % 2;
    state.kneadImpulse = 1;
    const keys = Object.keys(cats) as Array<keyof typeof cats>;
    cats[keys[Math.floor(Math.random() * keys.length)]].twitchR = 5.5;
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
    }, 1200);
  }

  if (!reducedMotion) {
    playEnter();
    rafId = requestAnimationFrame(animate);
  }

  return {
    destroy() {
      paused = true;
      if (rafId) cancelAnimationFrame(rafId);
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
      paused = next;
      if (!paused && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    },
    playEnter,
  };
}
`;

// Fix animate loop to respect pause / reduced motion and reassign rafId
script = script.replace(
  /function animate\(now\) \{/,
  `function animate(now) {
      if (paused || reducedMotion) {
        rafId = 0;
        return;
      }`,
);

// bindCat uses document — already replaced getElementById with root.querySelector
// Fix bindCat: root.querySelector('#id') but bindCat does getElementById(id) -> already root.querySelector('#id') via replace of getElementById('x') pattern.
// Wait - bindCat uses: const root = document.getElementById(id); which became root.querySelector('#id') — SHADOWS outer root!
// Need to rename cat root variable.

script = script.replace(
  /function bindCat\(id, cfg\) \{\s*const root = root\.querySelector\('#\$\{id\}'\)|function bindCat\(id, cfg\) \{\s*const root = root\.querySelector\(`#\$\{id\}`\)/,
  'BROKEN',
);

// The replace was document.getElementById(id) -> root.querySelector('#id') but id is a variable!
// Check what happened:
console.log('bindCat snippet:', script.includes('function bindCat'), script.match(/function bindCat[\s\S]{0,200}/)?.[0]);

fs.writeFileSync(`${outDir}/_engine-partial.txt`, script);
console.log('wrote partial', script.length);
