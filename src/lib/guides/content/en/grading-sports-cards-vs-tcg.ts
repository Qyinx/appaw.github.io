import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'grading-sports-cards-vs-tcg',
  title: 'Grading Sports Cards vs TCG Cards: Thickness, Condition, Autographs and Value',
  badge: 'Grading Guide',
  lead:
    'The grading process looks the same from the outside — submit, wait, receive a slab — but sports cards and trading card game cards punish different mistakes. Card thickness, surface finishes, autograph rules and market structure all differ, and a submission strategy copied from one side to the other wastes money in predictable ways. This guide sets out the differences that actually change your decisions.',
  metaDescription:
    'Sports card grading compared with TCG grading: thicker patch and autograph stock, chrome surfaces versus holo finishes, rookie and parallel markets, autograph authentication, declared value and when grading makes sense.',
  published: '2026-12-19',
  updated: '2026-12-19',
  readTime: '7 min',
  heroSpecs: [
    { label: 'Biggest physical gap', value: 'Sports patch/autograph stock is thicker' },
    { label: 'Surface risk', value: 'Chrome finishes vs TCG holo foil' },
    { label: 'Market unit', value: 'Exact rookie/parallel vs exact chase card' },
    { label: 'Before submitting', value: 'Check current fees and sold prices' },
  ],
  sections: [
    {
      id: 'thickness-and-holders',
      title: 'Thickness first: patch and autograph stock changes everything',
      paragraphs: [
        'Most TCG cards are printed on fairly standard stock, so a regular sleeve, toploader and slab size covers almost everything you own. Sports cards break that assumption. Patch and memorabilia cards embed a piece of jersey or similar material and are printed on much thicker stock, and many autograph cards use heavier board as well. Forcing a thick card into a standard holder can damage its edges and corners, the very features grading examines, so holder choice is a condition decision, not a storage preference. Our [card sleeves and toploaders guide](/guides/card-sleeves-and-toploaders-guide/) explains how to size protection to the card.',
        'Thickness also affects how you inspect and ship. Thick stock shows edge wear and corner softness differently from thin TCG stock, and a card that rattles in an oversized holder or is pinched in an undersized one can pick up damage in transit. Before submitting anything unusually thick, check the grader’s current guidance on what they accept and how they want it presented, because acceptance rules and holder types are the grader’s to set and they do change.',
      ],
    },
    {
      id: 'condition-sensitivities',
      title: 'Condition sensitivities: chrome surfaces versus holo foil',
      paragraphs: [
        'Both hobbies grade the same broad features, centering, corners, edges and surface, but the failure modes differ. Modern sports cards frequently use chrome or refractor-type finishes: glossy, mirror-like surfaces that show fingerprints, fine scratches and print lines readily, especially under angled light. A card that looks clean face-on can reveal a network of surface marks the moment you tilt it, which is why pre-grading inspection under a strong light at several angles matters more, not less, on shiny sports stock.',
        'TCG cards have their own points to watch. Holo foil can scratch, cloud or show print lines, textured full-art cards can hide or highlight edge wear depending on the finish, and dark borders make white edge nicks obvious in a way light borders do not. In both worlds, centering is judged on the printed design, so learn where the borders sit on the specific card in front of you rather than assuming symmetry; our [Pokémon card centering guide](/guides/pokemon-card-centering-guide/) walks through the habit, and it transfers directly to sports designs with borders and frames.',
      ],
    },
    {
      id: 'market-structure',
      title: 'Market structure: rookies and parallels versus chase cards',
      paragraphs: [
        'Sports card value concentrates heavily on rookie cards, and within a rookie, on the exact parallel: base, colour parallels, numbered parallels and autograph versions of the same player can be entirely different markets. A grading decision made on “the player” rather than the exact card (set, year, parallel, numbering and autograph status) is a decision made on the wrong unit. Player performance and injury news can also move demand quickly, so recent sold prices matter more than prices from a season ago.',
        'TCG value concentrates on chase cards: the popular character, the sought-after artwork version, the language edition collectors want. The parallel logic still applies: a base card and its alternate-art version are separate markets, as the [One Piece card rarity guide](/guides/one-piece-card-rarity-guide/) shows for that game. Demand, however, is driven more by character and artwork than by a person’s next match. In both cases, we recommend researching sold prices for the exact card in the grade you realistically expect. Please note that a lower grade than hoped can change the maths completely, as the [PSA 9 vs PSA 10 price gap](/guides/psa-9-vs-psa-10-price-gap/) illustrates.',
      ],
      table: {
        headers: ['Factor', 'Sports cards', 'TCG cards'],
        rows: [
          ['Typical stock', 'Standard to very thick (patch/autograph)', 'Mostly standard stock'],
          ['Signature surface risk', 'Chrome/refractor scratches and print lines', 'Holo foil scratching, dark-border edge wear'],
          ['Value concentrates on', 'Rookie cards and exact parallels', 'Chase characters and artwork versions'],
          ['Demand shocks', 'Performance, injury and transfer news', 'Set releases, character popularity, reprints'],
          ['Extra authentication', 'Autographs may need separate treatment', 'Usually the card alone'],
          ['Research unit', 'Set, year, parallel, numbering, autograph', 'Set, number, version, language'],
        ],
      },
    },
    {
      id: 'autographs-and-declared-value',
      title: 'Autographs, declared value and fees',
      paragraphs: [
        'Autographs are where sports grading most clearly parts company with TCG grading. A signature raises a separate question from card condition, namely whether the autograph is genuine, and graders treat that question under their own rules, which may involve distinct services, labels or requirements depending on whether the autograph was pack-issued or obtained in person. Please note that a card grade does not automatically authenticate a signature, and rules from one grader may not apply at another. We recommend checking the current rules for your exact card type before you submit, and keep any provenance paperwork you have.',
        'Declared value matters on both sides. Submission tiers are generally tied to the value you declare, which affects fees and the cover that applies while the grader holds your card, so declaring a fantasy number or an artificially low one both create problems. Fees, tiers and turnaround expectations change over time and differ between graders: the comparison in [PSA vs CGC vs BGS](/guides/psa-vs-cgc-vs-bgs/) is a starting point, but please confirm current fees and terms on the grader’s own site before budgeting a submission.',
      ],
    },
    {
      id: 'when-grading-makes-sense',
      title: 'When grading makes sense in each world',
      paragraphs: [
        'The decision rule is the same even though the inputs differ: grade when the likely graded sold price, minus fees, shipping and the risk of a disappointing grade, beats the raw sold price by a margin worth the wait. For sports cards that usually means key rookies and parallels in genuinely sharp condition, where the top-grade premium is real and liquid. For TCG cards it usually means chase cards and popular artwork versions where graded copies sell regularly. In both cases, a card with visible surface or edge issues is rarely rescued by rarity or by a famous name on the front.',
        'Liquidity is the final check. A card can have an impressive asking price and almost no buyers at that level, in either hobby. It is worth looking at how often the exact card sells in the grade you expect, not just the highest price one copy once achieved. If graded copies sit unsold while raw copies move, the market is telling you something. We recommend grading the cards where condition, demand and sold evidence line up; that discipline, set out in [which cards are worth PSA grading](/guides/which-cards-worth-psa-grading/), matters far more than which side of the hobby the card came from.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can I put a thick patch card in a standard toploader or slab?',
      a: 'Not safely. Patch and many autograph cards use much thicker stock than standard cards, and forcing one into a standard holder can damage edges and corners. Use a holder sized for the card’s thickness, and check the grader’s current guidance before submitting unusually thick cards.',
    },
    {
      q: 'Does a card grade also authenticate the autograph on it?',
      a: 'Not necessarily. Autograph authentication is a separate question from card condition, and graders handle it under their own rules, which can differ for pack-issued and in-person autographs. We recommend checking the current rules for your exact card before submitting.',
    },
    {
      q: 'What should I research before grading a sports card?',
      a: 'Recent sold prices for the exact card (set, year, parallel, numbering and autograph status) in the grade you realistically expect, plus how often copies actually sell. Player-level prices are the wrong unit; parallels of the same rookie can be entirely different markets.',
    },
    {
      q: 'How do declared value and fees work?',
      a: 'Submission tiers are generally tied to the value you declare, affecting fees and the cover while the grader holds your card. Fees and tiers change and differ between graders, so please confirm current fees and terms on the grader’s own site before submitting.',
    },
  ],
  cta: {
    title: 'Submitting from Hong Kong?',
    body: 'Appaw Store runs PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Hong Kong TCG grading guide', href: '/guides/hong-kong-tcg-grading-guide/' },
  },
  relatedSlugs: ['which-cards-worth-psa-grading', 'psa-9-vs-psa-10-price-gap', 'psa-vs-cgc-vs-bgs', 'card-sleeves-and-toploaders-guide'],
};

export default guide;
