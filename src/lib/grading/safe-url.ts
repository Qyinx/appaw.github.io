/** Only https:// URLs — blocks javascript:/data:/http: href XSS. */
export function normalizeHttpsUrl(value: string | null | undefined): string | null {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  return parsed.toString();
}

/** Safe href for <a> — null when not https. */
export function safeHttpsHref(value: string | null | undefined): string | null {
  return normalizeHttpsUrl(value);
}
