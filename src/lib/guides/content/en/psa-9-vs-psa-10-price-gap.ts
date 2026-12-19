import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'psa-9-vs-psa-10-price-gap',
  title: 'PSA 9 vs PSA 10: When the Price Gap Actually Matters',
  badge: 'Grading Maths',
  lead:
    'The gap between a PSA 9 and a PSA 10 is not a fixed percentage. On modern chase cards a 10 can sell for several times a 9, while on vintage or low-population cards a 9 may hold most of the value. What matters is the sold-price ratio for your exact card, weighed against your realistic chance of landing the 10.',
  metaDescription:
    'PSA 9 vs PSA 10 price gap explained: why modern cards have huge gaps, when a 9 is the smarter buy or submission, and how to decide with sold prices.',
  published: '2026-12-13',
  updated: '2026-12-13',
  readTime: '8 min',
  heroSpecs: [
    { label: 'Modern chase cards', value: 'PSA 10 often sells for multiples of a PSA 9' },
    { label: 'Vintage cards', value: 'A PSA 9 can hold most of the value' },
    { label: 'Decision tool', value: 'Recent sold prices for your exact card' },
    { label: 'A common assumption', value: 'Assuming your raw card is a certain 10' },
  ],
  sections: [
    {
      id: 'short-answer',
      title: 'The short answer: the gap is a property of the card, not the grade',
      paragraphs: [
        'Collectors talk about "the PSA 10 premium" as if it were a constant. It is not. The premium depends on how many 10s exist, how many collectors want one, and how hard the card is to grade. A modern Pokémon or One Piece chase card may have thousands of PSA 10s and still command a large gap over a 9, because set collectors and investors compete for the top label. A vintage card where a 10 is nearly impossible can see a 9 sell close to the theoretical 10 price, because the 9 is effectively the best copy money can buy.',
        'So the useful question is never "how much more is a 10 worth?" in general. It is "for this card, in this language and variant, what have 9s and 10s actually sold for recently, and which side of that gap should I be on?"',
      ],
      bridge: 'Three forces decide how wide the gap runs.',
      subsections: [
        {
          title: 'The label buyers pay for',
          images: [
            { src: '/images-optimized/describe/sell%204.webp', caption: 'Close-up of a PSA GEM MT 10 label, the grade that carries the premium' },
            { src: '/images-optimized/guides/umbreon-vmax-215.svg', caption: 'Umbreon VMAX 215/203 (Moonbreon), a modern chase card where the 9-to-10 gap is wide. Image: PriceCharting' },
          ],
        },
      ],
    },
    {
      id: 'what-drives-gap',
      title: 'What drives the PSA 9 to PSA 10 gap',
      paragraphs: [
        'First, population. If 10s are plentiful relative to demand, the gap narrows; if the card is notoriously hard to grade, whether through poor centering from the factory, fragile edges or print lines, 10s stay scarce and the gap widens. Population reports tell you how many of each grade exist, which is a better guide than anyone\'s opinion.',
        'Second, who is buying. Modern cards attract buyers who specifically want the 10 label for sets, registries and resale, and they will pay a premium rather than choose a 9. Vintage and niche cards attract condition-focused collectors who happily take a strong 9.',
        'Third, liquidity, meaning how often the card actually sells: a grade that sells every week has a reliable price, while a grade that sells twice a year has a guess. A wide but illiquid gap is worth less than it looks.',
      ],
      table: {
        headers: ['Card type', 'Typical gap behaviour', 'Why'],
        rows: [
          ['Modern chase card, easy to grade', 'Wide gap, 10 sells for multiples of 9', 'Strong demand for the top label; a 9 is seen as a lesser outcome'],
          ['Modern card, hard to grade', 'Very wide gap', 'Scarce 10s meet the same top-label demand'],
          ['Vintage card', 'Narrower gap; 9 holds much of the value', '10s are rare to non-existent, so a 9 is often the highest grade realistically available'],
          ['Low-demand or niche card', 'Unpredictable, often narrow', 'Few buyers at any grade; prices swing with single sales'],
        ],
      },
    },
    {
      id: 'submitting',
      title: 'Submitting raw: price the 9 outcome, not just the 10',
      paragraphs: [
        'When you submit a raw card, you are buying a probability distribution, not a 10. The honest calculation compares the raw card\'s value plus grading and shipping fees against the expected outcome: your realistic chance of a 10 multiplied by the 10 price, plus the chance of a 9 multiplied by the 9 price, and so on down. If a 9 would leave you worse off than selling raw, the submission only makes sense if your 10 probability is genuinely high.',
        'That probability comes from inspection, not hope. Measure centering against the [PSA 10 centering requirements](/guides/psa-10-centering-requirements/), check corners and edges under bright light, and look for surface marks and print lines. A card with borderline centering is finely balanced at best, and that uncertainty carries a cost when the 9 price barely covers your outlay. Our guide to [which cards are worth grading](/guides/which-cards-worth-psa-grading/) works through the full decision.',
        'A useful rule of thumb: if the PSA 9 sold price comfortably covers the raw value plus all fees, submitting carries relatively low risk and a 10 would be additional upside. If only the 10 price makes the maths work, the submission rests largely on chance, and the amount committed is worth considering on that basis.',
      ],
    },
    {
      id: 'buying',
      title: 'Buying graded: when the 9 is the smart money',
      paragraphs: [
        'For a personal collection, a PSA 9 of a modern card often delivers nearly the same visual satisfaction for a fraction of the 10 price. The difference between the two is frequently one small flaw you need magnification to find. Collectors who buy the card rather than the label often save considerably this way, then spend the difference on the next card.',
        'The 10 makes more sense when resale or set completion is the goal, when the gap for that card is unusually narrow, or when population data suggests 10s will stay scarce. Either way, compare recent sold prices rather than asking prices: listings show what sellers hope for, completed sales show what buyers paid.',
        'Whichever grade you buy, we recommend protecting the holder. A scuffed slab can obscure the condition you paid to certify, so a [magnetic graded slab protector](/products/psa-protectors/) is worth fitting, with storage away from direct sun and humidity.',
      ],
    },
  ],
  faq: [
    {
      q: 'How much more is a PSA 10 worth than a PSA 9?',
      a: 'There is no fixed ratio. On modern chase cards a 10 commonly sells for several times a 9; on vintage cards a 9 can hold most of the value. Check recent sold prices and population data for your exact card before assuming either way.',
    },
    {
      q: 'Is it worth submitting a card that will probably grade PSA 9?',
      a: 'It can be, if the PSA 9 sold price comfortably exceeds the raw value plus grading and shipping fees. If only a 10 would make the submission profitable and the card has any borderline flaw, selling raw or keeping it ungraded is usually the better expected value.',
    },
    {
      q: 'Why do some PSA 9s sell for barely more than raw copies?',
      a: 'When 10s are plentiful and demand is focused on the top label, buyers treat a 9 as a near-miss and bid accordingly. In those markets a raw copy with 10 potential can be worth close to a graded 9, because the raw card still holds the upside.',
    },
    {
      q: 'Should I buy the PSA 9 or save for the PSA 10?',
      a: 'For display and personal enjoyment, the 9 usually offers far better value for the money, especially on modern cards. For resale, registry sets or cards with scarce 10 populations, the 10 tends to hold demand better. Let recent sold prices for the specific card decide.',
    },
  ],
  cta: {
    title: 'Submitting from Hong Kong?',
    body: 'Appaw Store offers PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Which cards are worth grading', href: '/guides/which-cards-worth-psa-grading/' },
  },
  relatedSlugs: ['which-cards-worth-psa-grading', 'psa-10-centering-requirements', 'psa-grading-standards', 'grade-or-protect-first'],
};

export default guide;
