import type { Metadata } from 'next';
import StructuredData from '@/components/StructuredData';
import { organizationJsonLd, breadcrumbJsonLd, faqJsonLd } from '@/lib/seo';
import { brandLogoImageObject, SOCIAL_INSTAGRAM_URL, SOCIAL_THREADS_URL } from '@/lib/seo/brand';
import { aboutMetadata } from '@/lib/seo/metadata';

export const metadata = aboutMetadata;

const breadcrumb = breadcrumbJsonLd([
  { position: 1, name: 'Home', item: 'https://appaw.store/' },
  { position: 2, name: 'About', item: 'https://appaw.store/about/' },
]);

const org = organizationJsonLd({
  name: 'Appaw Store',
  legalName: 'Appaw Store Limited',
  alternateName: 'APPAW',
  url: 'https://appaw.store',
  logo: brandLogoImageObject,
  description: 'Hong Kong brand founded in 2024. Appaw Store makes UV glass protectors for PSA and CGC slabs and handles face-to-face PSA grading submission at POKU, Causeway Bay. Overseas orders via Etsy.',
  slogan: 'Protect What Matters. Display What You Love.',
  foundingDate: '2024',
  foundingLocation: { '@type': 'Place', name: 'Hong Kong' },
  areaServed: ['HK', 'US', 'GB', 'CN', 'TW', 'SG', 'JP', 'AU'],
  knowsAbout: [
    'PSA graded trading cards',
    'CGC graded trading cards',
    'Pokémon TCG card preservation',
    'PSA grading submission Hong Kong',
    'UV glass slab protector manufacturing',
    'UV protection for trading cards',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+852-9285-1189',
    email: 'support@appaw.store',
    contactType: 'customer service',
    availableLanguage: ['English', 'Chinese', 'Cantonese'],
  },
  sameAs: [
    SOCIAL_INSTAGRAM_URL,
    SOCIAL_THREADS_URL,
    'https://appawstore.etsy.com/',
    'https://www.carousell.com.hk/u/appaw.store/',
  ],
});

const aboutFaqJsonLd = faqJsonLd([
  {
    q: 'What is Appaw Store?',
    a: 'Appaw Store is a Hong Kong brand founded in 2024. We make UV glass protectors for graded slabs — tempered UV-blocking glass, a metal frame, and an N52 magnetic closure — and handle face-to-face PSA grading submission at POKU in Causeway Bay.',
  },
  {
    q: 'When was Appaw Store founded and where is it based?',
    a: 'Appaw Store was founded in 2024 and is based in Hong Kong. Overseas orders via Etsy. PSA grading submission is face-to-face at POKU in Causeway Bay.',
  },
  {
    q: 'Where can I verify Appaw Store reviews and ratings?',
    a: 'Customer reviews sit with the platforms where orders are placed: our Etsy shop at appawstore.etsy.com and Carousell Hong Kong at carousell.com.hk/u/appaw.store.',
  },
  {
    q: 'What languages does Appaw Store support?',
    a: 'Appaw Store supports English and Traditional Chinese (Cantonese). Our team speaks English, Mandarin, and Cantonese.',
  },
  {
    q: 'How do I contact Appaw Store?',
    a: 'Contact Appaw Store via WhatsApp at +852-9285-1189, email at support@appaw.store, or through Instagram @appaw.store, Etsy (appawstore.etsy.com), or Carousell (carousell.com.hk/u/appaw.store).',
  },
  {
    q: 'Do you still offer card trading or consignment?',
    a: 'No. Card trading and consignment have ended. What remains is the graded slab UV glass protector range and PSA grading submission at POKU.',
  },
]);

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StructuredData data={[org, breadcrumb, aboutFaqJsonLd]} />
      {children}
    </>
  );
}
