# Appaw Store — Design System & Style Guide

**Status:** 和洋折衷 editorial, light-first store
**Last updated:** 2026-12-25

Paper ivory, charcoal ink, one restrained vermilion, champagne gold used sparingly. Serif display type, hairline rules, generous whitespace, pill buttons. The register is that of a fine store: quiet confidence, service over instruction, nothing shouted.

Source of truth for tokens: `src/styles/globals.css` (`:root` plus the 和洋 override layer at the end of the file). Components use semantic tokens (`text-text-primary`, `bg-surface-panel`, `var(--ink)`, `var(--paper)`) — not raw hex.

**Engineering baseline:** [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)

---

## 1. Design Intent

Appaw Store sells precision slab protection and offers a PSA submission service, alongside engineering-grade tools (card centering, grading track). The marketing surface feels like a maison's printed matter — editorial, calm, exact. Tools and admin keep functional density inside the same palette.

| Shell | Surface | When |
|-------|---------|------|
| **Editorial paper** | Paper `#F4F1EA`, charcoal ink, hairlines | Marketing, product, guides, PSA service, collection chrome |
| **Instrument card** | Charcoal `#111111`, paper text, hairline | Card centering and other tools (`.dark` / `--tool-*` tokens) |
| **Admin ops** | Paper, denser type, 44px controls | `html.admin-ops` — function first, palette and fonts inherited only |

Never invert theme mid-page. Admin and tool islands are the documented exceptions, not a licence to restyle marketing pages.

### What this system is not

No neubrutalism, no coral frame, no press/offset shadows, no noise or blueprint atmosphere, no header scramble or terminal cursor on navigation, no Hermes-style chrome. Those layers were removed from `globals.css` on 2026-12-25; do not resurrect them (see §9).

---

## 2. Brand Tokens

### 2.1 Colour

One ink, one paper, one vermilion. Gold is a graphic accent only — rules, markers, selected states — and never carries small text (use `--gold-text` when gold must be read). Green/red are semantic status only. There is no second brand hue; the former indigo and amber scales are mapped to charcoal and vermilion steps in `@theme`.

| Token | Value | Use |
|-------|-------|-----|
| `--paper` / `--surface-bg` | `#F4F1EA` | Page canvas |
| `--paper-2` / `--surface-raised` | `#EFE9DC` | Raised panels, toggle thumb |
| `--paper-3` | `#E9E2D2` | Deepest paper tint |
| `--ink` / `--text-primary` | `#111111` | Body text, primary button fill |
| `--text-secondary` | `rgba(17,17,17,.7)` | Labels, hints (6.71:1 on paper) |
| `--text-muted` | `rgba(17,17,17,.62)` | Eyebrows, spec labels (5.09:1 on paper) |
| `--line` | `rgba(17,17,17,.16)` | Hairline rules, input borders |
| `--line-soft` | `rgba(17,17,17,.1)` | Panel borders, table rules |
| `--accent` / `--accent-primary` | `#F0441E` | Vermilion **fill** — marks, selection, active states |
| `--accent-hover` | `#C93312` | Primary button hover/active fill (paper label 4.69:1) |
| `--accent-text` | `#C2330F` | Vermilion **as text** on paper (4.93:1) — link hover |
| `--gold` | `#B9975B` | Decorative gold only — never small text (2.44:1) |
| `--gold-text` | `#7A5E2E` | Gold that must be read, e.g. chapter numbers (5.37:1) |
| `--accent-success` | `#1F7A45` | Pass states |
| `--accent-danger` | `#B42318` | Errors, destructive |

Contrast rules (WCAG AA, non-negotiable):

- Paper text on brand vermilion `#F0441E` is 3.35:1 — **fails**. Filled vermilion surfaces take either an ink label (4.99:1) or the darker `--accent-hover` fill with a paper label.
- Vermilion text on paper uses `--accent-text`, never `--accent`. On charcoal the reverse holds: brand vermilion is 4.99:1 and is the correct text colour in `.dark`.
- Selection is vermilion with an ink label.
- Focus is a 2px solid outline in `--text-primary`, offset 1–2px. No coloured glow, no gold hairline, no `outline: none` without a visible replacement.

### 2.2 Typography

| Role | Family | Notes |
|------|--------|-------|
| **Display / headings** | Noto Serif TC 600 (`--font-display`, `--font-serif`) | Letter-spacing `.045em` (zh), `.01em` (en h1/h2), line-height 1.14–1.25, `text-wrap: balance` |
| **Latin italic accent** | Cormorant Garamond italic 500 (`--font-latin`) | `.latin-italic`, `.hero-en` — a whisper, not a headline |
| **Body / UI** | Noto Sans TC 300–400 (`--font-sans`) | 16px, line-height 1.9, letter-spacing `.02em` |
| **Eyebrow / data** | IBM Plex Mono (`--font-mono`) | Eyebrows 11px, letter-spacing `.34em`, uppercase; spec values, measurements |

