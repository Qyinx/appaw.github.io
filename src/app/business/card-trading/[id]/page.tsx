import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import type { Language } from '@/context/language-context';
import { localizedHref } from '@/lib/i18n-routing';
import { cardTradingGenerateStaticParams } from '@/lib/marketplace-card-trading-static';

export async function generateStaticParams() {
  return cardTradingGenerateStaticParams();
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    robots: { index: false, follow: false },
  };
}

export async function CardDetailPageContent(
  { language = 'en' }: { params: Promise<{ id: string }>; language?: Language },
) {
  redirect(localizedHref('/business/', language));
}

export default async function CardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return CardDetailPageContent({ params, language: 'en' });
}
