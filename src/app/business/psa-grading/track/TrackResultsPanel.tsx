'use client';

import { Check, Copy, Download, List, OpenNewWindow, PathArrow, Search } from 'iconoir-react';
import React, { useEffect, useRef, useState } from 'react';

import type { AdminCustomerOrderDetail } from '@/lib/grading/admin-types';
import { exportCustomerOrderInvoicePdf } from '@/lib/grading/invoice-pdf';
import type { GradingRelatedSubmission, GradingSubmission } from '@/lib/grading/types';
import type { GradingServicePlan } from '@/lib/grading/reference-code';
import type { Translations } from '@/i18n/en';
import GradingProgressStepper from '../components/GradingProgressStepper';
import SubmissionItemsTable from '../components/SubmissionItemsTable';
import SubmissionNotesMessage from '../components/SubmissionNotesMessage';
import SubmissionStatusBadges from '../components/SubmissionStatusBadges';
import RelatedSubmissionsStrip from './RelatedSubmissionsStrip';
import ServicePlanBadge from '@/components/grading/ServicePlanBadge';
import TrustpilotReviewCollector from '@/components/TrustpilotReviewCollector';
import {
  animateButtonPress,
  animateReferenceSigil,
  animateResultsTimeline,
  animateSummaryFields,
  animateTableRows,
  animateTabCrossfade,
} from './useGradingTrackAnime';

type ResultsCopy = Translations['psaGradingTrack']['results'];
type SummaryCopy = Translations['psaGradingTrack']['summaryBar'];
type ServicePlanCopy = Translations['psaGradingTrack']['servicePlan'];
export type ResultsTab = 'status' | 'cards';

type Props = {
  submission: GradingSubmission;
  invoiceDetail?: AdminCustomerOrderDetail | null;
  copy: ResultsCopy;
  summaryCopy: SummaryCopy;
  servicePlanCopy: ServicePlanCopy;
  resultsPanelPart: string;
  phone: string;
  onNewLookup: () => void;
  relatedSubmissions?: GradingRelatedSubmission[];
  onSelectReference?: (referenceCode: string) => void;
  relatedSwitchDisabled?: boolean;
  activeTab?: ResultsTab;
  onTabChange?: (tab: ResultsTab) => void;
};

const PSA_STEP_COPY_KEYS = [
  'psa1',
  'psa2',
  'psa3',
  'psa4',
  'psa5',
  'psa6',
  'psa7',
  'psa8',
] as const;

function localizeTrackStepLabel(
  step: GradingSubmission['steps'][number],
  copy: ResultsCopy['steps'],
): string {
  if (step.id === 'appaw-recorded') return copy.appawRecorded;
  if (step.id === 'appaw-sent-psa') return copy.appawSentToPsa;
  if (step.id === 'appaw-pickup') return copy.appawPickup;
  if (step.kind === 'psa' && step.psaStep != null) {
    const key = PSA_STEP_COPY_KEYS[step.psaStep - 1];
    if (key) return copy[key];
  }
  return step.label;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return phone || '····';
  const last4 = digits.slice(-4);
  return `•••• ${last4}`;
}

function servicePlanLabel(
  plan: GradingServicePlan | null,
  copy: ServicePlanCopy,
): string | null {
  if (!plan) return null;
  const map: Record<GradingServicePlan, string> = {
    VBLK: copy.valueBulk,
    VPLS: copy.valuePlus,
    VMAX: copy.valueMax,
    VAL: copy.value,
    STD: copy.standard,
    REG: copy.priority,
    EXP: copy.express,
    SPX: copy.superExpress,
    WALK: copy.walkThrough,
    RHLD: copy.reholder,
    PRE1: copy.premium1,
    PRE2: copy.premium2,
    PRE3: copy.premium3,
  };
  return map[plan];
}

function carrierTrackingUrl(carrier: string, tracking: string): string | null {
  const normalized = carrier.toLowerCase();
  const num = tracking.replace(/\s/g, '');
  if (normalized.includes('fedex')) {
    return `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(num)}`;
  }
  if (normalized.includes('ups')) {
    return `https://www.ups.com/track?tracknum=${encodeURIComponent(num)}`;
  }
  if (normalized.includes('dhl')) {
    return `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${encodeURIComponent(num)}`;
  }
  return null;
}

