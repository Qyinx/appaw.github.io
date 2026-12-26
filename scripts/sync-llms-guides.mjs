#!/usr/bin/env node
/**
 * Regenerate the Collector guides table in public/llms.txt from GUIDE_SLUGS.
 * Run after adding a slug to src/lib/guides/registry.ts:
 *   node scripts/sync-llms-guides.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registryPath = path.join(root, 'src/lib/guides/registry.ts');
const llmsPath = path.join(root, 'public/llms.txt');

const TOPICS = {
  'choose-35pt-slab-protector': 'How to choose a 35PT PSA/CGC slab protector',
  'uv-protection-graded-cards': 'UV blocking and humidity storage for graded slabs',
  'psa-10-centering-requirements':
    'PSA 10 centering — 55/45 front, 75/25 back, grade table, free centering tool',
  'pokemon-e-series-centering':
    'How to measure Pokémon e-Series (e-Reader) dual-border centering — blue top↔right / red left↔bottom, 45/55',
  'grade-or-protect-first':
    'Raw card to protected slab — sequential grading then outer case, $25+ threshold, two-path workflow',
  'identify-fake-psa-slabs':
    'PSA slab authentication — five-step cert lookup, UV blacklight (#43+), label eras, physical verification refs',
  'display-graded-cards':
    'Graded slab display — binder, magnetic case, wall/cabinet setup, UV protection table',
  'psa-reholder-guide':
    'PSA Reholder guide — $12.99 standard fee, cosmetic plastic replacement, hidden risks of new damage or fading',
  'psa-review-vs-crack':
    'PSA Regrade Strategy — Review (in-slab) anchoring bias vs Crack & Resubmit raw, downgrade risks, and Expected Value (EV) math',
  'psa-grading-standards':
    'PSA 1–10 grade scale, Qualifier codes (OC/ST/PD), and record sale premiums',
  'hong-kong-tcg-grading-guide':
    'Hong Kong TCG PSA proxy submission — POKU face-to-face intake, BAT batch status lookup, centering pre-check',
  'psa-2026-policy-timeline':
    '2026 PSA policy timeline — HK Submission Center, Value pause/reopen, price & turnaround changes with official sources',
  'psa-hk-submission-center-vs-proxy':
    'PSA Hong Kong Submission Center vs local proxy drop-off at POKU — same US grading, account, packaging, hours, shipping fees, and Reholder limits',
  'which-cards-worth-psa-grading':
    'Which cards are worth PSA grading — sold comps vs fees and upcharge, condition pre-check, liquidity, and when not to submit; current fees on the service page',
  'psa-vs-cgc-vs-bgs':
    'PSA vs CGC vs BGS — resale liquidity, subgrades, Black Label, which grader suits your card',
  'storing-slabs-hong-kong-humidity':
    'Storing graded slabs in Hong Kong humidity — 40-50% RH target, desiccant, dry cabinet, mould risks',
  'one-piece-psa-grading-checklist':
    'One Piece PSA grading checklist — centering 55/45, edge whitening, print lines, JP vs EN, submission prep',
  'photograph-graded-slabs-for-listings':
    'How to photograph graded slabs for listings — diffused light, front/back shots, label close-ups, honest flaw disclosure',
  'psa-9-vs-psa-10-price-gap':
    'PSA 9 vs PSA 10 price gap — when the premium matters, modern vs vintage gaps, submitting and buying decisions from sold prices',
  'raw-vs-graded-cards':
    'Raw vs graded cards — when to submit, keep raw or buy graded, decided from sold prices and total cost',
  'how-to-pack-cards-for-grading':
    'How to pack cards for grading submission — sleeve, semi-rigid holder, cardboard sandwich, box, labelling and mistakes',
  'card-sleeves-and-toploaders-guide':
    'Card sleeves and toploaders — penny vs perfect-fit sleeves, toploader thickness, semi-rigid holders, archival materials and fit checks',
  'uv-light-card-fading-guide':
    'UV light and card fading — how fading happens, signs to spot, display lighting, rotation and UV-blocking protection for slabs',
  'displaying-slabs-at-home-safely':
    'Displaying slabs at home safely — placement away from sun and humidity, stands and frames, LED lighting, cleaning and rotation',
  'pokemon-card-centering-guide':
    'Pokémon card centering guide for grading — measuring both axes front and back, ratios, tools, era differences and measuring errors',
  'christmas-gifts-for-graded-card-collectors':
    'Christmas gifts for graded card collectors — seasonal snowflake-stamp cards, UV protectors, display and storage, grading as a gift, and what not to buy',
  'japanese-vs-english-pokemon-cards-grading':
    'Japanese vs English Pokémon cards for grading — print quality, exclusives, liquidity, sold-price comparison and choosing by exact card',
  'mega-hyper-rare-gold-card-deterioration':
    'Mega Hyper Rare gold card deterioration — why PSA paused English grading, what storage can and cannot do, checking gold surfaces before buying or selling',
  'one-piece-card-rarity-guide':
    'One Piece card rarity guide — C, UC, R, SR, SEC and Leader codes, parallels, SP and Treasure Rare cards, and why rarity alone does not set value',
  'how-to-spot-resealed-packs':
    'How to spot resealed packs and boxes — wrap and seal checks, weak signals like weight, seller checks, and what to do if you suspect resealing',
  'grading-sports-cards-vs-tcg':
    'Grading sports cards vs TCG — thickness and patch/autograph cards, condition sensitivities, rookie and parallel markets, and when grading makes sense',
  'what-happens-during-psa-grading':
    'What happens during PSA grading — arrival and order entry, research and identification, authentication, grading, labelling, sealing and quality assurance',
  'how-long-psa-grading-takes':
    'How long PSA grading takes — batching, shipping, business-day turnaround estimates, service levels and planning around a deadline from Hong Kong',
  'insurance-storage-high-value-slabs':
    'Insurance and storage for high-value slabs — home contents limits, scheduled valuables, specialist collectibles cover, documentation, safes and safe deposit boxes',
  'selling-graded-cards-hong-kong':
    'Selling graded cards in Hong Kong — local shops, direct sales, card shows and overseas auctions compared on price, speed, fees and safe handover',
  'buying-raw-cards-online':
    'Buying raw cards online — reading listing photos, seller checks, condition questions, total cost with shipping and customs, and when to walk away',
  'card-condition-terms-explained':
    'Card condition terms explained — NM, LP, MP, HP and damaged, how sellers apply them differently, and checking corners, edges, surface and centering yourself',
  'surface-scratches-on-slabs':
    'Surface scratches on slabs — protector vs case vs card surface marks, what acrylic polishing can and cannot fix, and when reholdering is the honest answer',
  'magnetic-vs-screw-down-cases':
    'Magnetic cases vs screw-down cases — opening speed, pressure evenness, thickness fit, surface risk, display and storage, and choosing by what happens next',
  'card-thickness-35pt-vs-thicker-cases':
    '35PT vs thicker cases — measuring card thickness in points, patch and thick-stock cards, too-tight vs too-loose holders, and choosing toploader or magnetic case thickness',
  'protecting-autograph-and-patch-cards':
    'Protecting autograph and patch cards — signature fading from light and contact, on-card vs sticker autographs, patch window edges, sleeve materials, display and storage',
  'vintage-cards-grading-checks':
    'Vintage cards: extra checks before grading — what counts as vintage, period printing and cutting, surface, corners, back and centering, authenticity and repair signs, grading versus keeping raw',
  'modern-chase-cards-grading-timing':
    'Modern chase cards: grading timing strategy — release attention, supply and population growth, grading now versus waiting, condition pre-checks, cost and time, keeping versus selling',
  'how-to-read-psa-label-cert-number':
    'How to read a PSA label and cert number — identification lines, grade and descriptor, qualifiers such as OC, ST and PD, and verifying the cert on PSA official lookup before buying',
  'cross-grading-between-companies':
    'Cross-grading between companies — crossover in the holder versus crack and resubmit, why grades may change or drop, fees, turnaround and damage risks, deciding from sold prices',
};

const registry = readFileSync(registryPath, 'utf8');
const slugMatch = registry.match(/export const GUIDE_SLUGS = \[([\s\S]*?)\] as const;/);
if (!slugMatch) {
  console.error('Could not parse GUIDE_SLUGS from registry.ts');
  process.exit(1);
}

const slugs = [...slugMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const missingTopics = slugs.filter((slug) => !TOPICS[slug]);
if (missingTopics.length) {
  console.error('Add TOPICS entries for:', missingTopics.join(', '));
  process.exit(1);
}

const rows = slugs
  .map((slug) => {
    const topic = TOPICS[slug];
    return `| ${slug} | https://appaw.store/guides/${slug}/ | https://appaw.store/zh/guides/${slug}/ | ${topic} |`;
  })
  .join('\n');

const table = `## Collector guides

| Slug | EN URL | ZH URL | Topic |
|------|--------|--------|-------|
${rows}`;

let llms = readFileSync(llmsPath, 'utf8');
const startMarker = '## Collector guides';
const endMarker = '## Purchase channels';
const startIdx = llms.indexOf(startMarker);
const endIdx = llms.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
  console.error('Could not find guides section markers in llms.txt');
  process.exit(1);
}

llms = llms.slice(0, startIdx) + table + '\n\n' + llms.slice(endIdx);
writeFileSync(llmsPath, llms, 'utf8');
console.log(`Updated llms.txt with ${slugs.length} guide(s).`);
