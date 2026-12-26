'use client';

import { MapPin } from 'iconoir-react';
import React from 'react';

import { formatHkd } from '@/lib/grading/admin-format';
import { planPricingAccent } from '@/lib/grading/plan-accent';
import {
  getActivePsaPricingSchedule,
  getPsaPricingRows,
  type PsaPricingRow,
} from '@/lib/grading/psa-pricing';
import { PSA_DROP_OFF_SECTION_HREF } from '@/lib/grading/psa-booking';
import { GRADING_SERVICE_PLAN_LABELS } from '@/lib/grading/reference-code';
import { en, type Translations } from '@/i18n/en';

type PricingCopy = Translations['psaGradingPage']['pricing'];

type Props = {
  copy: PricingCopy;
};

/** Prefer live copy; fall back to EN bundle so HMR/stale context cannot crash .replace. */
function pricingText(copy: PricingCopy, key: keyof PricingCopy): string {
  const live = copy?.[key];
  if (typeof live === 'string' && live.length > 0) return live;
  const fallback = en.psaGradingPage.pricing[key];
  return typeof fallback === 'string' ? fallback : '';
}

/** Same fallback strategy as pricingText, but for the string[] copy. */
function pricingItems(copy: PricingCopy, key: 'includedItems'): string[] {
  const live = copy?.[key];
  if (Array.isArray(live) && live.length > 0) return live;
  return en.psaGradingPage.pricing[key];
}

function fillTemplate(template: string, token: string, value: string): string {
  return template.includes(token) ? template.split(token).join(value) : template;
}

function PsaPricingFeeCell({
  row,
  copy,
}: {
  row: PsaPricingRow;
  copy: PricingCopy;
}) {
  if (row.feeHkd == null) {
    return <span className="text-text-muted">—</span>;
  }

  if (row.feeTiers && row.feeTiers.length > 0) {
    return (
      <div className="flex flex-col gap-0.5">
        {row.feeTiers.map((tier) => {
          const price = formatHkd(tier.feeHkd);
          const template =
            tier.maxCards == null
              ? pricingText(copy, 'feeTier5plus')
              : pricingText(copy, 'feeTier1to4');
          return (
            <span
              key={`${tier.minCards}-${tier.maxCards ?? 'plus'}`}
              className="font-mono font-tabular text-text-primary text-sm"
            >
              {fillTemplate(template, '{price}', price)}
            </span>
          );
        })}
      </div>
    );
  }

  const listFeeHkd = row.feeHkd;
  const discountedFeeHkd = row.discountedFeeHkd;
  const showDiscount =
    discountedFeeHkd != null && discountedFeeHkd > 0 && discountedFeeHkd < listFeeHkd;

  if (row.feeStartsFrom && !showDiscount) {
    const fromLabel = fillTemplate(
      pricingText(copy, 'feeFrom'),
      '{price}',
      formatHkd(listFeeHkd),
    );
    return (
      <div className="flex flex-col gap-0.5">
        <span className="font-mono font-tabular text-text-primary">{fromLabel}</span>
        <span className="text-xs text-text-muted">{pricingText(copy, 'feeDependsOnPlan')}</span>
      </div>
    );
  }

  if (!showDiscount) {
    return <span className="font-mono font-tabular text-text-primary">{formatHkd(listFeeHkd)}</span>;
  }

  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-mono font-tabular text-text-primary font-medium">{formatHkd(discountedFeeHkd)}</span>
      <span
        className="font-mono font-tabular text-xs text-text-muted line-through"
        aria-label={fillTemplate(
          pricingText(copy, 'listPriceLabel'),
          '{price}',
          formatHkd(listFeeHkd),
        )}
      >
        {formatHkd(listFeeHkd)}
      </span>
    </div>
  );
}

