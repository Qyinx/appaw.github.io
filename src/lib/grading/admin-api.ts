/**
 * Grading admin API client — direct calls to the Cloudflare Worker.
 * Auth: POST /grading/auth → JWT in localStorage (6h client TTL) → X-Ops-Key on ops routes.
 * @see appaw.store.backend/docs/API-ADMIN.md
 */
import { joinBackendUrl } from '@/lib/collection/backendUrl';
import { gradingImageUrlForBrowser } from '@/lib/grading/image-url';
import type {
  AdminItemImage,
  AdminBatch,
  AdminBatchSummary,
  AdminApplyBatchGradesPayload,
  AdminCreateBatchPayload,
  AdminCreateOrderItemPayload,
  AdminCustomerOrder,
  AdminCustomerOrderDetail,
  AdminGradingCustomer,
  AdminImportBatchImagesPayload,
  AdminImportBatchImagesResult,
  AdminIntakePayload,
  AdminBatchCost,
  AdminBatchCostImage,
  AdminCreateBatchCostPayload,
  AdminFyReport,
  AdminItem,
  AdminPartner,
  AdminPaymentSummary,
  AdminPsaSyncRunResult,
  AdminPsaSyncStatus,
  AdminUpdateBatchCostPayload,
  AdminUpdateBatchPayload,
  AdminUpdateItemPayload,
} from './admin-types';
import { isItemFullyPaid, summarizePayment } from './admin-types';

const OPS_TOKEN_KEY = 'aaw-grading-ops-token';
const OPS_EXPIRES_KEY = 'aaw-grading-ops-expires';
const OPS_FLAG_KEY = 'aaw-adm';
/** Client-side session lifetime (JWT backend TTL is 8h; we expire earlier). */
const OPS_SESSION_TTL_MS = 6 * 60 * 60 * 1000;

function opsStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Drop legacy tab-scoped session keys from the old sessionStorage flow. */
function clearLegacySessionStorage(): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(OPS_TOKEN_KEY);
    sessionStorage.removeItem(OPS_FLAG_KEY);
  } catch {
    /* private mode / blocked */
  }
}

export function setOpsToken(token: string): void {
  const store = opsStorage();
  if (!store) return;
  const expiresAt = String(Date.now() + OPS_SESSION_TTL_MS);
  store.setItem(OPS_TOKEN_KEY, token);
  store.setItem(OPS_EXPIRES_KEY, expiresAt);
  store.setItem(OPS_FLAG_KEY, '1');
  clearLegacySessionStorage();
}

export function getOpsToken(): string | null {
  const store = opsStorage();
  if (!store) return null;

  const token = store.getItem(OPS_TOKEN_KEY);
  const expiresRaw = store.getItem(OPS_EXPIRES_KEY);
  if (!token) {
    if (store.getItem(OPS_FLAG_KEY) || expiresRaw) clearOpsSession();
    return null;
  }

  const expiresAt = expiresRaw ? Number(expiresRaw) : NaN;
  if (!Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    clearOpsSession();
    return null;
  }

  return token;
}

export function clearOpsSession(): void {
  const store = opsStorage();
  if (store) {
    store.removeItem(OPS_TOKEN_KEY);
    store.removeItem(OPS_EXPIRES_KEY);
    store.removeItem(OPS_FLAG_KEY);
  }
  clearLegacySessionStorage();
}

export function hasOpsSession(): boolean {
  return Boolean(getOpsToken());
}

/**
 * Resolve a grading image URL for an ops-authenticated fetch.
 * Uses gradingImageUrlForBrowser (same-origin + trailing slash in dev).
 * Do not point at the worker host directly — HTTPS pages block :8787.
 */
export function resolveOpsImageUrl(url: string): string {
  return gradingImageUrlForBrowser(url);
}

/** e.g. gradingPath('/batches') → {BACKEND}/grading/batches */
function gradingPath(segment: string): string {
  const normalized = segment.replace(/^\/+/, '');
  return sameOriginGradingUrl(joinBackendUrl(normalized ? `/grading/${normalized}` : '/grading'));
}

/**
 * Dev site uses trailingSlash, which 308s `/grading/...` to `/grading/.../`.
 * Safari drops a large photo POST on that redirect and reports "Load failed".
 * Same-origin calls already include the slash. A direct worker URL must not.
 */
function sameOriginGradingUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const queryAt = url.indexOf('?');
  const path = queryAt === -1 ? url : url.slice(0, queryAt);
  const query = queryAt === -1 ? '' : url.slice(queryAt);
  if (path.endsWith('/')) return url;
  return `${path}/${query}`;
}

