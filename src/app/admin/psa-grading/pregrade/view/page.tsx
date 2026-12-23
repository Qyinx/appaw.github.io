import type { Metadata } from 'next';
import { Suspense } from 'react';
import PregradeViewClient from './PregradeViewClient';

export const metadata: Metadata = {
  title: 'Pre-grade workspace | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function PregradeViewPage() {
  return (
    <Suspense fallback={<p className="text-text-muted text-sm">Loading…</p>}>
      <PregradeViewClient />
    </Suspense>
  );
}
