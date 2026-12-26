# Phase 1 — 현재 프로젝트 정밀 진단 (As-Is Baseline)

대상 프로젝트: `real-derm-finder` (진짜 피부과 찾기) — React+Vite SPA + Cloudflare Workers 통합 모노레포
기준 커밋: `b6d0738` (docs: 프로젝트 AGENTS.md 및 README.md 최신 코드 기준 갱신), 작업 디렉터리 `C:\Users\qqeew\Projects\real-derm-finder`
배포 URL: `https://derm.yunyun.page` (README.md 7-8행)
조사 방법: `git ls-files` 전수 파일 목록 기준 실제 소스코드(112개 추적 파일) 1차 직접 해독. 모든 항목은 실제 파일·모듈 경로로 표기함.

---

## 1. 제품 정의 및 실제 기능 인벤토리

### 1.1 제품 정의 (README.md 1-8행, index.html meta)
- 건강보험심사평가원(HIRA) 공공데이터 기반 **피부과 전문의 의원** 검색 웹 서비스.
- 차별화 주장: "비전문의 시술 중심 의원과 구별하여 피부 질환을 전문적으로 수련받은 피부과 전문의 의원"만 안내 (README 7행). 브랜드 슬로건 "진짜 피부과 찾기" (`apps/web/src/components/Header.tsx` 149행 `brand-title`).
- 법적 고지: 의료법 제56조(환자 유인·알선 금지) 준수, 특정 병원 광고 수수료 미수취 (README 69-71행, `App.tsx` 1091-1096행 footer). 광고 없음 = 수익 모델 부재 상태.