function PsaPricingHistoryTable({
  rows,
  copy,
  renameReg,
}: {
  rows: PsaPricingRow[];
  copy: PricingCopy;
  renameReg: boolean;
}) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border-default">
            <th scope="col" className="py-2 pr-5 text-left font-mono text-xs uppercase tracking-wide text-text-muted w-[28%]">
              {pricingText(copy, 'colService')}
            </th>
            <th scope="col" className="py-2 pr-5 text-left font-mono text-xs uppercase tracking-wide text-text-muted">
              {pricingText(copy, 'colFee')}
            </th>
            <th scope="col" className="py-2 pr-5 text-left font-mono text-xs uppercase tracking-wide text-text-muted">
              {pricingText(copy, 'colMaxValue')}
            </th>
            <th scope="col" className="py-2 text-left font-mono text-xs uppercase tracking-wide text-text-muted">
              {pricingText(copy, 'colTurnaround')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-default">
          {rows.map((row) => (
            <tr key={row.plan} className="align-top" data-plan={row.plan}>
              <th scope="row" className="py-2.5 pr-5 text-left">
                <span className="font-medium text-text-secondary">
                  {renameReg && row.plan === 'REG'
                    ? 'Regular'
                    : GRADING_SERVICE_PLAN_LABELS[row.plan]}
                </span>
              </th>
              <td className="py-2.5 pr-5">
                <PsaPricingFeeCell row={row} copy={copy} />
              </td>
              <td className="py-2.5 pr-5 font-mono font-tabular text-text-secondary">
                USD {row.maxDeclaredValueUsd.toLocaleString('en-US')}
              </td>
              <td className="py-2.5 font-tabular text-text-secondary">
                {fillTemplate(
                  pricingText(copy, 'days'),
                  '{days}',
                  row.turnaroundDays,
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PsaPricingHistoryDetails({
  title,
  note,
  rows,
  copy,
  renameReg,
}: {
  title: string;
  note: string;
  rows: PsaPricingRow[];
  copy: PricingCopy;
  renameReg: boolean;
}) {
  return (
    <details className="panel group">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-sm font-medium text-text-primary [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <span
          aria-hidden="true"
          className="font-mono text-text-muted transition-transform group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="border-t border-border-default px-5 py-4">
        <p className="text-xs text-text-muted leading-relaxed">{note}</p>
        <PsaPricingHistoryTable rows={rows} copy={copy} renameReg={renameReg} />
      </div>
    </details>
  );
}

export default function PsaPricingTable({ copy }: Props) {
  const rows = getPsaPricingRows(getActivePsaPricingSchedule());
  const previousRows = getPsaPricingRows('from-2026-10-04');
  const historyRows = getPsaPricingRows('through-2026-10-03');

  return (
    <div className="psa-pricing space-y-3">
      <div
        className="panel overflow-x-auto"
        role="region"
        tabIndex={0}
        aria-label={pricingText(copy, 'tableLabel')}
      >
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border-default">
              <th scope="col" className="px-5 py-3 text-left font-mono text-xs uppercase tracking-wide text-text-muted w-[28%]">
                {pricingText(copy, 'colService')}
              </th>
              <th scope="col" className="px-5 py-3 text-left font-mono text-xs uppercase tracking-wide text-text-muted">
                {pricingText(copy, 'colFee')}
              </th>
              <th scope="col" className="px-5 py-3 text-left font-mono text-xs uppercase tracking-wide text-text-muted">
                {pricingText(copy, 'colMaxValue')}
              </th>
              <th scope="col" className="px-5 py-3 text-left font-mono text-xs uppercase tracking-wide text-text-muted">
                {pricingText(copy, 'colTurnaround')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default">
            {rows.map((row) => {
              const accent = planPricingAccent(row.plan);
              return (
                <tr
                  key={row.plan}
                  className={`align-top ${accent.row} ${accent.edge}`}
                  data-plan={row.plan}
                >
                  <th scope="row" className="px-5 py-3 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-mono text-[0.65rem] uppercase tracking-[0.12em] border px-1.5 py-0.5 ${accent.chip}`}
                      >
                        {row.plan}
                      </span>
                      <span className="font-medium text-text-primary">
                        {GRADING_SERVICE_PLAN_LABELS[row.plan]}
                      </span>
                    </div>
                  </th>
                  <td className="px-5 py-3">
                    <PsaPricingFeeCell row={row} copy={copy} />
                  </td>
                  <td className="px-5 py-3 font-mono font-tabular text-text-secondary">
                    USD {row.maxDeclaredValueUsd.toLocaleString('en-US')}
                  </td>
                  <td className="px-5 py-3 font-tabular text-text-secondary">
                    {fillTemplate(
                      pricingText(copy, 'days'),
                      '{days}',
                      row.turnaroundDays,
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-text-muted leading-relaxed max-w-3xl">
        {pricingText(copy, 'footnoteValueBulk')}
      </p>
      <div className="panel p-5">
        <p className="text-sm font-medium text-text-primary">
          {pricingText(copy, 'includedTitle')}
        </p>
        <ul className="mt-2 space-y-1 text-sm text-text-secondary list-disc list-inside">
          {pricingItems(copy, 'includedItems').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-text-muted leading-relaxed">
        <span className="font-medium text-text-secondary">
          {pricingText(copy, 'colTurnaround')}:{' '}
        </span>
        {pricingText(copy, 'turnaroundFootnote')}
      </p>
      <p className="text-xs text-text-muted leading-relaxed max-w-3xl">
        {pricingText(copy, 'footnote1')}
      </p>
      <div className="grid md:grid-cols-2 gap-3">
        <div className="panel p-5">
          <p className="text-sm font-medium text-text-primary">
            {pricingText(copy, 'totalCostTitle')}
          </p>
          <p className="mt-2 text-sm text-text-secondary leading-relaxed">
            {pricingText(copy, 'totalCostBody')}
          </p>
        </div>
        <div className="panel p-5 border-l-[3px] border-l-accent-brand">
          <p className="text-sm font-medium text-text-primary">
            {pricingText(copy, 'upchargeTitle')}
          </p>
          <p className="mt-2 text-sm text-text-secondary leading-relaxed">
            {pricingText(copy, 'upchargeBody')}
          </p>
        </div>
      </div>
      <div className="panel p-5">
        <p className="text-sm font-medium text-text-primary">
          {pricingText(copy, 'riskTitle')}
        </p>
        <div className="mt-3 grid md:grid-cols-3 gap-4">
          {(copy.riskItems ?? en.psaGradingPage.pricing.riskItems).map((item) => (
            <div key={item.title}>
              <p className="text-sm font-semibold text-text-primary">{item.title}</p>
              <p className="mt-1 text-sm text-text-secondary leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>

      <PsaPricingHistoryDetails
        title={pricingText(copy, 'historyTitlePrevious')}
        note={pricingText(copy, 'historyNotePrevious')}
        rows={previousRows}
        copy={copy}
        renameReg={false}
      />
      <PsaPricingHistoryDetails
        title={pricingText(copy, 'historyTitle')}
        note={pricingText(copy, 'historyNote')}
        rows={historyRows}
        copy={copy}
        renameReg={true}
      />

      <div className="panel-raised p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-sm text-text-secondary">{pricingText(copy, 'bookFooter')}</p>
        <a href={PSA_DROP_OFF_SECTION_HREF} className="btn btn-primary shrink-0 min-h-[44px]">
          <MapPin className="w-4 h-4" aria-hidden="true" />
          <span>{pricingText(copy, 'ctaBook')}</span>
        </a>
      </div>
    </div>
  );
}
