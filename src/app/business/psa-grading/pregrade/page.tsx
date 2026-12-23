import type { Metadata } from 'next';
import { Suspense } from 'react';
import PregradeCustomerClient from './PregradeCustomerClient';
import './pregrade-customer.css';

export const metadata: Metadata = {
  title: 'Preliminary assessment | Appaw Store',
  robots: { index: false, follow: false },
};

export default function PregradeCustomerPage() {
  return (
    <Suspense fallback={<p className="container-custom py-16 text-sm text-text-muted">Loading…</p>}>
      <PregradeCustomerClient />
    </Suspense>
  );
}