function defaultTab(submission: GradingSubmission): ResultsTab {
  const hasCardsDetail =
    submission.gradesReady ||
    submission.items.some(
      (item) =>
        (item.grade != null && item.grade !== '') ||
        (item.certNumber != null && item.certNumber !== ''),
    );
  return hasCardsDetail ? 'cards' : 'status';
}

export default function TrackResultsPanel({
  submission,
  invoiceDetail = null,
  copy,
  summaryCopy,
  servicePlanCopy,
  resultsPanelPart,
  phone,
  onNewLookup,
  relatedSubmissions,
  onSelectReference,
  relatedSwitchDisabled = false,
  activeTab: controlledTab,
  onTabChange,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLParagraphElement>(null);
  const statusBlockRef = useRef<HTMLDivElement>(null);
  const statusTabRef = useRef<HTMLDivElement>(null);
  const cardsTabRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLParagraphElement>(null);
  const badgeRefs = useRef<HTMLSpanElement[]>([]);
  const statusBadgeRefs = useRef<HTMLSpanElement[]>([]);
  const prevTabRef = useRef<ResultsTab | null>(null);
  const [internalTab, setInternalTab] = useState<ResultsTab>(() => defaultTab(submission));
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [exportingInvoice, setExportingInvoice] = useState(false);
  const [invoiceMessage, setInvoiceMessage] = useState('');
  const [invoiceError, setInvoiceError] = useState('');

  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = onTabChange ?? setInternalTab;

  const planLabel = servicePlanLabel(submission.servicePlan, servicePlanCopy);
  const cardsTabLabel = copy.tabs.cards.replace('{count}', String(submission.items.length));

  const localizedSubmission: GradingSubmission = {
    ...submission,
    steps: submission.steps.map((step) => ({
      ...step,
      label: localizeTrackStepLabel(step, copy.steps),
    })),
    // Prefer local copy when API still returns legacy "Grades Ready" summary.
    statusSummary:
      submission.statusSummary === 'Grades Ready'
        ? copy.steps.psa7
        : submission.statusSummary,
  };

  useEffect(() => {
    if (controlledTab === undefined) {
      setInternalTab(defaultTab(submission));
    }
    badgeRefs.current = [];
    statusBadgeRefs.current = [];
    setInvoiceMessage('');
    setInvoiceError('');
  }, [submission.id, controlledTab]);

  useEffect(() => {
    const sections: HTMLElement[] = [];
    if (panelRef.current) sections.push(panelRef.current);
    if (footerRef.current) sections.push(footerRef.current);

    const timelineCleanup = animateResultsTimeline(sections);
    const statusFields: HTMLElement[] = [];
    if (headerRef.current) statusFields.push(headerRef.current);
    if (statusBlockRef.current) statusFields.push(statusBlockRef.current);

    const summaryCleanup = animateSummaryFields(statusFields);
    const sigilCleanup = animateReferenceSigil(headerRef.current, codeRef.current);

    return () => {
      timelineCleanup();
      summaryCleanup();
      sigilCleanup();
    };
  }, [submission.id]);

  useEffect(() => {
    const prev = prevTabRef.current;
    prevTabRef.current = activeTab;
    if (prev == null || prev === activeTab) return;

    const outgoing = prev === 'status' ? statusTabRef.current : cardsTabRef.current;
    const incoming = activeTab === 'status' ? statusTabRef.current : cardsTabRef.current;
    return animateTabCrossfade(outgoing, incoming);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'cards' || !tableRef.current) return;

    const rows = Array.from(
      tableRef.current.querySelectorAll<HTMLElement>('[data-result-row]'),
    );
    if (!rows.length) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animateTableRows(rows);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(tableRef.current);
    return () => observer.disconnect();
  }, [submission.id, activeTab]);

  const copyTracking = async (tracking: string, btn: HTMLElement | null) => {
    animateButtonPress(btn);
    try {
      await navigator.clipboard.writeText(tracking.replace(/\s/g, ''));
      setCopiedTracking(true);
      setTimeout(() => setCopiedTracking(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const exportInvoice = async () => {
    if (!invoiceDetail || exportingInvoice) return;
    setExportingInvoice(true);
    setInvoiceError('');
    setInvoiceMessage('');
    try {
      const invoice = await exportCustomerOrderInvoicePdf(invoiceDetail);
      setInvoiceMessage(`Invoice downloaded: ${invoice.filename}`);
    } catch (e) {
      setInvoiceError(e instanceof Error ? e.message : String(e));
    } finally {
      setExportingInvoice(false);
    }
  };

  const trackingUrl =
    submission.shipCarrier && submission.shipTrackingNumber
      ? carrierTrackingUrl(submission.shipCarrier, submission.shipTrackingNumber)
      : null;

  return (
    <div className="min-w-0">
      <div
        ref={panelRef}
        className="grading-track-results grading-track-dossier border border-border-strong bg-surface-panel min-w-0"
      >
        <div className="grading-track-results__header grading-track-dossier-header">
          <p className="sr-only" data-part={resultsPanelPart}>
            Part {resultsPanelPart}
          </p>

          <div ref={headerRef} className="grading-track-results__identity">
            <div className="grading-track-results__ref min-w-0 flex-1">
              <span className="spec-row__label">{copy.refLabel}</span>
              <p
                ref={codeRef}
                className="grading-track-results__sigil font-mono text-sm text-accent-brand tabular-nums tracking-[0.06em] uppercase break-all mt-0.5"
              >
                {submission.referenceCode}
              </p>
            </div>

            <div className="grading-track-results__aside">
              <dl className="grading-track-results__meta">
                <div className="grading-track-results__meta-item">
                  <dt>{summaryCopy.phoneLabel}</dt>
                  <dd className="font-mono tabular-nums">{maskPhone(phone)}</dd>
                </div>
                {submission.servicePlan && planLabel && (
                  <div className="grading-track-results__meta-item">
                    <dt>{copy.servicePlanLabel}</dt>
                    <dd>
                      <ServicePlanBadge plan={submission.servicePlan} label={planLabel} />
                    </dd>
                  </div>
                )}
              </dl>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void exportInvoice()}
                  disabled={!invoiceDetail || exportingInvoice}
                  title={
                    invoiceDetail
                      ? 'Download English A4 invoice PDF'
                      : 'Invoice unavailable — complete a new lookup'
                  }
                  className="btn btn-secondary min-h-[44px] inline-flex items-center justify-center gap-2 px-3 text-sm"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {exportingInvoice ? 'Generating PDF…' : 'Download Invoice'}
                </button>
                <button
                  type="button"
                  onClick={onNewLookup}
                  className="btn btn-secondary min-h-[44px] inline-flex items-center justify-center gap-2 px-3 text-sm"
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {summaryCopy.newLookup}
                </button>
              </div>
            </div>
          </div>

          {(invoiceMessage || invoiceError) && (
            <div className="mt-2 space-y-1">
              {invoiceMessage && (
                <p role="status" aria-live="polite" className="text-sm text-accent-success">
                  {invoiceMessage}
                </p>
              )}
              {invoiceError && (
                <p role="alert" aria-live="assertive" className="text-sm text-accent-danger">
                  {invoiceError}
                </p>
              )}
            </div>
          )}

          <div className="grading-track-results__badges">
            <SubmissionStatusBadges
              submission={submission}
              copy={copy.status}
              badgeRefs={statusBadgeRefs}
            />
          </div>
        </div>

        <div className="grading-track-results__body space-y-4">
          <SubmissionNotesMessage title={copy.notesTitle} html={submission.notes} />

          {submission.gradesReady && (
            <div className="panel border border-border-default p-4 sm:p-5">
              <p className="font-display font-semibold text-text-primary mb-1">
                {copy.trustpilotReview.title}
              </p>
              <p className="text-sm text-text-secondary mb-4">{copy.trustpilotReview.body}</p>
              <TrustpilotReviewCollector />
            </div>
          )}

          <div
            className="grading-track-results__tabs"
            role="group"
            aria-label={copy.tabsLabel}
          >
            <button
              type="button"
              className="grading-track-results__tab"
              aria-pressed={activeTab === 'status'}
              onClick={() => setActiveTab('status')}
            >
              <PathArrow className="w-4 h-4 shrink-0" aria-hidden="true" />
              {copy.tabs.status}
            </button>
            <button
              type="button"
              className="grading-track-results__tab"
              aria-pressed={activeTab === 'cards'}
              onClick={() => setActiveTab('cards')}
            >
              <List className="w-4 h-4 shrink-0" aria-hidden="true" />
              {cardsTabLabel}
            </button>
          </div>

          <div hidden={activeTab !== 'status'} className={activeTab === 'status' ? 'min-w-0' : 'hidden'}>
            <div ref={statusTabRef} className="min-w-0">
              <div ref={statusBlockRef} className="grading-track-journey">
                <GradingProgressStepper
                  submission={localizedSubmission}
                  copy={copy}
                  badgeRefs={badgeRefs}
                />
              </div>

              {submission.shipped && submission.shipTrackingNumber && (
                <div className="mt-6 pt-6 border-t border-border-default min-w-0" data-result-row>
                  <h2 className="text-lg font-display font-semibold text-text-primary mb-4">
                    {copy.shippingTitle}
                  </h2>
                  <div className="panel-raised px-4 py-1 border border-border-default">
                    <div className="spec-row px-0">
                      <span className="spec-row__label">{copy.carrierLabel}</span>
                      <span className="spec-row__value">{submission.shipCarrier}</span>
                    </div>
                    <div className="spec-row px-0">
                      <span className="spec-row__label">{copy.trackingLabel}</span>
                      <span className="spec-row__value inline-flex flex-wrap items-center justify-end gap-2 min-w-0">
                        <span className="font-mono tabular-nums break-all">{submission.shipTrackingNumber}</span>
                        <button
                          type="button"
                          onClick={(e) => copyTracking(submission.shipTrackingNumber!, e.currentTarget)}
                          className="btn btn-secondary btn-icon shrink-0"
                          aria-label={copiedTracking ? copy.copiedTracking : copy.copyTracking}
                        >
                          {copiedTracking ? (
                            <Check className="w-4 h-4 text-accent-success" aria-hidden="true" />
                          ) : (
                            <Copy className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </span>
                    </div>
                  </div>
                  {trackingUrl && (
                    <a
                      href={trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-4 text-sm text-accent-secondary hover:underline min-h-[44px]"
                    >
                      {copy.trackPackage}
                      <OpenNewWindow className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div hidden={activeTab !== 'cards'} className={activeTab === 'cards' ? 'min-w-0' : 'hidden'}>
            <div ref={cardsTabRef} className="min-w-0 overflow-x-auto">
              <div ref={tableRef}>
                <SubmissionItemsTable
                  items={submission.items}
                  copy={copy.items}
                  showTitle={false}
                  gradesReady={submission.gradesReady}
                />
              </div>
            </div>
          </div>

          {relatedSubmissions &&
            relatedSubmissions.length > 0 &&
            onSelectReference && (
              <div className="panel border border-accent-warn/30 p-0 overflow-hidden">
                <RelatedSubmissionsStrip
                  currentReferenceCode={submission.referenceCode}
                  related={relatedSubmissions}
                  copy={copy.relatedSubmissions!}
                  servicePlanCopy={servicePlanCopy}
                  onSelectReference={onSelectReference}
                  switchDisabled={relatedSwitchDisabled}
                />
              </div>
            )}
        </div>
      </div>

      <p ref={footerRef} className="text-xs font-mono text-text-muted mt-3 px-1">
        {copy.lastSynced.replace('{date}', new Date(submission.lastSyncedAt).toLocaleString())}
      </p>
    </div>
  );
}
