import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cardCanCollapse, cardNeedsAttention, nextAttentionIndex } from './pregrade-customer-attention';
import { bandLabel, customerBand, decisionForBand, CUSTOMER_BANDS } from './pregrade-customer-bands';
import {
  CUSTOMER_COPY,
  customerBandReason,
  customerBandSummary,
  customerFlawTypeChips,
  customerHeadline,
  customerPinDetail,
  customerPinNumber,
  customerSeverity,
  pinPositionWord,
  recommendedDecisionForCard,
} from './pregrade-customer-copy';
import { initialDecision } from './pregrade-customer-payload';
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

const card1Pins = [
  { id: 'p1', side: 'front' as const, x: 83, y: 17, label: 'Stain / print', severity: 'noticeable' as const },
  { id: 'p2', side: 'front' as const, x: 83, y: 30, label: 'Scratch', severity: 'noticeable' as const },
  { id: 'p3', side: 'front' as const, x: 83, y: 60, label: 'Scratch', severity: 'noticeable' as const },
  { id: 'p4', side: 'front' as const, x: 57, y: 34, label: 'White spot / edge', severity: 'noticeable' as const },
  { id: 'p5', side: 'front' as const, x: 94, y: 30, label: 'Crease', severity: 'noticeable' as const },
];

function customerCopyBlob(): string {
  const parts: string[] = [];
  for (const locale of [CUSTOMER_COPY.zh, CUSTOMER_COPY.en]) {
    for (const value of Object.values(locale)) {
      if (typeof value === 'string') parts.push(value);
      else if (typeof value === 'function') {
        parts.push(String(value(21)));
        parts.push(String(value(1, 21)));
        parts.push(String(value(2, 3, 4)));
        parts.push(String(value('PG', 2, 3, [1, 2], [3])));
      } else if (value && typeof value === 'object') {
        parts.push(...Object.values(value).map(String));
      }
    }
  }
  for (const band of CUSTOMER_BANDS) {
    parts.push(bandLabel(band, true), bandLabel(band, false));
  }
  parts.push(
    customerBandSummary(21, { high: 1, upper: 16, mid: 4, lower: 0 }, true),
    customerBandSummary(21, { high: 1, upper: 16, mid: 4, lower: 0 }, false),
    customerBandReason(card({ id: '1', index: 1, pregradeLevel: 'high_potential', pins: card1Pins }), true),
    customerBandReason(card({ id: '1', index: 1, pregradeLevel: 'high_potential', pins: card1Pins }), false),
    customerBandReason(card({ id: '21', index: 21, pregradeLevel: 'high_potential' }), true),
    customerBandReason(card({ id: '21', index: 21, pregradeLevel: 'high_potential' }), false),
    customerPinDetail({ ...card1Pins[0], number: 1 }, true),
    customerPinDetail({ ...card1Pins[0], number: 1 }, false),
    customerSeverity({ severity: 'minor' }, false),
    customerSeverity({ severity: 'noticeable' }, false),
    customerSeverity({ severity: 'major' }, false),
  );
  return parts.join('\n');
}

describe('customerBand', () => {
  it('downgrades Card 1 below Expected high and keeps a flawless Card 21 on Expected high', () => {
    const one = card({ id: '1', index: 1, pregradeLevel: 'high_potential', pins: card1Pins });
    const twentyOne = card({ id: '21', index: 21, pregradeLevel: 'high_potential', pins: [] });
    assert.equal(customerBand(one), 'mid');
    assert.equal(customerBand(twentyOne), 'high');
    assert.equal(customerHeadline(one, true), '預計中等');
    assert.equal(customerHeadline(twentyOne, true), '預計高分');
    assert.notEqual(customerHeadline(one, true), customerHeadline(twentyOne, true));
    assert.equal(customerHeadline(one, false), 'Expected mid');
    assert.equal(customerHeadline(twentyOne, false), 'Expected high');
  });

  it('caps a major pin at Expected lower and minor-only pins below Expected high', () => {
    assert.equal(
      customerBand(
        card({
          id: 'm',
          index: 2,
          pregradeLevel: 'high_potential',
          pins: [{ id: 'p', side: 'front', x: 10, y: 10, label: 'Dent', severity: 'major' }],
        }),
      ),
      'lower',
    );
    assert.equal(
      customerBand(
        card({
          id: 'n',
          index: 3,
          pregradeLevel: 'high_potential',
          pins: [{ id: 'p', side: 'front', x: 10, y: 10, label: 'Scratch', severity: 'minor' }],
        }),
      ),
      'upper',
    );
    assert.equal(customerHeadline(card({ id: 'u', index: 4, pregradeLevel: 'good_condition' }), false), 'Expected upper');
    assert.equal(customerHeadline(card({ id: 'l', index: 5, pregradeLevel: 'not_recommended' }), true), '預計偏低');
  });
});

