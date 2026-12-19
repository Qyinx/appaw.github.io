import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'photograph-graded-slabs-for-listings',
  title: 'How to Photograph Graded Slabs for Listings That Sell',
  badge: 'Selling',
  lead:
    'Good slab photos answer the three questions every buyer asks: is the grade label genuine and legible, what condition is the holder in, and does the card inside match the label? Diffused daylight, a straight-on front and back shot, and honest close-ups of any holder marks will do more for your sale price than any filter.',
  metaDescription:
    'How to photograph graded slabs for listings: lighting without glare, front and back shots, label close-ups, and the mistakes that make buyers scroll past.',
  published: '2026-12-13',
  updated: '2026-12-13',
  readTime: '7 min',
  heroSpecs: [
    { label: 'Lighting', value: 'Bright, diffused daylight beats flash every time' },
    { label: 'Essential shots', value: 'Front, back, label close-up, holder flaws' },
    { label: 'Angle', value: 'Straight on, filling the frame, no tilt' },
    { label: 'Golden rule', value: 'Show flaws before the buyer finds them' },
  ],
  sections: [
    {
      id: 'short-answer',
      title: 'The short answer: light, angle, honesty',
      paragraphs: [
        'A graded slab is a shiny plastic box, and shiny plastic is where most listing photos fail. Direct flash or a bare ceiling light bounces straight back into the lens, hiding the card behind a white streak. The fix costs nothing: stand near a large window on a bright day, keep the slab out of direct sun, and let soft daylight do the work.',
        'Then shoot straight on. A tilted slab looks smaller, distorts the label, and quietly suggests the seller is hiding something. Fill the frame, keep the edges parallel to the photo edges, and take the back as carefully as the front — serious buyers check the back label, the cert number and the card reverse before they bid.',
      ],
      bridge: 'With light and angle sorted, the shot list itself is short.',
      subsections: [
        {
          title: 'What good listing photos look like',
          images: [
            { src: '/images-optimized/describe/sell%202.webp', caption: 'Two PSA 10 slabs photographed straight on in even light, labels fully legible' },
            { src: '/images-optimized/describe/sell%204.webp', caption: 'A label close-up showing the GEM MT 10 grade' },
          ],
        },
      ],
    },
    {
      id: 'shot-list',
      title: 'The five shots every listing needs',
      paragraphs: [
        'Marketplaces allow plenty of photos, so use them. Five shots cover nearly every buyer question, and each one takes seconds once your setup is in place.',
      ],
      table: {
        headers: ['Shot', 'What it proves', 'Tips'],
        rows: [
          ['Front, straight on', 'Card, label and grade at a glance', 'Fill the frame; keep the slab edges parallel'],
          ['Back, straight on', 'Card reverse, back label, cert details', 'Same framing as the front for easy comparison'],
          ['Label close-up', 'Grade, cert number and label printing are legible', 'Tap to focus on the label; avoid glare across the text'],
          ['Holder flaws', 'Scratches, scuffs or cracks are disclosed', 'Angle the slab slightly so marks catch the light'],
          ['In-hand or scale shot', 'Real size and that you physically hold the slab', 'Optional, but builds trust on high-value listings'],
        ],
      },
    },
    {
      id: 'beating-glare',
      title: 'Beating glare without special equipment',
      paragraphs: [
        'Glare comes from a small, bright light source reflecting in the plastic. A window is a large, soft source, which is why window light works. If reflections persist, rotate the slab a few degrees at a time rather than tilting it dramatically, or hold a sheet of white paper or a white T-shirt opposite the window to bounce light back and even things out.',
        'Clean the holder first. Fingerprints and dust that are invisible in hand show up clearly in a bright photo, and buyers read them as carelessness. A microfibre cloth is enough; solvents are best kept away from the slab. If the holder is genuinely scratched, photograph the scratches as they are and describe them in the listing. A protector can prevent further marks once the card is sold, but it should not be used to hide existing ones in your photos.',
        'One common mistake is photographing through a protector, a sleeve or a display case. Extra plastic layers multiply reflections and soften detail. Take the slab out, photograph it bare, and mention the protector in the listing text instead.',
      ],
    },
    {
      id: 'trust-signals',
      title: 'Photos that build trust (and ones that destroy it)',
      paragraphs: [
        'Buyers of graded cards are alert to fakes and to sellers reusing other people\'s photos. A legible cert number lets them verify the slab, which is why the label close-up matters — read our guide to [identifying fake PSA slabs](/guides/identify-fake-psa-slabs/) to see what buyers are checking. Consistent backgrounds across your listings, and the same slab appearing in your other photos, quietly signal a real collection.',
        'The fastest way to lose a buyer is a stock photo, a screenshot, or a heavily filtered image with boosted colours. Holo patterns already shift with light; oversaturated photos make an honest card look suspicious. Keep colours natural, and if the card has a print line or whitening visible through the holder, let the photo show it and mention it in the description.',
        'Finally, name your files and listing title with the exact card, set and grade, so the photos match what searchers type. Good photos of the wrong keywords still do not sell.',
      ],
    },
  ],
  faq: [
    {
      q: 'Do I need a light box or camera to photograph slabs well?',
      a: 'No. A modern phone near a bright window, with the slab on a plain background and the lens wiped clean, produces listing photos as good as most light-box setups. Diffused daylight matters far more than equipment.',
    },
    {
      q: 'Should I photograph the back of the slab?',
      a: 'Yes, always. Buyers check the card reverse, the back label and the cert number, and a missing back photo is one of the most common reasons they message the seller or move on to another listing.',
    },
    {
      q: 'How do I show scratches on the holder without making them look worse?',
      a: 'Take one straight-on shot showing the slab as it normally looks, then one angled shot where the marks catch the light, and describe them plainly in the text. Honest disclosure prevents returns and disputes; hiding marks invites both.',
    },
    {
      q: 'Can I use the same photos when relisting on another marketplace?',
      a: 'Yes, provided they still show the slab accurately. Reuse is fine; what buyers distrust is photos that clearly belong to someone else or no longer match the item, so retake them if the holder picks up new marks.',
    },
  ],
  cta: {
    title: 'Protect the slab before and after the sale',
    body: 'A magnetic UV glass protector keeps the holder free of the scratches that hurt listing photos and resale value, and it presents the card cleanly on a shelf. Appaw Store protectors are sized for standard 35PT PSA and CGC slabs.',
    primary: { label: 'Slab protectors', href: '/products/psa-protectors/' },
    secondary: { label: 'Displaying graded cards', href: '/guides/display-graded-cards/' },
  },
  relatedSlugs: ['identify-fake-psa-slabs', 'display-graded-cards', 'choose-35pt-slab-protector', 'psa-vs-cgc-vs-bgs'],
};

export default guide;
