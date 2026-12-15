import type { Metadata } from 'next';
import StoresAdminClient from './StoresAdminClient';

export const metadata: Metadata = {
  title: 'Stores | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function StoresAdminPage() {
  return <StoresAdminClient />;
}
