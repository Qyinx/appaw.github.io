import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'what-happens-during-psa-grading',
  title: 'What Happens During PSA Grading, Step by Step',
  badge: 'Grading Guide',
  lead:
    'Once your cards leave Hong Kong, they pass through a fixed sequence at PSA: arrival, order entry, research and identification, authentication and grading, labelling, sealing, and quality checks. Knowing what each stage actually does — and what it does not do — makes the wait easier to read, and the result easier to judge when the slab comes back.',
  metaDescription:
    'What happens during PSA grading step by step: arrival and order entry, research and identification, authentication, grading on centering, corners, edges and surface, labelling, sealing, quality assurance and return.',
  published: '2026-12-20',
  updated: '2026-12-20',
  readTime: '7 min',
  heroSpecs: [
    { label: 'First checks', value: 'Arrival, order entry, research' },
    { label: 'Grading looks at', value: 'Centering, corners, edges, surface' },
    { label: 'Identity', value: 'Cert number follows the card throughout' },
    { label: 'Final stages', value: 'Sealing, then quality assurance' },
  ],
  sections: [
    {
      id: 'arrival-and-entry',
      title: 'Arrival and order entry: your cards become an order',
      paragraphs: [
        'The process starts before PSA sees a single card. You, or a submission service acting for you, list each card, choose a service level, and declare a value for every item. The service level sets the fee, the estimated turnaround, and the maximum value the tier covers, so it is worth choosing against what the card should be worth after grading, not before. How to prepare the parcel itself is covered in [how to pack cards for grading](/guides/how-to-pack-cards-for-grading/).',
        'When the parcel arrives, PSA logs it in and checks the contents against the submission form. The order is given an order number, and from that point the cards are tracked by number rather than by name. That separation is deliberate: by the time a grader handles your card, nothing attached to it identifies whose card it is.',
      ],
    },
    {
      id: 'research-and-id',
      title: 'Research and identification: getting the label right',
      paragraphs: [
        'Each card receives a sticker with a unique certification number, which stays with it through every later stage and ends up printed on the final label. PSA’s research team then identifies the card precisely — year, set, card number and any variety — because that identification is what will be printed on the slab for good.',
        'This stage matters more than it sounds. A misidentified variety or set can follow a card for years, affecting both trust and resale. It is also the stage where a card PSA does not grade, or cannot identify as a genuine issue, may be set aside rather than graded. Checking your own submission list carefully before sending is the simplest way to avoid delays here.',
      ],
    },
    {
      id: 'authentication-and-grading',
      title: 'Authentication first, then the grade',
      paragraphs: [
        'Grading only happens after a card is judged authentic. Graders look for counterfeits and for signs of alteration — trimming, recolouring, cleaning or other restoration. A card that fails here does not receive a grade; it comes back with a no-grade explanation instead of a number.',
        'Cards that pass are assessed on the familiar four points: centering, corners, edges and surface, with overall eye appeal taken into account. PSA says every card is examined by at least two authentication and grading professionals. The published standards describe what each grade from 1 to 10 allows, and the weakest area usually decides the result, which is why one soft corner can hold back an otherwise clean card. Our [Pokémon card centering guide](/guides/pokemon-card-centering-guide/) covers the one measurement you can check accurately at home.',
      ],
      table: {
        headers: ['Stage', 'What happens', 'What it decides'],
        rows: [
          ['Arrival and entry', 'Parcel logged, contents checked against the form', 'That the right cards are in the system'],
          ['Research and ID', 'Cert number assigned; year, set and variety confirmed', 'What the label will say'],
          ['Authentication', 'Checked for counterfeits and alteration', 'Whether the card can be graded at all'],
          ['Grading', 'Centering, corners, edges, surface and eye appeal', 'The number on the label'],
          ['Labelling and sealing', 'Label printed; card sonically sealed in the holder', 'The finished slab'],
          ['Quality assurance', 'Holder, label and declared value checked', 'Whether anything goes back for correction'],
        ],
      },
    },
    {
      id: 'labelling-and-sealing',
      title: 'Labelling and sealing: the slab is made',
      paragraphs: [
        'With identification and grade settled, PSA prints the label carrying the card description, grade, certification number and barcode. Card and label are then sonically sealed inside the tamper-evident holder — the slab. That seal is the point of the exercise: the grade is tied to that exact card, and opening the holder breaks the evidence.',
        'It is worth understanding what the slab is not. It is protection against handling and a record of condition at grading time, not a guarantee against light, humidity or a drop onto concrete. Looking after the finished piece is a separate job, covered in [displaying slabs at home safely](/guides/displaying-slabs-at-home-safely/).',
      ],
    },
    {
      id: 'quality-assurance-and-return',
      title: 'Quality assurance, payment and the journey home',
      paragraphs: [
        'Before an order is completed, PSA runs quality checks on holders and labels, looking for loose material inside the slab, mislabelling or holder imperfections; anything found goes back to sealing for correction. Declared values are also reviewed at this point, and a card that grades well above its service level may be billed at the higher tier — the upcharge collectors talk about.',
        'Grades are revealed once payment is settled, and the slabs are then shipped back. For Hong Kong submissions that return leg, like the outbound one, is part of the total wait, which is why the calendar maths in [how long PSA grading takes](/guides/how-long-psa-grading-takes/) counts shipping and batching as well as PSA’s own estimate.',
      ],
    },
  ],
  faq: [
    {
      q: 'Do PSA graders know whose card they are grading?',
      a: 'No. Once the order is entered, cards are identified by order and certification numbers only, and the submission form is separated from the cards before grading. The grader sees the card, not the customer.',
    },
    {
      q: 'What does PSA check before giving a grade?',
      a: 'Authenticity first: counterfeits and altered cards, such as trimmed or recoloured examples, do not receive a grade. Cards that pass are then assessed on centering, corners, edges and surface, with eye appeal considered, against PSA’s published standards.',
    },
    {
      q: 'Why can a card come back without a grade?',
      a: 'Common reasons include evidence of trimming or restoration, questionable authenticity, or an item PSA does not grade. In those cases the card is returned in its holder with a no-grade explanation rather than a number.',
    },
    {
      q: 'What is the certification number for?',
      a: 'It is the card’s permanent identifier, assigned during research and printed on the label. It lets anyone look the slab up in PSA’s database to confirm the card, grade and label details match.',
    },
  ],
  cta: {
    title: 'Submitting from Hong Kong?',
    body: 'Appaw Store runs PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Hong Kong TCG grading guide', href: '/guides/hong-kong-tcg-grading-guide/' },
  },
  relatedSlugs: ['how-long-psa-grading-takes', 'how-to-pack-cards-for-grading', 'psa-grading-standards', 'raw-vs-graded-cards'],
};

export default guide;
