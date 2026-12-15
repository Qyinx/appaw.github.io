import type { Metadata } from 'next';
import OverviewAdminClient from './OverviewAdminClient';

export const metadata: Metadata = {
  title: 'Overview | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function OverviewAdminPage() {
  return <OverviewAdminClient />;
}
