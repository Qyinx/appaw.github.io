import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  hkLocalPhoneForWhatsApp,
  renderWhatsappTemplate,
  whatsappSendUrl,
} from './pregrade-whatsapp';

describe('hkLocalPhoneForWhatsApp', () => {
  it('accepts 8-digit local numbers', () => {
    assert.equal(hkLocalPhoneForWhatsApp('91234567'), '91234567');
  });

  it('strips +852 and 852 prefixes so 852 is never doubled', () => {
    assert.equal(hkLocalPhoneForWhatsApp('+85291234567'), '91234567');
    assert.equal(hkLocalPhoneForWhatsApp('85291234567'), '91234567');
    assert.equal(hkLocalPhoneForWhatsApp('+852 9123 4567'), '91234567');
  });

  it('strips spaces and dashes', () => {
    assert.equal(hkLocalPhoneForWhatsApp('9123 4567'), '91234567');
    assert.equal(hkLocalPhoneForWhatsApp('9123-4567'), '91234567');
    assert.equal(hkLocalPhoneForWhatsApp('+852-9123-4567'), '91234567');
  });

  it('rejects missing or non-HK numbers', () => {
    assert.equal(hkLocalPhoneForWhatsApp(''), null);
    assert.equal(hkLocalPhoneForWhatsApp(null), null);
    assert.equal(hkLocalPhoneForWhatsApp('+8613800138000'), null);
    assert.equal(hkLocalPhoneForWhatsApp('123'), null);
  });
});

describe('whatsappSendUrl', () => {
  it('encodes Chinese text and newlines', () => {
    const text = '您好，客人。\n連結';
    const url = whatsappSendUrl('9123-4567', text);
    assert.ok(url);
    assert.equal(url.startsWith('https://wa.me/85291234567?text='), true);
    assert.equal(url.includes('\n'), false);
    assert.equal(decodeURIComponent(url.split('text=')[1] || ''), text);
    assert.equal(url.includes('%0A'), true);
    assert.equal(url.includes('%E6%82%A8'), true);
  });

  it('returns null when phone is missing', () => {
    assert.equal(whatsappSendUrl('', 'hello'), null);
  });
});

describe('renderWhatsappTemplate', () => {
  it('fills Chinese and English placeholders', () => {
    const zh = renderWhatsappTemplate('zh', {
      name: '陳太',
      count: 21,
      link: 'https://example.test/link',
    });
    assert.match(zh, /您好，陳太/);
    assert.match(zh, /21 張卡牌/);
    assert.match(zh, /https:\/\/example\.test\/link/);
    const en = renderWhatsappTemplate('en', {
      name: 'Chan',
      count: 21,
      link: 'https://example.test/link',
    });
    assert.match(en, /Hello Chan/);
    assert.match(en, /your 21 cards/);
    assert.equal(en.includes('\n'), true);
  });
});
