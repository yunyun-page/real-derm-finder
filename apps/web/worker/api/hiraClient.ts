import type { Hospital } from '@real-derm-finder/shared';

export const KV_CACHE_KEY = 'hira:dermatologists:v1';
export const KV_SYNC_STATE_KEY = 'hira:sync-state:v1';
export const ISOLATE_CACHE_TTL_MS = 300_000;
export const KV_DERMATOLOGISTS_CACHE_TTL_SECONDS = 3600;
export const KV_SYNC_STATE_CACHE_TTL_SECONDS = 300;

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
  cachedCount?: number;
}

interface IsolateCacheEntry {
  payload: CachedDermatologistsPayload;
  expiresAt: number;
}

let isolateCache: IsolateCacheEntry | null = null;
let inFlightDermatologistsRead: Promise<CachedDermatologistsPayload | null> | null = null;

export function resetIsolateCache(): void {
  isolateCache = null;
  inFlightDermatologistsRead = null;
}

export async function readCachedDermatologists(
  kv: KVNamespace
): Promise<CachedDermatologistsPayload | null> {
  const now = Date.now();
  if (isolateCache && now < isolateCache.expiresAt) {
    return isolateCache.payload;
  }
  if (isolateCache && now >= isolateCache.expiresAt) {
    isolateCache = null;
  }

  if (inFlightDermatologistsRead) {
    return inFlightDermatologistsRead;
  }

  inFlightDermatologistsRead = (async () => {
    try {
      const payload = await kv.get<CachedDermatologistsPayload>(KV_CACHE_KEY, {
        type: 'json',
        cacheTtl: KV_DERMATOLOGISTS_CACHE_TTL_SECONDS,
      });
      if (payload && Array.isArray(payload.hospitals) && payload.hospitals.length > 0) {
        isolateCache = {
          payload,
          expiresAt: Date.now() + ISOLATE_CACHE_TTL_MS,
        };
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
    } finally {
      inFlightDermatologistsRead = null;
    }
  })();

  return inFlightDermatologistsRead;
}

export async function readSyncState(kv: KVNamespace): Promise<SyncState | null> {
  try {
    const state = await kv.get<SyncState>(KV_SYNC_STATE_KEY, {
      type: 'json',
      cacheTtl: KV_SYNC_STATE_CACHE_TTL_SECONDS,
    });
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
