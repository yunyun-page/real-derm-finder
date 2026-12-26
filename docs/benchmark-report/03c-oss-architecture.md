# Phase 3c — 오픈소스 저장소·코어 라이브러리 아키텍처 1:1 대조 (6축 중 2·3·4·5 중심)

대상: hospitoFind·talk2doc(본 에이전트 실측 research/20·21)·lifeline-ai·geohealth·Hospital-near-me(미상세 후보)·인접 코어 라이브러리(react-window/TanStack Virtual·markercluster/Supercluster·Fuse/MiniSearch/FlexSearch/Lunr·Workbox·TanStack Query) — 병원찾기 OSS 생태계 저품질 실측(18·22) 보정. 오픈소스 전수 발굴 하위 에이전트 결과 수신 시 병합 예정.

---

## 1. hospitoFind(5 stars·370 commits·issues 9·PRs 16) vs 현재
### 디렉토리 구조/레이어
- 현재: apps/web/src/{components,hooks,services,utils,styles}+worker/{index,api}+packages/shared 3계층 단순.
- hospitoFind: src(components/hooks lazy pages)+api+e2e(Playwright)+docs+public+test-results·husky·eslint·prettier·tsconfig.node·vercel.json·staging docs/STAGING.md·Backend 별도 repo hospitoFind-server(Node/Redis/Express/MongoDB stars 1). 프론트 단일 SPA+백엔드 분리 모노레포 아닌 2-repo.
### 상태 관리/데이터 모델링
- hospitoFind: React hooks+context(README 원문)·Auth0 social+local JWT refresh·Axios instance interceptors token handling centralize·lazy pages. admin dashboard manages hospitals/users/symptom mappings/data imports·OSM import tool dry-run preview·batch-approve pending submissions·favorites/recently viewed/health history dashboard.
- 현재: useState 25개 App 집중(props drilling 일체 01 2.3절)·localStorage 2종·context 없음. hospitoFind dashboard/favorites/health history=현재 갭(즐겨찾기/최근 본 병원 Phase-1 1.4절).
### 검색/지도/클러스터링
- hospitoFind: Mapbox GL JS(유료 벤더)·global directory search filters location-based queries·hospital details photo services hours map(README). 클러스터링 구현 미확인(README 미기재).
- 현재: Leaflet OSM 무료+자체 클러스터(03d 2절)·120핀 상한.
### 테스트/CI
- hospitoFind: Playwright e2e dir+playwright.config.ts+tsconfig.e2e.json+test-results(실측)·husky precommit. CI 미확인(vercel deploy).
- 현재: node --test util 11종+Playwright py 1종+CI 전부(ci.yml 37-53).
### 라이선스
- hospitoFind 라이선스 미확인(README badge 없음). 현재 MIT? 미확인(루트 package.json 확인 필요—Phase 4 라이선스 호환성 항목).
### 이슈 불만
- issues 9 open·PRs 16(실측 카운트) 세부 미확인.

## 2. talk2doc(0 stars·3 commits·hackathon 대상) vs 현재
- Korea 도메인: 외국인 언어별 병원찾기 Next.js16 App Router+shadcn/ui+Radix+Tailwind4+Vercel AI SDK+React Hook Form+Zod·Vercel deploy·Search(언어+위치 필터)→Diagnose(AI 증상 트라이지 right clinic type)→Book(appointment/translator)→Review(rating) 4단 workflow·언어 태그 카드·AI symptom triage chat-question/chat-response screenshots·translator booking human/AI·community reviews ratings notes foreigners·문제 정의 250만 외국인·130만 건보·병원 웹사이트/전화 Korean only gap.
- 현재: 한국어 only·AI 없음·리뷰 없음·예약 없음. 다국어 필터+AI 트라이지 flow=Track B 차별화 후보(의료법 비의료 부가서비스 범위 내 증상 안내 수준).
- 레슨(README What We Learned): specific user Sara in Seoul persona·scoping cut 3 features first hour·pitching story not feature list — 제품 정의 레퍼런스.

## 3. lifeline-ai(7 stars React19+TS full-stack dashboard hospital finder SOS JWT appointments updated Aug 27)·geohealth(NextJS+Leaflet geospatial Indonesia)·Hospital-near-me(React Google Sign-In live location adjustable radius) — 미상세(하위 에이전트 수신 시 보완). 현재 대비 공통: OAuth 소셜 로그인(현재 로그인 없음)·SOS(현재 없음)·adjustable radius(현재 1~50km custom 존재 FilterBar 128-147).

