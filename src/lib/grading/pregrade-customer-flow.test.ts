import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyBulkGo,
  decisionCounts,
  filteredCards,
  hairlinePercent,
  nextPendingCard,
  padId,
} from './pregrade-customer-flow';
import type { PublicPregradeCard } from './pregrade-customer-payload';

function card(partial: Partial<PublicPregradeCard> & Pick<PublicPregradeCard, 'id' | 'index'>): PublicPregradeCard {
  return {
    frontUrl: '/front',
    backUrl: '/back',
    pregradeLevel: 'good_condition',
    overallIssues: [],
    optionalNote: '',
    decision: null,
    pickedUp: false,
    pins: [],
    ...partial,
  };
}

const cards = [
  card({ id: '1', index: 1, pregradeLevel: 'high_potential' }),
  card({ id: '2', index: 2, pregradeLevel: 'good_condition' }),
  card({
    id: '3',
    index: 3,
    pregradeLevel: 'noticeable_flaw',
    pins: [{ id: 'p', side: 'front', x: 10, y: 10, label: 'Scratch', severity: 'noticeable' }],
  }),
  card({ id: '4', index: 4, pregradeLevel: 'not_recommended' }),
];

describe('padId', () => {
  it('pads to the width of the total', () => {
    assert.equal(padId(1, 21), '01');
    assert.equal(padId(7, 100), '007');
  });
});

describe('decisionCounts', () => {
  it('starts with every card pending', () => {
    assert.deepEqual(decisionCounts(cards, {}), { go: 0, not: 0, pend: 4, decided: 0 });
  });
});

describe('filteredCards', () => {
  it('keeps original order and applies band plus list filters', () => {
    const decisions = { '1': 'GO' as const, '3': 'NO-GO' as const };
    assert.deepEqual(
      filteredCards(cards, decisions, 'high', 'all').map((item) => item.id),
      ['1'],
    );
    assert.deepEqual(
      filteredCards(cards, decisions, null, 'pend').map((item) => item.id),
      ['2', '4'],
    );
    assert.deepEqual(
      filteredCards(cards, decisions, null, 'go').map((item) => item.id),
      ['1'],
    );
  });
});

describe('nextPendingCard', () => {
  it('walks original order and wraps', () => {
    const decisions = { '2': 'GO' as const };
    assert.equal(nextPendingCard(cards, decisions, 2)?.id, '3');
    assert.equal(nextPendingCard(cards, { '1': 'GO', '2': 'GO', '3': 'NO-GO', '4': 'NO-GO' }, 4), null);
  });
});

describe('applyBulkGo', () => {
  it('marks high and upper as GO and clears the rest', () => {
    const next = applyBulkGo(cards, { '3': 'NO-GO', '4': 'GO' });
    assert.equal(next['1'], 'GO');
    assert.equal(next['2'], 'GO');
    assert.equal(next['3'], undefined);
    assert.equal(next['4'], undefined);
  });
});

describe('hairlinePercent', () => {
  it('advances inside the review step as cards are decided', () => {
    assert.equal(hairlinePercent(1, 0, 4), 0);
    assert.equal(hairlinePercent(2, 0, 4), 25);
    assert.equal(hairlinePercent(2, 4, 4), 50);
    assert.equal(hairlinePercent(5, 4, 4), 100);
  });
});
