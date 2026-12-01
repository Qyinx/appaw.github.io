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
  description: 'Hong Kong-based brand founded in 2024 by passionate collectors. We manufacture premium PSA UV glass protectors and provide face-to-face PSA grading submission at POKU, Causeway Bay.',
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
    a: 'Appaw Store is a Hong Kong-based brand founded in 2024 by passionate card collectors. We design and sell premium PSA UV glass protectors — tempered UV-blocking glass, metal frame, and N52 magnetic closure for PSA graded cards — and provide face-to-face PSA grading submission at POKU in Causeway Bay.',
  },
  {
    q: 'When was Appaw Store founded and where is it based?',
    a: 'Appaw Store was founded in 2024 and is based in Hong Kong. Our PSA UV glass protectors ship worldwide to the US, UK, Hong Kong, Singapore, and Taiwan. PSA grading submission is face-to-face at POKU in Causeway Bay.',
  },
  {
    q: 'Where can I verify Appaw Store reviews and ratings?',
    a: 'You can verify independent customer reviews and ratings on our Etsy shop at appawstore.etsy.com and on Carousell Hong Kong at carousell.com.hk/u/appaw.store. Both platforms host verified buyer reviews for our PSA UV glass protectors.',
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
    a: 'No. Appaw Store has discontinued card trading and consignment. Current services are graded slab UV glass protectors and PSA grading submission at POKU.',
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
