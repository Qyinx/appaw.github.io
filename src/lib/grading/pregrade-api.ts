import { joinBackendUrl } from '@/lib/collection/backendUrl';
import { gradingImageUrlForBrowser } from '@/lib/grading/image-url';
import { clearOpsSession, getOpsToken, resolveOpsImageUrl } from './admin-api';
import type { PregradeCard, PregradeRecord, PregradeStatus } from './pregrade-types';

function sameOriginGradingUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const queryAt = url.indexOf('?');
  const path = queryAt === -1 ? url : url.slice(0, queryAt);
  const query = queryAt === -1 ? '' : url.slice(queryAt);
  if (path.endsWith('/')) return url;
  return `${path}/${query}`;
}

function gradingUrl(path: string): string {
  return sameOriginGradingUrl(joinBackendUrl(path));
}

async function parseJson(res: Response) {
  const payload = await res.json().catch(() => ({}));
  if (res.status === 401) {
    const message =
      typeof payload === 'object' && payload && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : 'Unauthorized';
    throw new Error(message);
  }
  if (!res.ok) {
    const message =
      typeof payload === 'object' && payload && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return payload;
}

async function parseOpsJson(res: Response) {
  if (res.status === 401) {
    clearOpsSession();
    throw new Error('Session expired — log in again');
  }
  return parseJson(res);
}

async function opsFetch(path: string, init?: RequestInit): Promise<Response> {
  const token = getOpsToken();
  if (!token) throw new Error('Ops session required');
  const headers = new Headers(init?.headers);
  headers.set('X-Ops-Key', token);
  if (!(init?.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(gradingUrl(path), { ...init, headers });
}

export async function listPregrades(): Promise<PregradeRecord[]> {
  const res = await opsFetch('/grading/pregrades');
  const payload = (await parseOpsJson(res)) as { pregrades?: PregradeRecord[] };
  return payload.pregrades ?? [];
}

export async function getPregrade(id: string): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}`);
  const payload = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return payload.pregrade;
}

export async function createPregrade(payload: {
  partnerId: string;
  phoneNumber: string;
  customerName: string;
  dropoffCount?: number;
}): Promise<PregradeRecord> {
  const res = await opsFetch('/grading/pregrades', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function patchPregrade(
  id: string,
  payload: Partial<{ phoneNumber: string; customerName: string; dropoffCount: number; driveUrl: string }>,
): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function uploadPregradePhotos(
  id: string,
  cards: Array<{
    index?: number;
    front: { filename: string; contentType: string; data: string };
    back: { filename: string; contentType: string; data: string };
  }>,
  driveUrl?: string,
): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/photos`, {
    method: 'POST',
    body: JSON.stringify({ cards, driveUrl }),
  });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function savePregradeCards(
  id: string,
  cards: Array<{
    id: string;
    pregradeLevel: string | null;
    overallIssues: string[];
    optionalNote: string;
    pins: PregradeCard['pins'];
  }>,
): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/cards`, {
    method: 'PUT',
    body: JSON.stringify({ cards }),
  });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function publishPregrade(id: string): Promise<{ token: string; customerPath: string }> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/publish`, { method: 'POST' });
  return (await parseOpsJson(res)) as { token: string; customerPath: string };
}

export async function reissuePregrade(id: string): Promise<{ token: string; customerPath: string }> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/reissue`, { method: 'POST' });
  return (await parseOpsJson(res)) as { token: string; customerPath: string };
}

export async function unpublishPregrade(id: string): Promise<void> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/unpublish`, { method: 'POST' });
  await parseOpsJson(res);
}

