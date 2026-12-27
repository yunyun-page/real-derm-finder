// GitHub Actions 러너에서 HIRA 피부과 전문의 목록을 수집해 폴백 스냅샷 JSON으로 기록합니다.
// sync-hira.mjs와 동일한 쿼리(clCd=31, dgsbjtCd=14, yadmNm=피부과의원)를 재사용하되
// Workers KV bulk put 대신 apps/web/public/data/fallbackHospitals.json에 씁니다.
// 환경변수: HIRA_API_KEY, HIRA_ENDPOINT, FALLBACK_OUT(기본 apps/web/public/data/fallbackHospitals.json)
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ConfigError, fetchAllHiraDermatologists } from './lib/hira-fetch.mjs';

async function main() {
  const apiKey = process.env.HIRA_API_KEY?.trim();
  if (!apiKey) throw new ConfigError('HIRA_API_KEY is not configured');
  const endpoint = process.env.HIRA_ENDPOINT?.trim();
  if (!endpoint) throw new ConfigError('HIRA_ENDPOINT is not configured');

  const hospitals = await fetchAllHiraDermatologists(endpoint, apiKey, { logRetry: false });
  if (hospitals.length === 0) throw new Error('HIRA returned 0 dermatologists during fallback sync');

  const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const outPath =
    process.env.FALLBACK_OUT?.trim() || path.join(rootDir, 'apps/web/public/data/fallbackHospitals.json');
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(hospitals, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ status: 'fallback_synced', count: hospitals.length, out: outPath }));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(err instanceof ConfigError ? 2 : 1);
});
