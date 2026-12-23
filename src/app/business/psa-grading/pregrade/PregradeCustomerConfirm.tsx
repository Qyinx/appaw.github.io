'use client';

import { CUSTOMER_BANDS } from '@/lib/grading/pregrade-customer-bands';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';
import { countByBand, decisionCounts, type DecisionMap } from '@/lib/grading/pregrade-customer-flow';
import type { PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';
import { BandChip } from './PregradeCustomerMarks';
import PregradeCustomerLegal from './PregradeCustomerLegal';

export default function PregradeCustomerConfirm({
  cards,
  decisions,
  zh,
  decls,
  error,
  onDecl,
  onTerms,
  onSign,
  onBack,
}: {
  cards: PublicPregradeCard[];
  decisions: DecisionMap;
  zh: boolean;
  decls: { ownership: boolean; pickup: boolean; pdpo: boolean };
  error: string;
  onDecl: (key: 'ownership' | 'pickup' | 'pdpo', checked: boolean) => void;
  onTerms: () => void;
  onSign: () => void;
  onBack: () => void;
}) {
  const copy = customerCopy(zh);
  const counts = decisionCounts(cards, decisions);
  const ready = decls.ownership && decls.pickup && decls.pdpo;
  return (
    <section className="pg-screen">
      <h1>{copy.confirmTitle}</h1>
      <div className="pg-tallies">
        <div className="pg-tally go">
          <div className="v pg-num">{counts.go}</div>
          <div className="k">{copy.goSubmit}</div>
        </div>
        <div className="pg-tally not">
          <div className="v pg-num">{counts.not}</div>
          <div className="k">{copy.nogoReturn}</div>
        </div>
      </div>
      <div className="pg-panel">
        <h2>{copy.byBand}</h2>
        <table>
          <thead>
            <tr>
              <th>{copy.bandCol}</th>
              <th className="r">GO</th>
              <th className="r">NO GO</th>
            </tr>
          </thead>
          <tbody>
            {CUSTOMER_BANDS.map((band) => {
              const row = countByBand(cards, decisions, band);
              return (
                <tr key={band}>
                  <td>
                    <BandChip band={band} zh={zh} size="sm" />
                  </td>
                  <td className="r pg-num">
                    {copy.cardCount(row.go)}
                  </td>
                  <td className="r pg-num">
                    {copy.cardCount(row.not)}
                  </td>
                </tr>
              );
            })}
            <tr className="sumtotal">
              <td>{copy.totalCards(cards.length)}</td>
              <td className="r pg-num">
                {copy.cardCount(counts.go)}
              </td>
              <td className="r pg-num">
                {copy.cardCount(counts.not)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="pg-panel">
        <h2>{copy.stepConfirm}</h2>
        <label className="pg-consent">
          <input type="checkbox" checked={decls.ownership} onChange={(e) => onDecl('ownership', e.target.checked)} />
          <span>{copy.ownership}</span>
        </label>
        <label className="pg-consent">
          <input type="checkbox" checked={decls.pickup} onChange={(e) => onDecl('pickup', e.target.checked)} />
          <span>{copy.pickup}</span>
        </label>
        <label className="pg-consent">
          <input type="checkbox" checked={decls.pdpo} onChange={(e) => onDecl('pdpo', e.target.checked)} />
          <span>{copy.pdpo}</span>
        </label>
        <button type="button" className="pg-backlink" onClick={onTerms}>
          {copy.terms}
        </button>
      </div>
      {error ? (
        <p className="pg-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="pg-dock">
        <button type="button" className="pg-cta pg-cta-primary" disabled={!ready} onClick={onSign}>
          {ready ? copy.proceedSign : copy.confirmEach}
        </button>
        <button type="button" className="pg-backlink" onClick={onBack}>
          ← {copy.revise}
        </button>
        <PregradeCustomerLegal zh={zh} />
      </div>
    </section>
  );
}