export async function markPregradeWhatsappSent(
  id: string,
  language: 'zh' | 'en',
): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/whatsapp-sent`, {
    method: 'POST',
    body: JSON.stringify({ language }),
  });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function handoverPregrade(
  id: string,
  custody: 'at_shop' | 'handed_to_appaw',
): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/handover`, {
    method: 'POST',
    body: JSON.stringify({ custody }),
  });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function cancelPregrade(id: string): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/cancel`, { method: 'POST' });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function restorePregrade(id: string): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/restore`, { method: 'POST' });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function setPregradeStatus(id: string, status: PregradeStatus): Promise<PregradeRecord> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/status`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  });
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function pickupPregradeCard(
  id: string,
  cardId: string,
  pickedUp: boolean,
): Promise<PregradeRecord> {
  const res = await opsFetch(
    `/grading/pregrades/${encodeURIComponent(id)}/cards/${encodeURIComponent(cardId)}/pickup`,
    { method: 'PATCH', body: JSON.stringify({ pickedUp }) },
  );
  const body = (await parseOpsJson(res)) as { pregrade: PregradeRecord };
  return body.pregrade;
}

export async function convertPregrade(
  id: string,
  payload: {
    batchReferenceCode: string;
    items: Array<{ cardId: string; cardName: string; totalCost?: number | null }>;
  },
): Promise<{ orderId: number; batchReferenceCode: string }> {
  const res = await opsFetch(`/grading/pregrades/${encodeURIComponent(id)}/convert`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return (await parseOpsJson(res)) as { orderId: number; batchReferenceCode: string };
}

export async function fetchOpsImageBlob(url: string): Promise<string> {
  const token = getOpsToken();
  if (!token) throw new Error('Ops session required');
  const res = await fetch(resolveOpsImageUrl(url), { headers: { 'X-Ops-Key': token } });
  if (!res.ok) throw new Error('Image load failed');
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export async function listOrderPaymentProofs(orderId: number) {
  const res = await opsFetch(`/grading/customer-orders/${orderId}/payment-proofs`);
  const payload = (await parseOpsJson(res)) as {
    proofs?: Array<{ id: string; content_type: string; uploaded_at: string; reviewed_at: string | null }>;
  };
  return payload.proofs ?? [];
}

export async function fetchPaymentProofBlob(id: string): Promise<string> {
  const token = getOpsToken();
  if (!token) throw new Error('Ops session required');
  const res = await fetch(gradingUrl(`/grading/payment-proofs/${encodeURIComponent(id)}/file`), {
    headers: { 'X-Ops-Key': token },
  });
  if (!res.ok) throw new Error('Proof load failed');
  return URL.createObjectURL(await res.blob());
}

export async function reviewPaymentProof(id: string): Promise<void> {
  const res = await opsFetch(`/grading/payment-proofs/${encodeURIComponent(id)}/review`, { method: 'POST' });
  await parseOpsJson(res);
}

export async function fetchPaymentInstructions(): Promise<string> {
  const res = await fetch(gradingUrl('/grading/payment-instructions'));
  const payload = (await parseJson(res)) as { paymentInstructions?: string };
  return payload.paymentInstructions || 'Please upload your payment proof.';
}

export async function patchPaymentInstructions(paymentInstructions: string): Promise<string> {
  const res = await opsFetch('/grading/ops/payment-instructions', {
    method: 'PATCH',
    body: JSON.stringify({ paymentInstructions }),
  });
  const payload = (await parseOpsJson(res)) as { paymentInstructions?: string };
  return payload.paymentInstructions || paymentInstructions;
}

export async function fileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

const CUSTOMER_URL_PREFIX = 'aaw-pregrade-customer-url:';

export function customerViewUrl(customerPath: string, zh: boolean): string {
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const localized = zh && !customerPath.startsWith('/zh') ? `/zh${customerPath}` : customerPath;
  return `${origin}${localized}`;
}

/** Rewrite a stored customer URL so WhatsApp language and page locale match. English has no `/en` prefix. */
export function localizeCustomerViewUrl(url: string, lang: 'zh' | 'en'): string {
  if (!url) return '';
  try {
    const absolute = /^https?:\/\//i.test(url);
    const parsed = new URL(url, 'http://localhost');
    let pathname = parsed.pathname || '/';
    while (pathname === '/zh' || pathname.startsWith('/zh/')) {
      pathname = pathname === '/zh' ? '/' : pathname.slice(3) || '/';
    }
    if (lang === 'zh') {
      pathname = pathname === '/' ? '/zh/' : `/zh${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
    }
    parsed.pathname = pathname;
    if (absolute) return parsed.toString();
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return url;
  }
}