function errorFromPayload(payload: unknown, fallback: string): string {
  if (typeof payload === 'object' && payload && 'error' in payload) {
    return String((payload as { error: unknown }).error);
  }
  return fallback;
}

async function parseJsonResponse(res: Response) {
  const payload = await res.json().catch(() => ({}));

  if (res.status === 401) {
    clearOpsSession();
    throw new Error('Session expired — log in again');
  }

  if (!res.ok) {
    throw new Error(errorFromPayload(payload, `Request failed (${res.status})`));
  }

  return payload;
}

export type GradingOpsUser = {
  id: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'grader' | 'store_manager';
  assignedPartnerIds: string[];
};

const OPS_EMAIL_KEY = 'aaw-grading-ops-email';

export function getRememberedOpsEmail(): string {
  const store = opsStorage();
  if (!store) return '';
  return store.getItem(OPS_EMAIL_KEY) || '';
}

function rememberOpsEmail(email: string): void {
  const store = opsStorage();
  if (!store) return;
  const normalized = email.trim().toLowerCase();
  if (normalized) store.setItem(OPS_EMAIL_KEY, normalized);
  else store.removeItem(OPS_EMAIL_KEY);
}

/** POST /grading/auth — email + password + Turnstile (API-ADMIN.md § Login). */
async function gradingLogin(
  email: string,
  password: string,
  turnstileToken: string,
): Promise<{ token: string; user?: GradingOpsUser }> {
  const res = await fetch(gradingPath('auth'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, turnstileToken }),
  });

  const payload = (await parseJsonResponse(res)) as {
    ok?: boolean;
    token?: string;
    user?: GradingOpsUser;
  };
  if (!payload.token) throw new Error('Auth response missing token');
  return { token: payload.token, user: payload.user };
}

