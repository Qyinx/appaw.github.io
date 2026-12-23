import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'uv-protection-graded-cards',
  title: 'Why Graded Cards Need UV Protection',
  badge: 'Preservation',
  lead:
    'A factory slab seals the card, but the clear acrylic does not stop ultraviolet. In Hong Kong, indoor relative humidity often sits at 70–80%. Two summers of window sun on that mix can dull a holo, a chrome layer, or a label enough for the eye to notice.',
  metaDescription:
    'A PSA slab seals the card, but clear acrylic still lets UV through. Two Hong Kong summers of sun and 70-80% humidity can visibly dull holos, chrome, and labels.',
  published: '2026-06-07',
  updated: '2026-10-20',
  readTime: '7 min',
  heroImage: '/images/background/uv-protection-graded-cards.png',
  heroSpecs: [
    { label: 'HK indoor RH (avg.)', value: 'Often 70–80% indoors across much of the year' },
    { label: 'UV-filter protector', value: 'More than 95% blockage below 400 nm' },
    { label: 'Ideal storage RH', value: 'Hold a dry cabinet near 45–55% relative humidity' },
    { label: 'Grader inner case', value: 'Little useful blockage of ultraviolet above about 345 nm' },
  ],
  sections: [
    {
      id: 'why-uv-matters',
      title: 'A sealed slab and ultraviolet light',
      paragraphs: [
        'PSA and CGC cases use clear plastic that passes most visible light. That is good for display but it does not stop ultraviolet. UV in the 300–400 nm band breaks down inks and foil layers on Pokémon holos, sports chrome, and vintage borders inside the slab.',
        'Damage is cumulative. A slab on a shelf near a south-facing window can show colour shift before you notice edge wear on the outer case. Display-grade acrylic or glass rated above 95% below 400 nm cuts exposure sharply compared with off-the-shelf clear acrylic.',
        'Picture framing standards often cite 97% UV blockage between 300 and 380 nm (Tru Vue / PPFA). That is the museum framing benchmark. Appaw display glass targets >95% below 400 nm, which covers the same fading band for holos and chrome without overclaiming.',
      ],
      specs: [
        { label: 'Risk band', value: '300–400 nm (UVA / near-UV)' },
        { label: 'Outer-case target', value: '>95% below 400 nm' },
        { label: 'Plain acrylic UVA', value: 'Blocks little above ~345 nm' },
      ],
      bridge: 'Ultraviolet light is one consideration; in Hong Kong, humidity is another.',
    },
    {
      id: 'case-vs-room',
      title: 'Case glass vs room lighting',
      paragraphs: [
        'Putting a slab inside a UV-rated outer case adds a second filter. The outer panel receives the exposure first, so the inner grader label and card face see less radiation. That matters when you rotate slabs on a desk or at a show table under mixed LED and daylight.',
        'LED room lights emit less UV than direct sun, but they still push heat. We recommend keeping slabs out of continuous direct sun even inside a rated case, as no plastic blocks 100% indefinitely under daily exposure on the same spot.',
      ],
    },
    {
      id: 'humidity-hk',
      title: 'Humidity in Hong Kong and coastal climates',
      paragraphs: [
        'A grader case seals the card but is not a humidity vault. Over years, moisture still migrates through the holder. Hong Kong averages roughly 70–80% relative humidity indoors for much of the year. Above 60% RH, slabs stored on open shelves can show label fog or inner surface ripple on holos.',
        'Collectors in humid cities often run electronic dry cabinets at 45–55% RH for their slab stacks. That range keeps paper stable without drying it so much that corners curl the other way. Stability matters more than a single exact figure: swings from 40% to 75% in a week are harder on paper than holding 52% steady.',
        'Silica gel in a closed box helps for a few slabs, but it needs recharging. For a growing collection of graded slabs, a small dry cabinet (20–40 L for dozens of slabs) is the usual upgrade path.',
      ],
      specs: [
        { label: 'Ideal RH', value: '45–55%' },
        { label: 'Risk threshold', value: '> 60% sustained' },
        { label: 'Temp. comfort band', value: '16–25 °C' },
      ],
    },
    {
      id: 'daily-habits',
      title: 'Daily habits that help',
      paragraphs: [
        'We recommend storing slabs upright on a padded shelf, rather than stacking them flat ten high, as weight and humidity can stress lower cases.',
        'Please wipe outer cases with a microfibre cloth rather than paper towels, which can micro-scratch acrylic.',
        'If you ship slabs, we recommend wrapping the outer protector in bubble wrap and using a rigid mailer. UV and humidity control do not matter if the package arrives with a cracked inner case.',
      ],
    },
  ],
  faq: [
    {
      q: 'Does a PSA slab block UV from fading the card inside?',
      a: 'No. Grader cases pass most visible light and little UV protection above ~345 nm. Cumulative sun exposure still dulls holos and chrome.',
    },
    {
      q: 'What UV rating should a display case target?',
      a: 'Above 95% blockage below 400 nm. Museum framing often cites 97% between 300–380 nm as a reference benchmark.',
    },
    {
      q: 'What humidity should HK collectors target for slabs?',
      a: '45–55% RH in a dry cabinet is common. Hong Kong indoor RH often runs 70–80%, which risks label fog over time.',
    },
  ],
  midCta: {
    afterSectionId: 'why-uv-matters',
    title: 'Displaying by a window: UV glass above 95%',
    body: 'The outer case filters ultraviolet first, so the inner label and holo receive less radiation. Collectors who still hold raw cards can walk in and complete intake at [POKU](/business/psa-grading/): POKU handles the venue and collects payment, while Appaw Store runs PSA grading submission and follow-up.',
    primary: { label: 'View UV glass protector', href: '/products/psa-protectors/' },
    secondary: { label: 'Display graded cards', href: '/guides/display-graded-cards/' },
  },
  cta: {
    title: 'Display without sun damage',
    body: 'The graded slab UV glass protector blocks more than 95% of ultraviolet below 400 nm and fits standard 35PT PSA and CGC holders. Once a slab is collected at POKU after PSA returns it, we recommend fitting the outer case before display. Collectors who still hold raw cards walk in and complete intake face to face at POKU during published hours; no appointment is needed. POKU handles the venue and collects payment, while Appaw Store runs PSA grading submission and follow-up. If any problem arises within fourteen days after you receive the protector, you may return it; return shipping is paid by the buyer.',
    primary: { label: 'View UV glass protector', href: '/products/psa-protectors/' },
    secondary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
  },
  relatedSlugs: ['choose-35pt-slab-protector', 'grade-or-protect-first', 'display-graded-cards'],
  sources: [
    {
      label: 'Tru Vue FAQ, PPFA 97% UV standard (300–380 nm)',
      href: 'https://tru-vue.com/frequently-asked-questions/',
    },
    {
      label: 'ACRYLITE Gallery UV filtering (OP3)',
      href: 'https://www.acrylite.co/products/brands/acrylite-gallery/uv-filtering',
    },
    {
      label: 'ACRYLITE extruded light transmission, plain vs OP3',
      href: 'https://www.acrylite.co/files/content/acrylite.co/00-global/documents/technical-product-briefs/ACRYLITE-Extruded-Light-Transmission-Reflectance-Information.pdf',
    },
  ],
};

export default guide;
