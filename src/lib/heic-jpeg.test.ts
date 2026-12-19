import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isHeicHeader, looksLikeHeicName } from './heic-jpeg';

function ftyp(major: string, compatible: string[] = []): Uint8Array {
  const brands = [major, '....', ...compatible];
  const bytes = new Uint8Array(8 + brands.length * 4);
  bytes.set([0, 0, 0, bytes.length], 0);
  bytes.set([0x66, 0x74, 0x79, 0x70], 4); // ftyp
  brands.forEach((brand, index) => {
    const padded = brand.padEnd(4, ' ').slice(0, 4);
    for (let i = 0; i < 4; i += 1) bytes[8 + index * 4 + i] = padded.charCodeAt(i);
  });
  return bytes;
}

describe('isHeicHeader', () => {
  it('accepts iPhone HEIC major brands', () => {
    assert.equal(isHeicHeader(ftyp('heic')), true);
    assert.equal(isHeicHeader(ftyp('mif1', ['heic'])), true);
  });

  it('rejects JPEG, PNG, and AVIF headers', () => {
    assert.equal(isHeicHeader(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0)), false);
    assert.equal(isHeicHeader(ftyp('avif', ['mif1'])), false);
    assert.equal(isHeicHeader(new Uint8Array(4)), false);
  });
});

describe('looksLikeHeicName', () => {
  it('matches HEIC and HEIF extensions', () => {
    assert.equal(looksLikeHeicName('IMG_3952.HEIC'), true);
    assert.equal(looksLikeHeicName('card.heif'), true);
    assert.equal(looksLikeHeicName('card.jpg'), false);
  });
});
