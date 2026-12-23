import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  PREGRADE_CARD_SLIDE_MS,
  PREGRADE_FACE_MS,
  PREGRADE_SELECT_HOLD_MS,
  PREGRADE_SHEET_MS,
  hapticTap,
  motionMs,
} from './pregrade-customer-motion';

describe('pregrade customer motion', () => {
  it('uses the interaction-pass durations', () => {
    assert.equal(PREGRADE_SELECT_HOLD_MS, 250);
    assert.equal(PREGRADE_CARD_SLIDE_MS, 250);
    assert.equal(PREGRADE_SHEET_MS, 250);
    assert.equal(PREGRADE_FACE_MS, 150);
    assert.equal(motionMs(250), 250);
  });

  it('guards haptic taps when vibration is unavailable', () => {
    assert.doesNotThrow(() => hapticTap());
  });
});
