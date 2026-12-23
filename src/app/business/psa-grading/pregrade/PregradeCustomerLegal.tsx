'use client';

import LocalLink from '@/components/LocalLink';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';

export default function PregradeCustomerLegal({ zh }: { zh: boolean }) {
  const copy = customerCopy(zh);
  return (
    <p className="pg-legal">
      <LocalLink href="/privacy">{copy.privacy}</LocalLink>
      <span aria-hidden="true"> · </span>
      <LocalLink href="/terms">{copy.terms}</LocalLink>
    </p>
  );
}
