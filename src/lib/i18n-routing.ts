import type { Language } from '@/context/language-context';

/** Normalize pathname (trailing slash optional). */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/$/, '') || '/';
}

export function isZhPath(pathname: string): boolean {
  const path = normalizePath(pathname);
  return path === '/zh' || path.startsWith('/zh/');
}

/** Strip one or more `/zh` prefixes and return the English route path. */
export function stripZhPrefix(pathname: string): string {
  let path = normalizePath(pathname);
  // Repeat so a doubled `/zh/zh/...` path cannot be re-prefixed.
  while (path === '/zh' || path.startsWith('/zh/')) {
    path = path === '/zh' ? '/' : path.slice(3) || '/';
  }
  return path;
}

/** Split pathname from query/hash suffix. */
function splitHref(href: string): { pathname: string; suffix: string } {
  const q = href.indexOf('?');
  const h = href.indexOf('#');
  const cut = q === -1 ? h : h === -1 ? q : Math.min(q, h);
  if (cut === -1) return { pathname: href, suffix: '' };
  return { pathname: href.slice(0, cut), suffix: href.slice(cut) };
}

/** Build a locale-prefixed href (trailing slash per site config). */
export function localizedHref(href: string, language: Language): string {
  if (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  ) {
    return href;
  }
  if (href.startsWith('#')) return href;

  const { pathname, suffix } = splitHref(href);
  // Idempotent: content that already used `/zh/...` must not become `/zh/zh/...`.
  const clean = stripZhPrefix(pathname);
  if (language === 'zh') {
    return clean === '/' ? `/zh/${suffix}` : `/zh${clean}/${suffix}`;
  }
  return clean === '/' ? `/${suffix}` : `${clean}/${suffix}`;
}

/** Switch locale while preserving the current page path. */
export function toggleLocalePath(pathname: string, targetLang: Language): string {
  return localizedHref(stripZhPrefix(pathname), targetLang);
}

/** Switch locale and keep query/hash, e.g. pre-grade `?t=` links. */
export function toggleLocaleHref(
  pathname: string,
  targetLang: Language,
  search = '',
  hash = '',
): string {
  const path = toggleLocalePath(pathname, targetLang);
  const query = !search ? '' : search.startsWith('?') ? search : `?${search}`;
  const fragment = !hash ? '' : hash.startsWith('#') ? hash : `#${hash}`;
  return `${path}${query}${fragment}`;
}

export function routeLanguage(pathname: string | null): Language {
  if (!pathname) return 'en';
  return isZhPath(pathname) ? 'zh' : 'en';
}
