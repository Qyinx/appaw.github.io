import { joinBackendUrl } from '@/lib/collection/backendUrl';

function isLoopbackHost(hostname: string): boolean {
  return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]';
}

/**
 * Dev site uses `trailingSlash: true`, which 308s `/grading/...` → `/grading/.../`
 * *before* `src/proxy.ts` runs. That drops custom headers on some browsers and
 * breaks signed image GETs. Same-origin grading paths need the slash up front.
 * The proxy strips trailing slashes before forwarding to the worker.
 */
function withDevSiteTrailingSlash(pathWithQuery: string): string {
  const queryAt = pathWithQuery.indexOf('?');
  const path = queryAt === -1 ? pathWithQuery : pathWithQuery.slice(0, queryAt);
  const query = queryAt === -1 ? '' : pathWithQuery.slice(queryAt);
  if (path.endsWith('/')) return pathWithQuery;
  return `${path}/${query}`;
}

/**
 * A path-only URL is resolved against the current page. On
 * /business/psa-grading/track/ that becomes
 * /business/psa-grading/track/grading/items/... and Next returns 404.
 * Pin same-origin grading paths to the site origin.
 */
function pinGradingPathToSiteOrigin(pathWithQuery: string): string {
  const raw = pathWithQuery.startsWith('/')
    ? pathWithQuery
    : `/${pathWithQuery.replace(/^\.\//, '')}`;
  const withSlash = withDevSiteTrailingSlash(raw);
  if (typeof window === 'undefined') return withSlash;
  return new URL(withSlash, window.location.origin).href;
}

function pinStaticPathToSiteOrigin(pathWithQuery: string): string {
  const path = pathWithQuery.startsWith('/')
    ? pathWithQuery
    : `/${pathWithQuery.replace(/^\.\//, '')}`;
  if (typeof window === 'undefined') return path;
  return new URL(path, window.location.origin).href;
}

/**
 * Turn an API image URL into one the browser can load.
 * Graded and raw stay on different paths (`/images/` vs `/raw-images/`).
 * A loopback worker URL (`http://127.0.0.1:8787/...`) is rewritten onto this
 * site so the dev proxy can serve it. Production API hosts are kept.
 */
export function gradingImageUrlForBrowser(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) return trimmed;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (isLoopbackHost(parsed.hostname) && parsed.pathname.startsWith('/grading/')) {
        return pinGradingPathToSiteOrigin(`${parsed.pathname}${parsed.search}`);
      }
    } catch {
      return trimmed;
    }
    return trimmed;
  }

  // Site-static assets (public/) must stay on the store origin — never the API host.
  if (
    trimmed.startsWith('/images') ||
    trimmed.startsWith('/images-optimized') ||
    trimmed.startsWith('/poku/')
  ) {
    return pinStaticPathToSiteOrigin(trimmed);
  }

  // Relative grading API paths must hit the same-origin dev proxy — never
  // joinBackendUrl(:8787), which mixed-content-blocks on HTTPS next dev.
  if (trimmed.startsWith('/grading/') || trimmed === '/grading') {
    return pinGradingPathToSiteOrigin(trimmed);
  }

  const joined = joinBackendUrl(trimmed);
  if (/^https?:\/\//i.test(joined)) {
    try {
      const parsed = new URL(joined);
      if (isLoopbackHost(parsed.hostname) && parsed.pathname.startsWith('/grading/')) {
        return pinGradingPathToSiteOrigin(`${parsed.pathname}${parsed.search}`);
      }
    } catch {
      return joined;
    }
    return joined;
  }
  return pinStaticPathToSiteOrigin(joined);
}
