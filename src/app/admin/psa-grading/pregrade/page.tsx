import type { Metadata } from 'next';
import PregradeListClient from './PregradeListClient';

export const metadata: Metadata = {
  title: 'Pre-grade drop-off | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function PregradeListPage() {
  return <PregradeListClient />;
}
