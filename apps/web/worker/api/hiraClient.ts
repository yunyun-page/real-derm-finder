import type { Hospital } from '@real-derm-finder/shared';

export const KV_CACHE_KEY = 'hira:dermatologists:v1';
export const KV_SYNC_STATE_KEY = 'hira:sync-state:v1';

export interface CachedDermatologistsPayload {
  updatedAt: string;
  hospitals: Hospital[];
}

export interface SyncState {
  lastSuccessAt: string | null;
  lastAttemptAt: string | null;
  retryAfter: string | null;
  retryCount: number;
  lastError: string | null;
}

export async function readCachedDermatologists(
  kv: KVNamespace
): Promise<CachedDermatologistsPayload | null> {
  try {
    const payload = await kv.get<CachedDermatologistsPayload>(KV_CACHE_KEY, 'json');
    if (payload && Array.isArray(payload.hospitals) && payload.hospitals.length > 0) {
      return payload;
    }
    return null;
  } catch (err) {
    console.error(
      JSON.stringify({
        message: 'kv_read_failed',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return null;
  }
}

export async function readSyncState(kv: KVNamespace): Promise<SyncState | null> {
  try {
    const state = await kv.get<SyncState>(KV_SYNC_STATE_KEY, 'json');
    return state ?? null;
  } catch (err) {
    console.error(
      JSON.stringify({
        message: 'sync_state_read_failed',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return null;
  }
}
