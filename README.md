# 진짜 피부과 찾기 (`real-derm-finder`)

> **건강보험심사평가원(HIRA) 공공데이터 기반 풀스택 Cloudflare Workers 모노레포 (Clean Skin Teal UI)**

비전문의 시술 중심 의원과 구별하여, 피부 질환을 전문적으로 수련받은 **피부과 전문의 의원**을 내 주변 위치·전국 통합 검색·인터랙티브 지도에서 빠르고 정확하게 찾아주는 서비스입니다.  
프론트엔드(`apps/web`)와 백엔드(`apps/api`) 모두 **Cloudflare Workers**에 배포되며, npm workspaces 모노레포로 구성되어 있습니다.

---

## 모노레포 구조

```
real-derm-finder/
├── apps/
│   ├── web/              # React 19 + Vite 8 + @cloudflare/vite-plugin (Workers Static Assets + Service Binding)
│   └── api/              # Cloudflare Worker (HIRA 프록시, Workers KV 캐싱, /api/sync 동기화)
├── packages/
│   └── shared/           # @real-derm-finder/shared (Hospital 타입, HIRA 정규화, 거리/지역 유틸)
├── package.json          # npm workspaces ("apps/*", "packages/*")
└── tsconfig.base.json
```

---

## Cloudflare 아키텍처

1. **프론트엔드 Worker (`real-derm-finder-web`)**
   - `@cloudflare/vite-plugin` + Workers Static Assets (`not_found_handling: "single-page-application"`)
   - [worker/index.ts](apps/web/worker/index.ts)가 `/api/*` 요청을 **Service Binding (`env.API`)** 으로 `real-derm-finder-api` Worker에 내부 RPC/HTTP 전달하여 CORS 지연 없이 동일 오리진(`/api/hospitals`, `/api/health`)으로 서빙합니다.
2. **백엔드 Worker (`real-derm-finder-api`)**
   - **Workers KV (`SKIN_KV`)** 캐싱 및 **GitHub Actions 스케줄(`.github/workflows/sync-hira.yml`, 매일 04:00 KST)** 전국 데이터 자동 갱신
   - `HIRA_API_KEY` 및 `SYNC_SECRET` 시크릿 격리 보관
   - Workers Logs + Traces 활성화 (`observability.enabled: true`)
   - 로컬 개발 또는 API 미설정(`503`) 상태에서도 `apps/web/public/data/fallbackHospitals.json`(1,000건)으로 자동 폴백 동작
3. **UI & 기능**
   - 라이트/다크 Clean Skin Teal 테마(`apps/web/src/styles/tokens.css` 기준: 딥 틸 `#005154` / 다크 아쿠아 민트 `#87D3D6`, 배경 `#F7FAF9` / `#101414`)
   - 데스크톱 2컬럼 스플릿(목록 + Sticky 지도) & 모바일 목록/지도 세그먼트 전환
   - Leaflet + OpenStreetMap 지도, 반경(`3km`/`5km`/`10km`/직접 입력), 정렬, 관심 병원 저장, 주소 복사, `?hospital=<id>` 링크 공유

---

## 로컬 개발

```bash
# 1. 워크스페이스 의존성 설치
npm install

# 2. Cloudflare Worker 바인딩 타입 생성
npm run cf:types

# 3. (선택) 백엔드 로컬 시크릿 설정
cp apps/api/.dev.vars.example apps/api/.dev.vars
# HIRA_API_KEY, SYNC_SECRET 값 입력

# 4. 풀스택 로컬 개발 서버 실행 (Frontend + API Auxiliary Worker 통합 구동)
npm run dev
```

### 검증 스크립트

```bash
npm run lint           # Oxlint 전체 검사
npm run typecheck      # shared + api + web TypeScript 검사
npm run build          # Frontend + API 번들 빌드
npm run deploy:dry-run # 두 Worker 배포 패키징 드라이런
```

---

## Cloudflare 배포 (GitHub Actions)

`main` 브랜치 푸시 시 `.github/workflows/deploy.yml`이 린트·타입체크·빌드 후 `apps/api` → `apps/web` 순서로 자동 배포합니다.
정기 동기화는 `.github/workflows/sync-hira.yml`이 매일 04:00 KST(`0 19 * * *`)에 `/api/sync`를 호출하여 수행합니다.

1. **API Worker 시크릿 등록 (최초 1회)**
   ```bash
   npx wrangler secret put HIRA_API_KEY --config apps/api/wrangler.jsonc
   npx wrangler secret put SYNC_SECRET --config apps/api/wrangler.jsonc
   ```
2. **수동 로컬 배포 (필요 시)**
   ```bash
   npm run deploy
   ```
   (`apps/api`가 먼저 배포되어야 `apps/web`의 Service Binding `real-derm-finder-api`가 연결됩니다. `apps/api`의 `SKIN_KV` 네임스페이스는 첫 배포 시 자동 프로비저닝됩니다.)

---

## 법적 고지

- 본 서비스는 **건강보험심사평가원**의 병원정보 공공데이터를 기반으로 제공됩니다.
- **의료법 제56조 및 제27조 제3항**을 준수하며, 환자 유인·알선 행위나 특정 병원과의 금전적 광고 수수료 거래를 일체 수행하지 않습니다.
