import { publicImageUrl } from '@/lib/grading/pregrade-api';

export type PregradeImageSize = 'thumb' | 'display' | 'full';

const blobUrls = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

function cacheKey(cardId: string, side: 'front' | 'back', url: string, size: PregradeImageSize): string {
  return `${cardId}:${side}:${size}:${url}`;
}

function withSize(url: string, size: PregradeImageSize): string {
  const origin = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
  const parsed = new URL(url, origin);
  if (size === 'full') {
    parsed.searchParams.delete('size');
    parsed.searchParams.delete('v');
  } else {
    parsed.searchParams.set('size', size);
    parsed.searchParams.set('v', '4');
  }
  return parsed.toString();
}

export function peekPublicPregradeImage(
  cardId: string,
  side: 'front' | 'back',
  url: string,
  size: PregradeImageSize = 'display',
): string {
  return blobUrls.get(cacheKey(cardId, side, url, size)) || '';
}

export async function loadPublicPregradeImage(
  cardId: string,
  side: 'front' | 'back',
  url: string,
  token: string,
  session: string,
  size: PregradeImageSize = 'display',
): Promise<string> {
  const key = cacheKey(cardId, side, url, size);
  const cached = blobUrls.get(key);
  if (cached) return cached;
  const pending = inflight.get(key);
  if (pending) return pending;

  const request = (async () => {
    const src = publicImageUrl(withSize(url, size), token, session);
    const res = await fetch(src, {
      headers: session ? { 'X-Pregrade-Session': session } : undefined,
    });
    if (!res.ok) throw new Error(`Image failed (${res.status})`);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    blobUrls.set(key, objectUrl);
    inflight.delete(key);
    return objectUrl;
  })().catch((error) => {
    inflight.delete(key);
    throw error;
  });

  inflight.set(key, request);
  return request;
}

export function revokePublicPregradeImages() {
  for (const objectUrl of blobUrls.values()) URL.revokeObjectURL(objectUrl);
  blobUrls.clear();
  inflight.clear();
}
