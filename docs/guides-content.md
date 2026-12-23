# Collector guides — content playbook

Registry-driven evergreen articles at `/guides/` (EN) and `/zh/guides/` (zh-HK Traditional Chinese).

## Add a new guide

1. Create `src/lib/guides/content/en/{slug}.ts` and `content/zh/{slug}.ts`
2. Append slug to `GUIDE_SLUGS`, `GUIDE_REGISTRY`, and `CONTENT` in [`registry.ts`](../src/lib/guides/registry.ts)
3. Add a `TOPICS` row in [`scripts/sync-llms-guides.mjs`](../scripts/sync-llms-guides.mjs) and run:
   ```bash
   node scripts/sync-llms-guides.mjs
   ```
4. Optional: extend `GUIDE_KEYWORDS` in [`metadata.ts`](../src/lib/guides/metadata.ts)
5. Deploy → re-submit sitemap in GSC → request indexing for EN + `/zh/` URL

Static params, sitemap, public index, and `llms.txt` pick up every slug in `GUIDE_SLUGS`. **Do not hardcode guide counts** in copy or docs.

## Writing spec v2（2026-12-17 定版）

先揀文章類型，再套骨架。唔好五種溝埋一篇。

### 通用骨架

1. **標題 H1**：核心關鍵字＋具體利益或痛點，數字只喺真係有數字時用。直接定標題，重要文章先畀選項。
2. **引言 lead（約 150 字內）**：情境共鳴或直接答問題 → 點出問題 → 講明睇完解決到乜。頭 100 字自然入核心關鍵字，唔好鋪陳廢話。
3. **主體 H2/H3**：跟下面類型骨架；H2 之間要有時間順序、重要性遞減或由淺入深嘅脈絡，唔好跳躍。
4. **總結（約 100 字內）**：收尾講判斷，唔重複正文。
5. **CTA**：跟文章語境自然帶下一步，唔硬銷。
6. **FAQ 4 條**：真人會搜嘅問題，完整句子作答。

### 五種文章類型

| 類型 | 骨架 |
|------|------|
| 教學指南 How-To | 目標確認 → 事前準備／工具清單 → 步驟拆解（每步標題以動詞開頭）→ 常見地雷與避坑 → FAQ |
| 懶人包清單 Listicle | 痛點與篩選標準（先講點揀，建立公信力）→ 核心項目比較表 → 逐項解析（特色、優點、適合誰）→ 情境式推薦（預算有限選 A、追求效率選 B）→ FAQ |
| 問題解決 PAS（改良版） | 精準描述痛點 → 講清唔解決嘅實際後果（**唔放大焦慮、唔恐嚇**）→ 系統化方案（分階段或分維度）→ 執行後預期成效 → FAQ |
| 開箱評測 Review | 一句話總評與推薦對象 → 規格表 → 優點與客觀限制（**冇真用過唔扮實測**，整理規格與用戶常見回饋並標明來源）→ 適合與不適合族群 → FAQ |
| 觀點故事 Storytelling | 反常識或具體場景開場 → 背景與衝突轉折 → 核心觀點拆解（PREP）→ 行動啟發 → 總結 |

### 段落邏輯：PREP＋滑梯銜接

- 每節跟 **PREP**：先講結論（Point）→ 解釋原因（Reason）→ 具體例子或數據（Example）→ 重申重點（Point）。
- 任何建議都要講「點解」同「點做」，唔好空泛口號；冇根據嘅斷言唔寫。
- **滑梯銜接**：每節最後一句自然引出下一節主題（用 `bridge` 欄位），讀者順住讀落去。
- 段落約 **90 字**（手機 3–4 行），一段一個論點；枚舉唔好兩項擠一段；長短句交錯，唔好連續排比。
- 一節正文最多兩條內部連結；關鍵結論可粗體，唔好成段粗體。

### 語氣：去 AI 腔