### 1.2 현재 동작하는 기능 (파일·모듈 근거)
1. **GPS 위치 기반 주변 검색** — `App.tsx` 385-467행 `navigator.geolocation.getCurrentPosition` (`enableHighAccuracy: true, timeout: 7000, maximumAge: 0`), 성공 시 `fetchNearbyDermatologists(latitude, longitude, DEFAULT_RADIUS_KM*1000)` 재요청(396-406행). 기본 반경 3km (`DEFAULT_RADIUS_KM = 3`, 55행).
2. **권한 거부·미지원 처리** — `App.tsx` 441-452행 error callback: PERMISSION_DENIED 시 `setLocationDenied(true)`, 위치명 폴백 역지오코딩. `!navigator.geolocation` 분기 371-383행. 권한 변경 감지 자동 재측정: `navigator.permissions.query({name:'geolocation'})` change 이벤트 → `handleRefreshLocation()` (494-529행).
3. **수동 위치 재설정** — Header 위치 재설정 버튼 → `runLocationRefresh` (`src/utils/locationRefresh.ts` 전역, 토스트 피드백 72/90/109행), 에러 시 `shouldReloadHospitalsOnLocationError` 조건부 재조회 (111-113행).
4. **반경 필터** — FilterBar `3km/5km/10km` 프리셋 + 직접 입력 1~50km (`FilterBar.tsx` 234-329행, 유효성 검사 `handleApplyCustomRadius` 128-147행, 50km 상한). 반경 변경 시 `loadHospitals` 재요청 + 토스트 (`App.tsx` 532-539행). **검색어 입력 시 반경 메뉴 비활성화** (`isRadiusVisible = !trimmedQuery`, FilterBar 42행) — UX 결정.
5. **정렬** — 가까운 순/전문의 많은 순/이름순 (`SortOption = 'distance'|'specialist'|'name'`, `packages/shared/src/hospital.ts` 15행). 구현: `sortHospitals` (`src/utils/hospitalSearch.ts` 133-144행) — specialist 정렬 시 `b.specialistCount - a.specialistCount || distance` 오름차순, name은 `localeCompare(..., 'ko')`.
6. **전국 통합 검색(지역명)** — `REGION_COORDS` 130개 이상 지역 키워드→중심좌표 맵 (`packages/shared/src/geo.ts` 37-135행), `getRegionCoords` 부분일치 포함 검색 (140-151행). 검색어에 지역명 감지 시 해당 지역 중심 10km(`10000`) fetch 후 기존 목록과 id-union 병합 (`App.tsx` 548-613행, 300ms 디바운스 564행, `fetchedRegionKeysRef` 중복 요청 방지 556-557행).
7. **병원명/주소 토큰 검색** — `tokenizeSearchQuery` 공백 토큰 AND 매칭 (`hospitalSearch.ts` 62-80행), 인덱싱 필드 `name\naddress\naddressDetail\nstationInfo` 소문자 결합 (24-30행). 폴백+실시간 id 병합 후 검색 (`mergeIndexedHospitals` 43-57행). 매칭된 병원에만 거리 1회 계산 (86-104행).
8. **최근 검색어** — localStorage `rdf_recent_searches` 최대 5개, 1초 유지 후 저장 (`App.tsx` 228-244행), 헤더 포커스 시 패널 표시+전체 삭제 (`Header.tsx` 336-378행).
9. **인터랙티브 지도(Leaflet+OSM)** — 데스크톱 스플릿 우측 패널 / 모바일 탭 패널 (`App.tsx` 844-909, 1067-1084행). 줌/내위치 컨트롤 (`InteractiveMap.tsx` 690-728행). 핀 클러스터링: 화면 px 34px 겹침 기준 그룹화+병합 루프 (263-327행), 클러스터 클릭 시 zoom expand `bounds.pad(0.35)` (380-390행), 최대줌에서 순환 선택 (373-377행). 핀 최대 120개 렌더 제한 `MAX_RENDERED_MARKERS = 120` (20행, 617-618행) — 전체 초과 시 pill 텍스트 안내만 (683-687행).
10. **카드↔지도 하이라이트 동기** — 목록 카드 hover/focus 시 지도 핀 강조 (`App.tsx` 1022-1030행 onMouseEnter/onFocus → `handleHighlightHospital`), imperative highlight 재배치 로직 `src/utils/mapMarkerLayout.ts` (applyImperativeHighlight, relayoutBaseMarkers), 클러스터 선택 상태 zIndex 550 (InteractiveMap 224-237행).
11. **지도 키보드 접근** — 마커 단일 탭스톱 로빙: 읽기 순서 위→아래 24px row 정렬 후 Arrow/Home/End (442-463행), Enter/Space 활성화 (515-519행), 포커스인 시 탭스톱 재할당 (495-506행). 클러스터 aria-label 줌 상태 분기 (110-116행).
12. **병원 상세 모달** — `<dialog>` showModal + 포커스 트랩 랩핑 Tab (`HospitalDetailModal.tsx` 36-98행, `src/utils/modalFocusTrap.ts` FOCUSABLE_SELECTOR 1-13행), 닫기 시 트리거 포커스 복원 (65-69행), 스크롤 위치 복원 (57-63행), backdrop click 닫기 (113-117행), Escape(cancel) (109-112행).
13. **딥링크 공유** — `?hospital=<id>` pushState/replaceState (App.tsx 642-657, 686-695행), popstate 뒤로가기 모달 닫기+포커스 복원 (616-640행). 공유 버튼 `navigator.share` 폴백 클립보드 (`App.tsx` 705-730행). 주소 복사 (`697-703행`).
14. **외부 지도 길찾기** — 카카오맵/네이버지도 검색 링크 + `tel:` 전화 (`HospitalDetailModal.tsx` 100-101, 240-263행), 카드 내 전화 버튼 (`HospitalCard.tsx` 57-64행). `sanitizePhoneForTel` 숫자/하이픈/플러스만 허용 프로토콜 인젝션 방지 (`shared/hospital.ts` 63-65행).
15. **테마 라이트/다크/시스템** — localStorage `rdf_theme`, `useSyncExternalStore` 시스템 테마 구독 (`src/hooks/useTheme.ts` 28-46행), first-paint FOUC 방지 `/theme-init.js` 외부 스크립트 (public/theme-init.js 1-18행, index.html 24행). 데스크톱 세그먼트 라디오그룹/모바일 순환 토글 (Header.tsx 76-96, 163-199행).
16. **목록/지도 뷰 전환** — 모바일 탭 세그먼트 role=tablist (Header 203-237행), 전환 시 스크롤 위치 저장/복원 (App.tsx 665-684행), `inert` app-container 모달 오픈 시 (814행).
17. **페이지네이션** — 20개씩 `병원 더 보기` (PAGE_SIZE=20 App.tsx 57행, 1041-1049행), 검색 조건 변경 시 카운트 리셋+스크롤 top (772-787행).
18. **스켈레톤/로딩/에러/빈 상태** — `HospitalCardSkeleton` 3개 로딩 (957-962행), 에러 상태 카드+재시도 (963-978행), 빈 검색결과 카드 (979-1015행: 검색어 있을 때/없을 때 분기, 반경 10km 확장 버튼), 폴백 데이터 안내+재시도 (921-935행), 위치 미확정 안내 (937-953행), sr-only 라이브 리전 결과 수/로딩 (954-956행, FilterBar 170-173행).
19. **토스트 시스템** — 2400ms 기본, hover/focus 일시정지+재개, Escape dismiss, action 토스트 지속, 연속 동일 메시지 sr-only 키 토글 (`src/hooks/useToast.ts` 13-122행, `Toast.tsx` 46-78행, 97-98행 ZWSP 토글).
20. **스크롤 힌트** — 컨테이너/문서 스크롤 남음 16px 초과 시 fade+버튼 (App.tsx 190-211, 1051-1063행), ResizeObserver 갱신 (214-226행).
21. **데이터 신선도 표시** — footer "데이터 기준: 심평원 실시간 캐시 · 마지막 갱신 {KST}" 분기 (1097-1107행), `formatUpdatedDateTimeKst` (`src/utils/dateTime.ts`).
22. **PWA 매니페스트** — standalone display, icons 192/512 maskable (`public/manifest.webmanifest`), apple-touch-icon. **서비스워커 미등록 확인** — `navigator.serviceWorker` grep 결과 매칭 0건 → 오프라인 캐싱 없음.

