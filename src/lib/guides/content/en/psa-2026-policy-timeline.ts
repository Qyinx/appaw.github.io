import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'psa-2026-policy-timeline',
  title: '2026 PSA Policy Timeline: Value Pause and Reopen, Hong Kong Center, Price Changes',
  badge: 'Policy Tracker',
  lead:
    '2026 has been the most disruptive year for PSA customers in Asia-Pacific: the Hong Kong Submission Center opened, the Value tier was paused and then reopened, and prices and estimated turnaround times changed more than once, followed by a Crossover pricing change, a stop on certain Pokémon cards, and the return of Bulk. This page tracks each official change by date, with its scope, the practical impact for Hong Kong collectors, and links to official sources. It is updated whenever PSA publishes a new announcement.',
  metaDescription:
    '2026 PSA policy timeline: Hong Kong Submission Center, Value pause and reopen, October price changes, November Crossover pricing and Pokémon-card stop, and December Bulk reopening, with official sources, continuously updated.',
  published: '2026-10-29',
  updated: '2026-12-21',
  readTime: '9 min',
  notice:
    'This is a living document: whenever PSA announces a policy change, the timeline and the "last updated" date are revised together.',
  heroImage: '/images/background/psa-grading-standards.png',
  heroSpecs: [
    {
      label: 'Scope',
      value: 'Official PSA policy: submission channels, tier availability, pricing, and estimated turnaround times',
    },
    {
      label: 'Applies to',
      value: 'Collectors in Hong Kong and Asia-Pacific (APAC); some changes apply globally',
    },
    {
      label: 'Update policy',
      value: 'Updated when PSA publishes announcements; each entry links to an official source',
    },
    {
      label: 'Current fees',
      value: 'Appaw Store service fees follow the pricing table on the PSA grading submission page',
    },
  ],
  sections: [
    {
      id: 'timeline',
      title: '2026 changes at a glance',
      paragraphs: [
        'The table below lists the major PSA policy changes of 2026 in date order, with the impact for Hong Kong collectors.',
      ],
      table: {
        headers: ['Date', 'Change', 'Impact for Hong Kong collectors'],
        rows: [
          [
            '2026-02-10',
            'PSA price update: Regular raised from US$74.99 to US$79.99',
            'Proxy submission fees follow official cost increases; earlier price lists no longer apply',
          ],
          [
            '2026-02-18',
            'PSA Hong Kong Submission Center opens; APAC orders (excluding Japan and China) route through Hong Kong',
            'Submit directly via the Tsim Sha Tsui center with a Collectors account, or keep using a local proxy; grading still takes place in the US',
          ],
          [
            '2026-06-02',
            'Value tier paused for new orders (marked Currently Unavailable on psacard.com)',
            'Cheapest available tier temporarily becomes Regular; budget batches pause or move to other graders',
          ],
          [
            '2026-10-04',
            'Pricing and service-level restructure: Standard/Priority tiers updated with new estimates',
            'Standard estimated turnaround shortened; Appaw published tiers and fees are shown on the PSA grading submission page',
          ],
          [
            '2026-10-28/29',
            'Value tier reopens for submissions',
            'Lower-value cards (declared value up to USD 500) have a budget option again; Appaw Store Value service fee was then HKD 390',
          ],
          [
            '2026-11-11',
            'Premium 1+ Crossover moves to evaluation-only pricing if the card does not cross',
            'A successful crossover still costs the same total; a miss is charged the evaluation fee only. The Hong Kong center still does not accept Crossover',
          ],
          [
            '2026-11-25',
            'Non-Japanese Mega Hyper Rare Pokémon cards no longer accepted for grading',
            'Orders already submitted or in transit are returned ungraded with no grading fee; Japanese versions are unaffected; existing grades stay',
          ],
          [
            '2026-12-01',
            'Bulk grading reopens for Collectors Club members',
            'US$31.99 per card, 15-card minimum, 50-card monthly cap, estimated 90–110 business days; now the lowest official per-card price for eligible members',
          ],
        ],
      },
      bridge:
        'Each change is expanded below with verification methods, starting with the most far-reaching one: the Hong Kong Submission Center.',
    },
    {
      id: 'hk-submission-center',
      title: '2026-02-18: PSA Hong Kong Submission Center opens',
      paragraphs: [
        'PSA announced the Hong Kong Submission Center on 18 February 2026. From that date, customers in Asia-Pacific (excluding Japan and China, and covering Hong Kong, Macau, Singapore, Malaysia, Taiwan, Thailand, the Philippines, Indonesia, South Korea, and Vietnam) submit through the Hong Kong center to reduce US tariff and customs-delay risk. Cards are still graded at PSA headquarters in the United States, returned to the Hong Kong center, and then passed to the customer.',
        'The direct-submission flow: first-time users request IP whitelisting (PSA states 3–5 business days) before they can create an order in the PSA Online Submission Center. The intake address is Suite 11A-14, 11/F, Tower 3, China Hong Kong City, 33 Canton Road, Tsim Sha Tsui, Kowloon, and in-person drop-off and pickup are available by appointment on weekdays. Packaging rules require each card in a sleeve inside a Card Saver semi-rigid holder, stacked in the order listed on the submission form; toploaders and screw-downs are not accepted.',
        'The Hong Kong center accepts standard-sized cards, modern cards (1980–present), vintage cards (1979 and older), soccer stickers, and Dual Service submissions. It does not accept packs, tickets, comic books, magazines, Reholder or Crossover submissions, oversized cards, or PSA Vault submissions. PSA states it does not send regular progress updates; customers check order status online themselves.',
        'This page records when official channel and acceptance rules were announced. To compare the process, handover, and status updates of direct submission versus local drop-off, see [PSA Hong Kong Submission Center vs local proxy](/guides/psa-hk-submission-center-vs-proxy/).',
      ],
      callout:
        'Submitting directly through the official center and using a local proxy are not mutually exclusive: the direct route means handling the account, forms, packaging, and tracking yourself, while a proxy consolidates batches and follows up for you. The grading work itself is identical; the difference is who runs the process.',
      bridge:
        'With the channel change covered, the mid-year development with the greatest effect on budgets was the Value pause.',
    },
    {
      id: 'value-pause',
      title: '2026-06-02: Value tier paused',
      paragraphs: [
        'The Value tier was originally PSA’s lowest entry point: declared value capped at USD 500, the longest turnaround but the lowest per-card price, suited to submitting large batches of lower-value cards at once. From 2 June 2026, PSA marked the Value tier as temporarily unavailable for new orders (Currently Unavailable), leaving Regular at US$79.99 (declared value up to USD 1,500, estimated 70–80 business days) as the cheapest open tier. For collectors running volume batches, the per-card cost jumped immediately, and many collectors paused submissions altogether.',
        'During the pause, some shops kept advertising the old Value price list even though the tier could no longer be submitted, so the Currently Unavailable marker on psacard.com became the source of truth before placing any order. Budget demand shifted to other grading companies (such as CGC), or collectors shelved their submission plans until the tier returned.',
      ],
      bridge:
        'After more than four months of the Value pause, PSA first restructured overall pricing in early October, then reopened Value at the end of the month.',
    },
    {
      id: 'oct-fee-restructure',
      title: '2026-10-04: pricing and turnaround restructure',
      paragraphs: [
        'From 4 October 2026, PSA updated tier pricing and estimated turnaround times. The main tiers are Standard, Priority, Express, Super Express, and Premier; compared with the previous schedule, the Standard and Priority estimates were shortened. Appaw Store’s published tiers follow the current PSA plan names: Value Bulk, Value, Standard, Priority, Express, Super Express, Premier, and Reholder. Current Appaw fees and turnaround estimates are shown on the [PSA grading submission page](/business/psa-grading/).',
        'Estimated turnaround before and after the change (as published by PSA; the clock starts when PSA enters the order into its system):',
      ],
      table: {
        headers: ['Tier', 'Max declared value', 'Previous estimate', 'Current estimate'],
        rows: [
          ['Standard', 'USD 1,000', '~90–100 business days', '~70–80 business days'],
          ['Priority', 'USD 1,500', '~70–80 business days', '~50–60 business days'],
          ['Express', 'USD 2,500', '~20–30 business days', '~20–30 business days'],
          ['Super Express', 'USD 5,000', '~7–10 business days', '~7–10 business days'],
          ['Premier', 'USD 10,000', '~7 business days', '~7 business days'],
        ],
      },
      callout:
        'Estimated turnaround times are PSA estimates only. The clock starts when the order is entered into PSA’s system and excludes shipping and any wait before intake. PSA may adjust pricing, service offerings, and estimates as submission volume changes.',
      bridge:
        'Less than a month after the restructure, the long-paused Value tier returned.',
    },
    {
      id: 'value-reopen',
      title: '2026-10-28/29: Value tier reopens',
      paragraphs: [
        'Between 28 and 29 October 2026, PSA reopened the Value tier for submissions, ending a pause of nearly five months that began on 2 June. The terms are unchanged: declared value capped at USD 500, with a current estimated turnaround of around 75–85 business days for Value (Value Bulk around 90–110). At the time of reopening, Value was again the lowest-priced tier on the official list; the Collectors Club-only Bulk tier later reopened on 1 December, as covered below. At reopening, Appaw Store’s Value service fee was HKD 390; from 21 December 2026 the listed fee is HKD 420. PSA’s official USD pricing is published on the psacard.com services page.',
        'The immediate effect is that budget batches are viable again: during the pause the cheapest option was Regular at US$79.99, and lower-value cards can now go back to Value. At the same time, the 4 October estimates are already in effect, so Standard and Priority are faster than they were before the pause and the budget-versus-speed trade-off needs recalculating. One thing worth watching: months of pent-up Value demand may push short-term submission volume up, and actual turnaround can drift from the official estimate.',
        'A practical note: the Value reopening does not suit every card. If the graded value exceeds the USD 500 cap, PSA may upgrade the service level and charge the difference (an upcharge), which can push the total cost above what Standard would have cost in the first place. We recommend checking recent sold prices before submitting and confirming that the card’s post-grade market value stays well under the cap. For deciding which cards are worth grading and which should stay raw, see the cost analysis in [grade or protect first](/guides/grade-or-protect-first/).',
      ],
      bridge:
        'After Value reopened, PSA announced Crossover pricing changes, a stop on certain Pokémon cards, and the return of Bulk in November and December.',
    },
    {
      id: 'crossover-pricing',
      title: '2026-11-11: outcome-based pricing for Premium 1+ Crossover',
      paragraphs: [
        'From 11 November 2026, PSA changed how it charges new Crossover submissions at Premium 1 and higher service levels. Collectors previously paid the full grading fee whether or not the card crossed into a PSA holder. The new structure splits this into an Evaluation Fee, charged regardless of the result, and a Successful Crossover Fee, charged only if the card meets the requested minimum grade.',
        'PSA’s example is Premium 1 (maximum insured value up to USD 25,000): the fee used to be US$999 either way. Under the new structure, all five Premium levels have a US$599 Evaluation Fee; a successful Premium 1 crossover adds US$400, so the total is still US$999, while an unsuccessful one is charged the Evaluation Fee only, a saving of US$400. No upfront payment is required; once grading is complete, the payment method on file is charged according to the outcome, plus applicable shipping and other fees. Crossover at Express, Super Express, and Premier remains on the existing pricing.',
        'This is a global service-fee change. Per the Hong Kong Submission Center announcement, the center still does not currently accept Crossover. This page records the official pricing change only; it does not mean Crossover can be submitted through the Hong Kong center or through Appaw.',
      ],
      bridge:
        'In the same month, PSA also stopped accepting certain Pokémon cards because of a condition issue in the cards themselves.',
    },
    {
      id: 'english-mega-hyper-rare',
      title: '2026-11-25: non-Japanese Mega Hyper Rare Pokémon cards no longer accepted',
      paragraphs: [
        'Effective 25 November 2026, PSA immediately stopped accepting English-language Mega Hyper Rare Pokémon cards (the gold, etched Mega Evolution Pokémon ex cards) for grading. The ban covers current and future English-language Mega Hyper Rares unless PSA announces otherwise. Japanese-language versions are not affected. PSA says the gold foil on the front can deteriorate over time, leaving visible patches or fading, with severity varying widely. It has seen this in raw cards, cards stored in binders, and cards already in PSA holders, which it takes as evidence that the cause is in the card itself rather than storage or encapsulation. Because condition may still change after grading, even when no signs are visible at submission, PSA decided that continuing to grade these cards would not meet its standard of accuracy and consistency.',
        'Cards already submitted or in transit will be returned ungraded, and the grading service-level fee will not be charged. Existing PSA grades are not changed; if a card is later submitted for Review or Reholder, it will be evaluated on its condition at that time. PSA also states that the cards listed below are ineligible in all languages other than Japanese, with English set names and card numbers given for reference, and that the policy applies to future Mega Hyper Rare releases in languages other than Japanese unless otherwise announced.',
      ],
      table: {
        headers: ['Set (official English name)', 'Number', 'Card'],
        rows: [
          ['Mega Evolution', '187/132', 'Mega Gardevoir ex'],
          ['Mega Evolution', '188/132', 'Mega Lucario ex'],
          ['Phantasmal Flames', '130/094', 'Mega Charizard X ex'],
          ['Ascended Heroes', '294/217', 'Mega Charizard Y ex'],
          ['Ascended Heroes', '295/217', 'Mega Dragonite ex'],
          ['Perfect Order', '124/088', 'Mega Zygarde ex'],
          ['Chaos Rising', '122/086', 'Mega Greninja ex'],
          ['Pitch Black', '120/084', 'Mega Darkrai ex'],
          ['Delta Reign', '141/103', 'Mega Rayquaza ex'],
        ],
      },
      bridge:
        'After the November pricing and acceptance changes, the long-paused Bulk tier returned on 1 December.',
    },
    {
      id: 'bulk-reopen',
      title: '2026-12-01: Bulk grading reopens for Collectors Club members',
      paragraphs: [
        'From 1 December 2026, PSA reopened the Bulk tier for active Collectors Club members. The official price is US$31.99 per card (US$24.99 before the pause), the submission minimum drops from 20 cards to 15, each member may submit up to 50 Bulk cards per month (the limit resets on the first of each month), the maximum insured value is USD 500 per card, and the estimated turnaround is 90–110 business days (PSA says that is 50 business days shorter than the pre-pause estimate). PSA also states that, with Bulk’s return, its full range of grading services is once again available.',
        'PSA says Bulk is about 20% less than Value, or US$8 less per card, which is US$400 on a 50-card submission. From 1 December, eligible members who can use Bulk therefore have a lower per-card official price than Value. The monthly cap is a reopening measure; PSA says it is not a long-term goal and will be reviewed as capacity grows. When Bulk reopened, Appaw Store listed Value Bulk at HKD 320 on the [PSA grading submission](/business/psa-grading/) page (quota-limited). From 21 December 2026 the listed fee is HKD 350, reserved for returning clients with a monthly quota of 50; please confirm availability when dropping off.',
      ],
      callout:
        'Estimated turnaround times are PSA estimates only and start when the order is entered into PSA’s system. Bulk is limited to active Collectors Club members and is subject to the per-order minimum and monthly cap.',
      bridge:
        'With changes this frequent, verifying them yourself is more reliable than relying on second-hand summaries.',
    },
    {
      id: 'how-to-verify',
      title: 'How to verify current PSA policy yourself',
      paragraphs: [
        'The psacard.com services page is the only source that reflects changes immediately: tier availability (Currently Unavailable markers), USD pricing, and estimated turnaround all follow that page. Every proxy price list, including Appaw Store’s, adds a service fee on top of the official pricing and becomes void the day the official list changes.',
        'Structural changes show up in PSA’s official announcements (Articles/News), such as the Hong Kong Submission Center opening, the APAC routing change, Crossover pricing updates, or a stop on a specific card type. These announcements usually precede price-list updates, and the stated scope matters when a change involves submission channels or accepted items.',
        'On the shop side, the Appaw Store [PSA grading submission](/business/psa-grading/) page shows the current published tiers — Value Bulk, Value, Standard, Priority, Express, Super Express, Premier, and Reholder — with their fees and turnaround estimates. The actual status of each batch can be verified with the registered phone number and reference code on the [tracking page](/business/psa-grading/track/).',
      ],
    },
  ],
  faq: [
    {
      q: 'How long was the PSA Value tier paused in 2026?',
      a: 'PSA marked the Value tier as unavailable for new orders from 2 June 2026 and reopened it between 28 and 29 October 2026, a pause of nearly five months. During the pause, the cheapest open tier was Regular at US$79.99 with a USD 1,500 declared-value cap.',
    },
    {
      q: 'Are cards graded in Hong Kong after the Submission Center opened?',
      a: 'No. The Hong Kong center handles intake and logistics only. Cards are still graded at PSA headquarters in the United States, returned to the Hong Kong center, and then passed to the customer.',
    },
    {
      q: 'Which tiers got faster after the October 2026 price update?',
      a: 'Per PSA’s published estimates, Standard shortened from ~90–100 to ~70–80 business days, and Priority from ~70–80 to ~50–60 business days. Express, Super Express, and Premier were unchanged. Estimates start when PSA enters the order into its system.',
    },
    {
      q: 'Which cards suit the Value tier now that it has reopened?',
      a: 'Cards with a declared value up to USD 500 that are not time-sensitive; PSA’s current Value estimate is ~75–85 business days (Value Bulk ~90–110). If the graded value exceeds the cap, PSA may upgrade the service level and charge the difference, so check recent sold prices first.',
    },
    {
      q: 'How often is this page updated?',
      a: 'It is a living document with no fixed cadence: whenever PSA announces a change (tier availability, pricing, turnaround, submission channels, or accepted items), the timeline and the "last updated" date are revised, with links to official sources.',
    },
    {
      q: 'Which tiers does the November 2026 Crossover pricing change cover?',
      a: 'It applies to new Crossover orders at Premium 1 and higher from 11 November 2026. If the card misses the requested minimum grade, only the US$599 Evaluation Fee is charged; a successful Premium 1 crossover still totals US$999 once the Successful Crossover Fee is added. Express, Super Express, and Premier stay on existing pricing. The Hong Kong Submission Center still does not currently accept Crossover.',
    },
    {
      q: 'Which Mega Hyper Rare Pokémon cards are no longer accepted?',
      a: 'From 25 November 2026, the listed Mega Hyper Rares (gold, etched Mega Evolution Pokémon ex cards) are ineligible in all languages other than Japanese, including future non-Japanese releases unless PSA announces otherwise. Cards already submitted or in transit are returned ungraded with no grading fee; existing grades are not changed. Use the official announcement for the full card list.',
    },
    {
      q: 'What are the terms now that Bulk has reopened?',
      a: 'From 1 December 2026, Bulk is limited to active Collectors Club members: US$31.99 per card, a 15-card minimum, a 50-card monthly cap, a USD 500 maximum insured value per card, and an estimated 90–110 business days. PSA says it is about 20% cheaper than Value. Appaw Store listed Value Bulk at HKD 320 when it reopened; from 21 December 2026 the listed fee is HKD 350. Availability and quota follow the service page on the day you drop off.',
    },
  ],
  midCta: {
    afterSectionId: 'value-reopen',
    title: 'Value has reopened. Deciding whether to submit?',
    body: 'Check whether the card’s post-grade value stays under the declared-value cap, and pre-screen centering with the free tool. Once you have picked a tier, you are welcome to drop off cards at POKU during published hours; no appointment is needed.',
    primary: { label: 'PSA grading pricing', href: '/business/psa-grading/' },
    secondary: { label: 'Free centering tool', href: '/tools/card-centering/' },
  },
  cta: {
    title: 'Arranging a drop-off at the latest pricing',
    body: 'The Appaw Store pricing table shows the current published tiers and fees. You are welcome to hand cards in at POKU in Causeway Bay, and track every batch with your registered phone number and reference code.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Track a batch', href: '/business/psa-grading/track/' },
  },
  relatedSlugs: [
    'psa-hk-submission-center-vs-proxy',
    'hong-kong-tcg-grading-guide',
    'psa-grading-standards',
    'grade-or-protect-first',
    'psa-reholder-guide',
  ],
  sources: [
    {
      label: 'PSA grading services and pricing',
      href: 'https://www.psacard.com/services',
    },
    {
      label: 'PSA: New submission process for APAC customers (2026-02-18)',
      href: 'https://www.psacard.com/articles/articleview/15674/submitting-from-apac',
    },
    {
      label: 'PSA: Hong Kong Submission Center announcement',
      href: 'https://www.psacard.com/articles/articleview/15624/psa-expands-global-footprint-with-new-hong-kong-submission-center',
    },
    {
      label: 'Appaw Store PSA grading pricing',
      href: 'https://appaw.store/business/psa-grading/',
    },
    {
      label: 'PSA: New Crossover pricing for Premium 1 and higher (2026-11-11)',
      href: 'https://www.psacard.com/articles/articleview/15786/crossover-service-updates',
    },
    {
      label: 'PSA: Stop grading English-language Mega Hyper Rare Pokémon cards (2026-11-25)',
      href: 'https://www.psacard.com/articles/articleview/15794/psa-stops-grading-english-mega-hyper-rare-pokemon-cards',
    },
    {
      label: 'PSA: Bulk grading returns (2026-12-01)',
      href: 'https://www.psacard.com/articles/articleview/15785/bulk-grading-returns',
    },
  ],
};

export default guide;
