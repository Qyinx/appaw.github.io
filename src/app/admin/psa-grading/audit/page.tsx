import type { Metadata } from 'next';
import AuditAdminClient from './AuditAdminClient';

export const metadata: Metadata = {
  title: 'Audit | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function AuditAdminPage() {
  return <AuditAdminClient />;
}
