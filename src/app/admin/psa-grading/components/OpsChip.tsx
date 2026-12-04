'use client';

import React, { useState } from 'react';

export type OpsChipTone = 'paid' | 'pickup' | 'upgrade' | 'settle';
export type OpsChipMode = 'toggle' | 'action';
export type OpsChipSize = 'sm' | 'md';

type BaseProps = {
  tone: OpsChipTone;
  label: string;
  size?: OpsChipSize;
  disabled?: boolean;
  className?: string;
};

type ToggleProps = BaseProps & {
  mode?: 'toggle';
  pressed: boolean;
  onToggle: (next: boolean) => Promise<void> | void;
  onAction?: never;
};

type ActionProps = BaseProps & {
  mode: 'action';
  pressed?: never;
  onToggle?: never;
  onAction: () => Promise<void> | void;
};

export type OpsChipProps = ToggleProps | ActionProps;

function IconCheck({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function IconDoubleCheck({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M1.5 8.5 4 11 8.5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M6.5 9.5 9 12 14.5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function IconBag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3 6.5h10v7H3z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="miter"
      />
      <path
        d="M5.5 6.5V5a2.5 2.5 0 0 1 5 0v1.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
    </svg>
  );
}

function IconUpgrade({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 12.5V4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
      <path
        d="M4.5 7.5 8 4l3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function toneIcon(tone: OpsChipTone, pressed: boolean) {
  const iconClass = 'size-[58%]';
  switch (tone) {
    case 'paid':
      return <IconCheck className={iconClass} />;
    case 'settle':
      return <IconDoubleCheck className={iconClass} />;
    case 'upgrade':
      return <IconUpgrade className={iconClass} />;
    case 'pickup':
      return pressed ? <IconCheck className={iconClass} /> : <IconBag className={iconClass} />;
    default: {
      const _exhaustive: never = tone;
      return _exhaustive;
    }
  }
}

function toneClasses(tone: OpsChipTone, pressed: boolean, mode: OpsChipMode): string {
  if (mode === 'action') {
    return 'border-border-strong bg-surface-panel text-text-primary hover:border-accent-brand hover:bg-accent-brand/10 hover:text-accent-brand';
  }

  if (!pressed) {
    return 'border-border-strong bg-surface-bg text-text-muted hover:border-accent-brand hover:text-text-primary hover:bg-accent-brand/5';
  }

  switch (tone) {
    case 'paid':
    case 'pickup':
      return 'border-accent-success/60 bg-accent-success/15 text-accent-success hover:bg-accent-success/25';
    case 'upgrade':
      return 'border-accent-warn/60 bg-accent-warn/15 text-accent-warn hover:bg-accent-warn/25';
    case 'settle':
      return 'border-accent-brand/60 bg-accent-brand/15 text-accent-brand hover:bg-accent-brand/25';
    default: {
      const _exhaustive: never = tone;
      return _exhaustive;
    }
  }
}

/**
 * Icon-first ops control — sharp square chip.
 * Toggle: paid / pickup / upgrade. Action: settle-all (one-shot).
 */
export default function OpsChip(props: OpsChipProps) {
  const {
    tone,
    label,
    size = 'sm',
    disabled,
    className,
  } = props;
  const mode: OpsChipMode = props.mode ?? 'toggle';
  const [busy, setBusy] = useState(false);

  const pressed = mode === 'toggle' ? Boolean(props.pressed) : false;
  const dim = size === 'md' ? 'size-10' : 'size-8';
  const icon = toneIcon(tone, pressed);

  return (
    <button
      type="button"
      title={busy ? 'Saving…' : label}
      aria-label={busy ? 'Saving…' : label}
      aria-pressed={mode === 'toggle' ? pressed : undefined}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      onClick={() => {
        if (busy || disabled) return;
        setBusy(true);
        let work: Promise<void>;
        if (props.mode === 'action') {
          work = Promise.resolve(props.onAction());
        } else {
          work = Promise.resolve(props.onToggle(!pressed));
        }
        void work.finally(() => setBusy(false));
      }}
      className={[
        'inline-flex items-center justify-center shrink-0 border font-medium transition-colors',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-brand',
        dim,
        toneClasses(tone, pressed, mode),
        className ?? '',
      ].join(' ')}
    >
      {busy ? (
        <span className="size-1.5 rounded-none bg-current animate-pulse" aria-hidden />
      ) : (
        icon
      )}
    </button>
  );
}
