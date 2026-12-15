import type { Metadata } from 'next';
import UsersAdminClient from './UsersAdminClient';

export const metadata: Metadata = {
  title: 'Users | PSA Grading Admin',
  robots: { index: false, follow: false },
};

export default function UsersAdminPage() {
  return <UsersAdminClient />;
}
