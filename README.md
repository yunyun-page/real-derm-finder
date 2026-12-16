# 진짜 피부과 찾기 (`real-derm-finder`)

> **건강보험심사평가원(HIRA) 공공데이터 기반 풀스택 Cloudflare Workers 모노레포 (Clean Skin Teal UI)**

비전문의 시술 중심 의원과 구별하여, 피부 질환을 전문적으로 수련받은 **피부과 전문의 의원**을 내 주변 위치·전국 통합 검색·인터랙티브 지도에서 빠르고 정확하게 찾아주는 서비스입니다.  
프론트엔드와 백엔드 API가 하나의 **Cloudflare Worker**(`real-derm-finder`)에 통합 배포되며, npm workspaces 모노레포로 구성되어 있습니다.

---

## 모노레포 구조

```
real-derm-finder/
├── apps/
│   └── web/              # React 19 + Vite 8 + @cloudflare/vite-plugin (Workers Static Assets + API 핸들러 통합 Worker)
├── packages/
│   └── shared/           # @real-derm-finder/shared (Hospital 타입, HIRA 정규화, 거리/지역 유틸)
├── package.json          # npm workspaces ("apps/*", "packages/*")
└── tsconfig.base.json
```

---

## Cloudflare 아키텍처

1. **통합 Worker (`real-derm-finder`)**
   - `@cloudflare/vite-plugin` + Workers Static Assets (`not_found_handling: "single-page-application"`)
   - [worker/index.ts](apps/web/worker/index.ts)가 `/api/*` 요청을 같은 Worker 안의 API 핸들러([worker/api/index.ts](apps/web/worker/api/index.ts))에 직접 위임하고, 나머지는 `ASSETS`에서 서빙합니다. 보안 헤더는 게이트웨이에서 일괄 적용합니다.
   - **Workers KV (`SKIN_KV`)** 캐싱. 데이터 동기화는 Worker가 아니라 **GitHub Actions 러너**에서 수행합니다(`scripts/sync-hira.mjs`가 매일 04:17 KST에 HIRA에서 수집해 KV에 직접 bulk put).
   - Worker 런타임 변수는 `ALLOWED_ORIGINS`뿐이며 **GitHub Secrets가 원본**으로 배포 시 주입합니다. `HIRA_ENDPOINT`/`HIRA_API`는 동기화 워크플로 전용이고 Worker 시크릿은 없습니다.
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

# 3. (선택) Worker 로컬 런타임 변수 설정
cp apps/web/.dev.vars.example apps/web/.dev.vars
# ALLOWED_ORIGINS 확인 (동기화 스크립트 로컬 실행 시에는 HIRA_API_KEY/HIRA_ENDPOINT를 셸 환경변수로 지정)

# 4. 로컬 개발 서버 실행 (Vite + Cloudflare plugin 단일 Worker 구동)
npm run dev
```

### 검증 스크립트

```bash
npm run lint           # Oxlint 전체 검사
npm run typecheck      # shared + web TypeScript 검사
npm run build          # Frontend + Worker 번들 빌드
npm run deploy:dry-run # Worker 배포 패키징 드라이런
```

---

## Cloudflare 배포 (GitHub Actions)

`main` 브랜치 푸시 시 `.github/workflows/deploy.yml`이 린트·타입체크·빌드 후 단일 Worker(`real-derm-finder`)로 자동 배포합니다.
정기 동기화는 `.github/workflows/sync-hira.yml`이 매일 04:17 KST(`17 19 * * *`)에 러너에서 `scripts/sync-hira.mjs`를 실행해 KV에 직접 bulk put 합니다.

1. **GitHub Secrets 등록 (원본)**
   - `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`: 배포/KV 쓰기 인증
   - `ALLOWED_ORIGINS`: 배포 시 `wrangler deploy --var`로 Worker에 주입
   - `HIRA_API`, `HIRA_ENDPOINT`: 동기화 워크플로 전용 (Worker에는 없음)
2. **수동 로컬 배포 (필요 시)**
   ```bash
   npm run deploy
   ```
   (수동 배포 시에는 `wrangler.jsonc`에 런타임 변수가 없으므로 `--var`를 직접 지정해야 합니다. `SKIN_KV`는 기존 네임스페이스를 그대로 바인딩하고, 커스텀 도메인 `derm.yunyun.page`는 Worker 도메인으로 연결합니다.)

---

## 법적 고지

- 본 서비스는 **건강보험심사평가원**의 병원정보 공공데이터를 기반으로 제공됩니다.
- **의료법 제56조 및 제27조 제3항**을 준수하며, 환자 유인·알선 행위나 특정 병원과의 금전적 광고 수수료 거래를 일체 수행하지 않습니다.