/** Ops routes — X-Ops-Key JWT on every request (API-ADMIN.md § Ops requests). */
async function gradingOpsFetch(path: string, init?: RequestInit): Promise<Response> {
  const token = getOpsToken();
  if (!token) throw new Error('Ops session required');

  const headers = new Headers(init?.headers);
  headers.set('X-Ops-Key', token);
  // Let the browser set multipart boundary for FormData.
  if (!(init?.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(sameOriginGradingUrl(joinBackendUrl(path)), {
    ...init,
    headers,
  });
}

export async function verifyGradingAdminAuth(
  email: string,
  password: string,
  turnstileToken: string,
): Promise<GradingOpsUser | undefined> {
  if (!email.trim()) {
    throw new Error('Email required');
  }
  if (!turnstileToken.trim()) {
    throw new Error('Turnstile token required');
  }
  try {
    const { token, user } = await gradingLogin(email, password, turnstileToken);
    setOpsToken(token);
    rememberOpsEmail(email);
    return user;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Cannot reach grading backend. Is the Worker running on :8787?');
    }
    throw error;
  }
}

/** GET /grading/auth/me */
export async function fetchGradingOpsMe(): Promise<GradingOpsUser> {
  const res = await gradingOpsFetch('/grading/auth/me');
  const payload = (await parseJsonResponse(res)) as { user?: GradingOpsUser };
  if (!payload.user) throw new Error('Auth me response missing user');
  return payload.user;
}

/** POST /grading/auth/logout + clear local session */
export async function logoutGradingOps(): Promise<void> {
  try {
    if (getOpsToken()) {
      await gradingOpsFetch('/grading/auth/logout', { method: 'POST', body: '{}' });
    }
  } catch {
    /* still clear local session */
  }
  clearOpsSession();
}

function mapGradingCustomer(row: Record<string, unknown>): AdminGradingCustomer {
  return {
    id: String(row.id ?? ''),
    phoneNumber: String(row.phone_number ?? row.phoneNumber ?? ''),
    customerName: String(row.customer_name ?? row.customerName ?? ''),
    createdAt:
      typeof row.created_at === 'string'
        ? row.created_at
        : typeof row.createdAt === 'string'
          ? row.createdAt
          : undefined,
    updatedAt:
      typeof row.updated_at === 'string'
        ? row.updated_at
        : typeof row.updatedAt === 'string'
          ? row.updatedAt
          : undefined,
  };
}

export const MIN_CUSTOMER_PHONE_SEARCH = 4;

/** Search grading customers by phone substring (`GET /grading/customers?phone=`). */
export async function searchCustomersByPhone(phoneQuery: string): Promise<AdminGradingCustomer[]> {
  const q = phoneQuery.trim();
  if (q.replace(/\D/g, '').length < MIN_CUSTOMER_PHONE_SEARCH) return [];

  const params = new URLSearchParams({ phone: q });
  const res = await gradingOpsFetch(`/grading/customers?${params}`);
  const payload = (await parseJsonResponse(res)) as { customers?: Record<string, unknown>[] };
  return (payload.customers ?? []).map(mapGradingCustomer);
}

export type AdminListRange = {
  from?: string;
  to?: string;
};

export type GradingDashboardData = {
  batches: AdminBatch[];
  customerOrders: AdminCustomerOrder[];
  partners: AdminPartner[];
};

const LIST_CACHE_MS = 5000;
const listGetCache = new Map<string, { at: number; promise: Promise<unknown> }>();
let dashboardLoadCache: {
  key: string;
  at: number;
  promise: Promise<GradingDashboardData>;
} | null = null;

function customerOrdersQuery(opts?: { submissionId?: string } & AdminListRange): string {
  const params = new URLSearchParams();
  if (opts?.submissionId) params.set('submissionId', opts.submissionId);
  if (opts?.from) params.set('from', opts.from);
  if (opts?.to) params.set('to', opts.to);
  return params.toString();
}

function cachedListGet<T>(key: string, fetcher: () => Promise<T>, force = false): Promise<T> {
  if (!force) {
    const hit = listGetCache.get(key);
    if (hit && Date.now() - hit.at < LIST_CACHE_MS) {
      return hit.promise as Promise<T>;
    }
  }

  const promise = fetcher();
  listGetCache.set(key, { at: Date.now(), promise });
  return promise;
}

/** Clears short-lived GET caches (lists, batch/order detail). Pass before manual Refresh. */
export function invalidateGradingListCache(): void {
  listGetCache.clear();
  dashboardLoadCache = null;
}

function invalidateBatchDetailCache(referenceCode: string): void {
  const normalized = decodeURIComponent(referenceCode);
  listGetCache.delete(`batch:${normalized}`);
  listGetCache.delete(`batch-items:${normalized}`);
}

function invalidateBatchOrdersCache(submissionId: string): void {
  for (const key of listGetCache.keys()) {
    if (key.startsWith('customer-orders:') && key.includes(`submissionId=${submissionId}`)) {
      listGetCache.delete(key);
    }
  }
}

function invalidateCustomerOrderDetailCache(orderId: number): void {
  listGetCache.delete(`customer-order:${orderId}`);
}

export async function loadGradingDashboard(opts?: {
  force?: boolean;
  range?: AdminListRange;
}): Promise<GradingDashboardData> {
  const force = opts?.force ?? false;
  const rangeKey = listRangeQuery(opts?.range);
  const cacheKey = `dashboard:${rangeKey}`;

  if (!force && dashboardLoadCache && dashboardLoadCache.key === cacheKey) {
    if (Date.now() - dashboardLoadCache.at < LIST_CACHE_MS) {
      return dashboardLoadCache.promise;
    }
  }

  const promise = Promise.all([
    listBatches(opts?.range, force),
    listCustomerOrders(opts?.range, force),
    listPartners(force),
  ]).then(([batches, customerOrders, partners]) => ({
    batches,
    customerOrders,
    partners,
  }));

  dashboardLoadCache = { key: cacheKey, at: Date.now(), promise };
  return promise;
}

export async function listPartners(force = false): Promise<AdminPartner[]> {
  return cachedListGet(
    'partners',
    async () => {
      const res = await gradingOpsFetch('/grading/partners');
      const payload = (await parseJsonResponse(res)) as { partners?: AdminPartner[] };
      return payload.partners ?? [];
    },
    force,
  );
}

export async function listBatches(range?: AdminListRange, force = false): Promise<AdminBatch[]> {
  const cacheKey = `batches:${listRangeQuery(range)}`;
  return cachedListGet(
    cacheKey,
    async () => {
      const res = await gradingOpsFetch(`/grading/batches${listRangeQuery(range)}`);
      const payload = (await parseJsonResponse(res)) as { batches?: AdminBatch[] };
      return payload.batches ?? [];
    },
    force,
  );
}

function listRangeQuery(range?: AdminListRange): string {
  if (!range?.from && !range?.to) return '';
  const params = new URLSearchParams();
  if (range.from) params.set('from', range.from);
  if (range.to) params.set('to', range.to);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function createBatch(payload: AdminCreateBatchPayload): Promise<AdminBatch> {
  const res = await gradingOpsFetch('/grading/batches', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const parsed = (await parseJsonResponse(res)) as { batch?: AdminBatch };
  if (!parsed.batch) throw new Error('Batch create failed');
  return parsed.batch;
}

export async function getBatch(referenceCode: string, force = false): Promise<AdminBatchSummary | null> {
  const normalized = decodeURIComponent(referenceCode);
  const cacheKey = `batch:${normalized}`;
  return cachedListGet(
    cacheKey,
    async () => {
      const res = await gradingOpsFetch(`/grading/batches/${encodeURIComponent(normalized)}`);
      if (res.status === 404) return null;
      return (await parseJsonResponse(res)) as AdminBatchSummary;
    },
    force,
  );
}

export async function updateBatch(
  referenceCode: string,
  patch: AdminUpdateBatchPayload,
): Promise<AdminBatchSummary> {
  const res = await gradingOpsFetch(`/grading/batches/${encodeURIComponent(referenceCode)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  const result = (await parseJsonResponse(res)) as AdminBatchSummary;
  invalidateBatchDetailCache(referenceCode);
  return result;
}

export async function deleteBatch(referenceCode: string): Promise<void> {
  const res = await gradingOpsFetch(`/grading/batches/${encodeURIComponent(referenceCode)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse(res);
  invalidateBatchDetailCache(referenceCode);
  invalidateGradingListCache();
}

export async function applyBatchGrades(
  referenceCode: string,
  payload: AdminApplyBatchGradesPayload,
): Promise<AdminBatchSummary> {
  const res = await gradingOpsFetch(`/grading/batches/${encodeURIComponent(referenceCode)}/grades`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  const result = (await parseJsonResponse(res)) as AdminBatchSummary;
  invalidateBatchDetailCache(referenceCode);
  return result;
}

/** POST .../proxy-psa-zip — Worker fetches PSA ZIP when browser CORS fails; returns raw bytes. */
export async function proxyPsaZip(
  referenceCode: string,
  zipUrl: string,
): Promise<Uint8Array> {
  let res: Response;
  try {
    res = await gradingOpsFetch(
      `/grading/batches/${encodeURIComponent(referenceCode)}/proxy-psa-zip`,
      {
        method: 'POST',
        body: JSON.stringify({ zipUrl }),
      },
    );
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error('Cannot reach grading backend (ZIP proxy). Check network / CORS.');
    }
    throw err;
  }

  if (res.status === 401) {
    clearOpsSession();
    throw new Error('Session expired — log in again');
  }

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(errorFromPayload(payload, `ZIP proxy failed (${res.status})`));
  }

  return new Uint8Array(await res.arrayBuffer());
}

/** POST .../import-images — JSON base64 upload of client-prepared images (one item). */
export async function importBatchImages(
  referenceCode: string,
  payload: AdminImportBatchImagesPayload,
): Promise<AdminImportBatchImagesResult> {
  let res: Response;
  try {
    res = await gradingOpsFetch(
      `/grading/batches/${encodeURIComponent(referenceCode)}/import-images`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error('Cannot reach grading backend (image upload). Check network / CORS.');
    }
    throw err;
  }

  const result = (await parseJsonResponse(res)) as AdminImportBatchImagesResult;
  invalidateBatchDetailCache(referenceCode);
  return result;
}

export async function listCustomerOrders(
  opts?: { submissionId?: string } & AdminListRange,
  force = false,
): Promise<AdminCustomerOrder[]> {
  const qs = customerOrdersQuery(opts);
  const cacheKey = `customer-orders:${qs}`;
  return cachedListGet(
    cacheKey,
    async () => {
      const res = await gradingOpsFetch(`/grading/customer-orders${qs ? `?${qs}` : ''}`);
      const payload = (await parseJsonResponse(res)) as { customerOrders?: AdminCustomerOrder[] };
      return payload.customerOrders ?? [];
    },
    force,
  );
}

export async function getCustomerOrder(
  orderId: number,
  force = false,
): Promise<AdminCustomerOrderDetail | null> {
  const cacheKey = `customer-order:${orderId}`;
  return cachedListGet(
    cacheKey,
    async () => {
      const res = await gradingOpsFetch(`/grading/customer-orders/${orderId}`);
      if (res.status === 404) return null;
      return (await parseJsonResponse(res)) as AdminCustomerOrderDetail;
    },
    force,
  );
}

export async function listItemsForCustomerOrder(customerOrderId: number): Promise<AdminItem[]> {
  const res = await gradingOpsFetch(`/grading/items?customerOrderId=${customerOrderId}`);
  const payload = (await parseJsonResponse(res)) as { items?: AdminItem[] };
  return payload.items ?? [];
}

export async function listItemsForBatch(
  referenceCode: string,
  force = false,
): Promise<AdminItem[]> {
  const normalized = decodeURIComponent(referenceCode);
  const cacheKey = `batch-items:${normalized}`;
  return cachedListGet(
    cacheKey,
    async () => {
      const res = await gradingOpsFetch(
        `/grading/items?referenceCode=${encodeURIComponent(normalized)}`,
      );
      const payload = (await parseJsonResponse(res)) as { items?: AdminItem[] };
      return payload.items ?? [];
    },
    force,
  );
}

/** Drop cached orders for a batch so the next Orders-tab visit refetches. */
export function invalidateBatchOrders(submissionId: string): void {
  invalidateBatchOrdersCache(submissionId);
}

export async function createIntake(
  payload: AdminIntakePayload,
): Promise<{
  customerOrder: AdminCustomerOrder;
  items: Array<{ id: string; submissionOrder: number; cardName: string }>;
}> {
  const res = await gradingOpsFetch('/grading/customer-orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return (await parseJsonResponse(res)) as {
    customerOrder: AdminCustomerOrder;
    items: Array<{ id: string; submissionOrder: number; cardName: string }>;
  };
}

export async function uploadIntakeItemImages(
  orderId: number,
  itemId: string,
  images: Array<{ seq: number; contentType: string; data: string }>,
): Promise<AdminItemImage[]> {
  const res = await gradingOpsFetch(
    `/grading/customer-orders/${orderId}/items/${encodeURIComponent(itemId)}/images`,
    {
      method: 'POST',
      body: JSON.stringify({ images }),
    },
  );
  const parsed = (await parseJsonResponse(res)) as { images?: AdminItemImage[] };
  return parsed.images ?? [];
}

export type IntakeCardRead = {
  year: string;
  manufacturer: string;
  set: string;
  subject: string;
  cardNumber: string;
  parallel: string;
  cardName: string;
};

export type IntakeDriveFile = {
  id: string;
  name: string;
};

/** POST /grading/intake/drive-folder — public Drive folder image list. */
export async function listIntakeDriveFolder(url: string): Promise<IntakeDriveFile[]> {
  const res = await gradingOpsFetch('/grading/intake/drive-folder', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
  const parsed = (await parseJsonResponse(res)) as { files?: IntakeDriveFile[] };
  return parsed.files ?? [];
}

/** GET /grading/intake/drive-file/:fileId — public Drive file bytes. */
export async function downloadIntakeDriveFile(fileId: string): Promise<Blob> {
  const res = await gradingOpsFetch(`/grading/intake/drive-file/${encodeURIComponent(fileId)}`, {
    method: 'GET',
  });
  if (res.status === 401) {
    clearOpsSession();
    throw new Error('Session expired — log in again');
  }
  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(errorFromPayload(payload, `Drive download failed (${res.status})`));
  }
  return res.blob();
}

/** POST /grading/intake/read-card — one photo to a PSA section 2 card name. */
export async function readIntakeCard(image: string, mimeType: string): Promise<IntakeCardRead> {
  const res = await gradingOpsFetch('/grading/intake/read-card', {
    method: 'POST',
    body: JSON.stringify({ image, mimeType }),
  });
  return (await parseJsonResponse(res)) as IntakeCardRead;
}

export async function createCustomerOrderItem(
  orderId: number,
  payload: AdminCreateOrderItemPayload,
): Promise<AdminItem> {
  const res = await gradingOpsFetch(`/grading/customer-orders/${orderId}/items`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const parsed = (await parseJsonResponse(res)) as { item?: AdminItem };
  if (!parsed.item) throw new Error('Item create failed');
  invalidateCustomerOrderDetailCache(orderId);
  return parsed.item;
}

export async function deleteCustomerOrderItem(itemId: string): Promise<void> {
  const res = await gradingOpsFetch(`/grading/items/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse(res);
  invalidateGradingListCache();
}

export async function updateItem(itemId: string, patch: AdminUpdateItemPayload): Promise<AdminItem> {
  if (Object.keys(patch).length === 0) {
    throw new Error('Item update has no changed fields');
  }
  const res = await gradingOpsFetch(`/grading/items/${encodeURIComponent(itemId)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  const payload = (await parseJsonResponse(res)) as { item?: AdminItem; data?: AdminItem };
  const item = payload.item ?? payload.data;
  if (!item) throw new Error('Item update failed');
  // Payment edits affect order detail + dashboard payment summaries.
  invalidateGradingListCache();
  return item;
}

/**
 * Mark every unsettled card on an order as paid.
 * Sets isPaid; when totalCost is set and received is short, fills receivedCost to totalCost.
 */
export async function markCustomerOrderAllPaid(orderId: number): Promise<{
  updatedCount: number;
  paymentSummary: AdminPaymentSummary;
}> {
  const items = await listItemsForCustomerOrder(orderId);
  if (items.length === 0) {
    return { updatedCount: 0, paymentSummary: summarizePayment([]) };
  }

  let updatedCount = 0;
  const nextItems: AdminItem[] = [];
  for (const item of items) {
    if (isItemFullyPaid(item)) {
      nextItems.push(item);
      continue;
    }
    const patch: AdminUpdateItemPayload = { isPaid: true };
    if (item.totalCost != null && (item.receivedCost ?? 0) < item.totalCost) {
      patch.receivedCost = item.totalCost;
    }
    const updated = await updateItem(item.id, patch);
    nextItems.push(updated);
    updatedCount += 1;
  }

  invalidateCustomerOrderDetailCache(orderId);
  invalidateGradingListCache();
  return { updatedCount, paymentSummary: summarizePayment(nextItems) };
}

export async function reorderCustomerOrderItems(
  orderId: number,
  itemIds: string[],
): Promise<AdminItem[]> {
  const res = await gradingOpsFetch(`/grading/customer-orders/${orderId}/items/reorder`, {
    method: 'PATCH',
    body: JSON.stringify({ itemIds }),
  });
  const payload = (await parseJsonResponse(res)) as { items?: AdminItem[] };
  if (!payload.items) throw new Error('Item reorder failed');
  return payload.items;
}

function mapPsaSyncStatus(payload: Record<string, unknown>): AdminPsaSyncStatus {
  const statusRaw = payload.status;
  const status =
    statusRaw === 'never' || statusRaw === 'stale' || statusRaw === 'ok' ? statusRaw : 'never';
  const last =
    typeof payload.lastSyncedAt === 'string'
      ? payload.lastSyncedAt
      : typeof payload.last_synced_at === 'string'
        ? payload.last_synced_at
        : null;
  const eligible =
    typeof payload.eligibleBatchCount === 'number'
      ? payload.eligibleBatchCount
      : typeof payload.eligible_batch_count === 'number'
        ? payload.eligible_batch_count
        : 0;

  return {
    configured: Boolean(payload.configured),
    eligibleBatchCount: eligible,
    lastSyncedAt: last,
    status,
  };
}

/** GET /grading/psa-sync/status */
export async function getPsaSyncStatus(): Promise<AdminPsaSyncStatus> {
  const res = await gradingOpsFetch('/grading/psa-sync/status');
  const payload = (await parseJsonResponse(res)) as Record<string, unknown>;
  return mapPsaSyncStatus(payload);
}

/** POST /grading/psa-sync/run — full PSA sync for eligible batches. */
export async function runPsaSync(): Promise<AdminPsaSyncRunResult> {
  const res = await gradingOpsFetch('/grading/psa-sync/run', { method: 'POST', body: '{}' });
  const payload = (await parseJsonResponse(res)) as Record<string, unknown>;
  const status = mapPsaSyncStatus(payload);
  const rawSummary =
    typeof payload.summary === 'object' && payload.summary
      ? (payload.summary as Record<string, unknown>)
      : {};

  return {
    ok: Boolean(payload.ok),
    ...status,
    summary: {
      processed: Number(rawSummary.processed ?? 0),
      updated: Number(rawSummary.updated ?? 0),
      skipped: Number(rawSummary.skipped ?? 0),
      errors: Number(rawSummary.errors ?? 0),
      truncated: Boolean(rawSummary.truncated),
      elapsedMs: Number(rawSummary.elapsedMs ?? rawSummary.elapsed_ms ?? 0),
    },
  };
}

/** GET /grading/finance/fy-report?fy= */
export async function loadFyReport(fy: number, force = false): Promise<AdminFyReport> {
  const cacheKey = `fy-report:${fy}`;
  return cachedListGet(
    cacheKey,
    async () => {
      const res = await gradingOpsFetch(`/grading/finance/fy-report?fy=${encodeURIComponent(String(fy))}`);
      return (await parseJsonResponse(res)) as AdminFyReport;
    },
    force,
  );
}

export async function listBatchCosts(
  referenceCode: string,
  force = false,
): Promise<AdminBatchCost[]> {
  const normalized = decodeURIComponent(referenceCode);
  const cacheKey = `batch-costs:${normalized}`;
  return cachedListGet(
    cacheKey,
    async () => {
      const res = await gradingOpsFetch(
        `/grading/batches/${encodeURIComponent(normalized)}/costs`,
      );
      const payload = (await parseJsonResponse(res)) as { costs?: AdminBatchCost[] };
      return payload.costs ?? [];
    },
    force,
  );
}

function invalidateBatchCostsCache(referenceCode: string): void {
  const normalized = decodeURIComponent(referenceCode);
  listGetCache.delete(`batch-costs:${normalized}`);
  for (const key of listGetCache.keys()) {
    if (key.startsWith('fy-report:')) listGetCache.delete(key);
  }
}

export async function createBatchCost(
  referenceCode: string,
  payload: AdminCreateBatchCostPayload,
): Promise<AdminBatchCost> {
  const res = await gradingOpsFetch(
    `/grading/batches/${encodeURIComponent(referenceCode)}/costs`,
    { method: 'POST', body: JSON.stringify(payload) },
  );
  const parsed = (await parseJsonResponse(res)) as { cost?: AdminBatchCost };
  if (!parsed.cost) throw new Error('Cost create failed');
  invalidateBatchCostsCache(referenceCode);
  return parsed.cost;
}

export async function updateBatchCost(
  costId: string,
  patch: AdminUpdateBatchCostPayload,
  batchReferenceCode?: string,
): Promise<AdminBatchCost> {
  const res = await gradingOpsFetch(`/grading/batch-costs/${encodeURIComponent(costId)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  const parsed = (await parseJsonResponse(res)) as { cost?: AdminBatchCost };
  if (!parsed.cost) throw new Error('Cost update failed');
  if (batchReferenceCode) invalidateBatchCostsCache(batchReferenceCode);
  else invalidateGradingListCache();
  return parsed.cost;
}

export async function deleteBatchCost(
  costId: string,
  batchReferenceCode?: string,
): Promise<void> {
  const res = await gradingOpsFetch(`/grading/batch-costs/${encodeURIComponent(costId)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse(res);
  if (batchReferenceCode) invalidateBatchCostsCache(batchReferenceCode);
  else invalidateGradingListCache();
}

export async function uploadBatchCostImages(
  costId: string,
  images: Array<{ seq?: number; contentType: string; data: string }>,
  batchReferenceCode?: string,
): Promise<AdminBatchCostImage[]> {
  const res = await gradingOpsFetch(
    `/grading/batch-costs/${encodeURIComponent(costId)}/images`,
    { method: 'POST', body: JSON.stringify({ images }) },
  );
  const parsed = (await parseJsonResponse(res)) as { images?: AdminBatchCostImage[] };
  if (batchReferenceCode) invalidateBatchCostsCache(batchReferenceCode);
  return parsed.images ?? [];
}

export async function deleteBatchCostImage(
  costId: string,
  seq: number,
  batchReferenceCode?: string,
): Promise<void> {
  const res = await gradingOpsFetch(
    `/grading/batch-costs/${encodeURIComponent(costId)}/images/${seq}`,
    { method: 'DELETE' },
  );
  await parseJsonResponse(res);
  if (batchReferenceCode) invalidateBatchCostsCache(batchReferenceCode);
}

/** Fetch an ops-protected image as a blob URL (caller must revoke). */
export async function fetchOpsImageObjectUrl(url: string): Promise<string> {
  const token = getOpsToken();
  if (!token) throw new Error('Ops session required');
  const resolved = resolveOpsImageUrl(url);
  const res = await fetch(resolved, { headers: { 'X-Ops-Key': token } });
  if (res.status === 401) {
    clearOpsSession();
    throw new Error('Session expired — log in again');
  }
  if (!res.ok) throw new Error(`Image fetch failed (${res.status})`);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

/* ── Phase 3: ops admin (super_admin) ── */

export type OpsPartnerAdmin = {
  id: string;
  slug: string;
  name: string;
  addressLine?: string | null;
  mapsUrl?: string | null;
  instagramUrl?: string | null;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type OpsUserAdmin = {
  id: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'grader' | 'store_manager';
  isActive: boolean;
  assignedPartnerIds: string[];
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type OpsAuditLog = {
  id: string;
  actorId: string;
  actorEmail?: string | null;
  actorDisplayName?: string | null;
  action: string;
  targetType: string;
  targetId: string;
  partnerId?: string | null;
  beforeData?: unknown;
  afterData?: unknown;
  createdAt: string;
};

export type OpsOverview = {
  filter: { partnerId: string | null; month: string | null };
  totals: {
    batchCount: number;
    cardCount: number;
    totalCostSum: number;
    receivedCostSum: number;
  };
  batches: Array<{
    id: string;
    referenceCode: string;
    partnerId: string;
    partnerName?: string | null;
    completedStepIndex: number;
    cardCount: number;
    totalCostSum: number;
    receivedCostSum: number;
  }>;
  unpaidOrders: Array<{
    id: number;
    submissionId: string;
    referenceCode: string;
    customerName: string;
    phoneNumber: string;
    partnerId: string;
    itemCount: number;
    paidCount: number;
    totalCostSum: number;
    receivedCostSum: number;
  }>;
};

export async function listOpsPartnersAdmin(): Promise<OpsPartnerAdmin[]> {
  const res = await gradingOpsFetch('/grading/ops/partners');
  const payload = (await parseJsonResponse(res)) as { partners?: OpsPartnerAdmin[] };
  return payload.partners ?? [];
}

export async function createOpsPartner(payload: {
  name: string;
  slug?: string;
  addressLine?: string;
  mapsUrl?: string;
  instagramUrl?: string;
  isActive?: boolean;
}): Promise<OpsPartnerAdmin> {
  const res = await gradingOpsFetch('/grading/ops/partners', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const body = (await parseJsonResponse(res)) as { partner?: OpsPartnerAdmin };
  if (!body.partner) throw new Error('Create partner response missing partner');
  return body.partner;
}

export async function updateOpsPartner(
  id: string,
  payload: Partial<{
    name: string;
    slug: string;
    addressLine: string | null;
    mapsUrl: string | null;
    instagramUrl: string | null;
    isActive: boolean;
  }>,
): Promise<OpsPartnerAdmin> {
  const res = await gradingOpsFetch(`/grading/ops/partners/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  const body = (await parseJsonResponse(res)) as { partner?: OpsPartnerAdmin };
  if (!body.partner) throw new Error('Update partner response missing partner');
  return body.partner;
}

export async function listOpsUsersAdmin(): Promise<OpsUserAdmin[]> {
  const res = await gradingOpsFetch('/grading/ops/users');
  const payload = (await parseJsonResponse(res)) as { users?: OpsUserAdmin[] };
  return payload.users ?? [];
}

export async function createOpsUser(payload: {
  email: string;
  displayName?: string;
  role: OpsUserAdmin['role'];
  password: string;
  assignedPartnerIds?: string[];
}): Promise<OpsUserAdmin> {
  const res = await gradingOpsFetch('/grading/ops/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const body = (await parseJsonResponse(res)) as { user?: OpsUserAdmin };
  if (!body.user) throw new Error('Create user response missing user');
  return body.user;
}

export async function updateOpsUser(
  id: string,
  payload: Partial<{
    email: string;
    displayName: string;
    role: OpsUserAdmin['role'];
    isActive: boolean;
    assignedPartnerIds: string[];
  }>,
): Promise<OpsUserAdmin> {
  const res = await gradingOpsFetch(`/grading/ops/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  const body = (await parseJsonResponse(res)) as { user?: OpsUserAdmin };
  if (!body.user) throw new Error('Update user response missing user');
  return body.user;
}

export async function resetOpsUserPassword(id: string, password: string): Promise<void> {
  const res = await gradingOpsFetch(`/grading/ops/users/${encodeURIComponent(id)}/password`, {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  await parseJsonResponse(res);
}

export async function changeOwnOpsPassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const res = await gradingOpsFetch('/grading/auth/password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  await parseJsonResponse(res);
}

export type OpsAuditLogPage = {
  logs: OpsAuditLog[];
  page: { limit: number; offset: number; hasMore: boolean };
};

export async function listOpsAuditLogs(opts?: {
  action?: string;
  targetType?: string;
  limit?: number;
  offset?: number;
}): Promise<OpsAuditLogPage> {
  const params = new URLSearchParams();
  if (opts?.action) params.set('action', opts.action);
  if (opts?.targetType) params.set('targetType', opts.targetType);
  if (opts?.limit != null) params.set('limit', String(opts.limit));
  if (opts?.offset != null) params.set('offset', String(opts.offset));
  const qs = params.toString();
  const res = await gradingOpsFetch(`/grading/ops/audit-logs${qs ? `?${qs}` : ''}`);
  const payload = (await parseJsonResponse(res)) as {
    logs?: OpsAuditLog[];
    page?: OpsAuditLogPage['page'];
  };
  const logs = payload.logs ?? [];
  const limit = opts?.limit ?? 20;
  const offset = opts?.offset ?? 0;
  return {
    logs,
    page: payload.page ?? {
      limit,
      offset,
      hasMore: false,
    },
  };
}

export async function fetchOpsOverview(opts?: {
  partnerId?: string;
  month?: string;
}): Promise<OpsOverview> {
  const params = new URLSearchParams();
  if (opts?.partnerId) params.set('partnerId', opts.partnerId);
  if (opts?.month) params.set('month', opts.month);
  const qs = params.toString();
  const res = await gradingOpsFetch(`/grading/ops/overview${qs ? `?${qs}` : ''}`);
  return (await parseJsonResponse(res)) as OpsOverview;
}