describe('customerBandReason', () => {
  it('matches the maison templates for Card 1 and Card 21', () => {
    const one = card({ id: '1', index: 1, pregradeLevel: 'high_potential', pins: card1Pins });
    const zh = customerBandReason(one, true);
    const en = customerBandReason(one, false);
    assert.equal(zh, '痕跡清晰可見，主要為刮痕，預計分數受影響。');
    assert.equal(en, 'Marks are clearly visible, mainly scratch, and may affect the grade.');
    assert.equal(zh.includes('5 處'), false);
    assert.equal(
      customerBandReason(card({ id: '21', index: 21, pregradeLevel: 'high_potential' }), true),
      '未見標示痕跡，品相理想。',
    );
    assert.equal(
      customerBandReason(card({ id: '21', index: 21, pregradeLevel: 'high_potential' }), false),
      'No marks noted; condition is ideal.',
    );
    assert.equal(
      customerBandReason(card({ id: 'n', index: 2, pregradeLevel: 'high_potential', optionalNote: '請留意右上摺痕。背面亦有輕微刮痕。' }), true),
      '請留意右上摺痕。',
    );
  });
});

describe('customer dashboard copy', () => {
  it('lists Card 1 flaw chips and keeps pin numbers continuous across sides', () => {
    const chips = customerFlawTypeChips(card1Pins, true);
    assert.deepEqual(
      chips.map((chip) => `${chip.name} ${chip.count}`),
      ['污漬 1', '刮痕 2', '白邊 1', '摺痕 1'],
    );
    const pins = [
      { id: 'front-1', side: 'front' as const },
      { id: 'back-1', side: 'back' as const },
    ];
    assert.equal(customerPinNumber(pins, 'front-1'), 1);
    assert.equal(customerPinNumber(pins, 'back-1'), 2);
    assert.equal(CUSTOMER_COPY.zh.legendMinor, '輕微');
    assert.equal(CUSTOMER_COPY.en.legendMinor, 'Faint');
    assert.equal(CUSTOMER_COPY.zh.nogoList, 'NO GO');
  });
});

describe('preselect', () => {
  it('follows the evidence band', () => {
    const one = card({ id: '1', index: 1, pregradeLevel: 'high_potential', pins: card1Pins });
    const twentyOne = card({ id: '21', index: 21, pregradeLevel: 'high_potential' });
    assert.equal(recommendedDecisionForCard(one), 'NO-GO');
    assert.equal(recommendedDecisionForCard(twentyOne), 'GO');
    assert.equal(initialDecision(one), 'NO-GO');
    assert.equal(initialDecision(twentyOne), 'GO');
    assert.equal(decisionForBand('upper'), 'GO');
    assert.equal(decisionForBand('lower'), 'NO-GO');
  });
});

describe('customer copy', () => {
  it('does not recommend or refuse submission', () => {
    const blob = customerCopyBlob();
    assert.equal(blob.includes('不建議送評'), false);
    assert.equal(blob.includes('值得送評'), false);
    assert.equal(blob.toLowerCase().includes('recommend'), false);
    assert.equal(blob.includes('Upper-mid'), false);
    assert.equal(/\bMid\b/.test(blob), false);
    assert.equal(/\bLower\b/.test(blob), false);
    assert.equal(blob.includes('預評結果'), false);
  });
});

describe('cardNeedsAttention', () => {
  it('flags mid and lower bands', () => {
    assert.equal(cardNeedsAttention(card({ id: 'a', index: 1, pregradeLevel: 'noticeable_flaw' })), true);
    assert.equal(cardNeedsAttention(card({ id: 'b', index: 2, pregradeLevel: 'not_recommended' })), true);
    assert.equal(
      cardNeedsAttention(
        card({
          id: 'c',
          index: 3,
          pregradeLevel: 'good_condition',
          pins: [{ id: 'p', side: 'front', x: 10, y: 10, label: 'Scratch', severity: 'noticeable' }],
        }),
      ),
      true,
    );
    assert.equal(cardNeedsAttention(card({ id: 'd', index: 4, pregradeLevel: 'high_potential' })), false);
  });
});

describe('cardCanCollapse', () => {
  it('treats high and upper as quick review cards', () => {
    assert.equal(cardCanCollapse(card({ id: 'a', index: 1, pregradeLevel: 'high_potential' })), true);
    assert.equal(cardCanCollapse(card({ id: 'b', index: 2, pregradeLevel: 'good_condition' })), true);
    assert.equal(
      cardCanCollapse(
        card({
          id: 'c',
          index: 3,
          pregradeLevel: 'good_condition',
          pins: [{ id: 'p', side: 'front', x: 10, y: 10, label: 'Scratch', severity: 'minor' }],
        }),
      ),
      true,
    );
    assert.equal(cardCanCollapse(card({ id: 'd', index: 4, pregradeLevel: 'noticeable_flaw' })), false);
  });
});

describe('nextAttentionIndex', () => {
  it('walks original card order', () => {
    const cards = [
      card({ id: '1', index: 1, pregradeLevel: 'high_potential', pins: [{ id: 'p', side: 'front', x: 1, y: 1, label: 'Scratch', severity: 'noticeable' }] }),
      card({ id: '2', index: 2, pregradeLevel: 'good_condition' }),
      card({ id: '3', index: 3, pregradeLevel: 'noticeable_flaw' }),
    ];
    assert.equal(nextAttentionIndex(cards, 1), 3);
    assert.equal(nextAttentionIndex(cards, 3), 1);
  });
});

describe('pinPositionWord', () => {
  it('maps corners and edges from the stored coordinate', () => {
    assert.equal(pinPositionWord(10, 10, true), '左上');
    assert.equal(pinPositionWord(90, 50, true), '右邊');
    assert.equal(pinPositionWord(94, 30, true), '右上');
    assert.equal(pinPositionWord(90, 90, false), 'bottom right');
  });
});
