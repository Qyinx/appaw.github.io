import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'surface-scratches-on-slabs',
  title: 'Surface Scratches on Slabs: What Can and Cannot Be Fixed',
  badge: 'Collector Guide',
  lead:
    'A scratch across a slab looks alarming, but the first question is where it actually sits: on the outer protector, on the grading company case, or on the card itself. Each has a different answer, and treating them the same leads to polishing products, cracked cases and money spent in the wrong place. This guide separates the three and sets out honest options for each.',
  metaDescription:
    'Surface scratches on graded slabs explained: protector scratches, case scratches and card surface marks, what polishing can do, and when reholdering is the real fix.',
  published: '2026-12-23',
  updated: '2026-12-23',
  readTime: '6 min',
  heroSpecs: [
    { label: 'First check', value: 'Protector, case, or card?' },
    { label: 'Light case marks', value: 'Often polishable, with care' },
    { label: 'Deep scratches', value: 'Reholder, do not grind' },
    { label: 'Card surface', value: 'Sealed in — part of the grade' },
  ],
  sections: [
    {
      id: 'where-is-it',
      title: 'Step one: work out which layer is scratched',
      paragraphs: [
        'Hold the slab under angled light and tilt it slowly. Scratches on an outer protector sit furthest from the card and move with the protector if you slide it; take the protector off and the mark goes with it. Scratches on the grading company case stay put and catch light at the case surface, while marks on the card itself sit behind the case plastic and do not change as you tilt — they are part of what was graded.',
        'This distinction decides everything that follows. A protector scratch is a consumable doing its job. A case scratch is cosmetic damage to the holder. A card surface mark was already judged when the grade was assigned, and no amount of case work changes it. The condition vocabulary in [card condition terms explained](/guides/card-condition-terms-explained/) helps when describing any of these honestly to a buyer.',
      ],
    },
    {
      id: 'protector-and-case',
      title: 'Protector and case scratches: the realistic fixes',
      paragraphs: [
        'If the scratch is on a removable protector, the fix is simply replacing the protector — that is what it is for. This is also the argument for keeping slabs in protectors during handling, storage and photography: the protector takes the wear that would otherwise reach the case. Our guide to [displaying slabs at home safely](/guides/displaying-slabs-at-home-safely/) covers the handling habits that prevent most case wear in the first place.',
        'Light scuffs on the case itself can sometimes be reduced with plastic polishing compounds made for clear acrylic, worked gently by hand. Be honest about the limits: polishing removes a tiny amount of material, deep scratches will not disappear, and overworking one spot can leave a visible haze or distortion that looks worse than the original mark. Test on an inconspicuous corner first, keep compound away from the label area and case seams, and stop if the surface starts to cloud.',
      ],
      table: {
        headers: ['Where the scratch is', 'Realistic fix', 'Watch out for'],
        rows: [
          ['Outer protector', 'Replace the protector', 'Nothing — it did its job'],
          ['Case, light scuffs', 'Gentle acrylic polish, by hand', 'Haze from over-polishing'],
          ['Case, deep scratches or cracks', 'Reholder with the grading company', 'Cost and turnaround vs value'],
          ['Card surface', 'None — sealed and already graded', 'Do not crack the case to chase it'],
        ],
      },
    },
    {
      id: 'reholder',
      title: 'When reholdering is the honest answer',
      paragraphs: [
        'Deep scratches, cracks, or a case that has gone cloudy will not polish back to clear. The proper fix is reholdering: the grading company places the card in a fresh case, normally keeping the same grade and certification, provided the case has not been tampered with and the card is undamaged. Fees and turnaround vary by company and change over time, so check the current terms before deciding; [the PSA reholder guide](/guides/psa-reholder-guide/) explains how the process works and when it is worth it.',
        'Weigh the maths before sending anything. On a modest-value slab, reholder fees plus shipping both ways can exceed the cosmetic benefit, especially if you are keeping the card rather than selling it. On a high-value slab heading to market, a clean case photographs better and removes a negotiation point — the photography side is covered in [how to photograph graded slabs for listings](/guides/photograph-graded-slabs-for-listings/).',
      ],
    },
    {
      id: 'what-not-to-do',
      title: 'What not to do',
      paragraphs: [
        'Do not crack a slab open to clean or polish the card surface. The grade, the certification and the tamper evidence are gone the moment the case opens, and a raw card with surface marks is worth less than the same card sealed with them. Household abrasives, toothpaste and powered buffers are also poor ideas on case plastic: they trade one scratch for a field of fine haze.',
        'Finally, disclose case condition when selling. A scratched case does not change the grade, but buyers price what they can see, and a clear photograph plus one honest line in the listing prevents disputes. Cosmetic honesty costs nothing and protects your seller reputation, which is worth more than any single slab.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can scratches on a graded slab be polished out?',
      a: 'Light scuffs on the case plastic can sometimes be reduced with acrylic polishing compound worked gently by hand. Deep scratches will not disappear, and over-polishing leaves haze. Scratches on a removable protector are fixed by replacing the protector.',
    },
    {
      q: 'Does a scratched case affect the grade?',
      a: 'No. The grade describes the card, judged before sealing. Case scratches are cosmetic, but they affect photographs and buyer confidence, so disclose them when selling and consider a protector to prevent further wear.',
    },
    {
      q: 'When is reholdering worth it for a scratched slab?',
      a: 'When scratches are deep, the case is cracked or cloudy, and the card value justifies fees plus shipping both ways. For modest-value slabs you are keeping, living with the mark or adding a protector is usually the sensible call.',
    },
    {
      q: 'How do I stop slabs getting scratched?',
      a: 'Keep them in fitted protectors, handle by the edges, avoid stacking cases directly against each other, and use a soft surface when photographing or sorting. Most case wear comes from storage friction, not single accidents.',
    },
  ],
  cta: {
    title: 'Protect the case before it needs fixing',
    body: 'Appaw Store UV glass protectors take the scratches, fingerprints and shelf wear that would otherwise reach your graded slabs, with face-to-face pickup at POKU in Causeway Bay. POKU handles the venue and collects payment; Appaw handles the product and follow-up.',
    primary: { label: 'Slab protectors', href: '/products/psa-protectors/' },
    secondary: { label: 'PSA reholder guide', href: '/guides/psa-reholder-guide/' },
  },
  relatedSlugs: ['psa-reholder-guide', 'displaying-slabs-at-home-safely', 'photograph-graded-slabs-for-listings', 'card-condition-terms-explained'],
};

export default guide;
