import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isLandscapeSize } from './compress-image';

describe('isLandscapeSize', () => {
  it('treats wider-than-tall as landscape', () => {
    assert.equal(isLandscapeSize(1600, 900), true);
    assert.equal(isLandscapeSize(900, 1600), false);
    assert.equal(isLandscapeSize(1000, 1000), false);
  });
});