Rules:

- Buttons: Noto Sans TC 400, 14.5px, letter-spacing `.18em`. Admin ops resets to 600 / normal spacing / 15px.
- Numbers in tables: `font-variant-numeric: tabular-nums`. Table headers are mono 11px uppercase in `--text-muted`.
- Floor: **14px** for anything a person must read or tap. Legal footer may use 13px. Eyebrow/chapter mono at 11px is labelling, never essential information on its own.
- Ellipsis `…` not `...`. Curly quotes in marketing copy.
- Archivo is still loaded in `layout.tsx` but is no longer a display face; do not set new type in it.

### 2.3 Layout — one container

Header, footer and page content share **one geometry**. There is no second width to drift against.

| Token | Value | Use |
|-------|-------|-----|
| `--container-max` | `1180px` | The page container, everywhere |
| `--container-pad` | `clamp(22px, 6vw, 84px)` | Container inline padding |
| `--pad`, `--maxw` | aliases of the two above | Legacy references only; write the container tokens in new code |
| `--space-section-y` | `clamp(88px, 13vw, 168px)` | Section rhythm |
| `--space-page-x` | `clamp(20px, 5vw, 48px)` | Admin / tool / full-bleed gutter **only** — never the page container |

- `.container-custom` is the container: `max-width: var(--container-max)`, centred, `padding-inline: var(--container-pad)`. Header, footer and content sections all use it. Do not pair it with `max-w-*` or `px-*` utilities.
- Documented exceptions: `.container-tool` (1080px, denser gutter) for tools and collection workspace; guide articles and their subheader align to a 1080px reading column; full-bleed subheader content uses `--space-page-x`. The home hero plate aligns its type column to the container tokens while its rail runs to the edge.
- `.site-subheader` carries no outer gutter; its inner container owns alignment. Adding padding to the subheader shell misaligns it against the header.
- Grid/Flex only — no JS layout measurement for columns.

### 2.4 Radius & borders

| Token | Value | Applies to |
|-------|-------|-----------|
| `--radius-panel` | `2px` | Panels, cards, cookie bar |
| `--radius-input` | `2px` | `input`, `select`, `textarea` — always the same |
| `--radius-button` | `999px` | Buttons, pills, language toggle, badges |
| `--radius-modal` | `6px` | `[role='dialog']`, `[role='listbox']`, `.modal` |
| `--radius-control` | `999px` | Legacy alias for buttons/pills only. Never inputs, never modals |

Borders are 1px hairlines (`--line`, `--line-soft`, `--border-default`). No blur shadows, no offset shadows: `--shadow-panel: none`, and there is no press shadow token.

### 2.5 Mobile (required on every UI)

Majority of organic clicks are mobile. Operable at ~390px.

| Rule | Detail |
|------|--------|
| Columns | Under `md` (768): one column. No side-by-side hero, no wrapping desktop nav |
| Type | Body 16px; interactive copy ≥ 14px |
| Tap | Controls ≥ 44×44px (marketing buttons are 52px tall) |
| Sticky CTA | Only `.sticky-bottom-bar` + spacer (safe-area). Do not invent `fixed bottom-0` bars |
| Header | Wordmark + one action + menu below `lg`. Scrollable panel, body scroll lock, Escape / route close |
| Tables | Wrap in `overflow-x-auto`. The page itself never scrolls sideways |
| Height | `min-h-[100dvh]` if needed. Never `h-screen` |
| Motion | No pin, no autoplay, no scramble |

Breakpoints: `sm` 640 · `md` 768 · `lg` 1024.

### 2.6 Motion

- Animate `transform` and `opacity` only. Never `transition: all`.
- Restrained: 300–800ms, `--ease: cubic-bezier(.22,.61,.21,1)`. Colour transitions around `.35–.4s`.
- Decorative motion gated behind `@media (prefers-reduced-motion: no-preference)`; reduced motion collapses transitions.
- Buttons do not lift, press into a shadow, or translate on active. A quiet `scale(0.98)` on active is the limit.

---

## 3. Component Patterns

### 3.1 Panels

```css
.panel {
  background: var(--paper);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-panel);
  box-shadow: none;
}
```

Nested content uses `--paper-2`, not a panel inside a panel.

### 3.2 Spec row

Two-column row: label left (muted, ≥ 14px), value right (primary, tabular-nums), hairline divider. Product specs, tool readouts.