### 1.3 미완성·임시 처리 영역
- **HIRA 원본 필드 미활용**: `HiraApiItem.drTotCnt`(총 의사수) 인터페이스 선언만 있고 `normalizeHiraItems`(`shared/hospital.ts` 98-134행)에서 미사용. `postNo`(우편번호) 미사용. 전문의 **개인 이름** 데이터 없음 — "전문의 ○○○" 표시 불가 구조.
- **`splitAddress` 정규식 한계**: `^(.*?[길로]\s*\d+(?:-\d+)?)(.*)$` (`shared/hospital.ts` 81-93행) — '로'/'길' 번지 패턴만 분리, 아파트동 등 상세주소 분리 불확실. `addressDetail || '상세 주소 문의'` 폴백 문자열 하드코딩.
- **역지오코딩 폴백 바운딩박스 7개 지역 하드코딩** (`src/utils/location.ts` 54-75행) — 서울 중구/파주/고양/강남/신촌/잠실/분당 외 전국 미확정 시 "위도 경도 인근" raw 노출 (77행).
- **클러스터 최대줌 순환 선택**은 병원 id 순서(nextIdx 카운터)로 순환해 사용자 의도 매핑 없음 (InteractiveMap 367-377행).
- **지도 120개 핀 상한** 초과 시 나머지 병원 지도 미표시+pill 안내만 (617-618, 683-687행) — 데이터 완전성 갭.
- **폴백 JSON 스냅샷 날짜 하드코딩** `FALLBACK_SNAPSHOT_DATE = '2026.11.03'` (App.tsx 59행) — 갱신 주기 없음.
- **`/api/hospitals` KV 미스 시 503 즉시 반환 + 클라이언트 4초 타임아웃 폴백** 구조상 동기화 실패 일수만큼 내장 데이터 사용 (`worker/api/index.ts` 88-98행 주석).

