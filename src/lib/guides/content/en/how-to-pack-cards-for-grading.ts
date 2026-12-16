import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'how-to-pack-cards-for-grading',
  title: 'How to Pack Cards Safely for a Grading Submission',
  badge: 'Submission Prep',
  lead:
    'More grades are lost to careless packing than collectors realise. A card that slides in a toploader, picks up a fingerprint, or bends in a soft envelope arrives as a different card from the one you inspected. Pack in layers: sleeve, rigid holder, sandwich, box.',
  metaDescription:
    'How to pack trading cards for PSA grading submission: sleeves, semi-rigid holders, sandwich packing, box choice, labelling and mistakes that cost grades.',
  published: '2026-12-14',
  updated: '2026-12-14',
  readTime: '7 min',
  heroSpecs: [
    { label: 'Layer 1', value: 'Clean penny sleeve, handled by the edges' },
    { label: 'Layer 2', value: 'Semi-rigid holder or toploader, opening secured' },
    { label: 'Layer 3', value: 'Cardboard sandwich, no movement inside the box' },
    { label: 'Biggest trap', value: 'Tape touching the holder opening or the card' },
  ],
  sections: [
    {
      id: 'short-answer',
      title: 'The short answer: stop movement, pressure and fingerprints',
      paragraphs: [
        'Safe packing prevents three things: the card moving, the card bending, and anything touching the card surface. Every layer you add should serve one of those goals. If the finished parcel can be shaken without anything shifting, and the cards sit flat between rigid boards inside a sturdy box, you have done the job.',
        'Always check the current submission instructions from the grading company or your submission service before packing, because holder preferences and labelling requirements can change. The method below follows the widely used standard; where instructions differ, follow theirs.',
      ],
      bridge: 'Work through the layers in order.',
      subsections: [
        {
          title: 'Protect the card before it travels',
          images: [
            { src: '/images-optimized/describe/sell%201.webp', caption: 'Rigid protection matters at every stage, from packing to the graded slab' },
          ],
        },
      ],
    },
    {
      id: 'layers',
      title: 'The four layers, step by step',
      paragraphs: [
        'Layer one is the sleeve. Wash and dry your hands, work on a clean flat surface, and handle the card by its edges. Slide it into a new, clean penny sleeve — a reused sleeve can carry grit that scratches the surface. Never force a card into a tight sleeve; if it resists, change the sleeve, not your grip.',
        'Layer two is the rigid holder. Grading companies generally prefer semi-rigid holders for submissions because cards can be removed safely, while toploaders are common for shipping between collectors. Whichever you use, the card should not slide freely: a small piece of painter\'s tape across the holder opening (never touching the card, and never sticky tape that leaves residue) keeps it in place. Avoid screw-down cases and magnetic cases for submissions unless instructed otherwise — they add bulk and can pressure the card.',
        'Layer three is the sandwich. Place the holders between two pieces of clean, rigid cardboard slightly larger than the holders, and secure the sandwich with rubber bands or tape around the cardboard — snug, not crushing. Layer four is the box: a sturdy small box with padding so the sandwich cannot move. Fill empty space with bubble wrap or packing paper. A padded envelope alone is not enough for valuable cards; envelopes bend, boxes resist.',
      ],
      table: {
        headers: ['Layer', 'Purpose', 'Common failure'],
        rows: [
          ['Penny sleeve', 'Surface and fingerprint protection', 'Reused, gritty or too-tight sleeve'],
          ['Semi-rigid holder / toploader', 'Stops bending and edge knocks', 'Card sliding out of the opening'],
          ['Cardboard sandwich', 'Spreads pressure evenly', 'Bands so tight they bow the holders'],
          ['Sturdy box with padding', 'Absorbs drops and stacking', 'Empty space letting contents shift'],
        ],
      },
    },
    {
      id: 'labelling',
      title: 'Labelling, order and records',
      paragraphs: [
        'Keep the cards in the same order as your submission form, and label each holder if your service asks for it — write on the holder or a removable tab, never on anything touching the card. Photograph the front and back of every card before packing; the photos are your record if anything is questioned later, and they double as a final condition check. Our guide to [photographing graded slabs for listings](/guides/photograph-graded-slabs-for-listings/) covers lighting that also works well for raw cards.',
        'Put a copy of the submission paperwork where the instructions tell you, usually inside the box on top of the sandwich, and write the submission reference on the outside of the box if required. Then choose a tracked, insured shipping method proportionate to the value inside, and keep the receipt until the cards are back in your hands.',
      ],
    },
    {
      id: 'common-mistakes',
      title: 'Mistakes that cost grades',
      paragraphs: [
        'Tape is the classic culprit: sticky tape across a toploader opening can grab the card edge on removal, and tape residue attracts dirt. Use painter\'s tape, folded into a pull tab, on the holder only. Second is over-packing: rubber bands wound too tight can bow holders and stress corners over a long journey. Third is the soft envelope — fine for a low-value single, a false economy for anything you would be upset to lose.',
        'Finally, do not pack in a rush the night before a deadline. Most packing damage happens when a card is forced into a sleeve or holder at an angle. If a card does not slide in smoothly, stop, realign, and try again. The thirty seconds you save are not worth a corner ding on a card you hoped would grade 10 — see how much that gap can matter in our [PSA 9 vs PSA 10 price gap](/guides/psa-9-vs-psa-10-price-gap/) guide.',
      ],
    },
  ],
  faq: [
    {
      q: 'Should I use a toploader or a semi-rigid holder for grading submission?',
      a: 'Follow the grading company or submission service instructions first; semi-rigid holders are generally preferred for submissions because cards can be removed safely. Toploaders protect well in transit between collectors, but secure the opening so the card cannot slide out.',
    },
    {
      q: 'Can I put tape over the holder opening?',
      a: 'Yes, but use painter\'s tape on the holder only, folded into a pull tab, and make sure no adhesive can touch the card. Avoid ordinary sticky tape, which leaves residue and can grab the card edge when removed.',
    },
    {
      q: 'Is a padded envelope enough for sending cards for grading?',
      a: 'For valuable cards, no. Envelopes bend and offer little crush protection. Use a sturdy box with the holders sandwiched between rigid cardboard and padding filling any empty space, sent by a tracked and insured service.',
    },
    {
      q: 'What should I do before packing the cards?',
      a: 'Inspect each card under bright light, photograph front and back, confirm the order matches your submission form, and check the current packing and labelling instructions. Records and photos protect you if anything is questioned later.',
    },
  ],
  cta: {
    title: 'Submitting from Hong Kong?',
    body: 'Appaw Store runs PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Which cards are worth grading', href: '/guides/which-cards-worth-psa-grading/' },
  },
  relatedSlugs: ['which-cards-worth-psa-grading', 'photograph-graded-slabs-for-listings', 'one-piece-psa-grading-checklist', 'grade-or-protect-first'],
};

export default guide;
