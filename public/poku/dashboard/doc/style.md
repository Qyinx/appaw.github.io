# POKU CWB Terminal — Design & Style Guide

> **Surface:** 16:9 Smart TV & In-Store Retail Terminal  
> - Ecosystem board: `public/poku/dashboard/index.html` → `/poku/dashboard/`  
> - Cabinet Oripa column: `src/app/poku/dashboard/oripa-column/` → `/poku/dashboard/oripa-column/`  
> **Aesthetic:** POKU plate — matte charcoal, champagne gold chrome, signal vermillion interrupts  
> **Vocabulary:** Oripa 檔主 → **Pool Designer** (never frame cash buyback / 回購)  
> **Posters:** real A4 or Instagram 1:1 only; blank bay →「Rx Poster準備中」/ `Rx Poster Preparing`  
> **Mode:** Operate / Ambient Broadcast (`zh-HK` + `EN` bilingual)

---

## 1. Performance & Platform Constraints (Smart TV Safe)

All styling is engineered for 60fps playback on Smart TV browsers and low-power kiosk hardware:

- **Zero `backdrop-filter`** (no blur layers).
- **No animated `box-shadow`** — static gold / signal glow tokens only (`--glow-accent`, `--glow-signal`, `--text-glow`).
- **GPU-composited transitions only:** `transform` (`translate3d`, `scaleX`, `scale`) and `opacity`.
- **`prefers-reduced-motion: reduce`:** disables slide/pulse/overlay transitions, foil, gauge tip/wave, ticker track, and live-dot animations.
- **Locked 16:9 Frame (`.tv-shell` / `.stage-host`):**
  - Sized via `width: min(100vw, calc(100vh * 16 / 9))` and `height: min(100vh, calc(100vw * 9 / 16))` with `container-type: size; container-name: tv`.
  - All internal sizing, spacing, and typography use **container-query units (`cqw` / `cqh`)** inside `clamp(...)` so proportions stay identical on 4K TVs, 1080p screens, ultrawide monitors, and desktop windows.
- **Anti-alias:** `-webkit-font-smoothing: antialiased`; **never `skewX`** on gauges, foils, or sweeps (TV panel jagged edges / moiré).

---

## 2. Color Tokens

Defined in `:root` (`color-scheme: dark`). Source plate: POKU “CONSIGNMENT IS OPEN” art.

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#050505` | Master canvas, ticker base, recessed contrast |
| `--bg-bay` | `#080808` | Recessed inspection bays, table header, chase plate, empty poster |
| `--bg-panel` | `#111111` | Primary card, sidebar panel, top bar, drawer |
| `--bg-row-alt` | `#0C0C0C` | Alternating table row zebra fill |
| `--bg-panel-alt` | `#181713` | Raised / warm dark panel (from plate midtones) |
| `--border-hairline` | `#2A2824` | Internal 1px structural dividers |
| `--border-bright` | `#3D3A32` | Outer grid dividers, button borders |

### Chrome — champagne gold (calm UI)

| Token | Value | Dim / Tint | Usage |
|---|---|---|---|
| `--amber` | `#C4B99A` | `--amber-dim` `rgba(196,185,154,0.16)` | Headings, active nav, LIVE, Gold Tier, brand pill, ticker label |
| `--amber-bright` | `#E8DFC4` | — | High-emphasis values, S chase count, glow text |
| `--amber-mid` | `rgba(196,185,154,0.28)` | — | Soft fills / sweep cells |

### Chrome — silver (secondary / info)

| Token | Value | Usage |
|---|---|---|
| `--silver` | `#A8A49A` | Secondary chrome, early-bird / PSA info, market tag |
| `--silver-dim` | `rgba(168,164,154,0.22)` | Soft silver fills |
| `--silver-deep` | `#6E6A62` | Silver borders / deep stone |

### Signal — vermillion (interrupt only)

