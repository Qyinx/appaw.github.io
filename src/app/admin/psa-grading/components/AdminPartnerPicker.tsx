'use client';

import React from 'react';
import type { AdminPartner } from '@/lib/grading/admin-types';
import { safeHttpsHref } from '@/lib/grading/safe-url';

type Props = {
  id?: string;
  partners: AdminPartner[];
  value: string;
  onChange: (partnerId: string) => void;
  disabled?: boolean;
  loading?: boolean;
  hint?: string;
};

export default function AdminPartnerPicker({
  id = 'batch-partner',
  partners,
  value,
  onChange,
  disabled,
  loading,
  hint = 'Drop-off and pick-up venue for this batch.',
}: Props) {
  const selected = partners.find((p) => p.id === value);
  const safeMapsHref = safeHttpsHref(selected?.mapsUrl);

  return (
    <div>
      <label htmlFor={id} className="text-xs text-text-secondary uppercase tracking-wide block mb-1">
        Store / venue
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || loading || partners.length === 0}
        className="w-full border border-border-default bg-surface-bg px-3 py-2 min-h-[44px]"
      >
        {partners.length === 0 ? (
          <option value="">{loading ? 'Loading partners…' : 'No partners available'}</option>
        ) : (
          partners.map((partner) => (
            <option key={partner.id} value={partner.id}>
              {partner.name}
              {partner.addressLine ? ` — ${partner.addressLine}` : ''}
            </option>
          ))
        )}
      </select>
      <p className="text-xs text-text-muted mt-1">
        {hint}
        {safeMapsHref ? (
          <>
            {' '}
            <a
              href={safeMapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-link hover:underline"
            >
              Map
            </a>
          </>
        ) : null}
      </p>
    </div>
  );
}
