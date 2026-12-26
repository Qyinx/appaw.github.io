'use client';

import Link from 'next/link';
import React from 'react';
import { customerOrderDetailHref } from '@/lib/grading/admin-routes';
import ops from './ops.module.css';

type Props = {
  orderId: number | null | undefined;
};

export default function CustomerOrderLink({ orderId }: Props) {
  if (orderId === null || orderId === undefined) {
    return <span className="text-text-muted">—</span>;
  }

  return (
    <Link
      href={customerOrderDetailHref(orderId)}
      className={ops.refLink}
    >
      {orderId}
    </Link>
  );
}