**Signal vermillion** `#E85A3C` / bright `#FF8A68` — warm coral-garnet. Jewelry-case luxury (not neon). Use **only** for attention interrupts:

| Token | Value | Usage |
|---|---|---|
| `--signal` | `#E85A3C` | Big Hit stripe / kicker / SNIPE fill / chase hot |
| `--signal-bright` | `#FF8A68` | Alert titles, claimed stamp, hot S count |
| `--signal-deep` | `#A83A28` | Timer rail deep stop, crit gauge start |
| `--signal-dim` / `--signal-mid` | rgba fills | Soft alert surfaces |
| `--glow-signal` / `--text-glow-signal` | coral bloom | Overlay cards, HIT control, hot chase |
| `--text-on-signal` | `#050505` | Text on solid signal fills |

**Do use signal for:** Big Hit overlay, hazard stripes, SNIPE pill, claimed `HIT // 已抽出`, HIT control, critical gauge tier, chase `is-hot` (S left ≤ 1).  
**Do not use signal for:** calm chrome, `LIVE FEED` label, prices, column tabs, shop location, brand pill.

### Deprecated — do not reintroduce

Removed compat / semantic-false names. Prefer the canonical tokens above:

| Removed | Use instead |
|---|---|
| `--green` / `--green-dim` / `--green-bg` | `--amber` / `--amber-dim` |
| `--cyan` / `--cyan-dim` / `--cyan-deep` | `--silver` / `--silver-dim` / `--silver-deep` |
| `--red` / `--red-dim` / `--red-deep` / `--red-bg` / `--red-hot` | `--signal` family (or `--amber` if it was a false “hot gold”) |
| `--bg-void` / `--bg-panel-2` / `--bg-elevated` / `--bg-focus` | `--bg-canvas` / `--bg-panel-alt` / `--amber-dim` |
| `--border-hair` / `--border-mid` | `--border-hairline` / `--border-bright` |
| `--text-white` / `--text-dim` / `--amber-bg` / `--font-sans` | `--text-primary` / `--text-muted` / `--amber-dim` / `--font-zh` |
| Utility `.c-green` / `.c-cyan` / `.c-red` | `.c-amber` / `.c-silver` / `.c-signal` |
| Admin `.on-green` / `.on-cyan` / `.on-red` | `.on-ok` / `.on-mute` / `.on-hot` |

### Text Hierarchy

| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `#EBEBE9` | Warm off-white data, headlines |
| `--text-secondary` | `#A8A49A` | Chinese subtitles, secondary metadata, A-tier |
| `--text-muted` | `#6E6A62` | Labels, timestamps, muted hints, totals |
| `--text-on-amber` | `#050505` | Text/icons on solid gold fills |

### Emphasis Glow (UNLOCKED plate)

| Token | Value | Usage |
|---|---|---|
| `--glow-accent` | `0 0 0 1px rgba(196,185,154,0.55), 0 0 14px …, 0 0 32px …` | Active tabs, LIVE badge, slide num |
| `--glow-accent-soft` | `0 0 10px rgba(196,185,154,0.22)` | Soft object lift, brand pill, focused chase bay |
| `--text-glow` | `0 0 10px rgba(232,223,196,0.35)` | Emphasized gold type / S counts |

Apply glow sparingly: brand pill, active column tab, HUD row badge, ticker `LIVE FEED`, focused quote row rail, SNIPE pill, primary prices, chase hot state.

---

## 3. Typography

| Role | Stack | Usage |
|---|---|---|
| `--font-display` | `'Barlow Condensed', 'Noto Sans TC', sans-serif` | Slide titles, KPI values, prices, `LIVE FEED`, chase glyphs (S/A) |
| `--font-mono` | `'IBM Plex Mono', 'Noto Sans TC', monospace` | Top bar chips, tables, badges, HKT clock, ticker body, EN labels |
| `--font-zh` | `'Noto Sans TC', sans-serif` | Traditional Chinese titles, pool names, shop loc ZH |

