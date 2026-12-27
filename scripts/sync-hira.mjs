// GitHub Actions 러너에서 HIRA 병원 목록을 수집해 Workers KV에 직접 bulk put 합니다.
// 환경변수: HIRA_API_KEY, HIRA_ENDPOINT, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import {
  ConfigError,
  fetchAllHiraDermatologists,
  formatError,
} from './lib/hira-fetch.mjs';

const execFileAsync = promisify(execFile);

const KV_CACHE_KEY = 'hira:dermatologists:v1';
const KV_SYNC_STATE_KEY = 'hira:sync-state:v1';

async function main() {
  const apiKey = process.env.HIRA_API_KEY?.trim();
  if (!apiKey) {
    throw new ConfigError('HIRA_API_KEY is not configured');
  }
  const endpoint = process.env.HIRA_ENDPOINT?.trim();
  if (!endpoint) {
    throw new ConfigError('HIRA_ENDPOINT is not configured');
  }

  const hospitals = await fetchAllHiraDermatologists(endpoint, apiKey, {
    onPageFetched: (pageNo, pageRes, totalPages) => {
      console.log(
        JSON.stringify({
          message: 'hira_page_fetched',
          pageNo,
          totalPages,
          count: pageRes.items.length,
          totalCount: pageRes.totalCount,
        })
      );
    },
    logRetry: true,
  });
  if (hospitals.length === 0) {
    throw new Error('HIRA returned 0 dermatologists during sync');
  }

  const nowIso = new Date().toISOString();
  const payload = { updatedAt: nowIso, hospitals };
  const syncState = {
    lastSuccessAt: nowIso,
    lastAttemptAt: nowIso,
    retryAfter: null,
    retryCount: 0,
    lastError: null,
    cachedCount: hospitals.length,
  };

  const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const wranglerConfig = JSON.parse(
    await readFile(path.join(rootDir, 'apps/web/wrangler.jsonc'), 'utf8')
  );
  const namespaceId = wranglerConfig.kv_namespaces?.find((ns) => ns.binding === 'SKIN_KV')?.id;
  if (!namespaceId) {
    throw new ConfigError('SKIN_KV namespace id not found in apps/web/wrangler.jsonc');
  }

  const bulk = [
    { key: KV_CACHE_KEY, value: JSON.stringify(payload) },
    { key: KV_SYNC_STATE_KEY, value: JSON.stringify(syncState) },
  ];

  const tempDir = await mkdtemp(path.join(tmpdir(), 'hira-sync-'));
  try {
    const bulkPath = path.join(tempDir, 'bulk.json');
    await writeFile(bulkPath, JSON.stringify(bulk), 'utf8');

    await execFileAsync(
      'npx',
      ['wrangler@4.x', 'kv', 'bulk', 'put', bulkPath, `--namespace-id=${namespaceId}`, '--remote'],
      { cwd: rootDir, env: process.env }
    );
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }

  console.log(JSON.stringify({ status: 'synced', count: hospitals.length, updatedAt: nowIso }));
}

main().catch((err) => {
  console.error(formatError(err));
  process.exit(err instanceof ConfigError ? 2 : 1);
});
