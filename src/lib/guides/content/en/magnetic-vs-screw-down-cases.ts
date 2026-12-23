import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'magnetic-vs-screw-down-cases',
  title: 'Magnetic Cases vs Screw-Down Cases: Which Suits Your Cards?',
  badge: 'Collector Guide',
  lead:
    'Magnetic one-touch cases and screw-down cases both promise rigid protection for raw cards, but they behave very differently in daily use: how they open, how evenly they press, how they treat thick cards, and how they age. The right choice depends on how often you handle the card and what you plan to do with it next. This guide compares them honestly, including where each one fails.',
  metaDescription:
    'Magnetic one-touch cases vs screw-down cases compared: opening, pressure, thickness fit, surface risk, display and storage, and which cards suit each.',
  published: '2026-12-23',
  updated: '2026-12-23',
  readTime: '6 min',
  heroSpecs: [
    { label: 'Magnetic', value: 'Fast access, even closure' },
    { label: 'Screw-down', value: 'Firm hold, slower, uneven risk' },
    { label: 'Both need', value: 'Correct thickness (PT) fit' },
    { label: 'Neither replaces', value: 'A sleeve against surface contact' },
  ],
  sections: [
    {
      id: 'how-they-differ',
      title: 'How the two designs actually differ',
      paragraphs: [
        'A magnetic case closes with magnets set into the frame: the two halves align themselves and snap shut, and open again with a fingernail at the notch. A screw-down case clamps the halves with screws at the corners, tightened by hand or with a small screwdriver. That single mechanical difference drives most of the practical contrast — speed of access, evenness of pressure, and what happens when the case is dropped or stored for years.',
        'Neither design is a grading company case, and neither adds value by itself. Both are holders for raw cards (raw card) that you want rigid, visible and protected from bending. The fit question comes first: thickness is measured in points (PT), and [35PT vs thicker cases](/guides/choose-35pt-slab-protector/) explains matching case depth to the card so it neither rattles nor gets compressed.',
      ],
      table: {
        headers: ['Factor', 'Magnetic one-touch', 'Screw-down'],
        rows: [
          ['Opening and closing', 'Seconds, no tools', 'Slower, screws to manage'],
          ['Pressure on card', 'Even, set by frame depth', 'Depends how hard you tighten'],
          ['Thick cards', 'Made in many PT sizes', 'Recessed versions exist, check fit'],
          ['Long storage', 'Magnets hold, check periodically', 'Screws can loosen or over-tighten'],
          ['Display', 'Clean edges, stands fit well', 'Screw heads visible at corners'],
        ],
      },
    },
    {
      id: 'magnetic',
      title: 'Magnetic cases: strengths and limits',
      paragraphs: [
        'Magnetic cases suit cards you handle, photograph, trade or show: open, check, close, done. Closure pressure is consistent because the frame depth is fixed, which removes the temptation to crank screws tighter. For display they look clean, and most stands and frames are sized with them in mind.',
        'The limits are real. A hard drop can pop a magnetic case open where a screwed case stays shut, so they are not the choice for posting without outer protection. Cheap versions can have weak magnets or frames that flex, and a card in the wrong PT size will slide and rub its edges inside. Buy the correct thickness, and add a penny sleeve if the card surface matters — a sleeve inside a magnetic case is common practice for chrome and foil cards.',
      ],
    },
    {
      id: 'screw-down',
      title: 'Screw-down cases: strengths and limits',
      paragraphs: [
        'Screw-down cases hold firmly and stay shut, which suits long-term storage, transport, and cards you rarely open. Recessed versions, where the card sits in a shallow well rather than being pressed flat between plates, are the safer design; older flat screw-downs pressed directly on the card surface and are the ones with a reputation for surface damage over time.',
        'The failure mode is the user. Over-tightening bows the plates and presses unevenly, screws get lost, threads strip, and opening a card for inspection becomes a small project you keep postponing. If you choose screw-down, choose recessed, tighten to snug and no further, and check stored cards periodically rather than sealing and forgetting for a decade.',
      ],
    },
    {
      id: 'choosing',
      title: 'Choosing by what happens next',
      paragraphs: [
        'If the card is heading for grading, neither case is the final answer: grading companies want cards in sleeves and semi-rigid holders for submission, as [how to pack cards for grading](/guides/how-to-pack-cards-for-grading/) explains. Use a magnetic case for the weeks before submission if you like, then pack to the submission standard. If the card is a keeper for display, magnetic usually wins on looks and access; if it is going into a box for years, a recessed screw-down or a well-fitted magnetic in a storage box both work, provided the PT fit is right.',
        'Autograph and patch cards deserve extra care either way: thicker stock, raised elements and inked surfaces are covered in [grading sports cards vs TCG](/guides/grading-sports-cards-vs-tcg/), and the same thickness and surface logic applies to choosing their holder. When in doubt, size up in PT rather than forcing a card into a case that presses on it.',
      ],
    },
  ],
  faq: [
    {
      q: 'Are magnetic cases safe for valuable raw cards?',
      a: 'Yes, when the thickness fit is correct and the card is sleeved first if surface contact matters. The main risks are a drop popping the case open and edge rub from a loose fit, both managed by correct PT sizing and sensible handling.',
    },
    {
      q: 'Can screw-down cases damage cards?',
      a: 'Older flat designs pressed directly on the surface, and over-tightening any screw-down bows the plates unevenly. Recessed designs, tightened only to snug, avoid most of this. Check stored cards periodically either way.',
    },
    {
      q: 'Which case is better for display?',
      a: 'Magnetic cases usually display better: clean edges, no visible screw heads, and easy access for rotating cards. Screw-downs suit storage and transport where staying shut matters more than looks.',
    },
    {
      q: 'What thickness case do I need?',
      a: 'Standard cards are around 35PT; thicker stock, patches and some autograph cards need higher PT sizes. Measure or check the card type, and size up rather than forcing a fit that presses on the card.',
    },
  ],
  cta: {
    title: 'Already graded? Protect the slab itself',
    body: 'Magnetic and screw-down cases hold raw cards; once a card is graded, the case it needs protection from scratches and UV is the slab. Appaw Store UV glass protectors fit graded slabs, with face-to-face pickup at POKU in Causeway Bay. POKU handles the venue and collects payment; Appaw handles the product and follow-up.',
    primary: { label: 'Slab protectors', href: '/products/psa-protectors/' },
    secondary: { label: 'Card sleeves and toploaders', href: '/guides/card-sleeves-and-toploaders-guide/' },
  },
  relatedSlugs: ['choose-35pt-slab-protector', 'card-sleeves-and-toploaders-guide', 'how-to-pack-cards-for-grading', 'grading-sports-cards-vs-tcg'],
};

export default guide;
