import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cardIndexesReadyToSkip, driveSkipIdsForSavedCards } from './drive-import-skip';

const listed = [
  { id: 'f1', name: '1f.jpg' },
  { id: 'b1', name: '1b.jpg' },
  { id: 'f2', name: '2f.jpg' },
  { id: 'b2', name: '2b.jpg' },
];

describe('driveSkipIdsForSavedCards', () => {
  it('skips Drive files for cards already stored with matching names', () => {
    const skip = driveSkipIdsForSavedCards(listed, [
      {
        index: 1,
        frontUrl: '/front',
        backUrl: '/back',
        frontFile: '1f.jpg',
        backFile: '1b.jpg',
      },
      {
        index: 2,
        frontUrl: null,
        backUrl: null,
        frontFile: null,
        backFile: null,
      },
    ]);
    assert.deepEqual([...skip].sort(), ['b1', 'f1']);
  });

  it('does not skip when stored filenames belong to another folder', () => {
    const skip = driveSkipIdsForSavedCards(listed, [
      {
        index: 1,
        frontUrl: '/front',
        backUrl: '/back',
        frontFile: 'other-front.jpg',
        backFile: 'other-back.jpg',
      },
    ]);
    assert.equal(skip.size, 0);
  });
});

describe('cardIndexesReadyToSkip', () => {
  it('skips saved cards when there is no replacement pair', () => {
    const skip = cardIndexesReadyToSkip(
      [
        {
          index: 1,
          frontUrl: '/front',
          backUrl: '/back',
          frontFile: '1f.jpg',
          backFile: '1b.jpg',
        },
      ],
      [null],
    );
    assert.deepEqual([...skip], [1]);
  });

  it('uploads again when local filenames differ', () => {
    const skip = cardIndexesReadyToSkip(
      [
        {
          index: 1,
          frontUrl: '/front',
          backUrl: '/back',
          frontFile: '1f.jpg',
          backFile: '1b.jpg',
        },
      ],
      [{ frontName: 'new-front.jpg', backName: 'new-back.jpg' }],
    );
    assert.equal(skip.size, 0);
  });
});
