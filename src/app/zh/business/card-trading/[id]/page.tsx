import Page, {
  generateStaticParams,
  generateMetadata as enGenerateMetadata,
} from '../../../../business/card-trading/[id]/page';
import { zhRouteMetadata } from '@/lib/seo/locale-metadata';
import type { Metadata } from 'next';

export { generateStaticParams };

export async function generateMetadata(): Promise<Metadata> {
  const meta = await enGenerateMetadata();
  return zhRouteMetadata(meta, '/business/card-trading/');
}

export default Page;