- **禁用**：總而言之、綜上所述、隨著科技的發展、在當今社會、不僅如此而且、值得注意的是、此外、全面涵蓋、賦能、delve、tapestry、testament、in today's fast-paced digital landscape、unlock the power of。
- **轉折口語化**：繁中用香港書面語自然講法（「不過要注意」「換個角度看」「講到這裡，你可能會問」），唔用國語味（說白了、老實說）亦唔用廣東話口語；英文用自然口語轉折（That said、In practice、Here's the catch）。
- 英文版 British English，`centering` 保留做行業術語。

### 出文前自查

1. 讀起嚟似唔似一個識行嘅真人同朋友講嘢？
2. 每段論點有冇理由同例子支撐，前後有冇矛盾？
3. AI 過渡詞清晒未？圖片係咪直接對應段落（唔對應寧願冇圖）？

## Locale: zh-HK Traditional Chinese

詞彙表（2026-12-17 定版，全站照跟）：

| 用法 | 正名 | 避免 |
|------|------|------|
| 已評級封裝卡（泛指） | 鑑定卡 | 評級卡 |
| PSA 評級卡（業務語境唔簡稱） | PSA 鑑定卡 | — |
| 未鑑定卡（首次加 raw card） | 裸卡（raw card） | 未鑑定卡、散卡 |
| Appaw UV 玻璃殼 | 保護殼／鑑定卡保護殼 | — |
| 鑑定公司封嗰層 | 鑑定公司封裝 | 原廠封裝、鑑定殼 |
| 送交評級公司嘅動作 | 送評 | 送鑑、提交鑑定（正式場合除外） |
| Appaw 服務名（標題／CTA） | PSA 代送評級 | PSA評級代送鑑定、代送鑑定 |
| 首次提及 Pokémon | 寵物小精靈（寶可夢） | — |
| centering | 置中（英文保留 centering） | 居中 |

- UI/metadata language tag: `zh-HK`；避免簡體字（保护壳、鉴定卡等）。
- **Register:** 書面語，唔用廣東話口語（唔、嘅、喺、俾、睇、揀、點樣等）或中英夾雜。
- **Full phrases:** 唔好為短而縮：查看現有進度（not 查進度）、面交評估卡況及提交（not 面交交卡）、請勿等待、白白付出成本、未完成置中評估前送評（not 未完成置中評估前送評）。
- **UI short labels**（nav/buttons only）: `前往 POKU 交卡`、`查詢進度`、`PSA 代送評級`。

### Length, density, and service-page scope

These rules apply to **collector guides and business/service i18n** (e.g. `/business/psa-grading/` in `src/i18n`).

- **ZH body must be complete 書面語 paragraphs.** Titles may be concise; body copy, subheads, and list explanations must be full sentences with clear cause and condition. Prefer one or two extra clauses over telegram-style slogans. Do not shorten for brevity when that makes meaning unclear.
- **EN may stay punchier** (short hooks, numbers first). **ZH is not optimized for minimal word count.**
- **Humanizer vs length:** strip AI filler (此外, 值得注意的是, crucial, landscape, 全面涵蓋, 賦能, etc.) and marketing fluff, but **never shorten ZH into fragments** to “sound more human.”
- Anti-example (forbidden): 「顯微鏡驗屍。有圖有真相。風險自負。」
- Prefer: 「我們以顯微鏡與強光檢測邊角、表面壓痕等瑕疵，並透過 WhatsApp 傳送微距照片供您判斷。若卡況不足以支持送評，我們會主動建議暫緩，以免徒增費用。」

### FAQ freeze (hub / service pages)

When evolving `/business/psa-grading/` and similar service hubs:

- **Do not rewrite existing FAQ Q&A** strings in `src/i18n` (EN or ZH).
- **Append-only** for new service questions.
- **Terminology rename exception:** customer-facing「BAT 參考編號」→「參考編號」(EN: “BAT reference code” → “reference code”) is allowed as phrase-only swap; keep code-format helpers such as “Starts with BAT-”.
- Guide `faq[]` in guide content files still follows normal edit rules when that guide itself is being revised.

### PSA hub vs advisor split

- Hub `/business/psa-grading/`: **grading-submission-first** (H1/title, how-to, batches, book, pricing). Condition advice is a mid-page teaser only.
- Advisor `/business/psa-grading/advisor/`: full advisor / trust / aftercare positioning.

