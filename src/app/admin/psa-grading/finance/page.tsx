import type { Metadata } from 'next';
import { Suspense } from 'react';
import FinanceDashboardClient from './FinanceDashboardClient';

export const metadata: Metadata = {
  title: 'FY Finance | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function PsaGradingFinancePage() {
  return (
    <Suspense fallback={<p className="text-text-muted text-sm p-6">Loading…</p>}>
      <FinanceDashboardClient />
    </Suspense>
  );
}
