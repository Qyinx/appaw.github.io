export type DriveImportCacheRecord = {
  name: string;
  type: string;
  data: ArrayBuffer;
  savedAt: number;
};

const DB_NAME = 'appaw-drive-import';
const STORE = 'files';

function cacheKey(scope: string, driveUrl: string, fileId: string): string {
  return `${scope}::${driveUrl.trim()}::${fileId}`;
}

function openCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open Drive import cache.'));
  });
}

export async function readCachedDriveFile(
  scope: string,
  driveUrl: string,
  fileId: string,
): Promise<DriveImportCacheRecord | null> {
  if (typeof indexedDB === 'undefined') return null;
  const db = await openCacheDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(cacheKey(scope, driveUrl, fileId));
      request.onsuccess = () => {
        resolve((request.result as DriveImportCacheRecord | undefined) ?? null);
      };
      request.onerror = () => reject(request.error ?? new Error('Could not read Drive import cache.'));
    });
  } finally {
    db.close();
  }
}

export async function writeCachedDriveFile(
  scope: string,
  driveUrl: string,
  fileId: string,
  file: File,
): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const record: DriveImportCacheRecord = {
    name: file.name,
    type: file.type,
    data: await file.arrayBuffer(),
    savedAt: Date.now(),
  };
  const db = await openCacheDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not save Drive import cache.'));
      tx.objectStore(STORE).put(record, cacheKey(scope, driveUrl, fileId));
    });
  } finally {
    db.close();
  }
}

export async function listCachedDriveFileIds(scope: string, driveUrl: string): Promise<string[]> {
  if (typeof indexedDB === 'undefined') return [];
  const prefix = `${scope}::${driveUrl.trim()}::`;
  const db = await openCacheDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).getAllKeys();
      request.onsuccess = () => {
        const keys = (request.result as IDBValidKey[]).map(String);
        resolve(keys.filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length)));
      };
      request.onerror = () => reject(request.error ?? new Error('Could not list Drive import cache.'));
    });
  } finally {
    db.close();
  }
}

export async function clearDriveImportCache(scope: string, driveUrl?: string): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openCacheDb();
  try {
    const prefix = driveUrl ? `${scope}::${driveUrl.trim()}::` : `${scope}::`;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const request = store.getAllKeys();
      request.onsuccess = () => {
        for (const key of request.result as IDBValidKey[]) {
          if (String(key).startsWith(prefix)) store.delete(key);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not clear Drive import cache.'));
    });
  } finally {
    db.close();
  }
}

export function fileFromDriveCache(record: DriveImportCacheRecord): File {
  return new File([record.data], record.name || 'photo.jpg', {
    type: record.type || 'image/jpeg',
  });
}