### Service Value Proposition & Messaging Standard

All PSA grading submission service copy across guides and i18n should incorporate Appaw's core service value proposition:

> 我們為客戶提供現場卡況初步評估服務，協助檢測置中比例、表面壓痕與邊角狀況並評估可能的分數。同時附設基本清潔保養，有效降低鑑定過程中的扣分風險，全力為您的珍藏爭取最高評級。

- **現場卡況初步評估：** 門市現場協助評估卡況（置中比例、表面壓痕、邊角完整度）並預測可能的分數門檻。
- **基本清潔保養：** 提交前進行基本表面除塵與清潔保養，有效降低鑑定過程中的扣分風險。
- **全力爭取最高評級：** 協助客戶客觀判斷，避免不必要的鑑定成本，全力為珍藏爭取最高評級。

### Human-like Rewriting Reference Examples (zh-HK)

Use the following real rewrite pairs as references when adjusting tone or generating zh-HK content:

#### 1. Avoid Telegraphic Fragments & Machine Translations (去電報式碎句與翻譯腔)

| Anti-Pattern (AI / Fragmented) | Refined Human-like zh-HK |
|--------------------------------|--------------------------|
| 「黑光燈便宜，桌上放一支。常摸鑑定卡的話，值得備。」 | 「手持式波長 365nm 或 395nm 的 UV 黑光燈，是辨識假殼與偽造標籤成本最低且極為有效的物理檢測工具。對於經常進行二手交易或收藏高價鑑定卡的藏家而言，隨身配備一支黑光燈能即時過濾絕大多數低劣高仿。」 |
| 「塑膠質感：真品堅硬、清澈、重量適中，邊緣焊接平整...」 | 「真品採用高清澈度的硬質壓克力，邊緣焊接超音波接縫極為平整且不含膠水痕跡；內部固定卡片的內槽四角應呈完美的 90 度直角，而非圓角。」 |

#### 2. Avoid Template-style AI Transitions (重寫生硬 AI 銜接句 `bridge`)

| Rigid AI Transition | Natural Logical Transition |
|---------------------|----------------------------|
| `'門檻清楚了。接下來看置中如何影響市場溢價。'` | `'釐清官方的置中比例門檻後，下一步是瞭解置中表現如何直接塑造卡牌的二手市場溢價。'` |
| `'量表讀完，再看市場如何為完美品相定價。'` | `'熟悉量表等級與扣分標籤後，以下透過國際公開拍賣的指標紀錄，直觀呈現頂級品相在二次市場所引發的溢價效益。'` |

#### 3. Natural Context & HK Environmental Nuances (融合自然語境與香港環境語感)

- **Air & Humidity:** Instead of generic "氣候潮濕", describe concrete Hong Kong experiences: 「香港室內相對濕度長年維持於 70–80%，若鑑定卡長期開架擺放且環境濕度持續高於 60%，標籤邊緣容易出現起霧，全息閃卡表面亦可能產生微小的紙張變形。」
- **Service Value Integration:** Avoid copy-pasting identical promo templates into consecutive paragraphs. Adapt naturally according to the section focus: 「香港藏家可前往 POKU 門市面交，Appaw 提供專業驗卡與清潔保養服務，全力協助珍藏爭取最佳評級。」

### Decision Matrix & Math Framework Standards (決策矩陣與期望值分析規範)

For decision-based guides (such as `psa-reholder-guide`, `psa-review-vs-crack`, `grade-or-protect-first`, `psa-10-centering-requirements`), articles MUST include a structured comparison table and an Expected Value (EV) calculation framework to help collectors make financially rational decisions:

#### 1. Standard Comparison Matrix (Reholder vs Regrade)

