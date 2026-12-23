import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IntakePhotoSlot } from './intake-bulk';
import { formatPhoneDisplay } from './phone';
import {
  currentIntakeStep,
  duplicateNameCards,
  intakeMissingReason,
  phoneFormatIssue,
} from './intake-workflow';

function slot(id: string): IntakePhotoSlot {
  return {
    id,
    file: new File([new Uint8Array([1])], `${id}.jpg`, { type: 'image/jpeg' }),
    previewUrl: `blob:${id}`,
  };
}

describe('phoneFormatIssue', () => {
  it('allows an empty phone and rejects a short number', () => {
    assert.equal(phoneFormatIssue(''), '');
    assert.equal(phoneFormatIssue('123'), 'Enter a valid phone number.');
    assert.equal(phoneFormatIssue('91234567'), '');
    assert.equal(phoneFormatIssue('+86 138 0013 8000'), '');
    assert.equal(phoneFormatIssue('123456789'), 'Enter a valid phone number.');
  });
});

describe('formatPhoneDisplay', () => {
  it('spaces a stored HK number to match the intake example', () => {
    assert.equal(formatPhoneDisplay('+85292851189'), '+852 9285 1189');
    assert.equal(formatPhoneDisplay('92851189'), '+852 9285 1189');
    assert.equal(formatPhoneDisplay('123'), '123');
  });
});

describe('intakeMissingReason', () => {
  it('asks for the customer name first after a valid batch', () => {
    const missing = intakeMissingReason({
      batchReferenceCode: 'BAT-2026-07-EXP-3',
      customerName: '',
      phoneNumber: '91234567',
      slots: [],
      names: {},
    });
    assert.equal(missing.reason, 'Enter the customer name.');
    assert.equal(missing.field, 'customerName');
  });

  it('blocks save until phone is present because the order API requires it', () => {
    const missing = intakeMissingReason({
      batchReferenceCode: 'BAT-2026-07-EXP-3',
      customerName: 'Ada',
      phoneNumber: '',
      slots: [slot('1f'), slot('1b')],
      names: { 1: 'Alpha' },
    });
    assert.equal(missing.field, 'phoneNumber');
  });
});

describe('currentIntakeStep', () => {
  it('advances from customer to photos to names to save', () => {
    const base = {
      batchReferenceCode: 'BAT-2026-07-EXP-3',
      customerName: 'Ada',
      phoneNumber: '91234567',
    };
    assert.equal(currentIntakeStep({ ...base, customerName: '', slots: [], names: {} }), 1);
    assert.equal(currentIntakeStep({ ...base, slots: [], names: {} }), 2);
    assert.equal(
      currentIntakeStep({ ...base, slots: [slot('1f'), slot('1b')], names: {} }),
      3,
    );
    assert.equal(
      currentIntakeStep({
        ...base,
        slots: [slot('1f'), slot('1b'), slot('2f'), slot('2b')],
        names: { 1: 'Alpha' },
      }),
      4,
    );
    assert.equal(
      currentIntakeStep({
        ...base,
        slots: [slot('1f'), slot('1b')],
        names: { 1: 'Alpha' },
      }),
      5,
    );
  });
});

describe('duplicateNameCards', () => {
  it('flags repeated names case-insensitively', () => {
    const dupes = duplicateNameCards({ 1: 'Pikachu', 2: 'pikachu', 3: 'Eevee' }, 3);
    assert.equal(dupes.has(1), true);
    assert.equal(dupes.has(2), true);
    assert.equal(dupes.has(3), false);
  });
});