### 3.3 Buttons

| Variant | Style | Label |
|---------|-------|-------|
| **Primary** (`.btn-primary`, `.btn-solid`) | Ink fill, paper label, pill; hover/active `--accent-hover` | An invitation: 「選購系列」/ "Shop the Collection" |
| **Secondary / ghost / outline** | Transparent, 1px `--line`, ink label, pill; hover border `--ink` | Same specificity |
| **Destructive** | Danger fill, pill, confirm modal | "Delete collection" |

- Marketing: min-height 52px, padding `13px 30px`, letter-spacing `.18em`. Header CTA is the compact exception (40px). Admin ops: 44px, normal spacing.
- Focus: `outline: 2px solid var(--text-primary); outline-offset: 2px`.
- Submit stays enabled until the request starts; spinner + 「處理中…」/ "Saving…" during the request.

### 3.4 Forms

- Visible `<label>` or `aria-label`, label above the field.
- Input text 16px (avoids iOS zoom). Inputs, selects and textareas share `--radius-input` (2px), a 1px `--line` border and a translucent white fill on paper.
- Focus is unmistakable: 2px `--text-primary` outline, 1px offset, border to `--text-primary`. A field inside a ringed wrapper (e.g. track search) shows focus on the wrapper instead — one ring, not two.
- Errors under the field; focus the first error on submit. Placeholders end with `…`. `spellCheck={false}` on email, codes, usernames. Never block paste.
- Native `<select>`: explicit background and colour, including `option`.

### 3.5 Navigation

- `<a>` / `<Link>` for navigation. URL reflects filters, tabs, pagination.
- Skip link to main. One `h1` per page.
- Desktop header: one line, height `--site-header-height` (3.75rem), translucent paper with backdrop blur and a hairline base. No scramble, no cursor glyph, no tracking-expand tricks.
- Active link: ink weight/underline, not a second colour family. Link hover is `--accent-text` on paper.

### 3.6 Editorial helpers

- `.chapter-head` — hairline-topped section head with a mono chapter number in `--gold-text` (其一、其二…).
- `.vertical-label` — vertical serif label (`writing-mode: vertical-rl`), hairline on its left.
- `.eyebrow` — one per view at most; it labels, it does not decorate every section.

### 3.7 Instrument card (tools)

- Flat charcoal, hairline, no blur, no card-in-card.
- Short caps title, then ≥ 14px body. Metrics: 2-column grid, small label, large number.
- Dark engineering theme is canonical for tools (`card-centering.module.css` plus `--tool-*` tokens). The mono `terminal-block` readout survives **only** inside product/tool components that already use it; it is not chrome and must not spread to marketing or navigation.

---

## 4. Theming

- Light paper is the default shell. `.dark` and tool islands set `color-scheme: dark`; `<meta name="theme-color">` matches the active shell (`#F4F1EA`).
- Light/dark via CSS variables — never duplicated hex in components.
- Atmosphere is off: no noise, grain, blueprint grid, vignette or glow layers. Section hero art stays at `--atmosphere-secondary-bg-opacity: 0` until deliberately re-enabled.

---

## 5. Content & Copy — maison register

Customer-facing copy follows the register of a fine store's service pages, anchored in two references: the respectfulness of a maison, and the natural Hong Kong written Chinese of government press releases from 2008 or earlier, before the officialese set in. Terms, prices and risks are stated completely and calmly; expression is softened, substance never is.

Hero line, settled: 「藏之方寸，展之眼前。」/ "Preserved within. Presented before you."

- **ZH:** Hong Kong written Chinese （書面語） only. No Cantonese colloquialisms in customer copy （畀／點樣／咁／嘅／唔／嚟／睇／冇／喺／我哋）, and no later officialese either （閣下／敬請／恕不）. Avoid mainland tutorial phrasing such as 「先看…」, avoid 「按 Appaw」and naming the house mid-sentence; write 「我們」or omit the subject. Each page must read as a coherent whole — read it through, do not polish sentence by sentence in isolation.
- **EN:** natural British English, calm and refined. "Please note", "We recommend", "You are welcome to" over must / never / don't / "Read before…". CTAs invite rather than urge. The English and Chinese versions are each written as their own piece, not sentence-by-sentence translations.
- Avoid sales pressure, superlatives （頂級／強效／紛紛／必備， Premium / Ultimate / grail) and fear framing; state the fact and the next step.
- A service is not a gift: a graded card may be given once grading is complete; do not present submission itself as the present.
- Exceptions: SEO-frozen H1s, AEO answers, FAQ questions mirroring search queries, legal text, and admin/internal messages keep their exact wording.
- ZH terminology: `docs/guides-content.md` 詞彙表 （鑑定卡／裸卡／送評／PSA 代送評級）. Brand names and SKUs take `translate="no"`.
- UI labels: sentence case, active voice, numerals for counts, second person. Errors include a next step. Loading: 「載入中…」/ "Loading…".