| 評估維度 (Factor) | 換殼服務 (Reholder) | 重新評級 (New Submission / Regrade) |
|------------------|-------------------|------------------------------------|
| **服務費用 (Fee)** | $25–$35 美金 | $80–$150+ 美金 |
| **作業時間 (Timeline)** | 15–20 個工作天 | 40–60 個工作天 |
| **評級結果 (Outcome)** | 保留原本分數 (100% 相同) | 可能升級、降級或維持不變 |
| **證書編號 (Cert #)** | 保留原版證書編號 | 發放全新證書編號 |
| **適用情境 (Best for)** | 卡殼刮花、裂開、標籤起霧，且滿意現有分數 | 舊編號 PSA 9（懷疑評低）且 9 分與 10 分市場差價 > $200 美金 |

#### 2. Expected Value Math Rule (期望值算式)
Guides analyzing score upgrades must state the EV rule clearly in prose:
$$\text{Expected Value (EV)} = (\text{PSA 10 Value} \times \text{Prob}) + (\text{PSA 9 Value} \times (1 - \text{Prob})) - \text{Submission Fees}$$
*Rule of thumb:* Only attempt a Regrade if expected value is at least 1.5x to 2x the current slab value. Otherwise, choose Reholder or keep the current slab.

---

### Search Intent & Mobile CTR Optimization Rules (搜尋意圖與行動端 CTR 優化)

With 73% of site traffic originating from mobile devices, guide metadata and content leads must follow strict mobile CTR rules:

1. **Lead Sentence Numbers & Proof (前 15 字結論與數據):**
   - The first 1–2 sentences of the `lead` must give a direct answer containing concrete numbers (e.g. `55/45`, `$25–35`, `70–80% RH`).
   - Example: 「PSA 10 的官方置中門檻為正面 55/45、背面 75/25。只要正面超出 60/40 比例，卡牌即會直接降至 PSA 9 以下。」
2. **CTR Retargeting for Low-CTR High-Impression Pages:**
   - High impression pages (e.g. `psa-grading-standards` with 2,000+ impressions) must include local decision value in the title: `PSA 10 評級標準拆解：置中 55/45 門市初步評估 | Appaw Store`.
3. **Structured Data Rich Snippets:**
   - Every guide must include `faq[]` with 4 Q&As formatted for `FAQPage` JSON-LD to trigger mobile accordion snippets on SERPs.

### Mobile guide layout (on-page UX)

CTR rules above cover SERP; these cover the article chrome once the reader lands (see also `docs/style.md` §2.4.1):

1. **In-page TOC on phone:** Long guides ship a collapsible “On this page” TOC below the spec panel on `<lg`. Desktop sticky TOC at `lg+` stays unchanged (`GuideArticle` + `GuideToc`).
2. **Wide tables:** Keep the `GuideTable` horizontal-scroll pattern (`overflow-x-auto` + `min-w-*`). Do not redesign cells into stacked cards in content docs.
3. **FAQ:** Single accordion UI + `FAQPage` JSON-LD — do not duplicate FAQ prose into `sections[]`.
4. **Tap / type:** Follow style-guide floors (≥44px taps, ≥12px type) for any new in-guide controls.

---

## Content structure (`GuideContent`)

| Field | Purpose |
|-------|---------|
| `lead` | Hero hook: stakes + specificity in first 1–2 complete sentences (40–60 words ideal for snippets); second sentence should carry a number or concrete check (e.g. 55/45, $25+, 2–4×) |
| `heroSpecs` | Highest-stakes stat first; each `value` must be a complete phrase, not a fragment or shorthand list |
| `sections[]` | H2 blocks; **first paragraph directly answers the section title** and gets `.guide-aeo-answer` |
| `sections[].bridge` | Optional one-sentence logical transition to the next section (起承轉合) |
| `faq[]` | 4 natural-language Qs with **full-sentence answers**; rendered by `GuideFaq` (accordion UI) + `FAQPage` JSON-LD — single source; do not duplicate in `sections` |
| `midCta?` | Optional inline CTA after `afterSectionId` (P0 retention guides) |
| `sources[]` | Cited outbound links |
| `cta` | End-of-article primary product/tool link |

### Section writing rules (zh-HK)

1. **Expand fragments into full 書面語 sentences** — do not leave outline-style shorthand (e.g. 「置中 + 表面 + 邊角」→ 「置中、表面狀況與邊角完整度」).
2. **Logical bridges between paragraphs** — each H2 block should read as起承轉合; use `bridge` to tease the next section when helpful.
3. **Do not shorten sentences for brevity** — prefer complete causal clauses over comma-separated keyword lists.
4. **Specs and table cells** — same rule: full phrases, not telegraphic shorthand.

### Service flow guides (e.g. PSA grading submission)

Guides that describe Appaw's Hong Kong PSA grading submission workflow should follow **chronological sections**, not a single mixed outline:

1. **Audience fit** — who should submit vs who should wait (economic + condition gates).
2. **Service roles** — what the partner venue (POKU) vs Appaw each handle.
3. **Drop-off / intake** — face-to-face process, BAT reference assignment, tier selection.
4. **Pre-submit screening** — centering, surface, corners; link to centering tool and economics guides.
5. **Tracking & pickup** — phone + BAT lookup, timeline stage meanings, pickup window.
6. **Post-grading** — cert verification, outer slab protector, related preservation guides.

Use `midCta` after the pre-submit section when the centering tool is the natural next step. Keep service fees and policy details aligned with `/business/psa-grading/` and `psa-pricing.ts`.

**Partner role attribution (POKU + Appaw):** split venue/payment from service operations in both zh-HK and EN copy.

| Situation | zh-HK | EN |
|-----------|-------|-----|
| Venue / hours | POKU、合作面交場地 | POKU, partner drop-off location |
| Service provider | Appaw Store、Appaw PSA 代送評級 | Appaw Store, Appaw PSA grading submission |
| On-site payment | 於 POKU 現場支付服務費（收款支援） | pay the service fee on-site at POKU (payment collection support) |
| Service operations | Appaw 核對清單、分配 BAT、轉送 PSA、發出取件通知 | Appaw verifies your list, assigns BAT references, forwards batches to PSA, sends pickup notices |
| Avoid | 店員、未指明的「我們」、POKU 代送 | unattributed "staff", ambiguous "we", "POKU submits to PSA" |

Add a `service-roles` section after audience fit when the guide explains the Hong Kong PSA grading submission workflow.

**Customer burden:** customer-facing copy should emphasize Appaw on-site help. Do not list tier selection, declared value, sleeving, or written lists as mandatory customer prep — frame as optional self-checks (centering) or on-site assistance. Transport tip: sleeve cards en route to avoid scratches.

## Voice

- **Humanizer:** no em dashes (`—` / `——`) in body copy; no AI filler (此外, 值得注意的是, crucial, landscape, etc.); remove marketing fluff (展館級, 媲美, 完美結合, 市面上最強) — replace with specs; **do not shorten sentences** for brevity
- **Service hubs:** follow Locale § Length/density and FAQ freeze above when editing `psaGradingPage` / related business strings
- **Hooks:** cost / contrarian / proof — second sentence must carry a number or concrete check
- **Avoid:** LinkedIn bait ("The brutal truth?"), fake urgency, "Complete Guide" title suffix
- **Tone:** maison register sitewide — see `docs/style.md` §5. ZH 書面語 with 敬請／建議／歡迎， no Cantonese colloquialisms; EN calm British English, invitation over instruction. Soften expression, never substance.
- **Arrow chains:** replace `A → B → C` step lists in prose with full sequential sentences (tables may keep compact rows)

## SEO checklist (per guide)

- [ ] `lead` works as meta description (via `guideMetadata`)
- [ ] `faq[]` present (4 natural-language Qs, EN + zh-HK)
- [ ] Step guides: consider `HowTo` JSON-LD (see [`page.tsx`](../src/app/guides/[slug]/page.tsx) for identify-fake + psa-10-centering pattern)
- [ ] Internal links to product, centering tool, related guides
- [ ] `updated` date bumped when content changes materially
- [ ] Run `node scripts/sync-llms-guides.mjs` if slug list changed
- [ ] Run `npm run lint:zh-guides` after editing zh content

## Post-publish

1. Verify EN + zh pages on localhost
2. Confirm FAQ renders once (not duplicated in prose)
3. GSC: request indexing for both URLs
4. Add reciprocal internal link from at least one pillar page
