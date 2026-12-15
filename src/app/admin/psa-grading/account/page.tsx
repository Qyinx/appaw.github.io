import type { Metadata } from 'next';
import AccountAdminClient from './AccountAdminClient';

export const metadata: Metadata = {
  title: 'Account | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function AccountAdminPage() {
  return <AccountAdminClient />;
}
