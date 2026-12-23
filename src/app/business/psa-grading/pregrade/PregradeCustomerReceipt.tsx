'use client';

import { useState } from 'react';
import { customerBand } from '@/lib/grading/pregrade-customer-bands';
import { customerCopy } from '@/lib/grading/pregrade-customer-copy';
import {
  BAND_STYLE,
  RECEIPT_PAGE,
  decisionCounts,
  decisionOf,
  padId,
  sortedCards,
  type DecisionMap,
} from '@/lib/grading/pregrade-customer-flow';
import type { PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';
import { BandChip, DecisionState } from './PregradeCustomerMarks';
import PregradeCustomerLegal from './PregradeCustomerLegal';

export default function PregradeCustomerReceipt({
  cards,
  decisions,
  zh,
  publicCode,
  confirmedAt,
  evidenceHash,
  whatsappUrl,
  whatsappText,
  hasOrders,
  allNoGo,
  onPay,
}: {
  cards: PublicPregradeCard[];
  decisions: DecisionMap;
  zh: boolean;
  publicCode: string;
  confirmedAt: string;
  evidenceHash: string;
  whatsappUrl: string;
  whatsappText: string;
  hasOrders: boolean;
  allNoGo: boolean;
  onPay: () => void;
}) {
  const copy = customerCopy(zh);
  const counts = decisionCounts(cards, decisions);
  const ordered = sortedCards(cards);
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? ordered : ordered.slice(0, RECEIPT_PAGE);

  return (
    <section className="pg-screen">
      <div className="pg-receiptmark">✓</div>
      <h1>{copy.confirmed}</h1>
      <p className="pg-lede">{copy.receiptBody(counts.go, counts.not)}</p>
      {allNoGo ? (
        <div className="pg-paystatus">
          <b>{copy.payNone}</b>
        </div>
      ) : null}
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
        <h2>{copy.detail}</h2>
        {shown.map((card) => {
          const band = customerBand(card);
          return (
            <div key={card.id} className="pg-cardrow sum">
              <span className="spine" style={{ background: band ? BAND_STYLE[band].color : 'transparent' }} />
              <span className="cardidx pg-num">{padId(card.index, cards.length)}</span>
              <span className="cardno">{copy.card(card.index)}</span>
              {band ? <BandChip band={band} zh={zh} size="sm" /> : null}
              <span className="sp" />
              <DecisionState decision={decisionOf(card, decisions)} zh={zh} />
            </div>
          );
        })}
        {!expanded && ordered.length > RECEIPT_PAGE ? (
          <button type="button" className="pg-expandbtn" onClick={() => setExpanded(true)}>
            {copy.showAll(ordered.length)}
          </button>
        ) : null}
      </div>
      <p className="pg-meta">{copy.disclaimer}</p>
      {publicCode || confirmedAt ? (
        <p className="pg-meta">
          {publicCode}
          {publicCode && confirmedAt ? ' · ' : ''}
          {confirmedAt}
        </p>
      ) : null}
      {evidenceHash ? <p className="pg-meta">{evidenceHash}</p> : null}
      <div className="pg-dock">
        {hasOrders ? (
          <button type="button" className="pg-cta pg-cta-primary" onClick={onPay}>
            {copy.payTitle}
          </button>
        ) : (
          <a className="pg-cta pg-cta-primary pg-cta-link" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            {copy.openWhatsapp}
          </a>
        )}
        {hasOrders ? (
          <a className="pg-ghost pg-cta-link" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            {copy.openWhatsapp}
          </a>
        ) : (
          <button type="button" className="pg-ghost" onClick={() => void navigator.clipboard.writeText(whatsappText)}>
            {copy.copyReceipt}
          </button>
        )}
        <PregradeCustomerLegal zh={zh} />
      </div>
    </section>
  );
}
