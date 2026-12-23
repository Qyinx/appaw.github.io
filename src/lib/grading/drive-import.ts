import { downloadIntakeDriveFile, listIntakeDriveFolder, type IntakeDriveFile } from '@/lib/grading/admin-api';
import {
  fileFromDriveCache,
  readCachedDriveFile,
  writeCachedDriveFile,
} from '@/lib/grading/drive-import-cache';
import {
  cardIndexesReadyToSkip,
  driveSkipIdsForSavedCards,
  type SavedPhotoCard,
} from '@/lib/grading/drive-import-skip';

export { cardIndexesReadyToSkip, driveSkipIdsForSavedCards, type SavedPhotoCard };

export const DRIVE_DOWNLOAD_ATTEMPTS = 3;

export type DriveImportProgress = {
  index: number;
  total: number;
  name: string;
  skipped: boolean;
  fromCache: boolean;
};

export type DriveImportResult = {
  listed: IntakeDriveFile[];
  files: Array<File | null>;
  downloaded: number;
  fromCache: number;
  skipped: number;
  error?: string;
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function downloadDriveFileWithRetry(
  fileId: string,
  attempts = DRIVE_DOWNLOAD_ATTEMPTS,
): Promise<Blob> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await downloadIntakeDriveFile(fileId);
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await wait(400 * attempt);
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export async function importDriveFolderResumable(options: {
  url: string;
  scope: string;
  skipIds?: Iterable<string>;
  onProgress?: (progress: DriveImportProgress) => void;
}): Promise<DriveImportResult> {
  const url = options.url.trim();
  const listed = await listIntakeDriveFolder(url);
  const skip = new Set(options.skipIds ?? []);
  const files: Array<File | null> = [];
  let downloaded = 0;
  let fromCache = 0;
  let skipped = 0;

  for (let index = 0; index < listed.length; index += 1) {
    const item = listed[index];
    if (skip.has(item.id)) {
      skipped += 1;
      files.push(null);
      options.onProgress?.({
        index: index + 1,
        total: listed.length,
        name: item.name,
        skipped: true,
        fromCache: false,
      });
      continue;
    }

    const cached = await readCachedDriveFile(options.scope, url, item.id);
    if (cached) {
      fromCache += 1;
      files.push(fileFromDriveCache(cached));
      options.onProgress?.({
        index: index + 1,
        total: listed.length,
        name: item.name,
        skipped: false,
        fromCache: true,
      });
      continue;
    }

    options.onProgress?.({
      index: index + 1,
      total: listed.length,
      name: item.name,
      skipped: false,
      fromCache: false,
    });
    try {
      const blob = await downloadDriveFileWithRetry(item.id);
      const file = new File([blob], item.name, { type: blob.type || 'image/jpeg' });
      await writeCachedDriveFile(options.scope, url, item.id, file);
      downloaded += 1;
      files.push(file);
    } catch (error) {
      while (files.length < listed.length) files.push(null);
      return {
        listed,
        files,
        downloaded,
        fromCache,
        skipped,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  return { listed, files, downloaded, fromCache, skipped };
}