---

## 6. Accessibility & Interaction (WIG baseline)

- Icon-only buttons → `aria-label`. Decorative icons → `aria-hidden="true"`. Images → `alt` (or `alt=""` if decorative). Async updates → `aria-live="polite"`. Semantic HTML before ARIA.
- Visible focus on all interactives (`:focus-visible`); compound controls use `:focus-within` with one clear ring.
- `touch-action: manipulation`; `overscroll-behavior: contain` in modals/drawers; no `user-scalable=no` / `maximum-scale=1`.
- Images: explicit `width` + `height`, lazy below the fold. Lists > 50 items: virtualise or `content-visibility: auto`. No layout reads in render. `font-display: swap`.
- Dates/numbers via `Intl`. Language from `Accept-Language` / `navigator.languages`, not IP.

Anti-patterns: `transition: all`; `outline-none` without focus replacement; `<div>`/`<span>` click navigation; inputs without labels; hardcoded date/number formats; `autoFocus` without desktop-only justification; a second accent as chrome; sub-14px interactive type; offset shadows; vermilion or gold as small text on paper; a second container width.

---

## 7. Review Checklist

### Design pass

- [ ] Semantic tokens, not raw hex
- [ ] Hairlines only; no blur or offset shadow
- [ ] One container: `.container-custom`, no `max-w-*`/`px-*` pairing
- [ ] Radius from the system: panel/input 2px, button pill, modal 6px
- [ ] Vermilion fill vs text tokens used correctly; gold never small text
- [ ] Serif display, Cormorant only as Latin italic accent, mono only for eyebrow/data
- [ ] Motion respects `prefers-reduced-motion`

### Mobile pass

- [ ] Single column under `md`
- [ ] 44px targets, 14px type floor
- [ ] No horizontal page scroll

### Engineering pass

- [ ] WIG §6
- [ ] Destructive actions confirm or undo
- [ ] Stateful UI deep-linkable where practical
- [ ] Hydration-safe inputs and dates

---

## 8. Migration Notes

| Area | Was | Now |
|------|-----|-----|
| Grammar | Soft neubrutalism, coral frame, cream sheet | 和洋折衷 editorial on paper `#F4F1EA` |
| Borders | 2px ink | 1px hairlines |
| Buttons | Square, press shadow on primary | Pill, ink → darker vermilion hover, no shadow |
| Accents | Coral + yellow marks + indigo | Vermilion fill/text pair + decorative gold |
| Type | Syne / Newsreader / Inter | Noto Serif TC / Cormorant italic / Noto Sans TC |
| Container | Header 1280px, content 1180px, two paddings | One token: `--container-max` 1180px, `--container-pad` |
| Radius | Mixed 0 / 3 / 6 / pill, modal inheriting pill | Panel/input 2px, button pill, modal 6px |
| Focus | Gold hairline on inputs | 2px ink outline |
| Atmosphere | Noise, grid, vignette, scramble, dither cursor | Off; dead CSS removed 2026-12-25 |

---

## 9. Retired (do not require, do not resurrect)

- Neubrutalism in any strength: 2px ink borders as a system, square corners as a statement, `--shadow-press` and press-translate buttons
- Coral viewport frame / store sheet; `--surface-frame` as a coloured margin
- Hermes header chrome: hover tint fill, dither cursor, tracking expand, `.header-chrome*`
- Header scramble text (`.header-chrome__scramble*`; `HeaderScrambleText.tsx` is unimported and may be deleted)
- Terminal cursor on navigation; `animate-cursor-blink` utility
- Noise/grain (`.page-noise`), blueprint grid, vignette, centre glow, `.site-main-atmosphere`, `.page-atmosphere-layer`
- AngelList scroll chapters, Fibonacci ratio tokens, HeroStamp as marketing hero, ASCII heroes, Three.js atmosphere
- Syne, Newsreader, Inter, Poppins, Playfair as intended faces; Title Case as a global rule
- Indigo `--accent-secondary` for links and focus (it is ink now); blur `--shadow-panel`; theme-color `#0A0E1A`

Existing tool/admin components may keep their functional density. New marketing UI must not add any of the above.

---

## 10. References

- [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- `src/styles/globals.css` — tokens and the 和洋 override layer
- `src/app/tools/card-centering/card-centering.module.css` — instrument shell
- `docs/guides-content.md` — ZH terminology and article structure
- `docs/seo-pillars.md` — copy constraints
