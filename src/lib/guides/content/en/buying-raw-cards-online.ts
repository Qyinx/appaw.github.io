import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'buying-raw-cards-online',
  title: 'Buying Raw Cards Online: Checks Before You Pay',
  badge: 'Collector Guide',
  lead:
    'Buying a raw card online means buying photographs and a description, not the card itself. The checks that matter are whether the photos actually show the corners, edges and surface, whether the seller answers condition questions precisely, and what the total cost is once shipping and any import charges are included. This guide sets out those checks in order.',
  metaDescription:
    'Buying raw cards online safely: reading listing photos, seller history, condition questions to ask, total cost with shipping, payment protection and when to walk away.',
  published: '2026-12-22',
  updated: '2026-12-22',
  readTime: '7 min',
  heroSpecs: [
    { label: 'You are buying', value: 'Photos and a description first' },
    { label: 'Key evidence', value: 'Corners, edges, surface, centering' },
    { label: 'True price', value: 'Card + shipping + any import charges' },
    { label: 'Walk away if', value: 'Vague photos or evasive answers' },
  ],
  sections: [
    {
      id: 'read-photos',
      title: 'Read the photos before the description',
      paragraphs: [
        'Start with what the photographs prove, not what the title claims. You need a straight-on front and back, close enough to judge centering, plus angled shots that reveal surface scratches, print lines and edge whitening. A single sleeved photo under glare proves almost nothing about condition, however confident the description sounds.',
        'Look for what is missing as carefully as what is shown. Corners cropped out of frame, a back photo that never appears, or images too small to see the edges are all information. If the card matters to you, ask for the missing angles before paying; a seller who will not provide them has answered your question.',
      ],
    },
    {
      id: 'seller-checks',
      title: 'Check the seller, not just the card',
      paragraphs: [
        'Seller history is your evidence about packing, honesty and what happens when something goes wrong. Read recent feedback for the details — how cards were packed, whether condition matched the description, how problems were handled — rather than the headline percentage alone. A long record of selling similar cards means more than a perfect score built on unrelated items.',
        'Be careful with prices that sit far below recent sold prices for the same card. Occasionally a bargain is real; more often it reflects condition the photos are hiding, a card that is not what the title suggests, or a listing that will never arrive. Compare against completed sales, as in [selling graded cards in Hong Kong](/guides/selling-graded-cards-hong-kong/), and treat a large unexplained gap as a warning.',
      ],
    },
    {
      id: 'ask-precisely',
      title: 'Ask condition questions that force precise answers',
      paragraphs: [
        'Vague questions get vague answers. Instead of asking whether a card is in good condition, ask about specific flaws: any whitening on the back edges, any surface scratches or print lines visible under angled light, any dents, creases or corner wear. Ask whether the exact card pictured is the one that will be sent — stock photos are a quiet source of disappointment.',
        'The answers also teach you how the seller uses condition terms. One seller\u2019s near mint is another\u2019s lightly played, which is why [card condition terms explained](/guides/card-condition-terms-explained/) is worth reading alongside this guide. Judge the card from the photos and the specific answers together, never from the label alone.',
      ],
      table: {
        headers: ['Check', 'Good sign', 'Warning sign'],
        rows: [
          ['Photos', 'Front, back and angled close-ups', 'One sleeved shot under glare'],
          ['Seller history', 'Recent feedback on similar cards', 'No history, or feedback about other goods'],
          ['Answers', 'Specific about edges and surface', 'Repeats the title, avoids detail'],
          ['Price', 'In line with recent sold prices', 'Far below, with no explanation'],
        ],
      },
    },
    {
      id: 'total-cost',
      title: 'Count the total cost, not the listing price',
      paragraphs: [
        'The listing price is rarely the price. Add shipping, any platform or currency conversion costs, and possible import charges on arrival, then compare that total with local options and recent sold prices. A card that looks cheaper overseas can stop being cheaper once every charge is counted, especially at lower values where fixed shipping dominates.',
        'Factor in protection as well. Paying through a method with a clear record and a dispute route is worth something, particularly with a seller you have not used before. Moving payment off-platform to save a small fee removes that protection; check each platform\u2019s current terms before you buy, as they change.',
      ],
    },
    {
      id: 'on-arrival',
      title: 'When the card arrives, check it promptly',
      paragraphs: [
        'Open the parcel with the listing photos in mind. Compare corners, edges, surface and centering against what was shown, and photograph anything that differs before you handle the card further. If there is a problem, raising it promptly with evidence is far easier than raising it weeks later from memory.',
        'Then store it properly straight away — a fresh sleeve and rigid holder, as covered in [card sleeves and toploaders](/guides/card-sleeves-and-toploaders-guide/). If you bought with grading in mind, the decision framework in [raw vs graded cards](/guides/raw-vs-graded-cards/) helps you judge whether what arrived is genuinely worth submitting.',
      ],
    },
  ],
  faq: [
    {
      q: 'What photos should a raw card listing show?',
      a: 'A straight-on front and back clear enough to judge centering, plus angled shots showing surface and edges. Cropped corners, missing back photos or heavy glare mean condition cannot be judged — ask for better photos before paying.',
    },
    {
      q: 'How do I know if a seller is trustworthy?',
      a: 'Read recent feedback for packing quality, condition accuracy and how problems were handled, ideally on similar cards. Precise, specific answers to condition questions are another good sign; evasiveness is a warning.',
    },
    {
      q: 'Why is a card priced far below recent sales?',
      a: 'Sometimes it is a genuine bargain, but more often the gap reflects hidden condition issues, a card that is not quite what the title suggests, or a risky listing. Compare with completed sales and ask specific questions before assuming luck.',
    },
    {
      q: 'What should I do when the card arrives?',
      a: 'Compare it promptly with the listing photos — corners, edges, surface and centering — and photograph any differences. Raise problems quickly with evidence, then sleeve and store the card properly.',
    },
  ],
  cta: {
    title: 'Bought a raw card worth grading?',
    body: 'Appaw Store runs PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Raw vs graded cards', href: '/guides/raw-vs-graded-cards/' },
  },
  relatedSlugs: ['card-condition-terms-explained', 'raw-vs-graded-cards', 'card-sleeves-and-toploaders-guide', 'how-to-spot-resealed-packs'],
};

export default guide;
