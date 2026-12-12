# POKU CWB Terminal — Design & Style Guide

> **Surface:** 16:9 Smart TV & In-Store Retail Terminal  
> - Ecosystem board: `public/poku/dashboard/index.html` → `/poku/dashboard/`  
> - Cabinet Oripa column: `public/poku/dashboard/oripa-column.html` → `/poku/dashboard/oripa-column/`  
> **Aesthetic:** Bloomberg Terminal (pure black canvas, signature amber, high-contrast tabular data, 1px hairline grids)  
> **Mode:** Operate / Ambient Broadcast (`zh-HK` + `EN` bilingual)

---

## 1. Performance & Platform Constraints (Smart TV Safe)

All styling is engineered for 60fps playback on Smart TV browsers and low-power kiosk hardware:

- **Zero `backdrop-filter`** (no blur layers).
- **Zero animated `box-shadow`** (elevation comes from surface value steps + 1px hairline borders).
- **GPU-composited transitions only:** `transform` (`translate3d`, `scaleX`, `scale`) and `opacity`.
- **`prefers-reduced-motion: reduce`:** disables slide/pulse/overlay transitions and dot/stripe animations.
- **Locked 16:9 Frame (`.tv-shell`):**
  - Sized via `width: min(100vw, calc(100vh * 16 / 9))` and `height: min(100vh, calc(100vw * 9 / 16))` with `container-type: size; container-name: tv`.
  - All internal sizing, spacing, and typography use **container-query units (`cqw` / `cqh`)** inside `clamp(...)` so proportions stay identical on 4K TVs, 1080p screens, ultrawide monitors, and desktop windows.

---

## 2. Color Tokens

Defined in `:root` (`color-scheme: dark`):

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#000000` | Master canvas, ticker base, recessed contrast |
| `--bg-bay` | `#04070C` | Recessed inspection bays, table header, telemetry boxes |
| `--bg-panel` | `#0A0F18` | Primary card, sidebar panel, top bar, drawer surface |
| `--bg-row-alt` | `#06090F` | Alternating table row zebra fill |
| `--bg-panel-alt` | `#102040` | Progress track background, demo button base |
| `--border-hairline` | `#1E2A36` | Internal 1px structural dividers |
| `--border-bright` | `#33414A` | Outer grid dividers, corner reticles, button borders |

### Semantic & Brand Accents

| Token | Value | Dim / Tint | Usage |
|---|---|---|---|
| `--amber` | `#F28705` | `--amber-dim` (`rgba(242,135,5,0.14)`) | Primary Bloomberg accent: headings, active nav, Gold Tier, SC quotes, `LIVE FEED` bar, Big Hit alert |
| `--amber-bright` | `#FFA126` | — | High-emphasis SC values and active labels |
| `--cyan` | `#2A9BB0` | `--cyan-dim` (`rgba(25,98,115,0.30)`) | Info & grading: PSA 10 badges, Silver Tier, `RESTOCK` events, `NEXT` stream highlight |
| `--cyan-deep` | `#196273` | — | Subtle borders for cyan tags (`HKG`, `PKM`, `PSA 10`) |
| `--green` | `#3DDC97` | `--green-dim` (`rgba(61,220,151,0.14)`) | Live/positive state: `LIVE` dot, `IN STOCK`, `+15%` bonus, `NET +SC`, `BATCH ARRIVED` |
| `--red` | `#E03A4E` | `--red-dim` (`rgba(166,33,57,0.28)`) | Claimed/exhausted state: `HIT // 已抽出` stamp, `SOLD OUT` |

### Text Hierarchy

| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `#FFFFFF` | Card names, tabular figures, primary headlines |
| `--text-secondary` | `#C2CBD4` | Chinese subtitles, Cash prices, secondary metadata |
| `--text-muted` | `#84919D` | Column codes, labels, timestamps, muted hints |
| `--text-on-amber` | `#000000` | Text/icons on solid amber/green/cyan fills |

---

## 3. Typography

| Role | Stack | Usage |
|---|---|---|
| `--font-display` | `'Barlow Condensed', 'Noto Sans TC', sans-serif` | Slide titles (`800`), card titles (`700`), KPI values, prices, `21:00 HKT`, `LIVE FEED` |
| `--font-mono` | `'IBM Plex Mono', 'Noto Sans TC', monospace` | Top bar, tables, badges, cert numbers, HKT clock, ticker items, controls |
| `--font-zh` | `'Noto Sans TC', sans-serif` | Bilingual Traditional Chinese subtitles and labels |

- **Tabular alignment:** Apply `.tabular` (`font-variant-numeric: tabular-nums`) to all prices, counts, clocks, percentages, and table cells.
- **Currency prefix:** `.q-ccy` (`HK$`) is rendered at `0.72em` in `--text-muted` so numeric columns align cleanly down the right edge.