## 4. 인접 코어 라이브러리 아키텍처 패턴 (현재 도입 가능 패턴)
- React Query 패턴: queryKey dedupe+background refetch+retry 3회 exponential backoff+offlineFirst+persist(03d 6절)·PersistQueryClientProvider restore race 방지 fetchingState idle.
- Workbox precacheAndRoute cache-first+PrecacheFallbackPlugin+ExpirationPlugin 7d(03d 4절).
- markercluster MarkerClusterGroup addLayers chunked+zoomToShowLayer+refreshClusters(03d 2절)·spiderfy a11y aria-expanded.
- Supercluster getTile geojson-vt vector tile 서버 클러스터링(Node)+vt-pbf(server-side clustering Track C).
- MiniSearch radix tree+autoSuggest(03d 1절)·FlexSearch CJK encoder light bundle.
- react-window scrollElement window+useIsScrolling 150ms(03d 3절).
- TanStack Virtual takeSnapshot navigation snapshot(03d 3절·09-virtual-lists.md restore measured coordinate system offset+anchor).
- 라이선스 호환성: Leaflet BSD-2·markercluster MIT(13)·Supercluster ISC(미확인 README badge)·MiniSearch MIT(미확인)·Fuse Apache-2.0(15 badge)·FlexSearch Apache 2.0(14 footer)·react-window MIT(미확인)·TanStack MIT(미확인)·Workbox Apache(Chrome docs)·현재 의존 leaflet 1.9.4 BSD? 확인 필요(Phase 4 라이선스 항목 미확인 표기).

## 4-2. 도메인 최적 match: ashhal-kaleem/ai-derm-assistant(피부과 clinic finder) vs 현재
- ★2·340 commits·Apache-2.0(소스)/CC BY-NC 4.0(ONNX 가중치 HAM10000 기원)·최근 갱신 활발. backend api/services/domain/infrastructure 4계층·frontend React+Vite routes /scan /result /clinics /about.
- clinic finder: Google Places (New) Text Search circle 1 call maxResultCount 20 field mask·dermatology명 우선정렬 skin/derma/cosmetolog/aesthet/laser·10km nearest-first 25km까지 skin doctor 2단계 tier·places_usage 월간 cap guard 실패 시 200+status unavailable+사유·Enterprise-tier 전화/rating 요청 안 함(Pro tier 5,000 free/월)·Places 내용 캐시 안 함(약관)·directions Google Maps origin 방문자 정확위치 destination clinic name+address never bare pin·GET /geocode Nominatim 1st Photon fallback typed place·지도 Places list 중심 클러스터링 없음.
- 안전장치: image quality gating 400·magic-byte 4MB cap·per-IP 10/min rate limit /predict /clinical-summary·bounded queue·admin fail-closed ADMIN_API_KEY·locked CORS 보안헤더·request-id access log 바디/쿼리 미기록·130 pytest·security_audit.py·CI backend-tests.yml LFS·keep-warm 10분 ping HF Space·/health model_version model_mode degraded source of truth·serving variant 실측 테이블·cold worker 16-21s 공개·Powered by Google 표시·OSM ODbL attribution.
- 현재 대비: 피부과 도메인 동일(전문의 필터 vs Places types)·타사 지도 API 의존(현재 OSM 무료) cap guard 패턴(월간 quota 실패 시 degraded UX)은 현재 KV 미스 503+클라이언트 폴백(worker/api/index.ts 88-98·services/hira.ts 181-189)와 동궤·rate limit per-IP(현재 없음)·/health degraded 플래그(현재 health cachedCount·retryCount 노출 worker/api/index.ts 11-45와 유사, degraded 플래그 없음)·request-id access log 바디 미기록(현재 console.log api_request JSON path/method만 109-115).
- 라이선스: Apache-2.0 코드/CC BY-NC 4.0 가중치 — AI 가중치 차용 시 비상업 제약 주의(현재 AI 없음).

## 5. 오픈소스 정체 안티패턴(카테고리4) 대비 현재 상태
- OpenUpSA 사망 경로(데이터 1회성+API 키 하드코딩+레거시 배포): 현재 sync-hira.yml 일배치+GitHub Secrets 관리(deploy-defaults.md 3절)=파이프라인 확보·단 폴백 JSON 수동 스냅샷 FALLBACK_SNAPSHOT_DATE '2026.11.03' 하드코딩(App.tsx 59행)=1회성 데이터 리스크 잔존(갱신 주기 없음).
- hospitalsghana 봇 PR만 남은 정체: 현재 사람 커밋 활성(b6d0738 docs 갱신 2026-12-26).
- Leaflet.markercluster 5년 공백 lock-in: 현재 Leaflet 1.9.4+자체 클러스터(의존 최소)는 lock-in 낮음·단 markercluster v2 채택 시 Leaflet 2 beta 의존 타입 이슈(fleetyards PR #6577 maintainer 댓글 staying on 1.5.3 until Leaflet 2 stable) 주의.
