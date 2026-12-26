import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'cross-grading-between-companies',
  title: 'Cross-Grading: Moving a Slab Between Grading Companies',
  badge: 'Collector Guide',
  lead:
    'Cross-grading means taking a card already graded by one company and submitting it to another — either still sealed in its holder, where the receiving company offers a crossover service, or cracked out and sent as a raw card. It can make sense for liquidity or consistency, but the grade is never guaranteed to travel with the card, and the costs and risks are real. The decision should be made on evidence, not on the hope that one company’s 10 is simply another’s.',
  metaDescription:
    'Cross-grading explained: crossover in the holder versus crack and resubmit, why grades may change or drop, fees, turnaround and damage risks, and a decision framework based on sold prices.',
  published: '2026-12-26',
  updated: '2026-12-26',
  readTime: '6 min',
  heroSpecs: [
    { label: 'Crossover', value: 'Submitted sealed, minimum grade may apply' },
    { label: 'Crack & resubmit', value: 'Sent raw, no floor under the result' },
    { label: 'Main risk', value: 'The new grade may be lower, or not cross' },
    { label: 'Decide on', value: 'Sold prices, total cost, downside case' },
  ],
  sections: [
    {
      id: 'two-routes',
      title: 'The two routes: crossover or crack and resubmit',
      paragraphs: [
        'In a crossover, the card travels in its existing holder. Where a company offers this service, you typically state a minimum grade you will accept; the company assesses the card in the holder and only removes and re-encapsulates it if, in its judgement, it meets that minimum. If it does not, the card comes back in its original holder and the original grade survives. That floor is the route’s great virtue — but availability, which companies’ holders are accepted, minimum-grade options and fees are set by each company and change over time, so the current official service page is the only reliable reference.',
        'Crack and resubmit removes the floor. You open the holder yourself, or have it opened, and submit the card as a raw card for a fresh assessment. The previous grade ceases to exist the moment the holder is opened, whatever happens next. Collectors choose this route when no crossover is offered, when they believe the card was undergraded and want it judged without the old label in view, or when the receiving company’s standards suit the card better. The comparison with staying inside one company’s system is explored in [PSA review vs crack and resubmit](/guides/psa-review-vs-crack/); across companies, every consideration there applies with the volume turned up.',
      ],
    },
    {
      id: 'why-grades-change',
      title: 'Why the grade may not travel with the card',
      paragraphs: [
        'Grading companies do not share one ruler. Centering tolerances, how surface flaws are weighed, whether subgrades are published, and how qualifiers or autographs are handled all differ, as [PSA vs CGC vs BGS](/guides/psa-vs-cgc-vs-bgs/) sets out. A card that earned its grade under one set of priorities may present differently under another: strong centering cannot rescue a surface the second company weights heavily, and a flaw one company flagged with a qualifier may simply cap the grade at the other. Add ordinary grading variance — the same card can be assessed slightly differently on different days — and a drop of a grade, or a refusal to cross at your minimum, is a normal outcome to budget for, not a freak event.',
        'There are also outcomes below the numeric scale. A card may come back as authentic only, or with alteration noted, if the receiving company sees something the first did not, or judges it by a stricter policy. That possibility is uncomfortable precisely because the card was previously graded without such a note, but a prior label is not a promise binding on another company. The common misconception is that cross-grading is an exchange of equals — same card, same number, different holder. In reality it is a new grading decision, made by different people against different standards, and it should be priced and planned as one.',
      ],
      table: {
        headers: ['Consideration', 'Crossover (sealed)', 'Crack & resubmit (raw)'],
        rows: [
          ['Downside floor', 'Original grade survives if it does not cross', 'None — the old grade is gone once opened'],
          ['Assessment', 'Judged through the holder first', 'Judged as a raw card, no old label in view'],
          ['Damage risk', 'Handling and shipping only', 'Opening the holder adds a real risk'],
          ['Availability', 'Only where the company offers it, on its terms', 'Any company that accepts the card raw'],
          ['Best suited to', 'Protecting a grade you would not risk', 'A considered view that the card was undergraded'],
        ],
      },
    },
    {
      id: 'costs-and-risks',
      title: 'Fees, time and the risks in between',
      paragraphs: [
        'Count the whole cost, not the headline fee. Cross-grading usually means a grading fee at the receiving company, shipping in both directions, insurance appropriate to the card’s value, and possibly a declared-value adjustment if the card’s worth crosses a service threshold. Fees and turnaround estimates are set by each company and change, so check the current official figures rather than relying on a forum post or an old invoice; from Hong Kong, international transit sits on top of the grading queue, as [how long PSA grading takes](/guides/how-long-psa-grading-takes/) explains for that route. While the card is away it cannot be sold, displayed or enjoyed, which is a cost of its own if timing matters.',
        'Physical risk deserves equal billing. Opening a holder carelessly can nick an edge, crease a corner or mark a surface, and a card that survives opening still faces two journeys in the post. Photograph the slab and label, record the cert number, and keep those records whatever the outcome — they are your evidence of what the card was, and they keep population figures honest when an old cert is retired. If the card is valuable enough that a one-grade drop or a shipping loss would genuinely hurt, that fact belongs in the decision, not in a footnote after it.',
      ],
    },
    {
      id: 'decision-framework',
      title: 'A calm framework for deciding',
      paragraphs: [
        'Start with the reason. Liquidity — the receiving company’s slabs sell more readily for this card — set uniformity, and a reasoned belief that the card was undergraded are legitimate motives; boredom and a single optimistic listing are not. Then gather evidence from sold prices, not asking prices: what does this card actually achieve in its current holder and grade, in the target holder at the same grade, and in the target holder one grade lower? That third figure is the downside case, and the move should still make sense, or at least remain acceptable, if it happens. An illustration: if the target slab at the same grade sells for modestly more, but one grade lower sells for materially less than today’s slab, the expected gain is small and the risk is not — the arithmetic, not the hope, should decide.',
        'Finally, choose the route that matches your risk. If the current grade is worth protecting, a crossover with a sensible minimum — where offered — keeps the floor under you. If you crack, do it because the evidence supports a fresh assessment, pack the raw card properly, and accept the result as a new decision rather than a broken promise. And if the numbers do not clear the bar, keeping the slab as it is remains a perfectly good outcome: a graded card in the “wrong” holder is still a graded card, which is more than a cracked card with a lower grade can say.',
      ],
    },
  ],
  faq: [
    {
      q: 'Will another company give my card the same grade?',
      a: 'There is no guarantee. Standards, tolerances and priorities differ between companies, and ordinary grading variance applies as well. Plan for the possibility of a lower grade, or of the card not crossing at your chosen minimum, before you submit.',
    },
    {
      q: 'What is the difference between crossover and crack and resubmit?',
      a: 'A crossover is submitted still sealed in its holder, usually with a minimum grade you will accept, so the original grade survives if it does not cross. Crack and resubmit means opening the holder and submitting the card raw, with no floor under the new result.',
    },
    {
      q: 'Does every grading company offer crossover?',
      a: 'Not necessarily, and terms differ: which holders are accepted, minimum-grade options, fees and turnaround are set by each company and change over time. Check the receiving company’s current official service page before planning around it.',
    },
    {
      q: 'When is cross-grading worth it?',
      a: 'When sold prices show a real advantage in the target holder, the total cost including shipping and insurance is justified, and the outcome one grade lower would still be acceptable. If the gain depends on everything going right, keeping the current slab is usually the wiser course.',
    },
  ],
  cta: {
    title: 'Sending a raw card to PSA from Hong Kong?',
    body: 'Cross-grading is a fresh grading decision, and it deserves the same careful preparation as any submission. For cards going forward to PSA in Hong Kong, Appaw Store accepts submissions face to face at POKU in Causeway Bay. POKU handles the venue and collects payment; Appaw handles the service and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'PSA vs CGC vs BGS', href: '/guides/psa-vs-cgc-vs-bgs/' },
  },
  relatedSlugs: ['psa-vs-cgc-vs-bgs', 'psa-review-vs-crack', 'how-long-psa-grading-takes', 'psa-grading-standards'],
};

export default guide;
