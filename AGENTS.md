Last updated: 2026-12-26 | Base commit: 8d946fb

# Project Map — real-derm-finder (에이전트용)

## 1. Project Overview
건강보험심사평가원(HIRA) 공공데이터 기반 피부과 전문의 의원 검색 웹 서비스. React+Vite 프론트엔드와 Cloudflare Workers API가 하나의 Worker(`real-derm-finder`)에 통합 배포되는 npm workspaces 모노레포.

## 2. Directory Map
- `apps/web` — React 19 + Vite 8 SPA + Worker 통합 앱 (`src/`, `worker/`, `public/`, `tests/`)
- `packages/shared` — `@real-derm-finder/shared` 공용 타입/유틸 (`geo.ts`, `hospital.ts`, `index.ts`)
- `scripts` — `sync-hira.mjs`(데이터 동기화), `verify-web-build.mjs`(빌드 검증)
- `tests` — 루트 통합 테스트 (`hira-service.test.mjs`, `worker-api.test.mjs`, `ts-loader.mjs`)
- `.github/workflows` — `ci.yml`, `deploy.yml`, `sync-hira.yml`

## 3. Core Entry Points
- `apps/web/src/main.tsx` — SPA 진입
- `apps/web/worker/index.ts` — Worker 게이트웨이(보안 헤더 일괄 적용, `/api/*` 위임)
- `apps/web/worker/api/index.ts` — `/api/*` 핸들러(CORS, SKIN_KV 캐시, health)
- `apps/web/index.html` — SPA HTML (`/theme-init.js` 외부 스크립트 로드)

## 4. Commands (루트)
- `npm install` / `npm ci`
- `npm run dev` — 로컬 개발(Vite + Cloudflare plugin)
- `npm run cf:types` — Worker 바인딩 타입 생성
- `npm run lint` — oxlint 전체 검사
- `npm run typecheck` — shared + web `tsc -b`
- `npm test` — 웹 테스트 + `tests/*.test.mjs` (ts-loader import 포함)
- `npm run build` — `tsc -b && vite build`
- `npm run verify:build` — `scripts/verify-web-build.mjs`(_headers/Cache-Control/vendor 청크 검증)
- `npm run deploy:dry-run` — 배포 패키징 드라이런
- `npm run deploy` — 수동 배포(`--var ALLOWED_ORIGINS` 직접 지정 필요)

## 5. Do Not Scan / Do Not Edit
- `node_modules`, `.git`, `dist`, `build`, `.wrangler`, `.vite`, `.mf`, `.cache`
- `apps/web/public/data/fallbackHospitals.json`(대용량 폴백 데이터)
- `.stitch/`(Stitch 디자인 시스템 메타데이터)
- `package-lock.json`(lockfile 자동 생성)
- `.env`, `.dev.vars`(민감, 비밀값)

## 6. Key Conventions & Gotchas
- Worker 런타임 변수는 `ALLOWED_ORIGINS`뿐. GitHub Secrets 원본 → 배포 시 `--var` 주입. 미설정/공백 시 CORS **fail-closed**(ACAO 미발송)이므로 로컬 개발 시 `apps/web/.dev.vars` 필요(예: `https://derm.yunyun.page,http://localhost:5173`)
- CSP `script-src 'self'` — 인라인 `<script>` 금지(theme-init.js로 외부 분리됨). `<link onload=...>` 인라인 이벤트 핸들러(#7 Google Fonts preload)는 CSP 하에서 차단 가능성 있음
- `tsconfig.node.json` `lib`에 `DOM` 포함(Geolocation 타입). 테스트 타입체크 시 필요
- `node --test` 실행 시 `--import ./tests/ts-loader.mjs`로 TS 로더 필요
- GitHub Actions는 커밋 SHA pinning(#2), Dependabot weekly(`github-actions`)
- 배포 전 `npm run verify:build` 필수(_headers 보안/Cache-Control 규칙 유지)
- HIRA 동기화(`scripts/sync-hira.mjs`)는 GitHub Actions 러너 전용. Worker에 HIRA 시크릿 없음
