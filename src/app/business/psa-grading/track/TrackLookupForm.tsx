'use client';

import { Refresh, Search, WarningCircle } from 'iconoir-react';
import React, { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';

import type { Translations } from '@/i18n/en';
import LocalLink from '@/components/LocalLink';
import TurnstileWidget from '@/components/TurnstileWidget';
import ReferenceCodeHighlight from './ReferenceCodeHighlight';
import {
  animateButtonPress,
  animateErrorAlert,
  animateFieldFill,
  animateFormEnter,
} from './useGradingTrackAnime';

export type TrackLookupFormHandle = {
  getFormElement: () => HTMLFormElement | null;
};

type FormCopy = Translations['psaGradingTrack']['form'];

type Props = {
  copy: FormCopy;
  panelLabel: string;
  panelPart: string;
  formIntro: string;
  phone: string;
  referenceCode: string;
  onPhoneChange: (value: string) => void;
  onReferenceCodeChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onFillDemo: () => void;
  state: 'idle' | 'loading' | 'success' | 'not_found';
  compact?: boolean;
  showDemoButton?: boolean;
  initialFocus?: 'phone' | 'reference';
  siteKey: string;
  turnstileToken: string;
  onTurnstileToken: (token: string) => void;
  onTurnstileExpire: () => void;
  onTurnstileError: () => void;
  resetSignal: number;
  securityError?: string;
  requireTurnstile: boolean;
  /** When false, not-found alert is rendered outside (e.g. floating on cat stage). */
  showNotFoundAlert?: boolean;
};

const TrackLookupForm = forwardRef<TrackLookupFormHandle, Props>(function TrackLookupForm(
  {
    copy,
    panelLabel,
    formIntro,
    phone,
    referenceCode,
    onPhoneChange,
    onReferenceCodeChange,
    onSubmit,
    onFillDemo,
    state,
    compact = false,
    showDemoButton = false,
    initialFocus,
    siteKey,
    turnstileToken,
    onTurnstileToken,
    onTurnstileExpire,
    onTurnstileError,
    resetSignal,
    securityError,
    requireTurnstile,
    showNotFoundAlert = true,
  },
  ref,
) {
  const formRef = useRef<HTMLFormElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const refInputRef = useRef<HTMLInputElement>(null);
  const refFieldWrapRef = useRef<HTMLDivElement>(null);
  const errorAlertRef = useRef<HTMLDivElement>(null);
  const errorId = 'grading-track-error';
  const securityErrorId = 'grading-track-security-error';
  const mountedRef = useRef(false);

  useImperativeHandle(ref, () => ({
    getFormElement: () => formRef.current,
  }));

  useLayoutEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;
    return animateFormEnter(formRef.current);
  }, []);

  useEffect(() => {
    if (initialFocus === 'phone') {
      phoneRef.current?.focus({ preventScroll: true });
    } else if (initialFocus === 'reference') {
      refInputRef.current?.focus({ preventScroll: true });
    }
  }, [initialFocus]);

  useEffect(() => {
    if (state !== 'not_found') return;
    phoneRef.current?.focus({ preventScroll: true });
    return animateErrorAlert(errorAlertRef.current);
  }, [state]);

  const handleFillDemo = (e: React.MouseEvent<HTMLButtonElement>) => {
    animateButtonPress(e.currentTarget);
    onFillDemo();
    requestAnimationFrame(() => {
      const fields = [phoneRef.current, refFieldWrapRef.current].filter(
        (el): el is HTMLInputElement | HTMLDivElement => el != null,
      );
      animateFieldFill(fields as HTMLElement[]);
    });
  };

  const handleSubmitClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (state !== 'loading') animateButtonPress(e.currentTarget);
  };

  const submitDisabled =
    state === 'loading' || (requireTurnstile && (!siteKey || !turnstileToken));

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="grading-track-form grading-track-ledger-panel border border-border-default bg-surface-panel"
      noValidate
      aria-describedby={
        [state === 'not_found' ? errorId : null, securityError ? securityErrorId : null]
          .filter(Boolean)
          .join(' ') || undefined
      }
    >
      <div className="grading-track-form__header">
        <h2 className="grading-track-form__title font-display text-lg font-semibold text-text-primary">
          {panelLabel}
        </h2>
        {formIntro.trim() ? (
          <p className="grading-track-form__intro mt-1.5 text-sm text-text-secondary leading-relaxed psa-grading-track-aeo-answer">
            {formIntro}
          </p>
        ) : null}
      </div>

      <div className="grading-track-form__body space-y-3">
        <div>
          <label htmlFor="grading-phone" className="block text-sm font-medium text-text-primary mb-1">
            {copy.phoneLabel}
            <span className="text-accent-danger ml-1" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={phoneRef}
            id="grading-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value)}
            aria-invalid={state === 'not_found'}
            className="grading-track-field w-full min-h-[40px] px-3 py-1.5 border border-border-default text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-secondary/50 transition-[box-shadow,border-color] duration-150"
            placeholder={copy.phonePlaceholder}
          />
          <p className="mt-1 text-xs text-text-muted psa-grading-track-aeo-answer">{copy.phoneHelper}</p>
        </div>

        <div ref={refFieldWrapRef}>
          <ReferenceCodeHighlight
            id="grading-ref"
            label={copy.refLabel}
            value={referenceCode}
            placeholder={copy.refPlaceholder}
            helper={copy.refHelper}
            inputRef={refInputRef}
            onChange={onReferenceCodeChange}
          />
          <p className="mt-1 text-xs text-text-muted">{copy.refReceiptHint}</p>
        </div>

        {requireTurnstile && siteKey && !turnstileToken ? (
          <p className="flex items-center gap-2 text-xs text-text-muted" role="status">
            <Refresh className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
            {copy.verifying}
          </p>
        ) : null}
        {requireTurnstile &&
          (siteKey ? (
            <TurnstileWidget
              siteKey={siteKey}
              onToken={onTurnstileToken}
              onExpire={onTurnstileExpire}
              onError={onTurnstileError}
              resetSignal={resetSignal}
            />
          ) : (
            <p className="text-sm text-accent-danger">{copy.turnstileMissingKey}</p>
          ))}

        {securityError && (
          <p id={securityErrorId} role="alert" className="text-sm text-accent-danger">
            {securityError}
          </p>
        )}

        <div className="flex flex-col gap-1.5 pt-0.5 w-full min-w-0">
          <button
            type="submit"
            disabled={submitDisabled}
            onClick={handleSubmitClick}
            className="btn btn-primary w-full min-h-[40px] inline-flex items-center justify-center gap-2 !whitespace-normal normal-case tracking-normal font-sans text-sm text-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {state === 'loading' ? (
              <Refresh className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            {state === 'loading' ? copy.submitting : copy.submit}
          </button>
          {showDemoButton && state !== 'success' && (
            <button
              type="button"
              onClick={handleFillDemo}
              className="btn btn-secondary w-full min-h-[40px] inline-flex items-center justify-center !whitespace-normal normal-case tracking-normal font-sans text-sm text-center"
            >
              {compact ? (
                <>
                  <span className="lg:hidden">{copy.fillDemo}</span>
                  <span className="hidden lg:inline">{copy.fillDemoShort}</span>
                </>
              ) : (
                copy.fillDemo
              )}
            </button>
          )}
          <LocalLink
            href="/business/psa-grading#pricing"
            className="text-sm text-accent-secondary hover:underline min-h-[36px] inline-flex items-center justify-center"
          >
            {copy.pricingLink}
          </LocalLink>
        </div>

        {showNotFoundAlert && state === 'not_found' && (
          <div
            ref={errorAlertRef}
            id={errorId}
            role="alert"
            className="grading-track-not-found flex gap-3 p-3.5 border border-accent-primary text-text-primary"
          >
            <WarningCircle className="w-5 h-5 shrink-0 text-accent-primary mt-0.5" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-sm">{copy.notFoundTitle}</p>
              <p className="text-sm text-text-secondary mt-1 leading-snug">{copy.notFoundBody}</p>
            </div>
          </div>
        )}
      </div>
    </form>
  );
});

export default TrackLookupForm;
