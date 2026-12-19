'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { DEMO_LOOKUP } from '@/lib/grading/mock-data';
import { mockLookup, parseDemoVariant } from '@/lib/grading/mock-lookup';
import { lookupGradingSubmission } from '@/lib/grading/grading-api';
import type { AdminCustomerOrderDetail } from '@/lib/grading/admin-types';
import type { GradingRelatedSubmission, GradingSubmission } from '@/lib/grading/types';
import { useSubHeader } from '@/hooks/useSubHeader';
import { WarningCircle } from 'iconoir-react';
import { FlatCatsStage } from '@/components/flat-cats';
import TrackLookupForm, { type TrackLookupFormHandle } from './TrackLookupForm';
import TrackResultsPanel, { type ResultsTab } from './TrackResultsPanel';
import { useLanguage } from '@/context/LanguageContext';
import {
  animateFormErrorShake,
  useTrackGridEnter,
  useTrackLoadingState,
  useTrackResultsEnter,
} from './useGradingTrackAnime';
import {
  clearTrackLookupSession,
  invoiceDetailHasPrices,
  readTrackLookupSession,
  writeTrackLookupSession,
} from '@/lib/grading/track-session';

type LookupState = 'idle' | 'loading' | 'success' | 'not_found';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';

type Props = {
  certNotes?: React.ReactNode;
};