### 1.4 빠져 있는 핵심 사용자 흐름 (경쟁 대비 Gap 후보)
- 진료 시간/휴진/예약(접수) 기능 **전무** — HIRA 데이터에 진료시간 없음, 외부 링크도 없음.
- 병원 리뷰/별점/후기 **전무**.
- 전문의 프로필(이름·학력·경력)·진료과목 세분화(여드름/아토피 등) **전무**.
- 즐겨찾기/비교/최근 본 병원 **전무** (최근 검색어만 localStorage).
- 키보드 단축키 가이드·자동완성(suggest) **전무** (검색어 submit 버튼은 폼 제출 역할 없음 Header 288-294행 onSubmit preventDefault).
- 오프라인 모드·앱설치 후 데이터 캐싱 **전무** (SW 없음).
- 병원 상세 이미지/파노라마 **전무**.
- 접근성 언어: 한국어 only, 해외 사용자 i18n **전무**.

---

## 2. 아키텍처 및 기술 스택

### 2.1 저장소 구조 (README 48-60행, 실제 경로)
```
real-derm-finder/
├── apps/web/            # React+Vite SPA + 통합 Worker (worker/, public/, src/, tests/)
│   ├── src/components/{AmbientBackground,FilterBar,Header,HospitalCard,HospitalCardSkeleton,HospitalDetailModal,InteractiveMap(+css),Toast,icons}.tsx
│   ├── src/hooks/{useIsDesktop,useMediaQuery,useTheme,useToast}.ts
│   ├── src/services/hira.ts          # API 클라이언트+폴백
│   ├── src/utils/{dateTime,hospitalSearch,location,locationRefresh,mapMarkerLayout,modalFocusTrap}.ts
│   ├── src/styles/{base,layout,tokens}.css
│   ├── worker/{index.ts,api/{index.ts,cors.ts,hiraClient.ts,env.d.ts}}
│   ├── public/{_headers,theme-init.js,manifest.webmanifest,data/fallbackHospitals.json,...}
│   └── tests/ (12개 파일)
├── packages/shared/src/{geo.ts,hospital.ts,index.ts}   # @real-derm-finder/shared
├── scripts/{sync-hira.mjs,verify-web-build.mjs}
├── tests/{hira-service.test.mjs,worker-api.test.mjs,ts-loader.mjs}
└── .github/workflows/{ci.yml,deploy.yml,sync-hira.yml}
```

### 2.2 프레임워크·런타임 (apps/web/package.json, README 17-21행)
- React 19.3.1 + react-dom 19.3.1 (`^19.3.1`), Vite 8.3.4 (Rolldown) + `@vitejs/plugin-react` 6.1.2 + `@cloudflare/vite-plugin` 1.70.1. TypeScript (`tsc -b`), oxlint 전체 검사 (루트 package.json scripts lint).
- Leaflet 1.9.4 + @types/leaflet 1.9.16 (유일 map dep). OSM 타일 `tile.openstreetmap.org/{z}/{x}/{y}.png` (InteractiveMap 16행), maxZoom 19 (483행).
- Cloudflare Workers + Static Assets (env.ASSETS) + Workers KV `SKIN_KV` 단일 Worker `real-derm-finder` 통합 배포 (README 63행, wrangler.jsonc). Wrangler 4.
- 번들 분할: `vite.config.ts` rolldown codeSplitting groups vendor-react / vendor-leaflet (18-32행) — react, react-dom, leaflet 별도 청크.
- Node 22 고정 (ci.yml node-version 22).

### 2.3 상태 관리
- 전역 상태 관리 라이브러리 **없음**. React `useState` 컴포넌트 로컬 + props drilling 일체 (`App.tsx` 단일 루트 컴포넌트에 모든 상태 130-176행 집중).
- 테마 시스템 media query `useSyncExternalStore` 구독 (useTheme 30-41행). 토스트 커스텀 훅 ref 기반 타이머 (useToast).
- localStorage 키: `rdf_recent_searches`, `rdf_theme` 2종뿐.

