/** Strip spaces, dashes, parentheses — keep leading + if present. */
function stripPhoneInput(input: string): string {
  return input.trim().replace(/[\s\-().]/g, '');
}

/**
 * Normalize to E.164-style HK phone (+852XXXXXXXX) when possible.
 * Accepts: +85292851189, 85292851189, 92851189, +852 9285 1189
 */
export function normalizePhone(input: string): string | null {
  const stripped = stripPhoneInput(input);
  if (!stripped) return null;

  const digitsOnly = stripped.replace(/\D/g, '');
  if (digitsOnly.length < 8) return null;

  if (digitsOnly.length === 8) {
    return `+852${digitsOnly}`;
  }

  if (digitsOnly.length === 11 && digitsOnly.startsWith('852')) {
    return `+${digitsOnly}`;
  }

  if (stripped.startsWith('+') && digitsOnly.length >= 10) {
    return `+${digitsOnly}`;
  }

  if (digitsOnly.length >= 10) {
    return `+${digitsOnly}`;
  }

  return null;
}

export function phonesMatch(a: string, b: string): boolean {
  const na = normalizePhone(a);
  const nb = normalizePhone(b);
  if (!na || !nb) return false;
  return na === nb;
}

/** Display HK numbers as +852 9285 1189. Leave other values unchanged. */
export function formatPhoneDisplay(input: string): string {
  const normalized = normalizePhone(input);
  if (!normalized) return input;
  const digits = normalized.replace(/\D/g, '');
  if (digits.startsWith('852') && digits.length === 11) {
    const local = digits.slice(3);
    return `+852 ${local.slice(0, 4)} ${local.slice(4)}`;
  }
  return normalized;
}