export default function TrackWorkspaceClient({ certNotes }: Props) {
  const { t } = useLanguage();
  const copy = t.psaGradingTrack;
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const demoParam = searchParams.get('demo');
  const demoVariant = parseDemoVariant(demoParam);
  const isDev = process.env.NODE_ENV !== 'production';
  const forceDemoMode = isDev && demoParam !== null;
  const focusParam = searchParams.get('focus');
  const initialFocus = focusParam === 'lookup' ? 'phone' : undefined;
  const requireTurnstile = !forceDemoMode;

  const formHandleRef = useRef<TrackLookupFormHandle>(null);
  const skeletonRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const sessionRestoredRef = useRef(false);

  const [phone, setPhone] = useState('');
  const [referenceCode, setReferenceCode] = useState('BAT-');
  const [state, setState] = useState<LookupState>('idle');
  const [submission, setSubmission] = useState<GradingSubmission | null>(null);
  const [invoiceDetail, setInvoiceDetail] = useState<AdminCustomerOrderDetail | null>(
    null,
  );
  const [relatedSubmissions, setRelatedSubmissions] = useState<GradingRelatedSubmission[]>(
    [],
  );
  const [relatedSwitching, setRelatedSwitching] = useState(false);
  const [pendingAutoLookup, setPendingAutoLookup] = useState(false);
  const [resultsTab, setResultsTab] = useState<ResultsTab>(
    searchParams.get('view') === 'cards' ? 'cards' : 'status',
  );
  const [liveMessage, setLiveMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [securityError, setSecurityError] = useState('');
  const [sessionReady, setSessionReady] = useState(false);

  useTrackGridEnter(gridRef);
  useTrackLoadingState(formHandleRef, skeletonRef, state === 'loading');
  useTrackResultsEnter(resultsRef, state === 'success' && submission != null);

  const persistSession = useCallback(
    (
      nextPhone: string,
      nextRef: string,
      nextSubmission: GradingSubmission,
      nextRelated: GradingRelatedSubmission[],
      nextTab: ResultsTab,
      nextInvoiceDetail?: AdminCustomerOrderDetail | null,
    ) => {
      writeTrackLookupSession({
        phone: nextPhone,
        referenceCode: nextRef,
        submission: nextSubmission,
        relatedSubmissions: nextRelated,
        resultsTab: nextTab,
        invoiceDetail: nextInvoiceDetail ?? undefined,
      });
    },
    [],
  );

  const resetTurnstile = useCallback(() => {
    setTurnstileToken('');
    setResetSignal((n) => n + 1);
  }, []);

  const syncUrl = useCallback(
    (nextView?: ResultsTab) => {
      const params = new URLSearchParams();
      if (nextView && nextView !== 'status') params.set('view', nextView);
      if (isDev && demoParam !== null) params.set('demo', demoParam);
      if (focusParam === 'lookup') params.set('focus', 'lookup');
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [demoParam, focusParam, isDev, pathname, router],
  );

  // Restore last successful lookup (survives F5).
  useEffect(() => {
    if (sessionRestoredRef.current) {
      setSessionReady(true);
      return;
    }
    sessionRestoredRef.current = true;

    if (focusParam === 'lookup') {
      setSessionReady(true);
      return;
    }

    const saved = readTrackLookupSession();
    if (saved) {
      setPhone(saved.phone);
      setReferenceCode(saved.referenceCode);
      const urlView = searchParams.get('view');
      const tab =
        urlView === 'cards' || urlView === 'status' ? urlView : saved.resultsTab;
      setResultsTab(tab);

      // Only restore full results when invoice snapshot still has payment rows.
      // Otherwise prefill the form and require a fresh lookup (avoids disabled Download).
      if (saved.invoiceDetail && invoiceDetailHasPrices(saved.invoiceDetail)) {
        setSubmission(saved.submission);
        setInvoiceDetail(saved.invoiceDetail);
        setRelatedSubmissions(saved.relatedSubmissions);
        setState('success');
        setLiveMessage(`${copy.results.refLabel}: ${saved.submission.referenceCode}`);
        if (tab === 'cards' && urlView !== 'cards') {
          syncUrl(tab);
        }
      } else {
        // Prefill phone + ref only; user must look up again for invoice amounts.
        clearTrackLookupSession();
      }
    }
    setSessionReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount restore only
  }, []);

  // Keep storage in sync whenever results are showing (covers related switch + tab).
  useEffect(() => {
    if (!sessionReady || state !== 'success' || !submission) return;
    persistSession(
      phone,
      referenceCode,
      submission,
      relatedSubmissions,
      resultsTab,
      invoiceDetail,
    );
  }, [
    sessionReady,
    state,
    submission,
    invoiceDetail,
    phone,
    referenceCode,
    relatedSubmissions,
    resultsTab,
    persistSession,
  ]);

  const fillDemo = useCallback(() => {
    setPhone(DEMO_LOOKUP.phoneNumber);
    setReferenceCode(DEMO_LOOKUP.referenceCode);
  }, []);

  const mapLookupError = useCallback(
    (message: string) => {
      if (message.includes('TURNSTILE_SECRET_KEY not configured')) {
        return copy.form.turnstileMissingKey;
      }
      if (message.includes('Turnstile token required')) {
        return copy.form.turnstileRequired;
      }
      if (message.includes('Turnstile verification failed')) {
        return copy.form.turnstileFailed;
      }
      return copy.form.lookupError;
    },
    [copy.form],
  );

  const runLookup = useCallback(
    async (lookupPhone: string, lookupRef: string, token: string) => {
      setSecurityError('');

      if (requireTurnstile) {
        if (!SITE_KEY) {
          setSecurityError(copy.form.turnstileMissingKey);
          return;
        }
        if (!token) {
          setSecurityError(copy.form.turnstileRequired);
          return;
        }
      }

      setState('loading');
      setSubmission(null);
      setInvoiceDetail(null);
      setLiveMessage('');

      let result = null;
      let errored = false;
      if (forceDemoMode) {
        result = await mockLookup(lookupPhone, lookupRef, demoVariant);
      } else {
        try {
          result = await lookupGradingSubmission(lookupPhone, lookupRef, token);
        } catch (e) {
          errored = true;
          const message = e instanceof Error ? e.message : String(e);
          if (
            message.includes('Turnstile') ||
            message.includes('TURNSTILE')
          ) {
            setSecurityError(mapLookupError(message));
            setState('idle');
            setRelatedSwitching(false);
            setPendingAutoLookup(false);
            resetTurnstile();
            return;
          }
          if (process.env.NODE_ENV !== 'production') {
            result = await mockLookup(lookupPhone, lookupRef, demoVariant);
            errored = false;
          }
        }
      }

      resetTurnstile();
      setRelatedSwitching(false);
      setPendingAutoLookup(false);

      if (!result) {
        if (errored) {
          setSecurityError(copy.form.lookupError);
          setState('idle');
          return;
        }
        setRelatedSubmissions([]);
        setInvoiceDetail(null);
        setState('not_found');
        setLiveMessage(copy.form.notFoundTitle);
        clearTrackLookupSession();
        syncUrl();
        return;
      }
      const related = result.relatedSubmissions ?? [];
      const nextInvoice = result.invoiceDetail ?? null;
      setSubmission(result.submission);
      setInvoiceDetail(nextInvoice);
      setReferenceCode(result.submission.referenceCode);
      setRelatedSubmissions(related);
      setState('success');
      setLiveMessage(`${copy.results.refLabel}: ${result.submission.referenceCode}`);
      persistSession(
        lookupPhone,
        result.submission.referenceCode,
        result.submission,
        related,
        resultsTab,
        nextInvoice,
      );
      syncUrl(resultsTab);
    },
    [
      copy.form.lookupError,
      copy.form.notFoundTitle,
      copy.form.turnstileMissingKey,
      copy.form.turnstileRequired,
      copy.results.refLabel,
      demoVariant,
      forceDemoMode,
      mapLookupError,
      persistSession,
      requireTurnstile,
      resetTurnstile,
      resultsTab,
      syncUrl,
    ],
  );

  useEffect(() => {
    const urlView = searchParams.get('view');
    if (urlView === 'cards' || urlView === 'status') {
      setResultsTab(urlView);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!searchParams.has('phone') && !searchParams.has('ref')) return;
    const urlView = searchParams.get('view');
    syncUrl(urlView === 'cards' || urlView === 'status' ? urlView : undefined);
  }, [searchParams, syncUrl]);

  useEffect(() => {
    if (state !== 'not_found') return;
    const formEl = formHandleRef.current?.getFormElement() ?? null;
    return animateFormErrorShake(formEl);
  }, [state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(phone, referenceCode, turnstileToken);
  };

  const handleNewLookup = useCallback(() => {
    setState('idle');
    setSubmission(null);
    setInvoiceDetail(null);
    setRelatedSubmissions([]);
    setRelatedSwitching(false);
    setPendingAutoLookup(false);
    setLiveMessage('');
    setSecurityError('');
    setReferenceCode('BAT-');
    clearTrackLookupSession();
    resetTurnstile();
    syncUrl();
  }, [resetTurnstile, syncUrl]);

  const handleSelectRelated = useCallback(
    (nextRef: string) => {
      if (relatedSwitching || state === 'loading') return;
      setReferenceCode(nextRef);
      setSecurityError('');

      if (!requireTurnstile) {
        setRelatedSwitching(true);
        void runLookup(phone, nextRef, '');
        return;
      }

      if (turnstileToken) {
        setRelatedSwitching(true);
        void runLookup(phone, nextRef, turnstileToken);
        return;
      }

      // Phone + ref already set — show form only for Turnstile, then auto-submit.
      setRelatedSwitching(false);
      setSubmission(null);
      setState('idle');
      setPendingAutoLookup(true);
      resetTurnstile();
    },
    [
      phone,
      relatedSwitching,
      requireTurnstile,
      resetTurnstile,
      runLookup,
      state,
      turnstileToken,
    ],
  );

  useEffect(() => {
    if (!pendingAutoLookup || !turnstileToken) return;
    setPendingAutoLookup(false);
    setRelatedSwitching(true);
    void runLookup(phone, referenceCode, turnstileToken);
  }, [pendingAutoLookup, turnstileToken, phone, referenceCode, runLookup]);

  const handleTabChange = useCallback(
    (tab: ResultsTab) => {
      setResultsTab(tab);
      syncUrl(tab);
      if (submission) {
        persistSession(
          phone,
          referenceCode,
          submission,
          relatedSubmissions,
          tab,
          invoiceDetail,
        );
      }
    },
    [
      invoiceDetail,
      phone,
      referenceCode,
      relatedSubmissions,
      persistSession,
      submission,
      syncUrl,
    ],
  );

  const onTurnstileError = useCallback(() => {
    setTurnstileToken('');
    setSecurityError(copy.form.turnstileLoadError);
  }, [copy.form.turnstileLoadError]);

  const showDemoButton = isDev && state !== 'success';

  useSubHeader(null);

  return (
    <div
      className="grading-track-lookup__form grading-track-workspace"
      data-lookup={state}
    >
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveMessage}
      </div>

      {!sessionReady ? (
        <div
          className="grading-track-lookup__form grading-track-skeleton min-w-0 min-h-[12rem]"
          aria-busy="true"
          aria-label={copy.skeletonLabel}
        >
          <div data-skeleton-item className="grading-track-skeleton__row h-5 w-40" />
          <div data-skeleton-item className="grading-track-skeleton__panel h-28" />
          <div data-skeleton-item className="grading-track-skeleton__panel h-44" />
        </div>
      ) : (
        <>
          {state !== 'success' && (
            <div ref={gridRef} className="grading-track-entry-wrap">
              <div className="flat-cats-auth-frame grading-track-entry">
                <div className="flat-cats-auth-frame__stage grading-track-entry__stage">
                  <FlatCatsStage
                    locale={pathname.startsWith('/zh') ? 'zh' : 'en'}
                    variant="login"
                    svgAlign="mid"
                    className="grading-track-entry__cats"
                    isError={state === 'not_found'}
                  />
                </div>
                {state === 'not_found' ? (
                  <div
                    id="grading-track-stage-not-found"
                    role="alert"
                    className="grading-track-stage-float"
                  >
                    <WarningCircle
                      className="grading-track-stage-float__icon w-5 h-5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="grading-track-stage-float__body min-w-0">
                      <p className="grading-track-stage-float__title font-medium text-sm">
                        {copy.form.notFoundTitle}
                      </p>
                      <p className="grading-track-stage-float__text text-sm text-text-secondary mt-1 leading-snug">
                        {copy.form.notFoundBody}
                      </p>
                    </div>
                  </div>
                ) : null}
                <div className="flat-cats-auth-frame__form grading-track-entry__form min-w-0">
                  <TrackLookupForm
                    ref={formHandleRef}
                    copy={copy.form}
                    panelLabel={copy.formPanelLabel}
                    panelPart={copy.formPanelPart}
                    formIntro={copy.formIntro}
                    phone={phone}
                    referenceCode={referenceCode}
                    onPhoneChange={setPhone}
                    onReferenceCodeChange={setReferenceCode}
                    onSubmit={handleSubmit}
                    onFillDemo={fillDemo}
                    state={state}
                    showDemoButton={showDemoButton}
                    initialFocus={initialFocus}
                    siteKey={SITE_KEY}
                    turnstileToken={turnstileToken}
                    onTurnstileToken={setTurnstileToken}
                    onTurnstileExpire={() => setTurnstileToken('')}
                    onTurnstileError={onTurnstileError}
                    resetSignal={resetSignal}
                    securityError={securityError}
                    requireTurnstile={requireTurnstile}
                    showNotFoundAlert={false}
                  />
                </div>
              </div>
              <div className="panel p-5">
                <h2 className="font-display font-semibold text-text-primary text-sm">
                  {copy.legend.title}
                </h2>
                <ol className="mt-2 space-y-1 text-sm text-text-secondary leading-relaxed list-decimal list-inside">
                  {copy.legend.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </div>
              {certNotes ? (
                <div className="grading-track-entry__notes">{certNotes}</div>
              ) : null}
            </div>
          )}

          {state === 'loading' && (
            <div
              ref={skeletonRef}
              className="grading-track-skeleton min-w-0 mt-6"
              aria-live="polite"
              aria-busy="true"
              aria-label={copy.skeletonLabel}
            >
              <div data-skeleton-item className="grading-track-skeleton__row h-4 w-32" />
              <div data-skeleton-item className="grading-track-skeleton__panel h-16" />
              <div className="grading-track-skeleton__grid" data-skeleton-item>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="grading-track-skeleton__card">
                    <div className="grading-track-skeleton__card-thumb" />
                    <div className="grading-track-skeleton__card-lines">
                      <div className="grading-track-skeleton__card-line" style={{ width: '80%' }} />
                      <div className="grading-track-skeleton__card-line" style={{ width: '48%' }} />
                      <div className="grading-track-skeleton__card-line" style={{ width: '64%' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {state === 'success' && submission && (
            <div ref={resultsRef} className="min-w-0">
              <TrackResultsPanel
                submission={submission}
                invoiceDetail={invoiceDetail}
                copy={copy.results}
                summaryCopy={copy.summaryBar}
                servicePlanCopy={copy.servicePlan}
                resultsPanelPart={copy.resultsPanelPart}
                phone={phone}
                onNewLookup={handleNewLookup}
                relatedSubmissions={relatedSubmissions}
                onSelectReference={handleSelectRelated}
                relatedSwitchDisabled={relatedSwitching}
                activeTab={resultsTab}
                onTabChange={handleTabChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
