/** TipTap StarterKit tags only — strip everything else + all attributes. */
const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'em',
  'b',
  'i',
  's',
  'u',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'h1',
  'h2',
  'h3',
  'hr',
]);

/**
 * Allowlist-sanitize TipTap HTML for safe storage/render.
 * Strips scripts, event handlers, and unknown tags/attrs (no DOM needed).
 */
export function sanitizeBatchNotesHtml(html: string): string {
  let out = String(html || '')
    .replace(/\0/g, '')
    .replace(/<\s*(script|style|iframe|object|embed|link|meta|base|form|input|textarea|select|button)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|link|meta|base|form|input|textarea|select|button)[^>]*\/?\s*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  out = out.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g, (match, rawTag) => {
    const tag = String(rawTag).toLowerCase();
    const closing = match.startsWith('</');
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (closing) return `</${tag}>`;
    if (tag === 'br' || tag === 'hr') return `<${tag}>`;
    return `<${tag}>`;
  });

  return out;
}

/** Normalize TipTap HTML; null when empty placeholder. Sanitizes before return. */
export function normalizeBatchNotesHtml(html: string | null | undefined): string | null {
  const trimmed = (html ?? '').trim();
  if (
    !trimmed ||
    trimmed === '<p></p>' ||
    trimmed === '<p><br></p>' ||
    trimmed === '<p><br class="ProseMirror-trailingBreak"></p>'
  ) {
    return null;
  }
  const sanitized = sanitizeBatchNotesHtml(trimmed).trim();
  if (
    !sanitized ||
    sanitized === '<p></p>' ||
    sanitized === '<p><br></p>'
  ) {
    return null;
  }
  return sanitized;
}
