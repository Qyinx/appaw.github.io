import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'how-long-psa-grading-takes',
  title: 'How Long PSA Grading Takes and How to Plan Around It',
  badge: 'Grading Guide',
  lead:
    'The honest answer is that PSA grading takes as long as four separate waits added together: batching before your cards leave, shipping, PSA’s own processing estimate, and the return journey. Most disappointment comes from counting only the third one. This guide shows how to add the four up, and how to choose a service level around a date you actually care about.',
  metaDescription:
    'How long PSA grading really takes from Hong Kong: batching, shipping both ways, PSA turnaround estimates in business days, service levels, upcharges and planning around a deadline.',
  published: '2026-12-20',
  updated: '2026-12-20',
  readTime: '7 min',
  heroSpecs: [
    { label: 'Count four waits', value: 'Batching, shipping, grading, return' },
    { label: 'PSA estimates', value: 'Business days, not calendar days' },
    { label: 'Estimates are', value: 'A guide, not a guaranteed date' },
    { label: 'Deadline rule', value: 'Work backwards, then add buffer' },
  ],
  sections: [
    {
      id: 'four-waits',
      title: 'The four waits that make up the total',
      paragraphs: [
        'When collectors ask how long grading takes, they usually mean the number printed beside the service level. That number is only one of four waits. Before it starts, your cards may wait for a submission batch to close and for the parcel to travel; after it ends, the slabs still have to travel home and be sorted for collection.',
        'From Hong Kong, those outer waits are not trivial. A card handed in the day after a batch closes waits for the next one, and international shipping in both directions adds days that no service level can remove. Adding all four waits before you submit is the difference between a plan and a hope. What happens inside PSA during the third wait is set out in [what happens during PSA grading](/guides/what-happens-during-psa-grading/).',
      ],
      table: {
        headers: ['Wait', 'What it covers', 'How to shorten it'],
        rows: [
          ['Batching', 'Time until the submission batch closes and ships', 'Hand in before a cut-off, not after'],
          ['Outbound shipping', 'Hong Kong to PSA, including customs handling', 'Very little; it is mostly fixed'],
          ['PSA processing', 'Arrival, research, grading, sealing, quality checks', 'Choose a faster service level'],
          ['Return and collection', 'Shipping home, sorting, arranging pick-up', 'Respond promptly when contacted'],
        ],
      },
    },
    {
      id: 'business-days',
      title: 'Business days, estimates and moving queues',
      paragraphs: [
        'PSA turnaround figures are estimates expressed in business days, and they describe PSA’s processing once an order is in the system — not the calendar time from the day you hand your cards over. Weekends, public holidays and the shipping legs sit outside the number, so a modest business-day estimate can still mean a long stretch on the calendar.',
        'Estimates also move. Submission volume rises and falls with new releases and market heat, and PSA adjusts service levels and estimates in response; tiers have been paused, repriced and reopened before. Treat the estimate at submission as the best available guide, check the current figure before you commit, and do not promise a buyer or a gift recipient a date built on it.',
      ],
    },
    {
      id: 'choosing-service-level',
      title: 'Choosing a service level: speed, value cover, cost',
      paragraphs: [
        'Service levels trade three things against each other: speed, the maximum declared value the tier covers, and the fee. The cheapest tiers suit lower-value cards you are in no hurry for; faster tiers cost more per card and are the only sensible route when a date matters. Choosing purely on fee, then spending the wait anxious, is rarely the saving it looked like.',
        'Value cover deserves equal attention. If a card grades well above the tier it was submitted under, PSA may bill the difference — the upcharge. Declaring honestly and choosing a tier that covers the likely graded value keeps the final bill predictable. Whether the card justifies any tier at all is the prior question, covered in [which cards are worth PSA grading](/guides/which-cards-worth-psa-grading/). Current Appaw service levels, fees and estimated turnarounds are listed on the [PSA grading submission page](/business/psa-grading/), and those figures, not this guide, are the ones to plan with.',
      ],
    },
    {
      id: 'planning-around-date',
      title: 'Planning around a date that matters',
      paragraphs: [
        'For a birthday, a card show, a sale or a set-completion deadline, work backwards. Start from the date, subtract return shipping and collection, subtract PSA’s processing estimate converted to calendar time, subtract outbound shipping and batching — then add buffer, because every one of those numbers can slip. The date that calculation gives you is your real hand-in deadline.',
        'If the calculation says you have already missed it, believe it. Submitting anyway and hoping the queue is kind usually ends with the slab arriving just after the occasion. In that case, buying the card already graded, or giving the raw card with the submission arranged, is the calmer option — the trade-off set out in [raw vs graded cards](/guides/raw-vs-graded-cards/).',
      ],
    },
    {
      id: 'while-you-wait',
      title: 'While you wait: tracking without refreshing',
      paragraphs: [
        'Orders move through recognisable stages — arrived, research and identification, grading, quality checks, complete — and long quiet stretches inside one stage are normal, especially on value tiers. A stage not changing for weeks is not, by itself, evidence that anything is wrong.',
        'The useful habits are administrative: keep your submission list and photographs of the cards, note the batch and service level, and respond quickly if you are contacted about identification queries or an upcharge, since an unanswered query is one of the few delays entirely in your control. Then let the process run; checking daily does not move a queue.',
      ],
    },
  ],
  faq: [
    {
      q: 'How long does PSA grading take in total from Hong Kong?',
      a: 'Longer than the service-level estimate alone. Add batching before departure, shipping both ways, and collection time to PSA’s processing estimate, and convert business days to calendar days. Current estimates by service level are listed on the submission page; check them before you submit, as they change.',
    },
    {
      q: 'Are PSA turnaround times guaranteed?',
      a: 'No. They are estimates in business days for PSA’s processing stage, and actual times vary with submission volume. Shipping, batching and holidays sit outside the estimate, so plan with buffer around any date that matters.',
    },
    {
      q: 'Does a faster service level always get my card back sooner?',
      a: 'It shortens PSA’s processing stage, which is the part the tier controls. Batching cut-offs and international shipping still apply, so hand in before a batch closes if the date matters, rather than relying on the tier alone.',
    },
    {
      q: 'What can delay my order once it is at PSA?',
      a: 'Identification queries, cards that need extra research, quality-check corrections, and upcharge approval can all add time. Responding promptly to any query about your submission removes the delay most within your control.',
    },
  ],
  cta: {
    title: 'Submitting from Hong Kong?',
    body: 'Appaw Store runs PSA grading submission with face-to-face intake at POKU in Causeway Bay, including a preliminary check of centering, corners and surface before your cards are batched. POKU handles the venue and collects payment; Appaw handles the submission and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Hong Kong TCG grading guide', href: '/guides/hong-kong-tcg-grading-guide/' },
  },
  relatedSlugs: ['what-happens-during-psa-grading', 'which-cards-worth-psa-grading', 'raw-vs-graded-cards', 'how-to-pack-cards-for-grading'],
};

export default guide;
