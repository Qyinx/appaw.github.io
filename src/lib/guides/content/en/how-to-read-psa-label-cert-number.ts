import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'how-to-read-psa-label-cert-number',
  title: 'How to Read a PSA Label and Cert Number',
  badge: 'Collector Guide',
  lead:
    'Every PSA label answers four questions at a glance: which card this is, what grade it received, whether a qualifier applies, and which certificate number ties that exact slab to PSA’s records. Reading those fields in order — and checking the cert number against PSA’s official verification — takes a minute, and it is the simplest protection against buying a misdescribed or mismatched slab.',
  metaDescription:
    'How to read a PSA label: card identification lines, grade and descriptor, qualifiers such as OC and PD, the cert number, and how to verify a slab on PSA’s official cert lookup before buying.',
  published: '2026-12-26',
  updated: '2026-12-26',
  readTime: '6 min',
  heroSpecs: [
    { label: 'Top lines', value: 'Year, set, card number and subject' },
    { label: 'Grade', value: 'Descriptor plus number, e.g. GEM MT 10' },
    { label: 'Qualifier', value: 'A code such as OC, ST or PD, if present' },
    { label: 'Cert number', value: 'The unique record to verify officially' },
  ],
  sections: [
    {
      id: 'identification-lines',
      title: 'Start with the identification lines',
      paragraphs: [
        'The upper part of the label identifies the card, not its condition. Depending on the card and the label era, you will typically see the year, the set or manufacturer name, the card number within the set, and the subject — a player, character or card name. Variety information may follow: a parallel, a foil or reverse finish, a language, a first-edition or promotional marking, or another distinguishing feature. Read these lines against the card in the holder, front and back. The year, number and variety should describe the card you can actually see; a label that names a different parallel or edition from the card inside is a reason to stop and ask questions.',
        'Small wording differences matter here. Two cards from the same set can differ only by finish or language, yet sell for very different amounts, and the label is PSA’s statement of which one was graded. If a listing title describes a rarer variety than the label does, trust the label and the cert record over the listing, and price the card as what the label says it is. For the wider checks that sit around the label — holder, hologram and printing details — see [how to identify fake PSA slabs](/guides/identify-fake-psa-slabs/).',
      ],
    },
    {
      id: 'grade-and-qualifier',
      title: 'Then the grade, descriptor and any qualifier',
      paragraphs: [
        'The grade appears as a descriptor with a number, such as GEM MT 10 or MINT 9, and some grades carry a half point. The number is the headline, but the full line is the grade: a qualifier code printed with it — common examples include OC for off-centre, ST for staining and PD for print defect — records a specific flaw that PSA chose to flag rather than fold entirely into the number. A qualified grade is not the same thing as the plain grade beside it, and the market generally prices it differently. [PSA grading standards](/guides/psa-grading-standards/) explains the scale and qualifier codes in more detail.',
        'Two other label outcomes deserve recognition. “Authentic” means PSA verified the card as genuine without assigning a numeric grade, which is a different product from a low grade; additional wording may indicate alteration. And where an autograph has been graded as well as the card, the label carries separate information for each, so check which number belongs to the card and which to the signature before comparing prices. A frequent misconception is that the descriptor is decoration and only the number counts — in practice, descriptor, half point and qualifier together are what you are buying.',
      ],
      table: {
        headers: ['Label field', 'What it tells you', 'Check it against'],
        rows: [
          ['Year, set, card number', 'Which card PSA identified', 'The card front and back in the holder'],
          ['Subject and variety', 'Player or character, parallel, language, edition', 'The finish and markings you can see'],
          ['Descriptor and grade', 'The condition grade, e.g. GEM MT 10', 'Listings for that exact grade, not the next one up'],
          ['Qualifier code', 'A flagged flaw such as OC, ST or PD', 'Whether the price reflects a qualified grade'],
          ['Cert number', 'The unique record for this slab', 'PSA’s official cert verification'],
        ],
      },
    },
    {
      id: 'cert-number',
      title: 'The cert number is the slab’s identity',
      paragraphs: [
        'The certificate (cert) number printed on the label is unique to that graded card. It is the key to PSA’s own record of the submission: enter it on PSA’s official cert verification page at psacard.com and the result should return the same card identification and grade shown on the label. That thirty-second check confirms the number exists in PSA’s system and describes the same card. Newer labels may also carry a barcode or code that leads to the same record, but typing the number yourself on the official site is the reliable route — a code or link supplied by a seller proves nothing on its own.',
        'Treat the cert number as an identifier, not as a grade signal. Its length and format have changed across label eras, so do not judge authenticity, age or quality from how many digits it has, and do not pay a premium for a supposedly “early” or patterned number without evidence. What matters is the match: label, card and official record all describing the same item. Photograph the label clearly when you buy or sell, as [photographing graded slabs for listings](/guides/photograph-graded-slabs-for-listings/) recommends, so the cert number is legible to the other party.',
      ],
    },
    {
      id: 'when-something-mismatches',
      title: 'When something does not match',
      paragraphs: [
        'A mismatch can be innocent or serious, and the response is the same either way: pause. If the cert lookup returns a different card or grade from the label, if the label describes a variety the card plainly is not, or if the printing and layout look unlike genuine labels of that era, do not complete the purchase on reassurance alone. Ask the seller for clear front and back photographs, compare with documented examples, and walk away if the explanation stays vague. Genuine label errors do occasionally occur and are corrected through PSA’s own processes; until corrected, though, the slab in hand is what it is, and it should be priced and described as such.',
        'The same reading habit protects your own submissions. When a graded card comes back, read the label against the card before filing it away: correct identification, expected grade line, cert number noted in your records. If something is wrong, raise it promptly through the official channel rather than discovering it at resale. In short: identification first, grade and qualifier second, cert number verified third — a minute’s reading that keeps the label, the card and the record in agreement.',
      ],
    },
  ],
  faq: [
    {
      q: 'Where do I verify a PSA cert number?',
      a: 'On PSA’s official cert verification page at psacard.com. Type the number from the label yourself rather than following a seller’s link, and confirm the returned card identification and grade match the label exactly.',
    },
    {
      q: 'What does a qualifier such as OC mean on a PSA label?',
      a: 'It flags a specific flaw — OC for off-centre, ST for staining, PD for print defect, among others — alongside the numeric grade. A qualified grade is a different result from the plain grade and is usually priced differently.',
    },
    {
      q: 'Does a longer or shorter cert number mean a card was graded earlier or is more valuable?',
      a: 'Do not read value or authenticity into the number’s length or pattern; formats have changed across label eras. The cert number’s job is identification — what matters is that it verifies officially against the card and grade on the label.',
    },
    {
      q: 'The cert lookup does not match the label. What should I do?',
      a: 'Pause the purchase. Ask for clear front and back photographs, compare the label with documented examples, and do not rely on the seller’s explanation alone. Genuine label errors are corrected through PSA’s own processes, but an uncorrected mismatch should be treated as a risk, not a bargain.',
    },
  ],
  cta: {
    title: 'Submitting cards for grading in Hong Kong?',
    body: 'Reading the label carefully is the last step of a good submission and the first step of a good purchase. For cards going forward for grading in Hong Kong, Appaw Store accepts submissions face to face at POKU in Causeway Bay. POKU handles the venue and collects payment; Appaw handles the service and follow-up.',
    primary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
    secondary: { label: 'Identify fake PSA slabs', href: '/guides/identify-fake-psa-slabs/' },
  },
  relatedSlugs: ['identify-fake-psa-slabs', 'psa-grading-standards', 'photograph-graded-slabs-for-listings', 'psa-review-vs-crack'],
};

export default guide;
