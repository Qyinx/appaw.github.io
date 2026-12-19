import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'one-piece-card-rarity-guide',
  title: 'One Piece Card Rarity Guide: C, UC, R, SR, SEC, Parallels and SP Cards',
  badge: 'Collecting Guide',
  lead:
    'One Piece Card Game rarity looks simple until you meet a parallel, an SP or a manga rare and the code in the corner stops telling the whole story. The base codes run from C to SEC, but artwork variants sit on top of that ladder. This guide explains how to read the codes, spot the variants, and avoid the common mistake of treating rarity as a price tag.',
  metaDescription:
    'One Piece card rarity explained: C, UC, R, SR and SEC codes, Leader and promo cards, parallels, manga rares, SP and TR cards, and why rarity alone does not set value.',
  published: '2026-12-18',
  updated: '2026-12-18',
  readTime: '7 min',
  heroSpecs: [
    { label: 'Base ladder', value: 'C, UC, R, SR, SEC' },
    { label: 'Where to look', value: 'Bottom right, beside the card number' },
    { label: 'Parallels', value: 'Same number and code, different artwork' },
    { label: 'Value rule', value: 'Rarity is not a price; check sold prices' },
  ],
  sections: [
    {
      id: 'base-rarity-codes',
      title: 'The base rarity codes: C to SEC',
      paragraphs: [
        'Every One Piece card carries its rarity code in the bottom right corner, next to the card number. The main ladder has five steps: C for Common, UC for Uncommon, R for Rare, SR for Super Rare and SEC for Secret Rare. In a main set there are usually two SEC cards, and they sit at the end of the set numbering, which makes them easy to identify in a checklist even before you see the card itself. Reading that corner code is the fastest first sort when you open packs or browse a binder.',
        'What the ladder does not give you is pull rates. Bandai does not publish official odds for these rarities, so any precise figure you see quoted for how often an SEC or a parallel appears is community estimation, not an official number. Such figures are best treated as a rough indication at best. The codes tell you how a card is classified within its set; they do not tell you exactly how many copies exist, and they certainly do not tell you what a copy will sell for.',
      ],
      table: {
        headers: ['Code', 'Meaning', 'Notes'],
        rows: [
          ['C', 'Common', 'Base rarity in every set'],
          ['UC', 'Uncommon', 'A step above Common'],
          ['R', 'Rare', 'Mid-tier rarity'],
          ['SR', 'Super Rare', 'Higher rarity, often key characters'],
          ['SEC', 'Secret Rare', 'Usually two per main set, numbered last'],
          ['L', 'Leader', 'A card type, not a rarity step'],
          ['P', 'Promo', 'Promotional release, outside the ladder'],
          ['SP', 'Special Card', 'Older card reprinted with new artwork'],
          ['TR', 'Treasure Rare', 'One special parallel per main set from OP-06'],
        ],
      },
    },
    {
      id: 'leader-and-promo',
      title: 'Leader and promo cards are not rarity steps',
      paragraphs: [
        'Two codes regularly confuse new collectors because they sit where a rarity code sits. L marks a Leader card: it describes the card type that starts the game on the table, not a position on the C-to-SEC ladder. Leaders also come in parallel versions with different artwork, so an L card can be an ordinary pull or a sought-after variant depending on which version you are holding. Judging it by the letter alone will mislead you either way.',
        'P marks a promo card, released outside the normal booster structure, through events, products or campaigns rather than packs. Promo does not automatically mean scarce or valuable; some promos were distributed widely, others were tightly limited, and you cannot tell which from the code alone. With both L and P cards, the specific card, its artwork version and its release context do the real work, which leads directly to the variant system layered over the base rarities.',
      ],
    },
    {
      id: 'parallels-and-manga',
      title: 'Parallels and manga rares',
      paragraphs: [
        'A parallel is an alternate-art version of a card: same card number, same rarity code, different artwork and usually different foiling or texture. Because the code does not change, a parallel SR and a regular SR look identical in a text listing unless the seller says which version it is, so the artwork in the photo is worth checking. From OP-04 onwards, most parallels carry a star mark on the rarity frame, which makes them quick to spot. In the early sets, OP-01 to OP-03, there is no star, so you have to recognise the parallel by its artwork.',
        'At the top of this variant system sit the cards collectors call manga rares: super parallels using manga-style artwork, among the most recognisable and sought-after cards in the game. “Manga rare” is community language rather than a printed rarity code, which is why you will not find it in the corner of the card. When a listing uses the term, it is worth verifying the exact card number and artwork against a set checklist before paying a manga-rare price for it.',
      ],
    },
    {
      id: 'sp-and-tr',
      title: 'SP and TR cards',
      paragraphs: [
        'SP stands for Special Card: an older card brought back with new artwork. Because the underlying card already existed, an SP is best understood as a fresh collectible version of a known card, and its appeal usually rests on the character and the new illustration rather than on gameplay novelty. As with parallels, the exact version matters, so confirming the card number and artwork is preferable to relying on the SP label in a listing title.',
        'TR stands for Treasure Rare. From OP-06 onwards, each main set includes one TR: a special parallel treatment given to a single card. One per set makes TR cards easy to track in checklists, but it does not make every TR equally desirable. Character popularity and how the artwork lands with collectors still separate a TR that holds attention from one that drifts. That gap between classification and demand is the theme of the final section.',
      ],
    },
    {
      id: 'rarity-vs-value',
      title: 'Rarity is not value: pricing and grading',
      paragraphs: [
        'Rarity classifies a card; it does not price it. Value comes from character popularity, the artwork, competitive demand from players, the language version (Japanese and English copies are separate markets and are best researched separately, much as with [Japanese vs English Pokémon cards](/guides/japanese-vs-english-pokemon-cards-grading/)) and, above all, what copies have actually sold for. A popular character at SR can outsell a less popular SEC, and a parallel of a fan-favourite can command considerably more than its base version. Before buying or selling, it is worth looking at recent sold prices for the exact card, version and language, not asking prices, which only show what sellers hope for.',
        'The same discipline applies before grading. A high rarity code does not by itself justify submission fees; condition, the likely grade and the sold prices of graded copies decide that, which is the logic behind [raw vs graded cards](/guides/raw-vs-graded-cards/). If you are weighing up a One Piece submission, working through the [One Piece PSA grading checklist](/guides/one-piece-psa-grading-checklist/) card by card is worthwhile. The corner code tells you what you have; sold evidence indicates what it is worth.',
      ],
    },
  ],
  faq: [
    {
      q: 'Where is the rarity printed on a One Piece card?',
      a: 'In the bottom right corner, beside the card number. The base codes are C (Common), UC (Uncommon), R (Rare), SR (Super Rare) and SEC (Secret Rare), with L for Leader cards and P for promos.',
    },
    {
      q: 'How do I tell a parallel from the regular version?',
      a: 'A parallel shares the card number and rarity code but has different artwork and finish. From OP-04 onwards most parallels have a star on the rarity frame; in OP-01 to OP-03 there is no star, so compare the artwork itself.',
    },
    {
      q: 'What are SP and TR cards?',
      a: 'SP (Special Card) is an older card reprinted with new artwork. TR (Treasure Rare) is a special parallel given to one card per main set from OP-06 onwards. Neither label alone guarantees a high price.',
    },
    {
      q: 'Does a higher rarity always mean a higher price?',
      a: 'No. Character popularity, artwork, competitive demand, language version and recent sold prices decide value. A popular SR can outsell an unpopular SEC, so sold prices for the exact card and version are worth checking.',
    },
  ],
  cta: {
    title: 'Submitting from Hong Kong?',
    body: 'Appaw Store offers PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Hong Kong TCG grading guide', href: '/guides/hong-kong-tcg-grading-guide/' },
  },
  relatedSlugs: ['one-piece-psa-grading-checklist', 'japanese-vs-english-pokemon-cards-grading', 'raw-vs-graded-cards', 'mega-hyper-rare-gold-card-deterioration'],
};

export default guide;