- **Tabular alignment:** `font-variant-numeric: tabular-nums` on prices, counts, clocks, percentages, chase numbers.
- **Pool names:** ZH over EN stack (`.c-pool-name`) for TV scan distance.
- **Density:** Oripa column uses `--font-boost` + `--row-scale` (`spacious` / `medium` / `compact` via `data-density`).

---

## 4. Master Grid Architecture

### Ecosystem board (`index.html`)

```
+-------------------------------------------------------------------+
| TOP BAR (~tb-h chips)                                             |
| [Logo · Pool Board · 銅鑼灣/CWB · HKG]  [01–06 nav]  [LIVE · clock · ⚙] |
+-------------------------------------------+-----------------------+
| ZONE A — rotating slides (64%)            | ZONE B — pools/pulse  |
+-------------------------------------------+-----------------------+
| LIVE FEED TICKER — pattern-driven marquee (translate3d)           |
+-------------------------------------------------------------------+
```

### Oripa column (React)

```
+-------------------------------------------------------------------+
| TOP BAR                                                           |
| [Logo · Pool Board · COL-A/B]              [銅鑼灣/CWB · clock]   |
+------------------+------------------------------------------------+
| LEFT — poster +  | RIGHT — 12-row quote board                     |
| focus HUD / price| 層號 · 狀態 · 獎池 · S/A · 餘口 · 單抽 · 優惠   |
+------------------+------------------------------------------------+
| LIVE FEED — pool-state patterns, reseed ~18s                      |
+-------------------------------------------------------------------+
```

- Grid gaps are `1px` over `--border-bright` / hairline, creating crisp terminal dividers.
- Overlays / drawers sit inside the 16:9 host (`position: absolute`) to preserve the coordinate system.
- **Legacy static** `oripa-column.html` is retired; do not reintroduce.

---

## 5. Top Bar (shared pattern)

Unify chip geometry so boxes do not fight for height or waste space:

| Token / class | Rule |
|---|---|
| `--tb-h` | Shared chip height (`clamp` via `cqh` / `cqw`) |
| `--tb-fs` | Shared chip type size |
| `.brand-logo` | Height = `--tb-h` (dominant brand signal) |
| `.brand-pill` | Solid `--amber` / `--text-on-amber` — product name **Pool Board** |
| `.shop-loc` | Canvas fill + hairline; ZH `銅鑼灣` + EN `CWB` |
| `.col-btn` / `.nav-seg` | Same height as chips |
| `.clock-box` / `.clock-readout` | Mono tabular; canvas + hairline border |
| Staff CTRL | Icon-only (or collapsed); full admin via drawer + keyboard |

**Oripa top bar content (broadcast face):** logo, Pool Board, column switch, shop location, clock only. No KPI ribbon / admin cluster on the public face.

**Index top bar:** keeps slide nav (01–06) + LIVE pill; CTRL is gear-only (`[C]` still opens demo drawer).

---

## 6. Core Visual Patterns & Components

### Terminal Cards & Inspection Bays
- **Top Status Rule:** Cards use `1px solid var(--border-hairline)` + `border-top: 2px solid var(--amber)` (or muted silver for secondary). Avoid rainbow semantic borders.
- **Recessed Image Bay:** `--bg-bay` with hairline reticles; poster themes stay charcoal + gold.
- **Claimed / dim states:** opacity + muted text — not saturated red stamps.

### Blank Pool Poster
- Empty bay (no `customImg`): dashed hairline on `--bg-bay`.
- Copy stack (centered):
  - ZH: **Rx Poster準備中** (`.poster-empty-zh`)
  - EN: **Rx Poster Preparing** (`.poster-empty-en`, mono, uppercase tracking)
- Used in focus poster + Big Hit overlay when image missing.

