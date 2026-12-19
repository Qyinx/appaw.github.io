export type IntakeDraftPhoto = {
  name: string;
  type: string;
  data: ArrayBuffer;
};

export type IntakeDraftRecord = {
  savedAt: number;
  batchReferenceCode: string;
  customerName: string;
  phoneNumber: string;
  isPaid: boolean;
  names: Record<number, string>;
  photos: IntakeDraftPhoto[];
};

const DB_NAME = 'appaw-intake-draft';
const STORE = 'draft';
const KEY = 'current';

function openDraftDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open intake draft.'));
  });
}

export function draftHasContent(draft: Pick<
  IntakeDraftRecord,
  'batchReferenceCode' | 'customerName' | 'phoneNumber' | 'names' | 'photos'
>): boolean {
  if (draft.batchReferenceCode.trim() || draft.customerName.trim() || draft.phoneNumber.trim()) {
    return true;
  }
  if (draft.photos.length > 0) return true;
  return Object.values(draft.names).some((name) => name.trim());
}

export async function readIntakeDraft(): Promise<IntakeDraftRecord | null> {
  if (typeof indexedDB === 'undefined') return null;
  const db = await openDraftDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(KEY);
      request.onsuccess = () => {
        const value = request.result as IntakeDraftRecord | undefined;
        resolve(value ?? null);
      };
      request.onerror = () => reject(request.error ?? new Error('Could not read intake draft.'));
    });
  } finally {
    db.close();
  }
}

export async function writeIntakeDraft(record: IntakeDraftRecord): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDraftDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not save intake draft.'));
      tx.objectStore(STORE).put(record, KEY);
    });
  } finally {
    db.close();
  }
}

export async function clearIntakeDraft(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDraftDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not clear intake draft.'));
      tx.objectStore(STORE).delete(KEY);
    });
  } finally {
    db.close();
  }
}

export async function photosFromSlots(
  slots: Array<{ file: File | null }>,
): Promise<IntakeDraftPhoto[]> {
  const photos: IntakeDraftPhoto[] = [];
  for (const slot of slots) {
    if (!slot.file) {
      photos.push({ name: 'blank', type: '', data: new ArrayBuffer(0) });
      continue;
    }
    photos.push({
      name: slot.file.name,
      type: slot.file.type,
      data: await slot.file.arrayBuffer(),
    });
  }
  return photos;
}

export function slotsFromDraftPhotos(
  photos: IntakeDraftPhoto[],
): Array<{ id: string; file: File | null; previewUrl: string | null }> {
  return photos.map((photo) => {
    if (!photo.data.byteLength) {
      return { id: crypto.randomUUID(), file: null, previewUrl: null };
    }
    const file = new File([photo.data], photo.name || 'photo.jpg', {
      type: photo.type || 'image/jpeg',
    });
    return {
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
    };
  });
}