### 2.4 데이터 모델/스키마 (`packages/shared/src/hospital.ts` 1-13행)
`Hospital {id, name, specialistCount, category, address, addressDetail, lat, lng, distance?, tel, stationInfo}` 12필드. HIRA 원본 매핑: ykiho→id(없으면 `hosp-{idx}-{yadmNm}`), yadmNm→name, mdeptSdrCnt→specialistCount(0이면 1 강제 117행), clCdNm→category, addr splitAddress, YPos/XPos→lat/lng(없으면 fallbackLat 37.5665/126.978), telno→tel(없으면 '전화번호 정보 없음' 130행), emdongNm→stationInfo(`${emdongNm} 인근`).
- id fallback `hosp-${idx}-${item.yadmNm}`은 **인덱스 의존** → 페이징/순서 변경 시 id 불안정 위험.
- 필터: 치과/한의원/요양 이름 제외 + `name.includes('피부과') || specialistCount > 0` (106-113행) — 전문의 0명 비피부과 이름 병원 포함 여지.

### 2.5 API/통신 계층
- **Worker 게이트웨이** `worker/index.ts`: `/api/*` → apiWorker, CSP/보안헤더 일괄 (STRICT_TRANSPORT_SECURITY max-age=31536000 includeSubDomains, X-Frame-Options DENY, Permissions-Policy geolocation=(self), CSP APP/API 분리 3-16행). 에러 시 502 Upstream service error (52-56행).
- **/api/hospitals** (`worker/api/index.ts` 47-98행): params lat/lng/radius(기본 3000, 상한 min(raw,50000) 53행) / all=true 전국. KV 캐시 적중 → distance 재계산+반경 필터+거리정렬+`Cache-Control: public, max-age=300` (55-85행). KV 미스 → 503 `{source:'unconfigured', error:'Hospital cache is empty.'}` (88-98행). 빈 결과(0건)도 200+폴백아님 주의: payload.hospitals.length===0 → 클라이언트 폴백 전환은 클라이언트 로직 (services/hira.ts 199-212행).
- **/api/health** (`worker/api/index.ts` 11-45행): syncState retryCount/retryAfter 노출.
- **CORS fail-closed**: `ALLOWED_ORIGINS` 미설정/불일치 시 ACAO 미발송 (`worker/api/cors.ts` 14-24행), preflight 204 Max-Age 86400 (26-31행). 런타임 변수 ALLOWED_ORIGINS뿐 (AGENTS.md 6절).
- **HIRA 직접 조회 경로**: `buildHospitalRequestUrl` 비Worker 엔드포인트 분기 yadmNm='피부과의원', numOfRows=1000, _type=json (`src/services/hira.ts` 27-51행) — 프론트에서 HIRA OpenAPI 직접 호출 가능 구조 (VITE_API_BASE_URL 설정 시). payload HiraApiResponse 정규화 (`shared/hospital.ts` 215-219행 App.tsx 경로: services/hira.ts 215-225행).
- **클라이언트 폴백 체인**: fetch 4초 타임아웃(`setTimeout(()=>controller.abort(),4000)` services/hira.ts 168행) + 비OK 응답 → `createFallbackResult` 내장 JSON (181-189행) / 200 빈배열 → 폴백 (207-212행) / 정규화 0건 → 폴백 (215-219행). 폴백 source='fallback' updatedAt null.
- **역지오코딩**: Nominatim `/reverse?format=json&zoom=14&accept-language=ko` 3.5초 타임아웃 (`src/utils/location.ts` 11-25행), Accept-Language ko-KR 헤더 (22행). **User-Agent 식별 헤더 없음** (Nominatim Usage Policy 위반 후보).
- **레이트레이스 방지**: requestIdRef 시퀀스+AbortController per-request, 최신 요청만 setState (App.tsx 182-188, 307-338행), GPS 재측정 locationRequestId (385-467행), 지역검색 regionAbortController (559-562, 608-609행).
- **데이터 동기화**: GitHub Actions `sync-hira.yml` cron `17 19 * * *`(매일 04:17 KST) 러너에서 `scripts/sync-hira.mjs` PAGE_SIZE=500 MAX_PAGES=10, 페이지 재시도 [5,15,30,60,120,180]s, 인터페이지 2s 딜레이 (18-21행) → KV bulk put. 워크플로 3회 재시도 delays 600/1200s, timeout-minutes 90 (47-71행). Worker 내 HIRA 시크릿 없음 (AGENTS.md 6절). **truncation 리스크**: totalPages=Math.min(MAX_PAGES=10, ceil(totalCount/500)) (184행) — 전국 피부과 대상 >5,000행 시 10페이지 이후 silent truncation(현재 cachedCount 1553). 쿼리 clCd='31' dgsbjtCd='14' yadmNm='피부과의원' (157-159행); 직렬 페이지 fetch 이유 주석: 병렬 요청이 심평원 커넥션풀 고갈(error 99) 유발 (201행).
- KV 캐시 키 `hira:dermatologists:v1` TTL 3600s read cacheTtl, isolate 캐시 300s + in-flight dedupe (`worker/api/hiraClient.ts` 3-7, 36-79행). sync state 키 `hira:sync-state:v1` TTL 300s.