### Liquid Energy Gauge (replaces hard “plasma segments”)
- Soft **capsule** track (`border-radius: 999px`), inset shadow, no repeating tick bars (moiré on TV).
- Layers: `.plasma-track` → `.plasma-ghost` (depletion trail) → `.plasma-fill` + soft `.plasma-wave` + soft `.plasma-tip` (no 2px hard beacon).
- Soft leading edge via `mask-image` fade — not a hard right edge.
- Tiers: `tier-healthy` (stone→gold) · `tier-mid` (brighter gold) · `tier-crit` (signal→warm gold).

### S / A Chase Column (oripa quote board)
- Vertical **plate stack** (S over A), not side-by-side pills.
- Engraved bay: `--bg-bay`, champagne hairline, left gold→silver gradient spine, mid hairline seam.
- Glyph (`S` / `A`) + large remaining + muted total (`2 / 3`); mono tabular nums.
- States: live gold · A muted silver · `is-hot` when S left ≤ 1 (signal) · `is-zero` dim + strikethrough.
- Header label: `S / A`. Head + row share the same `.q-grid` template (center axis).

### Promo Pills (oripa)
- No emoji. Iconoir + text via `PromoPill` / `kind`:
  - `sweep` FireFlame · `early` Flash · `bundle` Package · `floor` Shield · `sold` Xmark · `pause` Pause · `plain` none

### Icons
- **Index board:** local Iconoir SVG masks in `/poku/dashboard/icons/*.svg` via `.ico` (`background-color: currentColor`). Keep **only** icons referenced by `index.html` (orphan SVGs removed).
- **Oripa column:** `iconoir-react` components with `.inline-icon` / `.ico-label` (flex align — never emoji, never baseline-split SVG+text).
- Prefer monochrome `currentColor` over multi-hue icons.

### Live Feed (pattern engine)
Both surfaces generate ticker copy from **prewritten patterns** (~24–30), filled from live pool state — not hardcoded one-liners.

| Surface | Source | Reseed |
|---|---|---|
| Oripa | `live-feed.ts` → `FEED_PATTERNS` / `buildLiveFeed` | ~18s + pool/col change |
| Index | `FEED_PATTERNS` in `index.html` script | ~18s + `syncPools` / events |

**Kinds (priority roughly):** snipe → sweep / silver_low → early → S/A remain → live/gold/silver → sold/pause/next → ambient.  
**Slots examples:** `{rc}`, `{nameZh}`, `{left}`, `{sLeft}`, `{price}`, `{gLeft}`, `{sPct}`, …  
**Rules:** no relative timestamps (“3m ago”); event pushes (HIT / RESTOCK) may insert at front then rebuild; ambient fills when thin.  
**Tone classes:** signal / amber / silver / muted / plain → `.c-signal` / `.c-amber` / `.c-silver` / `.c-muted`.

---

## 7. Interaction, States & Keyboard Shortcuts

- **Focus & Selection:** `::selection` uses `--amber` / `--text-on-amber`; `:focus-visible` uses `2px solid var(--amber)` with `2px` offset.
- **Pause State:** LIVE pill drops glow and goes muted silver.
- **Shortcuts (oripa-column):** `↑/↓` row · `Space` lock rotate · `A` admin · `H` big hit · `Esc` close
- **Shortcuts (index):** `1`–`6` slides · arrows · `Space` pause · `C` demo · `H` big hit · `Esc` dismiss

---

## 8. Copy & Vocabulary Guardrails

| Prefer | Avoid |
|---|---|
| Pool Designer | 檔主 / consignment desk framing as buy desk |
| Pool Board | Generic “dashboard” in customer-facing chrome |
| 銅鑼灣 / CWB | Vague “store” without location |
| Rx Poster準備中 | Empty broken-image / “No poster” English-only |
| S / A chase language | Emoji 🔥⚡📦🛡 in UI strings |

Never present the terminal as a **cash buyback / 回購** desk.
