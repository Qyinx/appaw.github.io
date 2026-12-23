import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'identify-fake-psa-slabs',
  title: 'PSA Slab Authentication Guide',
  badge: 'Authentication',
  lead:
    'Fake slabs fail three cheap tests: a $12 UV blacklight reveals the hidden PSA mark printed on labels after cert #43xxxxxx, a 10× loupe reads the CLCT-or-PSA microtext, and a fingertip feels the raised logo and flat ultrasonic weld. A cert lookup only proves the number exists in the database, so open the official lookup page yourself, then run the physical checks. If any step misses, do not pay.',
  metaDescription:
    'Spot fake PSA slabs: cert lookup limits, UV blacklight tells after cert #43xxxxxx, microtext eras (CLCT vs PSA), and shell feel. Five checks before you pay.',
  published: '2026-06-08',
  updated: '2026-10-20',
  readTime: '12 min',
  heroImage: '/images/background/identify-fake-psa-slabs.png',
  heroSpecs: [
    { label: 'Stolen certs', value: 'Pass lookup, fail physical checks' },
    { label: 'UV milestone', value: 'Hidden front text after cert #43xxxxxx' },
    { label: 'Core rule', value: 'Cross-check: no single test on its own' },
    { label: 'Step 1', value: '[psacard.com/cert](https://www.psacard.com/cert) lookup' },
  ],
  sections: [
    {
      id: 'why-cross-check',
      title: 'Why one check is not enough',
      paragraphs: [
        'PSA slabs carry grade and resale value. That premium draws fake labels, stolen cert numbers, and spoof lookup pages. High-end fakes still hit the market in 2025–2026.',
        'No single test is 100% reliable. A clean cert lookup only clears the first gate. Forgers often steal legitimate numbers. The five steps below progress from quick digital checks to close physical inspection. We recommend using them together.',
      ],
    },
    {
      id: 'cert-lookup',
      title: 'Step 1: Online cert lookup',
      paragraphs: [
        'Every PSA slab label prints a Certification Number, and the lookup is the mandatory first step rather than an optional one.',
        'Please go to PSA\'s official lookup: [psacard.com/cert](https://www.psacard.com/cert). We recommend typing the URL yourself, rather than relying on QR codes or links in seller screenshots or chat.',
        'After entering the number, please confirm the registry matches the slab in your hand: card photo (including corner wear and flaw placement), year, player or character name, grade, and special marks (1st Edition, Rookie, etc.).',
        'If the site returns "certification number not found," we recommend pausing the purchase. If the registry shows a 1986 Fleer Jordan but you hold a 2023 Pokémon chase, the number was stolen. It is worth screenshotting the result before you pay.',
      ],
      specs: [
        { label: 'Lookup URL', value: '[www.psacard.com/cert](https://www.psacard.com/cert) only' },
        { label: 'Must match', value: 'Photo, year, subject, grade, marks' },
        { label: 'Pass means', value: 'Gate one cleared; please continue with the physical checks' },
      ],
      bridge: 'A matching record only clears the first gate. Confirming the holder and label in your hand requires a UV blacklight, which exposes the security ink that forgers skip.',
    },
    {
      id: 'uv-blacklight',
      title: 'Step 2: UV blacklight test',
      paragraphs: [
        'A UV blacklight is one of the most practical tools for spotting fake PSA slabs: it costs little and lives easily on a desk. If you handle graded cards regularly, it is worth keeping one to hand.',
        'Every card in the videos below is genuine. The side with no reaction is a real slab from an earlier generation, not a fake.',
      ],
      subsections: [
        {
          title: 'Label front',
          bulletGroups: [
            {
              label: '',
              items: [
                {
                  label: 'Before cert #43xxxxxx:',
                  text: 'No visible hidden text under UV.',
                },
                {
                  label: 'After cert #43xxxxxx:',
                  text: 'Hidden "PSA" text or patterns appear in specific zones, even, sharp glow.',
                },
              ],
            },
          ],
          videos: [
            {
              src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-uv-reflection-front.mp4',
              caption:
                'Every card in this video is genuine. Front label UV comparison (left: post-#43xxxxxx, hidden text visible / right: pre-#43xxxxxx, no reaction)',
            },
          ],
        },
        {
          title: 'Label back',
          bulletGroups: [
            {
              label: '',
              items: [
                {
                  label: 'All eras:',
                  text: 'Six small glowing PSA logos should appear evenly around the main PSA logo (same before and after cert #43xxxxxx).',
                },
              ],
            },
          ],
          videos: [
            {
              src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-uv-reflection-back.mp4',
              caption: 'Every card in this video is genuine. Back label UV comparison (both sides show 6 micro logos)',
            },
          ],
        },
      ],
      callout:
        'Signs to note: glow in the wrong place, uneven brightness, blurry patterns, or no reaction at all.',
      specs: [
        { label: 'Front (pre-#43xxxxxx)', value: 'No hidden text under UV' },
        { label: 'Front (post-#43xxxxxx)', value: 'Hidden PSA mark, even glow' },
        { label: 'Back (all eras)', value: '6 small logos around main logo' },
        { label: 'Signs to note', value: 'Wrong zone, too bright/dim, blur, none' },
      ],
    },
    {
      id: 'holder-physical',
      title: 'Step 3: Shell Feel and Build',
      paragraphs: [
        'Authentic PSA plastic follows tight manufacturing specs. You can run these tactile checks in minutes.',
        'The PSA logo should be raised. It sits on the bottom right, or on the back, depending on the generation. A logo on the back is normal. Flat print, or a logo that feels flat, is the problem.',
        '"21" stamp: most modern slabs carry a clear "21" imprint on the bottom-left.',
        'Plastic quality: rigid, clear, moderate weight. Welded edges stay flat, no wide haze bands, gaps, or glue lines. The inner card well should show sharp 90° corners, not rounded pockets.',
        'Profile and seal: genuine edges run thinner with a solid, settled feel. Holders that flex easily or show repack or opening marks call for particular caution.',
      ],
      specs: [
        { label: 'Logo', value: 'Raised. Bottom right or the back, by generation. Flat is the fail' },
        { label: '"21"', value: 'Modern slabs, bottom-left' },
        { label: 'Inner corners', value: '90° square, not rounded' },
        { label: 'Seam', value: 'Flat weld, no adhesive' },
      ],
    },
    {
      id: 'label-magnification',
      title: 'Step 4: Label Under Magnification',
      paragraphs: [
        'Labels often reveal inconsistencies most clearly. PSA has revised label design and security features several times across its history. Use a loupe (10× minimum) or phone macro mode to study these era-specific traits; this can help identify lower-quality counterfeits.',
        'Every card in the videos below is genuine. CLCT and PSA are both real label stock, not a real-versus-fake pair.',
      ],
      subsections: [
        {
          title: 'Milestone 1: Cert #27xxxxxx (current label style)',
          paragraphs: [
            'Before cert #27xxxxxx (roughly pre-2017), PSA used an early plain label with minimal security. From #27xxxxxx onward, PSA locked in the label architecture collectors recognize today:',
          ],
          bulletGroups: [
            {
              label: '',
              items: [
                {
                  label: 'Pre-#27xxxxxx (legacy style):',
                  text: 'No rectangular hologram sticker on the lower-right front; the back carries no security features. Traditional type and layout.',
                  images: [
                    {
                      src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-front-old-label.jpg',
                      caption: 'The card in this photo is genuine. Pre-#27xxxxxx front label (no rectangular hologram sticker along the bottom)',
                    },
                    {
                      src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-back-old-label.jpg',
                      caption: 'The card in this photo is genuine. Pre-#27xxxxxx back label appearance',
                    },
                  ],
                },
                {
                  label: 'Post-#27xxxxxx (modern base):',
                  text: 'First appearance of the rectangular PSA hologram logo (Hologram Logo) along the lower front. Redesigned type with sharper, finer strokes.',
                },
              ],
            },
          ],
        },
        {
          title: 'Milestone 2: Cert #4xxxxxxx–#5xxxxxxx (NASDAQ : CLCT to PSA microtext transition)',
          paragraphs: [
            'From #27xxxxxx onward, labels share LightHouse™ two-tone shift under tilted light. After PSA\'s parent company went private and delisted from NASDAQ in early 2021, hologram microtext gradually switched from "NASDAQ : CLCT" to "PSA" across cert #4xxxxxxx through #5xxxxxxx, the #4xxxxxxx–#5xxxxxxx transition window. Both microtext variants have been confirmed in each band. We recommend magnifying and tilting the label, as microtext should not be inferred from the cert number alone.',
          ],
        },
        {
          title: 'Hologram pattern and hidden microtext (tilt under normal light)',
          level: 4,
        },
        {
          title: 'Before cert #4xxxxxxx (#27xxxxxx – #39xxxxxx)',
          level: 4,
          paragraphs: [
            'LightHouse™ two-tone shift under tilt. Hidden microtext inside the security pattern consistently reads "NASDAQ : CLCT", the parent company\'s ticker before delisting.',
          ],
          videos: [
            {
              src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-label-reflection-front-old-version.mp4',
              caption: 'Every card in this video is genuine. Pre-#4xxxxxxx front label tilt (microtext reads NASDAQ : CLCT)',
            },
            {
              src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-label-reflection-back-old-version.mp4',
              caption: 'Every card in this video is genuine. Pre-#4xxxxxxx back label tilt (microtext reads NASDAQ : CLCT)',
            },
          ],
        },
        {
          title: 'Cert #4xxxxxxx–#5xxxxxxx (transition window)',
          level: 4,
          paragraphs: [
            'During the delisting reorg, PSA phased in new label stock. Both CLCT and PSA microtext have been confirmed in the #4xxxxxxx and #5xxxxxxx bands, earlier numbers are more likely CLCT, later ones more likely PSA, but there is no fixed cutoff. We recommend tilting and magnifying before buying slabs in this range.',
          ],
        },
        {
          title: 'After cert #6xxxxxxx (post-transition)',
          level: 4,
          paragraphs: [
            'Once the transition ended, hologram microtext reads "PSA" across the board. Late #5xxxxxxx copies may still show CLCT, so please verify under magnification.',
          ],
          videos: [
            {
              src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-label-reflection-front-new-version.mp4',
              caption: 'Every card in this video is genuine. Post-transition front label tilt (microtext reads PSA)',
            },
            {
              src: '/images-optimized/guides/identify-fake-psa-slabs/appaw-store-real-psa-label-reflection-back-new-version.mp4',
              caption: 'Every card in this video is genuine. Post-transition back label tilt (microtext reads PSA)',
            },
          ],
        },
      ],
      specs: [
        { label: 'Magnification', value: '10× minimum' },
        { label: 'Tilt test', value: 'Two-tone LightHouse™ shift under tilt' },
        { label: '#27xxxxxx milestone', value: 'Hologram sticker added after' },
        { label: '#4xxxxxxx–#5xxxxxxx transition', value: 'CLCT and PSA in both bands, verify' },
        { label: 'Signs to note', value: 'Cert band vs measured microtext mismatch' },
      ],
    },
    {
      id: 'advanced-buying',
      title: 'Step 5: Card, Seller, and Purchase Checks',
      paragraphs: [
        'Even when the holder looks fine, check the card inside: print sharpness, colour accuracy, and whether a claimed PSA 10 looks consistent with a Gem Mint grade.',
        'Seller behaviour can also carry signs that call for caution: no multi-angle video, refusing UV testing, declining PSA re-authentication, a price far below market with no story behind it, a cert number withheld until after payment, or pressure to pay immediately by wire or cryptocurrency, without buyer protection.',
        'Safer buying means preferring platforms with PSA-backed authentication or established dealers, or submitting high-value raw cards for fresh grading instead. Hong Kong collectors can drop off at [POKU](/business/psa-grading/), where POKU handles the venue and collects payment while Appaw Store completes a preliminary inspection and may apply basic surface cleaning on request. That check is a reference only; PSA sets the final grade. Transactions with first-time counterparties are best handled through marketplaces with dispute windows.',
        'If you already suspect a fake, we recommend photographing the label, cert, seams, and defects, saving the chat logs, and screenshotting any cert mismatches on psacard.com. Please open a marketplace case promptly on eBay, COMC, or similar platforms, and contact PSA with documentation when needed.',
      ],
    },
    {
      id: 'practice-habit',
      title: 'Check this before you pay',
      paragraphs: [
        'Every item below should match. If any item does not, we recommend not proceeding with payment.',
        'You are welcome to practise these five steps on an ordinary slab before considering an expensive one.',
      ],
      bulletGroups: [
        {
          label: '',
          items: [
            {
              label: 'Cert:',
              text: 'Open psacard.com/cert yourself. The photo, year, name, and grade have to match. A seller link or QR code is not a substitute for the official lookup.',
            },
            {
              label: 'Blacklight:',
              text: 'Hidden PSA on the front only from cert #43xxxxxx onward. The back, in every era, shows 6 small logos around the main logo. Wrong place, too bright, blurry, or no reaction: we recommend not proceeding with payment.',
            },
            {
              label: 'Shell:',
              text: 'The logo has to be raised. Bottom right or the back are both normal, depending on the generation. A flat logo calls for caution. Inner corners are square. A wide frosted seam also calls for caution.',
            },
            {
              label: 'Label:',
              text: 'Tilt and magnify the microtext. Certs in the #4xxxxxxx and #5xxxxxxx bands have no fixed cutoff. Both CLCT and PSA show up. Please read the slab in your hand, rather than inferring the microtext from the number.',
            },
            {
              label: 'After it matches:',
              text: 'Then you may wish to add a [protective case](/products/psa-protectors/). Verification first, protection afterwards.',
            },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: 'Does a passing PSA cert lookup prove a slab is real?',
      a: 'No. Forgers reuse stolen cert numbers that pass psacard.com/cert. You still need UV, label-era, and shell checks.',
    },
    {
      q: 'What UV reaction should a real PSA slab show after cert #43xxxxxx?',
      a: 'Hidden PSA text or patterns on the label front under blacklight, plus six small glowing logos on the back.',
    },
    {
      q: 'Can I trust a QR code on a seller listing?',
      a: 'We recommend typing psacard.com/cert yourself, as QR codes and screenshot links can route to spoof pages.',
    },
    {
      q: 'What magnification do I need for label microtext?',
      a: 'A 10× loupe at minimum. Tilting the label under normal light helps you read CLCT or PSA microtext by cert era.',
    },
  ],
  midCta: {
    afterSectionId: 'advanced-buying',
    title: 'All five steps match? Then add a case',
    body: 'Once all five steps match, the card is ready to list or carry. The acrylic can still scratch in everyday handling; a rigid protective case helps reduce that risk.',
    primary: { label: 'Graded Slab Protector', href: '/products/psa-protectors/' },
    secondary: { label: 'UV storage guide', href: '/guides/uv-protection-graded-cards/' },
  },
  cta: {
    title: 'Verify first, then protect',
    body: 'After the five-step cross-check, a rigid outer case shields the grader label from scratches and ultraviolet during display or travel. If you are buying raw instead, Hong Kong collectors walk in and complete intake face to face at POKU during published hours; no appointment is needed. POKU handles the venue and collects payment, while Appaw Store runs PSA grading submission and follow-up.',
    primary: { label: 'Graded Slab Protector', href: '/products/psa-protectors/' },
    secondary: { label: 'PSA grading submission', href: '/business/psa-grading/' },
  },
  relatedSlugs: ['psa-reholder-guide', 'grade-or-protect-first', 'psa-10-centering-requirements', 'choose-35pt-slab-protector'],
  sources: [
    {
      label: 'PSA, Cert Verification',
      href: 'https://www.psacard.com/cert',
    },
    {
      label: 'PSA, Grading Standards',
      href: 'https://www.psacard.com/gradingstandards',
    },
    {
      label: 'Card Codex, How to Identify Fake PSA Slabs (reference)',
      href: 'https://cardcodex.com/blog/how-to-identify-fake-psa-slabs/',
    },
  ],
};

export default guide;
