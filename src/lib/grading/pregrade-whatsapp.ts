export type PregradeWhatsappLang = 'zh' | 'en';

export const PREGRADE_WHATSAPP_LANG_KEY = 'pregrade-whatsapp-lang';

export function readWhatsappLang(): PregradeWhatsappLang {
  if (typeof window === 'undefined') return 'zh';
  return window.localStorage.getItem(PREGRADE_WHATSAPP_LANG_KEY) === 'en' ? 'en' : 'zh';
}

export function writeWhatsappLang(lang: PregradeWhatsappLang) {
  window.localStorage.setItem(PREGRADE_WHATSAPP_LANG_KEY, lang);
}

/** HK local 8 digits for wa.me/852{phone}. Strips spaces/dashes and leading 852/+852. */
export function hkLocalPhoneForWhatsApp(input: string | null | undefined): string | null {
  const compact = String(input || '')
    .trim()
    .replace(/[\s-]/g, '');
  if (!compact) return null;
  let rest = compact;
  if (rest.startsWith('+852')) rest = rest.slice(4);
  else if (rest.startsWith('852') && rest.length > 8) rest = rest.slice(3);
  if (!/^\d{8}$/.test(rest)) return null;
  return rest;
}

export function whatsappSendUrl(phone: string | null | undefined, text: string): string | null {
  const local = hkLocalPhoneForWhatsApp(phone);
  if (!local) return null;
  return `https://wa.me/852${local}?text=${encodeURIComponent(text)}`;
}

export function renderWhatsappTemplate(
  lang: PregradeWhatsappLang,
  fields: { name: string; count: number; link: string },
): string {
  const name = fields.name.trim();
  switch (lang) {
    case 'zh':
      return `您好，${name}。您交嚟嘅 ${fields.count} 張卡牌已完成初步評估，詳情喺以下連結：\n${fields.link}\n建議送評嘅卡牌已喺連結入面標明，揀好之後我哋會盡快幫您安排下一批送評。多謝您。`;
    case 'en':
      return `Hello ${name}, we have completed the preliminary assessment of your ${fields.count} cards. You can view the details here:\n${fields.link}\nThe cards we recommend for grading are marked in the link. Once you have made your selection, we will arrange the next submission for you. Thank you.`;
    default: {
      const _exhaustive: never = lang;
      return _exhaustive;
    }
  }
}

export function whatsappLangLabel(lang: PregradeWhatsappLang): string {
  switch (lang) {
    case 'zh':
      return '中文';
    case 'en':
      return 'English';
    default: {
      const _exhaustive: never = lang;
      return _exhaustive;
    }
  }
}