### 2.6 모듈 결합도 및 구조적 한계
- `App.tsx` 1128행 단일 파일에 검색/위치/모달/지도 오케스트레이션 전부 — 컴포넌트는 dumb, App이 25개 useState+15개 useRef 보유 (130-176행). 테스트는 util 단위에 집중 (tests/*.test.ts 7종) — App 레벨 통합 테스트 없음 (루트 tests/worker-api.test.mjs는 HTTP 레벨).
- `services/hira.ts`가 API URL 빌드·폴백·에러 판정 모두 담당(226행) — 도메인 계층 없음.
- shared 패키지 `geo.ts` Haversine + REGION_COORDS 130개 하드코딩 맵 — 지역 추가 시 빌드 필요.
- **폴백 JSON(약 380KB, README/app 주석 services/hira.ts 62행)을 `public/data/`에 배포** — 데이터 정합성 원천(KV)과 별도 이중 관리.
- 환경변수: 프론트 `VITE_API_BASE_URL`/`VITE_WORKER_API_URL` 폴백 `/api/hospitals` (services/hira.ts 9-12행) — 동일 출처 API 우선 구조.

---

## 3. UX/UI 현황

### 3.1 정보 구조(IA)
- L1: 헤더(브랜드+검색+위치+테마) / L2: FilterBar(결과수+반경+정렬) / L3: 본문 split(list|map) / L4: 모달. 모바일: 탭 list/map (role=tablist Header 203-237행), 지도 하단 시트 미리보기 (App.tsx 865-906행).
- skip-link `#main-content` (App.tsx 815-817행). footer 데이터 기준 3단 분기 (1097-1107행).
- 화면 밀도: 카드당 전문의배지/거리배지/이름/주소/역/전화/상세 2액션 — 모바일 distance-full/distance-short 분기 렌더 (HospitalCard 28-31행).

### 3.2 주요 플로우
1. 진입 → GPS 동의 요청(자동) → 서울 중구 DEFAULT_COORDS 초기 목록+역지오코딩 병렬 (App.tsx 344-369, 385-467행) → 스켈레톤 → 목록.
2. 검색어 입력 → 지역명 감지 시 중심 10km fetch 병합+지도 focus (548-613, 298-305행 mapFocusCoords) → 토큰 AND 필터 → 거리계산 → 정렬 → 20개 슬라이스.
3. 카드 클릭 → pushState 딥링크+모달 (642-657행) → 닫기 popstate/replaceState (686-695행).
4. 모바일 지도 핀 탭 → 하단시트 선택만 (660-662행) → 시트 내 상세 진료 정보 버튼 → 모달 (899-901행).
5. 위치 재설정 실패 → 토스트+조건부 재조회 (locationRefresh 97-113행).

### 3.3 상태 피드백
- 로딩: 스켈레톤 카드 3개+`aria-busy`+sr-only (957-962, 954-956행); 위치 측정 중 location spinner+is-locating 클래스 (Header 246-263행); 지도 Suspense MapPlaceholder role=status (App.tsx 42-48, 1071-1072행).
- 에러: 목록 에러 카드 role=alert+재시도 (963-978행); 네트워크 토스트/폴백 전환 console.warn (services/hira.ts 181-189행); 데이터 노티스 폴백 안내+재시도 (921-935행); 위치 권한 거부 안내 2종 분기 (938-953행).
- 빈 상태: 검색결과 없음 카드 (979-998행) / 반경 내 없음 카드+10km 확장 (999-1014행).
- 낙관적 업데이트: **전무** (모든 목록 변경은 fetch 완료 후 setState). 반경/정렬 변경 토스트 피드백으로 보완 (App.tsx 535-536, FilterBar onSelectRadius 토스트는 App handleSelectRadius 535행).
- 스켈레톤·스트리밍: 스켈레톤 only, 스트리밍 없음.

### 3.4 디자인 일관성 및 마찰 지점
- tokens.css light/dark 쌍 완비 (167행), glass 토큰 blur none (45-48행 주석 "No blur / no glow"), radius 4단계, danger 쌍. 버튼 kakao #fee500/naver #008037 브랜드 컬러 고정.
- 마찰: 검색 폼 submit 버튼이 Enter 제출 시 아무 동작 없음(preventDefault 291-294행) — 모바일 키보드 검색 버튼이 필터 트리거 안 됨(단, onChange 즉시 반영이라 결과는 같음); 반경 메뉴 role=dialog aria-modal=false (FilterBar 228-230행) 패턴 혼용; 모바일 지도 탭에서 목록 패널 DOM 유지(role tabpanel 916-919행) 시 focus 관리 복잡; 지도 핀 라벨 겹침 시 compact 핀 전환 로직 (mapMarkerLayout) 있으나 34px 이하 겹침은 클러스터 처리.

---

## 4. 성능·안정성 병목 후보 (렌더링/번들/쿼리/네트워크/메모리/동시성)

1. **번들**: React+Leaflet vendor split 있으나 `leaflet.css`는 모듈 import 시점에 주입 (InteractiveMap 3행 import 'leaflet/dist/leaflet.css') — lazy chunk 내 CSS 분리 확인 필요. lazy InteractiveMap Suspense로 지연 로드 (App.tsx 38-40행) good.
2. **쿼리/네트워크**: `/api/hospitals` 응답 `Cache-Control max-age=300` 브라우저 캐시 — radius/lat/lng 쿼리스트링 무관 동일 URL 캐시 위험? URLSearchParams lat/lng/radius 포함하므로 캐시키 분리됨. 그러나 `all=true` 미사용 시 503 empty cache 에러 응답도 max-age=300? 503 응답 headers Cache-Control 없음(jsonWithCors init에만) → no-store 없음; 503 캐시 안 됨(기본) OK.
3. **KV read 병목**: isolateCache 300s + in-flight dedupe 있으나 첫 요청 1회 KV get JSON 대용량(전국 1000+건?) latency — Workers KV get value size limit 25MB read latency ~ms but cold isolate miss per worker instance (worker/api/hiraClient.ts 28-29행 초기 null). 다중 요청 동시 KV read는 dedupe됨.
4. **렌더링**: 필터링/정렬 전부 useMemo (App.tsx 732-770행) good; 그러나 `criteriaKey` 변경 시 render-phase setState 패턴 (773-779행) 추가 렌더 유발; 목록 20개 slice 유지 good; 지도 relayoutMarkers zoomend/moveend마다 전수 O(n²) 클러스터 그룹화 (265-299행) + 병합 while 루프 (301-327행) — 병원 120개 기준 OK but 고밀도 지역 줌인 시 프레임 드랍 후보; ResizeObserver invalidateSize 연계.
5. **메모리**: markerEntriesRef Map id-keyed 재사용 (610-674행) good; fallback JSON 380KB 메모리 캐시 fallbackCache 전역 (services/hira.ts 63-83행) fine; 폴백 hydrate 시 전수 거리계산 O(N) 매 fetchNearbyDermatologists 폴백마다 (getFallbackHospitals 88-103행) — 반경 필터 전 전수 hydrate 낭비 후보(94행 map 전부 hydrateFallbackHospital).
6. **동시성**: requestId/AbortController race 방지 good; region fetch 300ms debounce 취소 시 abort (605-609행) good; GPS success callback 내 startPrimaryRequest 새 요청 race (394-406행) — locationRequestId로 가드 good. 단 `handleRefreshLocation` 중복 클릭 방지 locationRequestPendingRef (locationRefresh 67행) 있으나 getCurrentPosition 콜백 7s 타임아웃 동안 pending 유지 — 재클릭 무응답 UX.
7. **폴백 전환 임계**: 4s 타임아웃 고정 — 모바일 3G/해외 로밍 시 폴백까지 4s+ 대기, KV 캐시 max-age=300 때문에 서버 503도 즉시 폴백(181행 response.ok false 분기) good. 그러나 **fetchNearbyDermatologists 폴백 결과 source='fallback'이어도 updatedAt null → footer "내장 데이터" 분기 OK (1101-1105행).
8. **에러 복구**: network error 시 목록 초기화 setHospitals([]) (App.tsx 325행) — 폴백 자동 전환이 아님! services/hira.ts catch에서 createFallbackResult 반환하므로 loadHospitals catch는 타임아웃 아닌 진짜 네트워크 실패 시에만... fetch 자체가 throw하면 services/hira.ts 184-189 catch → 폴백 반환. OK.
9. **테스트 공백**: E2E Playwright 1종 py (modal-keyboard-focus.playwright.py)만, vitest/browser 없음; `npm test` node --test 기반 util 테스트(11개 파일) — CI는 lint·typecheck·build·verify:build·npm test·deploy dry-run 전부 수행 (ci.yml 37-53행)하나 App 레벨 통합/지도 인터랙션 헤드리스 테스트 없음(루트 tests/worker-api.test.mjs는 HTTP 레벨).
10. **Nominatim 정책**: 1 req/s 권장 대비 GPS success+error 경로 동시 역지오코딩 2회 가능 (App.tsx 397 namePromise 병렬 1회+에러 443 fallbackName 1회) — 429 후보; User-Agent 미설정.
11. **OSM 타일**: tile.openstreetmap.org direct + maxZoom 19 고해상도 줌인 시 타일 요청 급증; Production 트래픽 시 policy 위반 후보 (attribution only).
12. **보안**: CSP script-src 'self' 대비 index.html `<link onload=...>` 인라인 핸들러 (33행) — CSP 차단 가능성 (AGENTS.md 6절 #7 자체 기재) → Google Fonts 비동기 적용 실패 시 system-font 폴백 (base.css 25-32행)로 폰트 브랜딩 손실. 테스트 google-fonts-preload.test.mjs는 onload 패턴 강제 (66-70행) — CSP 충돌 미검증. **실측 확인(2026-12-26, derm.yunyun.page HEAD)**: 배포 응답 CSP `script-src 'self'`(unsafe-inline 없음) confirm — 인라인 onload 핸들러 CSP 차단 조건 충족; HSTS 응답 max-age=15552000(Worker 설정 31536000과 상이, Cloudflare edge) 관측.
13. **접근성 공백 후보**: 지도 마커 aria-pressed 토글 있으나 클러스터 선택 상태 읽기 불가(110-116행 aria-label에 count만); toast action 포커스 안 됨? glass-toast-action 버튼 focusable (99-103행) OK; skip-link focus-visible 스타일 확인 필요 (layout.css).
14. **운영성**: Worker console.log api_request JSON (worker/api/index.ts 109-115행); wrangler.jsonc observability enabled logs head_sampling_rate 1 / traces head_sampling_rate 0.01 (25-28행) — Cloudflare 대시보드 로그·트레이스 수집 있으나 알림·SLO 없음; health endpoint(/api/health cachedCount·updatedAt·syncState.retryCount/retryAfter 노출) 있으나 uptime 모니터링·Slack/email 알림 없음 (sync-hira.yml 실패=workflow fail only). not_found_handling single-page-application + run_worker_first /api/* (wrangler.jsonc 8-12행).

*(이후 Phase 2~4에서 위 병목 후보를 외부 레퍼런스와 1:1 대조해 심화 분석)*
