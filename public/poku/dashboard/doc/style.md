# POKU CWB Terminal — Design & Style Guide

> **Surface:** 16:9 Smart TV & In-Store Retail Terminal  
> - Ecosystem board: `public/poku/dashboard/index.html` → `/poku/dashboard/`  
> - Cabinet Oripa column: `src/app/poku/dashboard/oripa-column/` → `/poku/dashboard/oripa-column/`  
> **Aesthetic:** POKU plate — matte charcoal, champagne gold chrome, signal vermillion interrupts  
> **Vocabulary:** Oripa 檔主 → **Pool Designer** (never frame cash buyback / 回購)  
> **Posters:** real A4 or Instagram 1:1 only; blank bay →「Rx Poster準備中」/ Rx Poster Preparing  
> **Mode:** Operate / Ambient Broadcast (`zh-HK` + `EN` bilingual)

---

## 1. Performance & Platform Constraints (Smart TV Safe)

All styling is engineered for 60fps playback on Smart TV browsers and low-power kiosk hardware:

- **Zero `backdrop-filter`** (no blur layers).
- **No animated `box-shadow`** — static gold glow tokens only (`--glow-accent`, `--text-glow`).
- **GPU-composited transitions only:** `transform` (`translate3d`, `scaleX`, `scale`) and `opacity`.
- **`prefers-reduced-motion: reduce`:** disables slide/pulse/overlay transitions and dot/stripe animations.
- **Locked 16:9 Frame (`.tv-shell` / `.stage-host`):**
  - Sized via `width: min(100vw, calc(100vh * 16 / 9))` and `height: min(100vh, calc(100vw * 9 / 16))` with `container-type: size; container-name: tv`.
  - All internal sizing, spacing, and typography use **container-query units (`cqw` / `cqh`)** inside `clamp(...)` so proportions stay identical on 4K TVs, 1080p screens, ultrawide monitors, and desktop windows.
- **Anti-alias:** `-webkit-font-smoothing: antialiased`; avoid `skewX` on gauges/foils (TV panel jagged edges).

---

## 2. Color Tokens

Defined in `:root` (`color-scheme: dark`). Source plate: POKU “CONSIGNMENT IS OPEN” art.

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#050505` | Master canvas, ticker base, recessed contrast |
| `--bg-bay` | `#080808` | Recessed inspection bays, table header |
| `--bg-panel` | `#111111` | Primary card, sidebar panel, top bar, drawer |
| `--bg-row-alt` | `#0C0C0C` | Alternating table row zebra fill |
| `--bg-panel-alt` | `#181713` | Raised / warm dark panel (from plate midtones) |
| `--border-hairline` | `#2A2824` | Internal 1px structural dividers |
| `--border-bright` | `#3D3A32` | Outer grid dividers, button borders |

### Chrome accent (champagne gold — calm UI)

| Token | Value | Dim / Tint | Usage |
|---|---|---|---|
| `--amber` | `#C4B99A` | `--amber-dim` `rgba(196,185,154,0.16)` | Headings, active nav, LIVE, Gold Tier, ticker |
| `--amber-bright` | `#E8DFC4` | — | High-emphasis values, glow text |
| `--amber-mid` | `rgba(196,185,154,0.28)` | — | Soft fills / sweep cells |
| `--green` | `#C4B99A` | `--green-dim` | Alias → live/positive = gold |
| `--cyan` | `#A8A49A` | `--cyan-dim` | Alias → info/secondary silver |

### Signal accent (interrupt only — vivid but premium)

**Signal vermillion** `#E85A3C` / bright `#FF8A68` — warm coral-garnet. Pops on charcoal; jewelry-case luxury (not neon cyan/lime). Use **only** for attention interrupts:

| Token | Value | Usage |
|---|---|---|
| `--signal` | `#E85A3C` | Big Hit stripe / kicker / SNIPE fill |
| `--signal-bright` | `#FF8A68` | Alert titles, claimed stamp |
| `--signal-deep` | `#A83A28` | Timer rail deep stop |
| `--signal-dim` / `--signal-mid` | rgba fills | Soft alert surfaces |
| `--glow-signal` / `--text-glow-signal` | coral bloom | Overlay cards, HIT button |
| `--red` | `var(--signal)` | Compat alias for alert semantics |

