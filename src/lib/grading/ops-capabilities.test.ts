import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  filterIntakeItemDraft,
  filterItemWritePayload,
  opsCapabilities,
} from './ops-capabilities.ts';

describe('opsCapabilities (UI flags only)', () => {
  it('grader: price + payment + structural; no batch create / money overview', () => {
    const caps = opsCapabilities({
      id: '1',
      email: 'g@x',
      displayName: 'G',
      role: 'grader',
      assignedPartnerIds: ['p1'],
    });
    assert.equal(caps.canWritePrice, true);
    assert.equal(caps.canWriteStructural, true);
    assert.equal(caps.canWritePayment, true);
    assert.equal(caps.canViewPaymentMoney, false);
    assert.equal(caps.canCreateBatch, false);
  });

  it('store_manager: payment + batch create, no price / structural', () => {
    const caps = opsCapabilities({
      id: '2',
      email: 'm@x',
      displayName: 'M',
      role: 'store_manager',
      assignedPartnerIds: ['p1'],
    });
    assert.equal(caps.canWritePayment, true);
    assert.equal(caps.canViewPaymentMoney, true);
    assert.equal(caps.canCreateBatch, true);
    assert.equal(caps.canWritePrice, false);
    assert.equal(caps.canWriteStructural, false);
  });

  it('super_admin: all flags on', () => {
    const caps = opsCapabilities({
      id: '3',
      email: 'a@x',
      displayName: 'A',
      role: 'super_admin',
      assignedPartnerIds: [],
    });
    assert.equal(caps.canWritePrice, true);
    assert.equal(caps.canWritePayment, true);
    assert.equal(caps.canViewPaymentMoney, true);
    assert.equal(caps.canWriteStructural, true);
    assert.equal(caps.canCreateBatch, true);
    assert.equal(caps.canManageOps, true);
  });
});

describe('filterItemWritePayload', () => {
  it('keeps payment + price fields for grader', () => {
    const caps = opsCapabilities({
      id: '1',
      email: 'g@x',
      displayName: 'G',
      role: 'grader',
      assignedPartnerIds: [],
    });
    const filtered = filterItemWritePayload(
      { totalCost: 100, isPaid: true, receivedCost: 50, cardName: 'X' },
      caps,
    );
    assert.equal(filtered.totalCost, 100);
    assert.equal(filtered.cardName, 'X');
    assert.equal(filtered.isPaid, true);
    assert.equal(filtered.receivedCost, 50);
  });

  it('strips price for store_manager', () => {
    const caps = opsCapabilities({
      id: '2',
      email: 'm@x',
      displayName: 'M',
      role: 'store_manager',
      assignedPartnerIds: [],
    });
    const filtered = filterItemWritePayload(
      { totalCost: 100, isPaid: true, receivedCost: 50 },
      caps,
    );
    assert.equal(filtered.totalCost, undefined);
    assert.equal(filtered.isPaid, true);
    assert.equal(filtered.receivedCost, 50);
  });
});

describe('filterIntakeItemDraft', () => {
  it('keeps payment for grader draft', () => {
    const caps = opsCapabilities({
      id: '1',
      email: 'g@x',
      displayName: 'G',
      role: 'grader',
      assignedPartnerIds: [],
    });
    const draft = filterIntakeItemDraft(
      {
        cardName: 'Card',
        isPaid: true,
        totalCost: 80,
        receivedCost: 80,
        psaUpgraded: false,
      },
      caps,
    );
    assert.equal(draft.totalCost, 80);
    assert.equal(draft.isPaid, true);
    assert.equal(draft.receivedCost, 80);
  });
});
