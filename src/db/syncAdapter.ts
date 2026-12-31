/**
 * Optional Future Cloud-Sync Architecture (Local-First)
 *
 * Life OS is 100% local-first and offline-capable with zero cloud dependency.
 * This adapter interface lets you plug in your own free/self-hosted sync backend
 * later (e.g., encrypted WebDAV, CouchDB/PouchDB, Google Drive AppData, or Cloudflare R2)
 * without refactoring any UI module or Dexie query.
 */
import type { LifeOSBackupPayload } from '../types';

export interface SyncStatus {
  provider: 'local-only' | 'webdav' | 'google-drive' | 'cloudflare-r2' | 'custom';
  connected: boolean;
  lastSyncedAt?: string;
  pendingChanges: number;
}

export interface SyncAdapter {
  readonly id: SyncStatus['provider'];
  readonly label: string;
  getStatus(): Promise<SyncStatus>;
  pushSnapshot(payload: LifeOSBackupPayload, encryptionPassphrase?: string): Promise<{ syncedAt: string }>;
  pullSnapshot(encryptionPassphrase?: string): Promise<LifeOSBackupPayload | null>;
}

/** Default no-op adapter used when running strictly on-device. */
export const localOnlySyncAdapter: SyncAdapter = {
  id: 'local-only',
  label: 'On-Device IndexedDB Only',
  async getStatus() {
    return {
      provider: 'local-only',
      connected: false,
      pendingChanges: 0
    };
  },
  async pushSnapshot() {
    throw new Error('Cloud sync is disabled. Use JSON Export/Import in Settings.');
  },
  async pullSnapshot() {
    return null;
  }
};
