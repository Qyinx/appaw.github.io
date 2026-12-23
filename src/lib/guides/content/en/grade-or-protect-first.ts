import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'grade-or-protect-first',
  title: 'From Raw Card to Protected Slab: Grading Then Outer Case',
  badge: 'Workflow',
  lead:
    'As a rough guide, a raw card begins to justify a PSA fee at around $25 or more, with a PSA 10 selling for two to four times that figure; the firmer test is whether even a PSA 9 would cover the raw price plus the full submission cost at current fees (Appaw tiers start at HKD 350). Protection is a separate step that starts the day the slab lands, because a raw card does not fit a 35PT outer case. "Grade or protect first" is a false fork: the two happen at different moments on the same path.',
  metaDescription:
    'Grade or protect first? Neither. Raw cards need $25+ value and 2-4x PSA 10 upside to justify grading fees; finished slabs need a 35PT outer case. Full workflow.',
  published: '2026-06-07',
  updated: '2026-12-21',
  readTime: '9 min',
  heroImage: '/images/background/grade-or-protect-first.png',
  heroSpecs: [
    { label: 'Submit threshold', value: 'Raw $25+, 2–4× slab premium' },
    { label: 'Phase 1', value: 'With a raw card, decide whether the PSA fee is worth paying' },
    { label: 'Phase 2', value: 'Once the slab is in hand, fit an outer protector' },
    { label: 'Full path', value: 'Evaluate the raw card, submit for grading, then fit an outer case' },
  ],
  sections: [
    {
      id: 'why-both-matter',
      title: 'Grading and protection are not either/or',
      paragraphs: [
        'Search queries such as "grade or protect first" sound like a choice between two routes. In practice there is no conflict: with a raw card, you decide whether the PSA fee is worth paying, and once a slab returns or you buy graded, the next step is an outer case. The same card never faces both choices at once.',
        'A common oversight is to skip protection after a slab returns, or to merge two separate questions into one. Path A starts with a raw card you submit for grading; Path B starts with a finished slab you buy. Both paths merge at the same point: outer-case protection.',
      ],
      bridge: 'Path A comes first, and its deciding factor is economics: does the grading fee buy more value than it costs?',
    },
    {
      id: 'when-to-submit-raw',
      title: 'Path A: when raw submission pays the PSA fee',
      paragraphs: [
        'Submitting a raw card is a judgement on upside, and not every card justifies the fee. A poorly judged submission can waste money, or return a grade that makes resale harder.',
        'Good candidates share three traits: the condition looks Gem Mint-capable, the raw market value is $25 or more, and the expected PSA 10 resale is at least two to four times the raw price. Sought-after rookie sports cards and scarce TCG cards such as Pokémon or MTG, where high grades sell readily, fit this profile, and eBay Authenticity Guarantee or PSA promotional windows can reduce the risk further.',
        'It is usually wiser not to submit when the raw value sits under $20 to $25 and fees would absorb the potential gain, when visible corner wear or surface scratches will likely cap the grade at PSA 8 or below, when a PSA backlog or service pause makes the timing poor, or when the card is intended purely as a long-term personal holding, with no intention to sell.',
        'For a fuller, principles-based check of whether this card itself is worth submitting, using up-to-date sold comps and condition rather than a frozen threshold, see [which cards are worth submitting to PSA](/guides/which-cards-worth-psa-grading/). This page explains that grading and adding an outer protector are sequential steps, not either/or.',
        'Before submitting, it is worth screening the card yourself: centering can be measured with our free [Card Centering Tool](/tools/card-centering/) against the [PSA 10 centering requirements](/guides/psa-10-centering-requirements/), and the card should be sleeved for transport so it does not pick up scratches on the way. Tier selection, declared value and paperwork can be handled with Appaw on site, rather than prepared in advance. Hong Kong collectors are welcome to walk in and complete intake at partner venue [POKU](/business/psa-grading/) in Causeway Bay: POKU handles the venue and collects payment, while Appaw Store completes intake and a preliminary inspection before confirming the PSA tier. That inspection is a reference only; PSA sets the final grade.',
      ],
      specs: [
        { label: 'PSA 10 front (2025+)', value: '55/45 or better' },
        { label: 'PSA 10 back', value: '75/25 or better' },
        { label: 'Economics', value: 'Raw $25+, 2–4× premium to justify' },
        { label: 'Initial screening', value: 'Centering, surface condition and corner completeness' },
      ],
      formula: {
        eyebrow: 'Submit or skip',
        result: 'Expected Value (EV)',
        terms: [
          { text: 'PSA 10 value × gem probability', hint: 'Based on recent sold prices' },
          { op: '+', text: 'PSA 9 value × (1 − probability)', hint: 'The realistic fallback' },
          { op: '−', text: 'Grading fee + shipping', hint: 'Paid either way' },
        ],
      },
      bridge: 'Once the slab returns, attention turns to phase two: protecting the slab and its label.',
    },
    {
      id: 'when-to-protect-graded',
      title: 'Paths A and B meet: protection once the slab is in hand',
      paragraphs: [
        'A slab seals the card, but it does not make the plastic invincible. Scratches, haze, and cracks on the holder still hurt display value and buyer confidence, so an outer case helps protect the presentation of the grade you paid for.',
        'When a graded slab arrives or you buy graded, we recommend verifying the cert on [psacard.com/cert](https://www.psacard.com/cert), then fitting a [magnetic graded slab protector](/products/psa-protectors/). The 35PT rigid case with a metal frame fits PSA/CGC holders and offers firmer scratch and crush resistance than soft slab sleeves, while the UV-rated front panel slows label and surface fade.',
        'High-value PSA 10s and other important cards are also best kept in cool, dry, stable storage. For shipping, card shows or long-term holding, layered packing and insurance are advisable.',
        'If the holder shows light wear, consider a [PSA reholder](/guides/psa-reholder-guide/). If you believe the grade itself was too low, weigh the [regrade strategy](/guides/psa-review-vs-crack/) before paying new fees.',
        'Bare-hand contact is best kept to a minimum, slabs kept out of direct sun and away from heat spikes and humidity swings, and holders inspected regularly. The grading company\'s plastic is made for sealing and display, rather than backpack travel or repeated handling at meet-ups; see the [UV storage guide](/guides/uv-protection-graded-cards/) and the [35PT case fit guide](/guides/choose-35pt-slab-protector/) for details.',
      ],
      specs: [
        { label: 'Protect when', value: 'Displaying, travelling, trading, or shipping the slab' },
        { label: 'High-value cards', value: 'Magnetic case + stable storage' },
        { label: 'Outer case target', value: 'Standard 35PT PSA / CGC' },
      ],
    },
    {
      id: 'workflow-paths',
      title: 'Two paths, one destination',
      paragraphs: [
        'The step-by-step comparison below is a workflow, not a strategy fork. Both paths end with a verified cert inside a protected slab.',
      ],
      table: {
        headers: ['Step', 'Path A: own raw', 'Path B: buy graded'],
        rows: [
          ['1', 'Measure centering; check economics at $25 or more', 'Compare seller photographs with the cert record'],
          ['2', 'Submit if the economics work; await return', '(no submission step)'],
          ['3', 'Slab arrives; verify cert', 'Verify cert on delivery'],
          ['4', 'Fit outer protector', 'Fit outer protector'],
          ['5', 'Display, trade, or store', 'Display, trade, or store'],
        ],
      },
    },
    {
      id: 'practical-advice',
      title: 'Practical checklist',
      paragraphs: [
        'Path A runs in a fixed order. Centering is measured first, followed by inspection of the surface and corners under a loupe. Submission follows only where the economics work; when the slab returns, the cert is verified on [psacard.com/cert](https://www.psacard.com/cert), an [outer protector](/products/psa-protectors/) fitted, and only then is the card displayed, traded or shipped.',
        'Path B is shorter. Seller photographs are compared with the PSA cert database before payment, the outer case fitted on delivery day, and the purchase price and cert number recorded for your records.',
        'High-value cards merit the expected-value calculation from Path A before any fee is paid. Hong Kong collectors are welcome to drop off and collect at partner venue [POKU](/business/psa-grading/) (Causeway Bay, 522 Jaffe Road, 1/F): POKU handles the venue and collects payment, while Appaw Store runs intake, the preliminary inspection, PSA grading submission, and follow-up. That inspection is a reference only; PSA sets the final grade. Returned slabs are held by Appaw Store, and the fourteen-day pickup window starts when the WhatsApp or email notice is issued. For fees, policies, and queue times, [PSA\'s site](https://www.psacard.com) and the Appaw pricing table are the authoritative sources.',
        'New collectors are encouraged to practise with lower- to mid-value cards before submitting or protecting their most valued pieces.',
      ],
    },
    {
      id: 'bottom-line',
      title: 'Two paths, same endpoint',
      paragraphs: [
        'Both paths end with a verified cert inside a protected slab. The only difference is whether you paid the grading fees yourself or bought the finished label from someone else.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do grading and outer-case protection relate?',
      a: 'They are sequential steps, not either/or. Submit a raw card when condition and economics justify the fee, then fit outer protection once it returns or when you buy graded.',
    },
    {
      q: 'When is raw submission worth the PSA fee?',
      a: 'As a rough guide, when the raw value is around $25 or more and a PSA 10 could sell for two to four times that, with gem-capable centering and surface. Please also check that a PSA 9 would cover the raw price plus the full cost at current fees, rather than relying on a fixed threshold.',
    },
    {
      q: 'Do I need an outer case if the card is already slabbed?',
      a: 'Yes, for display, travel and resale. The plastic of the grading company\'s holder can scratch and fade, and an outer UV case helps shield the label.',
    },
    {
      q: 'What if my slab comes back scratched or hazy?',
      a: 'Light holder wear does not require a new grade. A PSA reholder swaps the case and label while keeping the grade and cert number, and an outer protector helps prevent the wear recurring.',
    },
  ],
  midCta: {
    afterSectionId: 'when-to-submit-raw',
    title: 'Raw card in hand? Centering first, then submission',
    body: 'Margins can be screened with the free tool before grading fees are paid. Hong Kong collectors are welcome to walk in and complete intake at POKU: POKU handles the venue and collects payment, while Appaw Store runs PSA grading submission and follow-up. If the slab is already back, the next step is the outer case.',
    primary: { label: 'Free centering calculator', href: '/tools/card-centering/' },
    secondary: { label: 'View the graded card protector', href: '/products/psa-protectors/' },
  },
  cta: {
    title: 'Slab in hand? The outer case comes next',
    body: 'An outer case can be fitted to slabs you already own or have just collected. Raw cards can be screened with the free centering tool before grading fees are paid. Hong Kong collectors who wish to submit for grading are welcome to walk in and complete intake face to face at POKU during published hours; no appointment is needed. POKU handles the venue and collects payment, while Appaw Store runs PSA grading submission and follow-up. The preliminary inspection on arrival is a reference only; PSA sets the final grade.',
    primary: { label: 'View the graded card protector', href: '/products/psa-protectors/' },
    secondary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
  },
  relatedSlugs: [
    'which-cards-worth-psa-grading',
    'psa-10-centering-requirements',
    'choose-35pt-slab-protector',
    'uv-protection-graded-cards',
    'psa-reholder-guide',
  ],
  sources: [
    {
      label: 'PSA, Grading Standards (Gem Mint centering and condition)',
      href: 'https://www.psacard.com/gradingstandards',
    },
    {
      label: 'PSA, How to Submit and Pack Cards',
      href: 'https://www.psacard.com/info/shipguide',
    },
    {
      label: 'PSA, Cert Verification and Registry',
      href: 'https://www.psacard.com/cert',
    },
    {
      label: 'CGC Cards, Trading Card Grading Overview',
      href: 'https://www.cgccards.com/card-grading/trading-card-grading/',
    },
  ],
};

export default guide;