**Do use signal for:** Big Hit overlay, hazard stripes, SNIPE pill, claimed `HIT // 已抽出`, `[★ HIT]` control, critical plasma tier.  
**Do not use signal for:** calm chrome, LIVE feed label, prices, column tabs.

### Text Hierarchy

| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `#EBEBE9` | Warm off-white data, headlines |
| `--text-secondary` | `#A8A49A` | Chinese subtitles, secondary metadata |
| `--text-muted` | `#6E6A62` | Labels, timestamps, muted hints |
| `--text-on-amber` | `#050505` | Text/icons on solid gold fills |

### Emphasis Glow (UNLOCKED plate)

| Token | Value | Usage |
|---|---|---|
| `--glow-accent` | `0 0 0 1px rgba(196,185,154,0.55), 0 0 14px …, 0 0 32px …` | Active tabs, LIVE badge, SNIPE, slide num |
| `--glow-accent-soft` | `0 0 10px rgba(196,185,154,0.22)` | Soft object lift |
| `--text-glow` | `0 0 10px rgba(232,223,196,0.35)` | Emphasized gold type |

Apply glow to: brand pill, active column tab, HUD row badge, ticker `LIVE FEED`, focused quote row rail, SNIPE pill, slide number, primary prices.

---

## 3. Typography

| Role | Stack | Usage |
|---|---|---|
| `--font-display` | `'Barlow Condensed', 'Noto Sans TC', sans-serif` | Slide titles, KPI values, prices, `LIVE FEED` |
| `--font-mono` | `'IBM Plex Mono', 'Noto Sans TC', monospace` | Top bar, tables, badges, HKT clock, ticker, controls |
| `--font-zh` | `'Noto Sans TC', sans-serif` | Traditional Chinese titles and labels |

- **Tabular alignment:** `font-variant-numeric: tabular-nums` on prices, counts, clocks, percentages.
- **Pool names:** ZH over EN stack (`.c-pool-name` column) for TV scan distance.

---

## 4. Master Grid Architecture

```
+-------------------------------------------------------------------+
| TOP BAR (~6% height)                                              |
| [POKU + brand]  [function / column keys]  [LIVE · clock · ctrl]   |
+-------------------------------------------+-----------------------+
| ZONE A / LEFT SPOTLIGHT                   | ZONE B / QUOTE BOARD  |
| Poster + pricing HUD  or  rotating slides | House pools / pulse   |
+-------------------------------------------+-----------------------+
| LIVE FEED TICKER (~6% height) — infinite translate3d loop         |
+-------------------------------------------------------------------+
```

- Grid gaps are `1px` over `--border-bright`, creating crisp terminal dividers without double borders.
- Overlays / drawers sit inside the 16:9 host (`position: absolute`) to preserve the coordinate system.

---

## 5. Core Visual Patterns & Components

### Terminal Cards & Inspection Bays
- **Top Status Rule:** Cards use `1px solid var(--border-hairline)` + `border-top: 2px solid var(--amber)` (or muted silver for secondary). Avoid rainbow semantic borders.
- **Recessed Image Bay:** `--bg-bay` with hairline reticles; poster SVG themes stay charcoal + gold.
- **Claimed / dim states:** opacity + muted text — not saturated red stamps.

### Energy / Plasma Gauge
- **No `skewX`** (TV aliasing). Soft 10-tick segment mask. Fill gradients stay inside gold → bronze family by tier.

### Icons
- Local Iconoir SVG masks in `/poku/dashboard/icons/*.svg` via `.ico` (`background-color: currentColor`). Prefer monochrome currentColor over multi-hue icons. (Keep only icons referenced by `index.html`; React oripa-column uses `iconoir-react`.)

---

## 6. Interaction, States & Keyboard Shortcuts

- **Focus & Selection:** `::selection` uses `--amber` / `--text-on-amber`; `:focus-visible` uses `2px solid var(--amber)` with `2px` offset.
- **Pause State:** LIVE pill drops glow and goes muted silver.
- **Shortcuts (oripa-column):** `↑/↓` row · `Space` lock rotate · `A` admin · `H` big hit · `Esc` close
- **Shortcuts (index):** `1`–`6` slides · arrows · `Space` pause · `C` demo · `H` big hit · `Esc` dismiss