export function readStoredCustomerUrl(id: string): string {
  if (typeof window === 'undefined') return '';
  return window.sessionStorage.getItem(`${CUSTOMER_URL_PREFIX}${id}`) || '';
}

export function writeStoredCustomerUrl(id: string, url: string) {
  window.sessionStorage.setItem(`${CUSTOMER_URL_PREFIX}${id}`, url);
}

export function clearStoredCustomerUrl(id: string) {
  window.sessionStorage.removeItem(`${CUSTOMER_URL_PREFIX}${id}`);
}

const SESSION_KEY = 'aaw-pregrade-session';

export function readPregradeSession(): string {
  if (typeof window === 'undefined') return '';
  return window.sessionStorage.getItem(SESSION_KEY) || '';
}

export function writePregradeSession(session: string) {
  window.sessionStorage.setItem(SESSION_KEY, session);
}

export async function fetchPublicPregrade(token: string) {
  const session = readPregradeSession();
  const res = await fetch(gradingUrl(`/grading/pregrade/public?t=${encodeURIComponent(token)}`), {
    headers: session ? { 'X-Pregrade-Session': session } : undefined,
  });
  return parseJson(res);
}

export async function verifyPublicPregrade(payload: {
  token: string;
  phoneLast4: string;
  turnstileToken: string;
}) {
  const res = await fetch(gradingUrl('/grading/pregrade/public/verify'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await parseJson(res)) as { session: string; expiresIn: number };
}

const ACK_KEY_PREFIX = 'aaw-pregrade-ack:';

export function readGuideAck(token: string): string {
  if (typeof window === 'undefined' || !token) return '';
  return window.sessionStorage.getItem(`${ACK_KEY_PREFIX}${token}`) || '';
}

export function writeGuideAck(token: string, acknowledgedAt: string) {
  window.sessionStorage.setItem(`${ACK_KEY_PREFIX}${token}`, acknowledgedAt);
}

export function clearGuideAck(token: string) {
  window.sessionStorage.removeItem(`${ACK_KEY_PREFIX}${token}`);
}

export async function submitPublicPregrade(payload: {
  token: string;
  publishedAt: string | null;
  decisions: Array<{ cardId: string; decision: 'GO' | 'NO-GO' }>;
  declarations: { ownership: boolean; disclaimer: boolean; pickup: boolean; pdpo: boolean };
  acknowledgedAt: string;
  signatureDataUrl: string;
  turnstileToken: string;
}) {
  const session = readPregradeSession();
  const res = await fetch(gradingUrl(`/grading/pregrade/public/submit?t=${encodeURIComponent(payload.token)}`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Pregrade-Session': session,
    },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function uploadPublicPaymentProof(payload: {
  token: string;
  orderId: number;
  contentType: string;
  data: string;
}) {
  const session = readPregradeSession();
  const res = await fetch(
    gradingUrl(`/grading/pregrade/public/payment-proof?t=${encodeURIComponent(payload.token)}`),
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Pregrade-Session': session,
      },
      body: JSON.stringify(payload),
    },
  );
  return parseJson(res);
}

export async function uploadLookupPaymentProof(payload: {
  phoneNumber: string;
  referenceCode: string;
  turnstileToken: string;
  contentType: string;
  data: string;
}) {
  const res = await fetch(gradingUrl('/grading/lookup/payment-proof'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export function publicImageUrl(url: string, token: string, session: string): string {
  const resolved = gradingImageUrlForBrowser(url);
  const origin = typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
  const parsed = new URL(resolved, origin);
  parsed.searchParams.set('t', token);
  parsed.searchParams.set('session', session);
  return parsed.toString();
}
