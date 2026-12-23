import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'one-piece-psa-grading-checklist',
  title: 'One Piece Cards: Pre-Submission Checklist for PSA Grading',
  badge: 'One Piece',
  lead:
    'Before submitting a One Piece card to PSA, check four things under bright light: centering against the 55/45 front threshold for a Gem Mint 10, clean edges with no whitening, sharp corners, and a surface free of print lines and scratches. Most disappointing grades were visible before the card ever left home.',
  metaDescription:
    'One Piece PSA grading checklist: centering 55/45, edge whitening, print lines, Japanese vs English copies, and how to prepare cards for submission.',
  published: '2026-12-13',
  updated: '2026-12-13',
  readTime: '7 min',
  heroSpecs: [
    { label: 'PSA 10 centering', value: '55/45 or better on the front, 75/25 on the back' },
    { label: 'Most common flaw', value: 'Edge whitening and print lines' },
    { label: 'Packing', value: 'Penny sleeve inside a semi-rigid holder' },
    { label: 'Japanese vs English', value: 'Separate markets; check sold prices for your version' },
  ],
  sections: [
    {
      id: 'check-centering',
      title: 'Step 1: measure the centering',
      paragraphs: [
        'Centering is the fastest way to rule a card in or out. PSA Gem Mint 10 requires 55/45 or better on the front and 75/25 or better on the back, and One Piece cards give you clear borders to measure against. Compare left with right and top with bottom, using the printed frame rather than the artwork.',
        'Japanese and English printings are separate products with separate prices, so judge your copy against sales of the same language version. A Japanese manga parallel and its English counterpart do not share a market, however similar they look in a binder.',
      ],
      bridge: 'Centering passed, the next checks need light and a slow hand.',
    },
    {
      id: 'edges-corners',
      title: 'Step 2: edges and corners under bright light',
      paragraphs: [
        'Tilting the card under a bright lamp and inspecting all four edges in turn is the surest approach. One Piece cards show whitening quickly where the printed edge has chipped, especially on darker borders, and even small white nicks are exactly what separates a 10 from a 9.',
        'Check each corner for softness, dings or a slight lift. Corners that look fine in a sleeve often tell a different story at an angle. If two or more corners are touched, an honest assessment of the likely grade is worthwhile before paying a fee.',
      ],
    },
    {
      id: 'surface',
      title: 'Step 3: surface, print lines and texture',
      paragraphs: [
        'Angle the card so light rakes across the surface and look for print lines, scratches, dents and holo wear. Textured parallels and manga art cards hide some flaws in their finish and exaggerate others, so move slowly and check the flat areas around the artwork as well as the art itself.',
        'We recommend handling the card by its edges only, over a clean soft surface. Fingerprints and fresh scratches added during inspection are unforced errors, and wiping a card aggressively can create the very surface marks you were checking for.',
      ],
    },
    {
      id: 'is-it-worth-it',
      title: 'Step 4: decide whether the fee makes sense',
      paragraphs: [
        'Compare recent sold prices for your exact card, language and likely grade against the all-in cost of grading. If a PSA 9 sells for little more than the raw card, the outcome depends entirely on a 10, and the checks above merit particular care before proceeding.',
        'Our guide on [which cards are worth submitting to PSA](/guides/which-cards-worth-psa-grading/) walks through the maths, and the [PSA grading standards](/guides/psa-grading-standards/) explain what each grade actually requires.',
      ],
    },
    {
      id: 'prepare-and-submit',
      title: 'Step 5: prepare the card properly',
      paragraphs: [
        'Slide the card into a clean penny sleeve, then into a semi-rigid holder. Semi-rigid holders are what grading companies prefer for intake, because the card can be removed safely; a tight toploader or a screw-down case makes removal harder and risks fresh damage.',
        'Please avoid taping the holder shut across the opening, or adding sticky notes to the card itself. Keeping a simple list of what you are submitting is helpful, with the set, card number and language version for each copy.',
        'Hong Kong collectors can walk in and complete intake face to face at POKU during published hours; no appointment is needed. POKU handles the venue and collects payment, while Appaw Store runs PSA grading submission, including a preliminary check of centering, corners and surface, plus basic cleaning before batching.',
      ],
    },
  ],
  faq: [
    {
      q: 'What centering does a One Piece card need for PSA 10?',
      a: 'PSA Gem Mint 10 requires 55/45 or better centering on the front and 75/25 or better on the back. Measuring against the printed frame on both sides before submitting is recommended.',
    },
    {
      q: 'Are Japanese One Piece cards worth grading?',
      a: 'They can be, but Japanese and English printings are separate markets with different prices. Recent sold prices for your exact language version and likely grade are worth checking before paying the fee.',
    },
    {
      q: 'What holder should I submit One Piece cards in?',
      a: 'A penny sleeve inside a semi-rigid holder. Grading companies prefer semi-rigid holders because cards can be removed safely, unlike tight toploaders or screw-down cases.',
    },
    {
      q: 'What flaws most often stop a One Piece card grading 10?',
      a: 'Edge whitening, print lines, surface scratches and slightly soft corners are the usual culprits. All four are visible under bright light at an angle before submission.',
    },
  ],
  cta: {
    title: 'Submitting One Piece cards from Hong Kong?',
    body: 'You are welcome to walk in and complete intake face to face at POKU during published hours; no appointment is needed. Appaw Store runs PSA grading submission with a preliminary condition check and basic cleaning; POKU handles the venue and collects payment.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Hong Kong TCG grading guide', href: '/guides/hong-kong-tcg-grading-guide/' },
  },
  relatedSlugs: ['hong-kong-tcg-grading-guide', 'which-cards-worth-psa-grading', 'psa-10-centering-requirements', 'psa-grading-standards'],
  sources: [
    { label: 'PSA, grading standards', href: 'https://www.psacard.com/gradingstandards' },
    { label: 'PSA, how to submit cards', href: 'https://www.psacard.com/submit' },
  ],
};

export default guide;
