import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyPasteNames,
  bulkSaveIssue,
  cardCountFromSlots,
  cardsReadyForSave,
  cleanPsaLine,
  deleteCard,
  filledNameCount,
  hasOddLeftover,
  insertBlankAfter,
  pageBounds,
  pairSlots,
  parsePsaPaste,
  reorderPairsOnPage,
  reorderSlotsOnPage,
  type IntakePhotoSlot,
} from './intake-bulk';

function slot(id: string, named = true): IntakePhotoSlot {
  return {
    id,
    file: named ? new File([new Uint8Array([1])], `${id}.jpg`, { type: 'image/jpeg' }) : null,
    previewUrl: named ? `blob:${id}` : null,
  };
}

describe('pairSlots', () => {
  it('pairs even index as front and odd as back', () => {
    const slots = [slot('1f'), slot('1b'), slot('2f'), slot('2b')];
    const cards = pairSlots(slots);
    assert.equal(cardCountFromSlots(slots), 2);
    assert.equal(hasOddLeftover(slots), false);
    assert.equal(cards[0]?.front?.id, '1f');
    assert.equal(cards[0]?.back?.id, '1b');
    assert.equal(cards[1]?.front?.id, '2f');
    assert.equal(cards[1]?.back?.id, '2b');
  });

  it('flags leftover odd photo', () => {
    const slots = [slot('1f'), slot('1b'), slot('2f')];
    assert.equal(hasOddLeftover(slots), true);
    assert.equal(pairSlots(slots)[1]?.back, null);
  });
});

describe('pageBounds', () => {
  it('pages 16 cards by default size', () => {
    const first = pageBounds(20, 0, 16);
    assert.equal(first.totalPages, 2);
    assert.equal(first.startCard, 1);
    assert.equal(first.endCard, 16);
    const second = pageBounds(20, 1, 16);
    assert.equal(second.startCard, 17);
    assert.equal(second.endCard, 20);
  });

  it('clamps page past the last page', () => {
    const bounds = pageBounds(4, 9, 16);
    assert.equal(bounds.page, 0);
    assert.equal(bounds.endCard, 4);
  });
});

describe('cleanPsaLine', () => {
  it('keeps 4-digit years and strips line numbers', () => {
    assert.equal(cleanPsaLine('1. 1999 Pokemon Game #4 Charizard Holo'), '1999 Pokemon Game #4 Charizard Holo');
    assert.equal(cleanPsaLine('2023 Topps Chrome #1 Player'), '2023 Topps Chrome #1 Player');
  });

  it('strips markdown, bullets, and echoed badges', () => {
    assert.equal(cleanPsaLine('**1999 Pokemon**'), '1999 Pokemon');
    assert.equal(cleanPsaLine('- 2023 Topps'), '2023 Topps');
    assert.equal(cleanPsaLine('#1 2023 Topps Chrome'), '2023 Topps Chrome');
    assert.equal(cleanPsaLine('Here are the names:'), '');
  });
});

describe('parsePsaPaste / applyPasteNames', () => {
  it('writes cleaned lines into the page range and clears old names', () => {
    const names = applyPasteNames(
      { 1: 'old', 3: 'keep' },
      parsePsaPaste('1. 1999 Card A\n```\n2) 2023 Card B\n'),
      1,
      2,
    );
    assert.equal(names[1], '1999 Card A');
    assert.equal(names[2], '2023 Card B');
    assert.equal(names[3], 'keep');
    assert.equal(filledNameCount(names, 3), 3);
  });
});

describe('reorder', () => {
  it('reorders raw slots on the current page', () => {
    const slots = [slot('a'), slot('b'), slot('c'), slot('d')];
    const next = reorderSlotsOnPage(slots, 0, 4, ['b', 'a', 'c', 'd']);
    assert.deepEqual(
      next.map((item) => item.id),
      ['b', 'a', 'c', 'd'],
    );
  });

  it('moves whole pairs and keeps names with the pair', () => {
    const slots = [slot('1f'), slot('1b'), slot('2f'), slot('2b')];
    const result = reorderPairsOnPage(slots, { 1: 'Alpha', 2: 'Beta' }, 1, 2, [2, 1]);
    assert.deepEqual(
      result.slots.map((item) => item.id),
      ['2f', '2b', '1f', '1b'],
    );
    assert.equal(result.names[1], 'Beta');
    assert.equal(result.names[2], 'Alpha');
  });
});

describe('delete and blank', () => {
  it('deletes a pair and remaps later names', () => {
    const slots = [slot('1f'), slot('1b'), slot('2f'), slot('2b'), slot('3f'), slot('3b')];
    const result = deleteCard(slots, { 1: 'A', 2: 'B', 3: 'C' }, 2);
    assert.deepEqual(
      result.slots.map((item) => item.id),
      ['1f', '1b', '3f', '3b'],
    );
    assert.equal(result.names[1], 'A');
    assert.equal(result.names[2], 'C');
  });

  it('inserts a blank slot after the given id', () => {
    const slots = [slot('1f'), slot('2f')];
    const next = insertBlankAfter(slots, '1f', slot('blank', false));
    assert.deepEqual(
      next.map((item) => item.id),
      ['1f', 'blank', '2f'],
    );
  });
});

describe('bulkSaveIssue', () => {
  it('blocks odd leftover, missing front, and missing name', () => {
    assert.equal(bulkSaveIssue([], {}), 'Upload card photos.');
    assert.equal(
      bulkSaveIssue([slot('1f')], { 1: 'A' }),
      'Photo count must be even: front then back for each card.',
    );
    assert.equal(
      bulkSaveIssue([slot('blank', false), slot('1b')], { 1: 'A' }),
      'Every card needs a front photo.',
    );
    assert.equal(bulkSaveIssue([slot('1f'), slot('1b')], {}), 'Every card needs a name.');
  });

  it('returns files when ready', () => {
    const ready = cardsReadyForSave([slot('1f'), slot('1b')], { 1: '  Alpha  ' });
    assert.equal(ready.length, 1);
    assert.equal(ready[0]?.cardName, 'Alpha');
    assert.equal(ready[0]?.front.name, '1f.jpg');
    assert.equal(ready[0]?.back?.name, '1b.jpg');
  });
});
