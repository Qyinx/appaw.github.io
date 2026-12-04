'use client';

import React from 'react';
import OpsChip from './OpsChip';

type Props = {
  pickedUp: boolean;
  pickedUpAt?: string | null;
  disabled?: boolean;
  /** Compact for table cells; default for detail panels. */
  size?: 'compact' | 'default';
  onToggle: (pickedUp: boolean) => Promise<void> | void;
};

/**
 * Ops pickup control — icon-first chip via OpsChip.
 */
export default function OrderPickedUpButton({
  pickedUp,
  pickedUpAt,
  disabled,
  size = 'default',
  onToggle,
}: Props) {
  const label = pickedUp
    ? pickedUpAt
      ? `Picked up · ${new Date(pickedUpAt).toLocaleString()} — click to clear`
      : 'Picked up — click to clear'
    : 'Mark picked up';

  return (
    <OpsChip
      tone="pickup"
      mode="toggle"
      pressed={pickedUp}
      label={label}
      size={size === 'compact' ? 'sm' : 'md'}
      disabled={disabled}
      onToggle={onToggle}
    />
  );
}
