# 진짜 피부과 찾기 (`real-derm-finder`)

Last updated: 2026-12-26

> **건강보험심사평가원(HIRA) 공공데이터 기반 풀스택 Cloudflare Workers 모노레포 (Clean Skin Teal UI)**

비전문의 시술 중심 의원과 구별하여, 피부 질환을 전문적으로 수련받은 **피부과 전문의 의원**을 내 주변 위치·전국 통합 검색·인터랙티브 지도에서 빠르고 정확하게 찾아주는 서비스입니다.  
프론트엔드와 백엔드 API가 하나의 **Cloudflare Worker**(`real-derm-finder`)에 통합 배포되며, npm workspaces 모노레포로 구성되어 있습니다. 서비스는 `https://derm.yunyun.page`에서 제공됩니다.

## 핵심 기능
- **위치 기반 검색** — GPS 또는 기본 좌표 기반 주변 피부과 전문의 의원 목록
- **전국 통합 검색 + 폴백** — HIRA 데이터 없이도 내장 폴백 데이터(1,000건)로 전국 검색·상세 조회
- **인터랙티브 지도** — Leaflet + OpenStreetMap, 반경 메뉴(`3km`/`5km`/`10km`), 정렬, 핀 클러스터링
- **공유** — 병원 상세 딥링크 `?hospital=<id>`, 주소 복사, 전화 문의
- **라이트/다크 테마** — Clean Skin Teal(딥 틸 `#005154` / 다크 아쿠아 민트 `#87d3d6`, 배경 `#F7FAF9` / `#101414`), 데스크톱 2컬럼 스플릿 & 모바일 목록/지도 세그먼트 전환

## Tech Stack
- **프론트엔드** — React 19 + Vite 8(Rolldown) + `@cloudflare/vite-plugin`, TypeScript, oxlint
- **백엔드/인프라** — Cloudflare Workers + Static Assets + Workers KV(`SKIN_KV`), Wrangler 4
- **지도** — Leaflet 1.9 + OpenStreetMap 타일, Nominatim 역지오코딩
- **구조** — npm workspaces 모노레포(`apps/*`, `packages/*`)

## Prerequisites & Setup
- **Node 22** 필요(`.github/workflows/ci.yml` `node-version: 22` 기준)
```bash
npm install
npm run cf:types   # Worker 바인딩 타입 생성
cp apps/web/.dev.vars.example apps/web/.dev.vars   # 로컬 Worker 런타임 변수(ALLOWED_ORIGINS)
```
필수 환경 변수(`.env.example` 기준, 실제 비밀값은 GitHub Secrets가 원본):
- 배포 인증: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`
- Worker 런타임: `ALLOWED_ORIGINS`(쉼표 구분, 배포 시 `--var` 주입)
- 동기화 워크플로 전용: `HIRA_API`, `HIRA_ENDPOINT`(Worker에는 없음)
- 선택(프론트): `VITE_API_BASE_URL`(`apps/web/.env`)

## Commands
```bash
npm run dev              # 로컬 개발 서버(Vite + Cloudflare plugin 단일 Worker)
npm run lint             # Oxlint 전체 검사
npm run typecheck        # shared + web TypeScript 검사
npm test                 # 웹/루트 단위 테스트(node --test)
npm run build            # Frontend + Worker 번들 빌드(tsc -b && vite build)
npm run verify:build     # _headers 보안/Cache-Control 규칙 및 vendor 청크 분리 검증
npm run deploy:dry-run   # Worker 배포 패키징 드라이런
npm run deploy           # 수동 배포(--var ALLOWED_ORIGINS 직접 지정 필요)
```

## Project Structure (2단계)
```
real-derm-finder/
├── apps/web/            # React+Vite SPA + 통합 Worker
│   ├── src/             # 컴포넌트/훅/서비스/스타일/유틸
│   ├── worker/          # Cloudflare Worker 게이트웨이 + api/
│   ├── public/          # 정적 에셋(_headers, data/fallbackHospitals.json)
│   └── tests/
├── packages/shared/     # @real-derm-finder/shared 공용 타입·유틸
├── scripts/             # sync-hira.mjs, verify-web-build.mjs
├── tests/               # 루트 통합 테스트
└── .github/workflows/
```

## Deployment
`main` 브랜치 푸시 시 `.github/workflows/ci.yml`이 린트·타입체크·빌드·테스트·dry-run 검증 후 단일 Worker(`real-derm-finder`)로 자동 배포합니다(커스텀 도메인 `derm.yunyun.page` 연결; 배포 스텝은 main push 전용). 정기 동기화는 `.github/workflows/sync-hira.yml`이 매일 04:17 KST(`17 19 * * *`)에 러너에서 `scripts/sync-hira.mjs`를 실행해 KV에 직접 bulk put 합니다. PR은 동일 `ci.yml`에서 검증을 수행합니다.

배포 전 GitHub Secrets 등록(원본): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `ALLOWED_ORIGINS`, `HIRA_API`, `HIRA_ENDPOINT`.

> 참고: Worker CORS는 `ALLOWED_ORIGINS` 미설정·불일치 시 **fail-closed**(`Access-Control-Allow-Origin` 미발송)이며, CSP는 `script-src 'self'`를 적용합니다.

## 법적 고지
- 본 서비스는 **건강보험심사평가원**의 병원정보 공공데이터를 기반으로 제공됩니다.
- **의료법 제56조 및 제27조 제3항**을 준수하며, 환자 유인·알선 행위나 특정 병원과의 금전적 광고 수수료 거래를 일체 수행하지 않습니다.
