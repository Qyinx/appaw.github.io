import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'card-condition-terms-explained',
  title: 'Card Condition Terms Explained: NM, LP, MP and Beyond',
  badge: 'Collector Guide',
  lead:
    'Near mint, lightly played, moderately played — condition terms sound precise, but sellers apply them differently and no single standard governs every marketplace. The label is a starting point for questions, not a substitute for looking at corners, edges, surface and centering yourself. This guide explains what each term usually means and where the disagreements hide.',
  metaDescription:
    'Card condition terms NM, LP, MP, HP and damaged explained: what each usually means, how sellers differ, and checking corners, edges, surface and centering yourself.',
  published: '2026-12-22',
  updated: '2026-12-22',
  readTime: '6 min',
  heroSpecs: [
    { label: 'NM', value: 'Near mint — minimal wear at most' },
    { label: 'LP', value: 'Lightly played — visible light wear' },
    { label: 'MP / HP', value: 'Moderate to heavy play wear' },
    { label: 'Golden rule', value: 'Judge the photos, not the label' },
  ],
  sections: [
    {
      id: 'the-terms',
      title: 'What the terms usually mean',
      paragraphs: [
        'Near mint (NM) usually means a card that looks pack-fresh at a glance, with at most minimal wear visible on close inspection — perhaps a touch of edge whitening or a faint surface mark. It does not mean perfect, and it does not promise a particular grade if submitted; grading also weighs centering and print quality that condition labels ignore.',
        'Lightly played (LP) admits visible but modest wear: light edge whitening, minor corner wear or small surface scratches that do not dominate the card. Moderately played (MP) is clearly worn — more whitening, scratches or slight bends — while heavily played (HP) and damaged cover creases, major wear, water damage or writing. Exact boundaries vary by game, era and seller.',
      ],
      table: {
        headers: ['Term', 'Usually means', 'Watch for'],
        rows: [
          ['NM — near mint', 'Minimal wear on close inspection', 'Centering and print lines not covered'],
          ['LP — lightly played', 'Light edge/corner wear, small scratches', 'How much whitening the seller tolerates'],
          ['MP — moderately played', 'Clear wear, scratches, slight bends', 'Whether flaws affect the artwork'],
          ['HP / damaged', 'Creases, heavy wear, water or writing', 'Structural damage vs cosmetic wear'],
        ],
      },
    },
    {
      id: 'sellers-differ',
      title: 'Why the same label means different things',
      paragraphs: [
        'There is no universal condition standard enforced across shops, marketplaces and individual sellers. Some grade strictly and describe conservatively to avoid returns; others use near mint loosely for anything without obvious damage. Vintage cards add another wrinkle: expectations for a decades-old card differ from a card pulled last month, and honest sellers say so.',
        'This is why the checks in [buying raw cards online](/guides/buying-raw-cards-online/) matter more than the abbreviation in a title. Two listings can both say NM while the photographs show visibly different cards — and the photographs are the evidence you are actually paying for.',
      ],
    },
    {
      id: 'check-yourself',
      title: 'Checking condition yourself: four places to look',
      paragraphs: [
        'Work through the card systematically. Corners first: sharp or soft, any whitening or dings. Edges next, especially the back, where whitening shows earliest against dark borders. Then the surface under angled light for scratches, print lines, dents and holo wear. Finally centering on both axes, front and back — a well-centred card and an off-centre card can share a condition label and differ greatly in grading potential.',
        'The centering method is covered in [the Pokémon card centering guide](/guides/pokemon-card-centering-guide/), and [card sleeves and toploaders](/guides/card-sleeves-and-toploaders-guide/) explains how to stop a good card getting worse in storage. Condition is not fixed at purchase; handling decides whether it stays that way.',
      ],
    },
    {
      id: 'condition-and-grading',
      title: 'Condition labels and grading are different judgements',
      paragraphs: [
        'A raw condition label describes wear; a grading company judges the whole card, including centering, print quality and surface under magnification. That is why a card sold as NM can still fall short of the top grade, and why the price gap between grades, covered in [PSA 9 vs PSA 10](/guides/psa-9-vs-psa-10-price-gap/), should not be assumed when buying raw.',
        'Buy the card in front of you at a price that works for its actual condition. If it later grades well, that is a bonus; if your price only works assuming a top grade, the condition label is being asked to carry more certainty than it can.',
      ],
    },
  ],
  faq: [
    {
      q: 'What does NM mean on a card listing?',
      a: 'Near mint: the card looks pack-fresh at a glance with at most minimal wear on close inspection. It does not mean perfect, and it does not guarantee any particular grade, since grading also weighs centering and print quality.',
    },
    {
      q: 'What is the difference between LP and MP?',
      a: 'Lightly played means visible but modest wear — light whitening, minor corner wear, small scratches. Moderately played is clearly worn, with more whitening, scratches or slight bends. Exact boundaries vary by seller, so judge the photos.',
    },
    {
      q: 'Can a near mint card still grade below the top grade?',
      a: 'Yes. Condition labels describe wear, while grading also judges centering, print quality and surface under magnification. An NM card with weak centering can miss the top grade even with clean corners and edges.',
    },
    {
      q: 'How should I check a raw card\u2019s condition?',
      a: 'Corners for wear and dings, back edges for whitening, surface under angled light for scratches and print lines, and centering on both axes front and back. Compare all four against the seller\u2019s label rather than trusting it.',
    },
  ],
  cta: {
    title: 'Checking a card before submission?',
    body: 'Appaw Store runs PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Buying raw cards online', href: '/guides/buying-raw-cards-online/' },
  },
  relatedSlugs: ['buying-raw-cards-online', 'raw-vs-graded-cards', 'pokemon-card-centering-guide', 'psa-9-vs-psa-10-price-gap'],
};

export default guide;
