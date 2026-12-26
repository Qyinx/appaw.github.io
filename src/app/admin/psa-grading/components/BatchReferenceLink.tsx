'use client';

import Link from 'next/link';
import React from 'react';
import { batchDetailHref } from '@/lib/grading/admin-routes';
import ops from './ops.module.css';

type Props = {
  referenceCode: string | null | undefined;
};

export default function BatchReferenceLink({ referenceCode }: Props) {
  if (!referenceCode) {
    return <span className="text-text-muted">—</span>;
  }

  return (
    <Link
      href={batchDetailHref(referenceCode)}
      className={ops.refLink}
    >
      {referenceCode}
    </Link>
  );
}
