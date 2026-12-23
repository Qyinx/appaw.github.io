import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'psa-grading-standards',
  title: 'PSA 10 Grading Standards: 55/45 Centering Rules & On-Site Check',
  badge: 'Grading Spec',
  lead:
    'A PSA 10 can sell for several times the price of a PSA 9 of the same card. The official Gem Mint front centering threshold is 55/45; the back is 75/25. Read the 1–10 scale, surface-flaw rules, and qualifier codes (OC, ST, PD) before you pay a grading fee.',
  metaDescription:
    'PSA grading standards explained: the 1-10 scale, Gem Mint 55/45 centering, qualifier codes (OC, ST, PD), and PSA 10 vs PSA 9 price premiums before you pay fees.',
  published: '2026-06-18',
  updated: '2026-10-20',
  readTime: '14 min',
  heroImage: '/images/background/psa-10-centering-requirements.png',
  heroSpecs: [
    { label: 'PSA 10 front', value: '55/45 or better' },
    { label: 'PSA 10 back', value: '75/25 or better' },
    { label: 'Qualifiers', value: 'OC · ST · PD · OF · MK · MC' },
    { label: 'Items graded', value: '65M+ (PSA About page)' },
  ],
  sections: [
    {
      id: 'what-is-psa',
      title: 'What PSA is',
      paragraphs: [
        'PSA (Professional Sports Authenticator), founded by David Hall in 1991, is one of the world\'s largest third-party card grading companies. According to [PSA\'s About page](https://www.psacard.com/info/about-psa), PSA has certified over 65 million items since 1991. That figure is company-published marketing copy, not a live submission counter.',
        'For collectors and investors, a PSA grade is the shared condition language: higher numbers mean sharper corners, cleaner surfaces, and better centering closer to factory state.',
      ],
      bulletGroups: [
        {
          label: 'Further reading',
          items: [
            {
              label: 'PSA company overview (65M+ certified claim)',
              text: '[psacard.com/info/about-psa](https://www.psacard.com/info/about-psa)',
            },
            {
              label: 'PSA official grading standards',
              text: '[psacard.com/gradingstandards](https://www.psacard.com/gradingstandards)',
            },
            {
              label: 'PSA 10 centering thresholds',
              text: 'Our [PSA 10 centering requirements](/guides/psa-10-centering-requirements/)',
            },
          ],
        },
      ],
    },
    {
      id: 'grade-scale',
      title: 'PSA 1–10 Grade Scale',
      paragraphs: [
        'PSA scores five factors together. Grade 1 is very poor; Grade 10 Gem Mint is the highest grade on the scale. The table below lists each official designation and core visual requirements.',
      ],
      bulletGroups: [
        {
          label: 'Scoring factors',
          items: [
            { label: 'Corners', text: 'Sharpness and wear at all four corners.' },
            { label: 'Edges', text: 'Whitening, chips, and edge wear.' },
            { label: 'Surface', text: 'Scratches, stains, and print flaws.' },
            { label: 'Centering', text: 'Front and back image symmetry.' },
            { label: 'Print', text: 'Clarity, colour, and factory defects.' },
          ],
        },
      ],
      table: {
        headers: ['Grade / Code', 'Designation', 'Core Requirements'],
        rows: [
          [
            'PSA 10 (GM-MT)',
            'Gem Mint',
            'Sharp corners, no stains, strong print gloss; only tiny flaws under magnification. Front centering ≤55/45, back ≤75/25.',
          ],
          [
            'PSA 9 (MINT)',
            'Mint',
            'Excellent condition with only very minor, unobtrusive factory flaws or slight symmetry deviation.',
          ],
          [
            'PSA 8 (NM-MT)',
            'Near Mint-Mint',
            'Strong eye appeal; close inspection may reveal slight corner wear or minor print flaws.',
          ],
          [
            'PSA 7 (NM)',
            'Near Mint',
            'Light surface wear, edge whitening, or faint wax lines possible; card body remains sound.',
          ],
          [
            'PSA 6 (EX-MT)',
            'Excellent-Mint',
            'More visible flaws such as light surface scratches or edge wear.',
          ],
          [
            'PSA 5 (EX)',
            'Excellent',
            'Slightly rounded corners, reduced gloss, or light print lines.',
          ],
          [
            'PSA 4 (VG-EX)',
            'Very Good-Excellent',
            'Clearer wear; possible light creases or surface staining.',
          ],
          [
            'PSA 3 (VG)',
            'Very Good',
            'Obvious creases or scuffs; significant corner rounding.',
          ],
          [
            'PSA 2 (GOOD)',
            'Good',
            'Heavy edge and surface wear; gloss gone; deeper creases.',
          ],
          [
            'PSA 1.5 / 1 (FR/PR)',
            'Fair / Poor',
            'Severe staining, tears, writing, tampering, or water damage.',
          ],
        ],
      },
      bridge: 'A numeric grade is only half the label. The qualifier codes beside it decide how the market reads the card.',
    },
    {
      id: 'qualifiers',
      title: 'PSA Qualifier Codes',
      paragraphs: [
        'A card may meet a numeric grade overall but carry a Qualifier when one major flaw is present, shown as "PSA 8 OC" on the label. Many collectors prefer NQ (No Qualifier) grades for cleaner interpretation.',
        'Surface dirt, wax residue, and light staining often map to ST (Staining) qualifiers. On arrival at POKU, Appaw completes a preliminary inspection and may apply basic surface cleaning, while POKU handles the venue and collects payment. That check is a reference only; PSA sets the final grade. Cleaning cannot remove factory print defects (PD) or off-centre issues (OC).',
      ],
      bulletGroups: [
        {
          label: 'Common Qualifiers',
          items: [
            {
              label: 'OC (Off-Center)',
              text: 'Image significantly off-centre; symmetry falls below the threshold for that grade.',
            },
            {
              label: 'ST (Staining)',
              text: 'Visible dirt, liquid residue, or wax/oil contamination on front or back.',
            },
            {
              label: 'PD (Print Defect)',
              text: 'Factory print flaw, heavy ink spots, print lines, or bleeding.',
            },
            {
              label: 'OF (Out of Focus)',
              text: 'Blurry, doubled, or poorly focused print.',
            },
            {
              label: 'MK (Marks)',
              text: 'Human marks: pen signatures, writing, or ink used to hide edge whitening.',
            },
            {
              label: 'MC (Miscut)',
              text: 'Severe factory miscut, uneven edges or adjacent-card image bleed.',
            },
            {
              label: 'NQ (No Qualifier)',
              text: 'No qualifier applied; the number stands alone.',
            },
          ],
        },
      ],
      bridge: 'With the scale and qualifier codes clear, the auction record shows how the market values the highest grades.',
    },
    {
      id: 'record-sales',
      title: 'Record PSA 10 Sales',
      paragraphs: [
        'PSA 10 Gem Mint combines scarcity with authentication, and the highest grades at auction can command substantial premiums. Three public sales illustrate how the market values such examples.',
      ],
      bulletGroups: [
        {
          label: 'Public sales',
          items: [
            {
              label: '1998 Pokémon Illustrator Pikachu, PSA 10',
              text: 'Sold for **$5.275 million** (~£3.85 million). YouTuber Logan Paul acquired it in a private transaction, widely cited as the most expensive trading card ever sold.',
            },
            {
              label: '1993 Magic Alpha Black Lotus, PSA 10',
              text: 'Sold for **$540,000** (~£428K) at auction in 2023. Banned in tournament play, but as a notable piece of TCG history, its PSA 10 condition adds to its collectible appeal.',
            },
            {
              label: '1998 Japanese Silver Pikachu Trophy (2nd Tournament), PSA 10',
              text: 'Sold for **$444,000** (~£347K) in 2023, an example of the strong auction results achieved by Pokémon tournament prize cards.',
            },
          ],
        },
      ],
      callout:
        'Record sales involve globally tiny PSA 10 populations. On widely traded cards, the difference between PSA 10 and PSA 9 prices can still be several times over, so it is worth screening raw copies before submitting. See the [raw to protected slab workflow](/guides/grade-or-protect-first/).',
    },
    {
      id: 'bottom-line',
      title: 'Understanding the grade before submitting',
      paragraphs: [
        'PSA 1–10 and Qualifiers are the market\'s shared vocabulary. We recommend cross-checking the scale and centering thresholds before submitting, and verifying cert numbers and slab authenticity before buying.',
      ],
      bulletGroups: [
        {
          label: 'Next steps',
          items: [
            {
              label: 'Guides index',
              text: 'More workflows in our [guides index](/guides/).',
            },
            {
              label: 'Hong Kong submission',
              text: 'Drop off at POKU, Causeway Bay. On arrival, Appaw completes a preliminary inspection and may apply basic surface cleaning, while POKU handles the venue and collects payment. That check is a reference only; PSA sets the final grade. See [PSA collectibles submission](/business/psa-grading/).',
            },
            {
              label: 'Centering screen',
              text: 'You are welcome to screen raw cards with the [free centering tool](/tools/card-centering/) before submitting. On arrival at POKU, Appaw also offers a visual preliminary check of condition. This is for reference only and is not a prediction or guarantee of the grade PSA will assign.',
            },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Should I grade before auction?',
      a: 'Usually yes. A PSA label backs authenticity and condition, reduces buyer doubt, and often draws more bidders at higher final prices. It may be less worthwhile if the condition is likely to fall below PSA 8, or if the raw value cannot cover the grading fees.',
    },
    {
      q: 'Do low-grade rare cards still hold value?',
      a: 'Yes, rarity often beats condition. In early 2025, a heavily worn Unlimited Black Lotus with suspected ink touch-up on whitening still sold for about £5,200 at auction.',
    },
    {
      q: 'How are PSA grading fees calculated?',
      a: 'Hong Kong PSA grading submission publishes Value Bulk, Value, Standard, Priority, Express, Super Express, Premier, and Reholder. Fees and declared-value limits follow the table at drop-off. Money is collected at POKU; if an adjustment applies, Appaw Store confirms the final amount. PSA\'s own price list is at psacard.com/services.',
    },
    {
      q: 'How do I verify my PSA slab after grading?',
      a: 'Enter the certification number at psacard.com/cert and confirm photos, grade, and card details match the slab. These details may also be checked against the UV blacklight response, label era, and shell feel.',
    },
    {
      q: 'Can I regrade if I think the score is too low?',
      a: 'Yes, submit for Regrade. Outcomes can be higher, unchanged, or lower.',
    },
  ],
  midCta: {
    afterSectionId: 'qualifiers',
    title: 'Before grading fees: measure centering, check the slab',
    body: 'You are welcome to upload raw or seller photos for comparison with the PSA 10 thresholds, and to verify the cert and shell before buying a graded card.',
    primary: { label: 'Free centering tool', href: '/tools/card-centering/' },
    secondary: { label: 'PSA slab authentication guide', href: '/guides/identify-fake-psa-slabs/' },
  },
  cta: {
    title: 'Measure centering before you submit',
    body: 'You are welcome to upload raw or seller photos for comparison with the PSA 10 55/45 and 75/25 thresholds, then decide whether the fee is worth paying. Hong Kong collectors who want to submit for grading walk in and complete intake face to face at POKU during published hours; no appointment is needed. POKU handles the venue and collects payment, while Appaw Store runs PSA grading submission and follow-up. The preliminary inspection on arrival is a reference only; PSA sets the final grade.',
    primary: { label: 'Free centering tool', href: '/tools/card-centering/' },
    secondary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
  },
  relatedSlugs: [
    'which-cards-worth-psa-grading',
    'psa-10-centering-requirements',
    'grade-or-protect-first',
    'identify-fake-psa-slabs',
    'psa-review-vs-crack',
  ],
  sources: [
    {
      label: 'PSA, About PSA (65 million+ certified since 1991)',
      href: 'https://www.psacard.com/info/about-psa',
    },
    {
      label: 'PSA, Grading Standards',
      href: 'https://www.psacard.com/gradingstandards',
    },
    {
      label: 'Cullen of Surrey, PSA Grading Standards (reference)',
      href: 'https://cullensofsurrey.co.uk/blog/psa-grading-standards',
    },
    {
      label: 'Guinness World Records, Logan Paul Pikachu Illustrator trade',
      href: 'https://www.guinnessworldrecords.com/news/2022/4/logan-paul-owns-5-275-million-pokemon-card-after-record-breaking-trade-697189',
    },
    {
      label: 'Polygon, Alpha Black Lotus PSA 10 auction',
      href: 'https://www.polygon.com/23644519/magic-the-gathering-black-lotus-auction-price-2023/',
    },
    {
      label: 'The Gamer, Silver Pikachu $444K sale',
      href: 'https://www.thegamer.com/pikachu-silver-trophy-card-444000-dollars-trading-card-game-second-highest-sale/',
    },
  ],
};

export default guide;