---

## 4. Master Grid Architecture

```
+-------------------------------------------------------------------+
| TOP BAR (5.5% height)                                             |
| [POKU + CWB TERMINAL + HKG]  [01..06 Function Keys]  [1/6 LIVE HKT] |
+-------------------------------------------+-----------------------+
| ZONE A: MAIN STAGE (64fr)                 | ZONE B1 (58fr)        |
|                                           | HOUSE ORIPA POOLS     |
| 6 Auto-Rotating Slides (10s each)         +-----------------------+
| 01 ORIPA · 02 BUY · 03 PSA                | ZONE B2 (42fr)        |
| 04 CONSIGN · 05 LIVE · 06 SHOP            | PULSE (3 Views, 12s)  |
+-------------------------------------------+-----------------------+
| ZONE C: LIVE FEED TICKER (6% height) — Infinite translate3d loop  |
+-------------------------------------------------------------------+
```

- Grid gaps are `1px` over `--border-bright` (`#33414A`), creating crisp terminal dividers without double borders.
- `.hit-overlay` and `.demo-drawer` sit inside `.tv-shell` (`position: absolute`) to preserve the 16:9 coordinate system.

---

## 5. Core Visual Patterns & Components

### Terminal Cards & Inspection Bays
- **Top Status Rule:** Cards use `1px solid var(--border-hairline)` + `border-top: 2px solid <semantic-color>` (amber for S-Tier/Gold/Hit, cyan for PSA/Silver/Restock, red for Claimed). Avoid thick side borders (`border-left: 3px+`).
- **Recessed Image Bay (`.bay-frame`):** `--bg-bay` (`#04070C`) with 12px CSS linear-gradient corner reticles (`--border-bright`) and `object-fit: contain`.
- **Claimed State (`.slab-card.tier-hit`):** Dim and desaturate only the slab image (`opacity: 0.38; filter: grayscale(0.65)`) and overlay `.claimed-stamp` (`HIT // 已抽出`) while keeping card text at full contrast.

### Data Visualization & Schematics
- **Segmented Pool Gauge (`.bar-track`):** `scaleX()` fill bar overlaid with a 10-tick CSS `repeating-linear-gradient` mask (`10%` intervals), paired with `% LEFT` and `low-stock` (`<= 20%`) / `sold-out` (`0`) states.
- **Quote Board Micro-Viz (Slide 2):**
  - `.q-ip-tag`: `PKM` (cyan) / `OP` (amber) series badges.
  - `.bid-meter`: 5-bar ascending demand equalizer (`lvl-3`..`lvl-5`).
  - `.q-ratio-bar`: `85%` muted Cash base + `15%` green Store Credit uplift bar under SC quotes.
- **PSA Telemetry (Slide 3):** 4-stage batch rail (`SENT` -> `GRADED` -> `SHIP` -> `IN CWB`), `80% GEM 10` stacked grade bar, and cutoff window bar.
- **Consignment Telemetry SVGs (Slide 4):** Each quadrant pairs text with a `viewBox="0 0 116 80"` technical schematic inside `.consign-viz` (6×4 store rack minimaps highlighting `#12`/`#04`/`#19`, and a 10×5 = 50-pack Oripa matrix for `#08`).
- **Live Streaming (Slide 5):** 9-bar broadcast equalizer SVG (`.stream-eq`), timeline node indicators (`.sched-node`), and amber reticle-framed `./stream-qr.png`.
- **New Drops (Slide 6):** Isometric 3D booster box technical SVG schematics (`viewBox="0 0 240 170"`) with face-aligned `translate(...) skewY(...)` typography.

### Icons
- Local Iconoir SVG masks in `/poku/dashboard/icons/*.svg` rendered via `.ico` (`background-color: currentColor; mask: var(--ico) center / contain no-repeat`). Never use emoji or mixed icon libraries.

---

## 6. Interaction, States & Keyboard Shortcuts

- **Focus & Selection:** `::selection` uses `--amber` / `--text-on-amber`; `:focus-visible` uses `2px solid var(--amber)` with `2px` offset.
- **Pause State:** `.live-pill` switches to `.is-paused` (amber `PAUSED` badge with static square dot).
- **Shortcuts:**
  - `1`–`6`: Jump to Slide 01–06
  - `ArrowLeft` / `ArrowRight`: Previous / Next slide
  - `Space`: Pause / Resume slide rotation
  - `C`: Toggle Staff Demo Controller (`.demo-drawer`)
  - `H`: Trigger 15s Big Hit interrupt overlay (`.hit-overlay`)
  - `Esc`: Dismiss active overlay or close drawer
