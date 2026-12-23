import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { recommendedDecision, recommendedDecisionForCard } from './pregrade-customer-copy';
import { initialDecision, normalizePublicCard } from './pregrade-customer-payload';
import { localizeCustomerViewUrl } from './pregrade-api';

describe('recommendedDecision', () => {
  it('preselects submit for favourable grades', () => {
    assert.equal(recommendedDecision('high_potential'), 'GO');
    assert.equal(recommendedDecision('good_condition'), 'GO');
  });

  it('preselects do-not-submit for caution grades', () => {
    assert.equal(recommendedDecision('noticeable_flaw'), 'NO-GO');
    assert.equal(recommendedDecision('not_recommended'), 'NO-GO');
    assert.equal(recommendedDecision(null), 'NO-GO');
  });
});

describe('normalizePublicCard', () => {
  it('keeps pins, issues, and note, and accepts face as side', () => {
    const card = normalizePublicCard({
      id: 'c1',
      index: 15,
      frontUrl: '/front',
      backUrl: '/back',
      pregradeLevel: 'good_condition',
      overallIssues: ['Rough cut'],
      optionalNote: 'Check the corner.',
      pins: [{ face: 'back', x: 88, y: 28, label: 'Stain / print', severity: 'minor' }],
    });
    assert.ok(card);
    assert.equal(card?.overallIssues[0], 'Rough cut');
    assert.equal(card?.optionalNote, 'Check the corner.');
    assert.equal(card?.pins[0]?.side, 'back');
    assert.equal(card?.pins[0]?.severity, 'minor');
    assert.equal(initialDecision(card!), 'GO');
    assert.equal(recommendedDecisionForCard(card!), 'GO');
  });

  it('preselects NOT GO when noticeable pins cap a high staff level', () => {
    const card = normalizePublicCard({
      id: 'c3',
      index: 1,
      pregradeLevel: 'high_potential',
      pins: [{ side: 'front', x: 94, y: 30, label: 'Crease', severity: 'noticeable' }],
    });
    assert.equal(initialDecision(card!), 'NO-GO');
  });

  it('treats missing arrays as empty', () => {
    const card = normalizePublicCard({ id: 'c2', index: 2 });
    assert.deepEqual(card?.pins, []);
    assert.deepEqual(card?.overallIssues, []);
  });
});

describe('localizeCustomerViewUrl', () => {
  it('adds /zh for Chinese and strips it for English', () => {
    const en = 'https://appaw.store/business/psa-grading/pregrade/?t=abc';
    const zh = 'https://appaw.store/zh/business/psa-grading/pregrade/?t=abc';
    assert.equal(localizeCustomerViewUrl(en, 'zh'), zh);
    assert.equal(localizeCustomerViewUrl(zh, 'en'), en);
    assert.equal(localizeCustomerViewUrl(zh, 'zh'), zh);
  });
});
