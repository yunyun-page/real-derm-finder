# Phase 3d — 성능·안정성·정책 수치 대조 (6축 중 4·5 중심)

현재 프로젝트 병목(01-as-is-baseline.md 4절) vs 외부 레퍼런스 수치 1:1 대조. 원료: docs/benchmark-report/research/02-adjacent-best-practices.md·06~17 각 파일.

---

## 1. 클라이언트 검색: 현재 token AND includes vs Fuse/MiniSearch/FlexSearch/Lunr
- 현재: tokenizeSearchQuery 공백 분리 AND includes(searchText.includes(token)) hospitalSearch.ts 62-104행 — ranking 없음·fuzzy 없음·prefix 없음·suggest 없음·오타 0 허용.
- Fuse.js v7: Myers single-pass fuzzy(typo out of box)·Token Search BM25-style IDF ranking(word order independent·tokenMatch all/any)·Intl.Segmenter CJK tokenizer·includeMatches character indices·FuseWorker ~5x faster 100K docs·builds full 8.6kB/basic 6.8kB gzip·공식 performance 10k items index ~7ms fuzzy ~7ms token ~19ms·100k ~77/~74/~193ms(keys 3·30단어 M5 Max Node24)·메모리 10k당 ~1.2MB·50k+ 항목 Web Worker 권장(fusejs.io/performance.html).
- MiniSearch: radix tree inverted index·index 원문 동일 차수(경우 더 작음)·prefix O(prefix 길이)·fuzzy edit budget traversal(color budget2 colour(1)허용 colorful(3)불허)·autoSuggest out of box·mutable add/remove·저자: Fuse Bitap 전체 iterate 큰 collection noticeable delay·Lunr 유사 성능·MiniSearch index Lunr 절반 미만·5000 songs fraction of second indexing.
- Lunr: 14언어 stemming·immutable index·wildcard query. FlexSearch: vendor bench Single 50,955,718 tps vs fuse 422·minisearch 30,589·lunr 11,527(caveat vendor)·CJK charset·tokenizer memory factor strict 1/forward n/reverse 2n-1/tolerant 2(n-2)+2/full n(n-1)·encoder 압축 Exact 0%→Soundex 70%·light bundle 4.5KB gzip·suggest true fallback scoring.
- 현재 규모 1553병원(전수 all=true 실측 1553건 163ms)·폴백 1000건: Fuse token search 10k 이하 구간이라 Web Worker 불필요(공식 가이드 50k+). 도입 시 ranking+오타+prefix+suggest 확보 vs 현재 AND includes 0랭킹. Breaking Change: hospitalSearch.ts 전면 교체+sortHospitals 연동(거리/전문의 정렬과 score 결합 설계 필요).

## 2. 지도 클러스터링: 현재 자체 O(n²) 재그룹화 vs markercluster v2/Supercluster
- 현재: CLUSTER_DISTANCE_PX=34 격자 그룹화+병합 while 루프 zoomend/moveend마다 전수 재계산(InteractiveMap.tsx 263-327·548-549행)·최대줌 순환 선택 id 순(nextIdx 카운터 373-377)·120 핀 상한(617-618).
- Leaflet.markercluster v2.0.0(2026-11-25 first release since 2021·5년 공백): maxClusterRadius 80px default·spiderfyOnMaxZoom true·zoomToBoundsOnClick true·showCoverageOnHover true(coverage polygon)·chunkedLoading chunkInterval 200ms chunkDelay 50ms·addLayers 200k 0.4s desktop·animationDuration 300ms prefers-reduced-motion fade·removeOutsideVisibleBounds true default(off-screen keyboard reachability 꺼짐 명시)·clusterLabel screen reader·aria-expanded spiderfy toggle·Escape bug Leaflet 1.9/2.0.0-beta.1(2.0.0-beta.2 수정)·getVisibleParent/zoomToShowLayer(marker,cb)·refreshClusters 일괄 1회·Leaflet.List plugin mobile cluster list.
- Supercluster: RBush KD-tree per zoom·400k points total 972ms prepare+all zooms(z16 516ms index+156ms cluster)·screen query <1ms·Web Worker off main thread·immutable load() 재load 필요·getClusterExpansionZoom click-to-zoom·getChildren/getLeaves pagination·radius 40px default extent 512·nodeSize 64·6M points Leaflet demo.
- 현재 Leaflet 1.9.4 의존: markercluster v2는 Leaflet 2.0/1.9 지원(README v2.0 works with Leaflet 1.9 and 2.0)·1.0-1.8은 1.5.3. WCAG 2.5.8: target 24x24px or spacing 24px diameter circle non-intersect·map pins Essential 예외(현재 34px는 보수 충족·research/17-wcag258.md). markercluster spiderfy a11y 내장 vs 현재 커스텀 roving tabindex 재설계 필요(선택/하이라이트 imperative 동기 mapMarkerLayout.ts와 통합).

## 3. 긴 목록: 현재 더 보기 슬라이스 vs react-window/TanStack Virtual
- 현재: PAGE_SIZE 20 슬라이스+버튼(App.tsx 57·1041-1049)·DOM 전수 보유(filteredHospitals 전체 렌더? visibleHospitals.slice(0,visibleCount) 788행으로 20 단위 증분 DOM 보유 증가).
- react-window v2.5.7(<2KB gzip rewrite react-virtualized 33.5KB)·List scrollElement window·overscanCount·useDynamicRowHeight ResizeObserver 측정(비용 명시)·scrollToRow smooth 자체 애니메이션 측정 보정·useIsScrolling 150ms·SSR defaultHeight.
- TanStack Virtual v3: headless·estimateSize 필수·measureElement data-index·overscan default 1·chat anchorTo end followOnAppend scrollEndThreshold 1px·takeSnapshot+initialMeasurementsCache 복원·useCachedMeasurements display:none 탭 리셋 방지·backward scroll 중 위쪽 변화 보정 skip(jank 방지)·table-layout auto layout loop fixed width 필요·100k rows demo mounted 10 overscan 4.
- 현재 카드 hover highlight(map imperative id 동기)·focus roving와 가상화 scroll contract 통합 설계 필요(연구 원료 09·12).

## 4. PWA 오프라인: 현재 SW 미등록 vs Workbox/TanStack offlineFirst
- 현재: manifest.webmanifest standalone·SW 미등록(grep 0)·HTTP cache only(_headers /data/* max-age=3600 stale-while-revalidate=86400 12-13행)·fallback JSON 내장 폴백(services/hira.ts 88-103).
- Workbox: CacheFirst revisioned assets(/styles/example.a8f5f1.css destination style hash-versioned 전체 offline+skip freshness)·NetworkFirst /social-timeline/ HTML·API networkTimeoutSeconds·StaleWhileRevalidate avatars cache age 무관 항상 revalidation·precacheAndRoute cache-first precache miss network·__WB_REVISION__ 무버전 URL·PrecacheFallbackPlugin·ExpirationPlugin 7*24*3600 maxEntries 10·cache-network-race custom.
- TanStack network-mode offlineFirst(queryFn 1회 실행 후 retry만 pause=SW intercepting PWA Cache-Control 사례)·persistQueryClient gcTime>=maxAge 24h(hydration gcTime default 5분이면 5분 inactivity 후 GC 소멸)·buster·IndexedDB persister Web Storage faster 5MB 초과 직렬화 불필요·PersistQueryClientProvider restore 중 fetch 방지 fetchingState idle.
- **OSM 타일 offline precache 금지**(tile policy §4 offline use not permitted on tile.openstreetmap.org·vector tiles provider terms permit 시 offline packaging 가능 operations.osmfoundation.org/policies/vector/) — Track A PWA 캐싱 범위에서 타일 제외 설계 필수(현재 OSM_TILES hardcode InteractiveMap 16행 policy §권장 avoid hard-coding 위반 후보·Referrer-Policy strict-origin-when-cross-origin cross-origin origin-only Referer 정책 적합성 미확인 research/11·16).

## 5. 지오코딩/타일 정책 컴플라이언스 vs 현재
- Nominatim: absolute max 1 req/s per website/application 사용자 합산·valid Referer 또는 UA 식별(stock http library UA 불가)·apps switch without software update·proxy+caching 권장·periodic requests=bulk discouraged·bulk single thread 1 machine 4 req/min 정기·결과 캐시 필수 반복 동일 쿼리 faulty→blocked·auto-complete client-side 금지·systematic reverse grid 금지·email 파라미터 권장 large numbers·reverse zoom 0-18 default 18 layer address,poi default exactly one result or error.
- 현재: reverseGeocode fetch UA 미설정 브라우저 기본·Accept-Language ko-KR만(location.ts 21-23행)·Referer origin-only strict-origin-when-cross-origin(worker/index.ts 22행)·hardcode URL(16행 switch-without-update 위반 후보)·캐싱 없음·GPS success 397행+에러 443행+locationRefresh 116행 동시 2회 1 req/s 초과 후보·3.5s timeout 1회 재시도 없음·auto-complete 미구현 해당 없음.
- 차단 사례: climate-epidemics #112 403 Access blocked→Place not found stall(2026-12-22)·Nominatim #3877 IP blocked wait 24h·discussion #3801 1 req/s 앱 사용자 합산·Android webview collateral damage custom referrer/UA 요구·pnorman diary bulk exceeding 1 rps automatic IP blocks 몇 시간 자동 해제.
- OSM tile: tile.openstreetmap.org must URL https·attribution visible·valid UA app named contact library default blocked(okhttp/Go-http-client/python-requests/Java/curl examples)·web Referer accurate end-to-end Referrer-Policy 차단 금지 proxy stripping 금지·cache headers 준수 or 7일 TTL·no-cache default 금지·bulk scrape/prefetch 금지 z≥14 wide scans·offline 금지·HTTP/2/3 권장·no SLA best-effort may block without notice·대안 raster providers wiki switch2osm self-host vector tiles·enforcement verify deployed headers Network panel source reading insufficient·tile-attribution issues registry 52 open issues attribution missing·tile_logs planet.openstreetmap.org hosts/apps 사전 확인.
- 현재: attribution TILE_ATTRIBUTION 표시+attributionControl true(16-18·478행) 준수·maxZoom 19 고줌 타일 요청·CSP img-src tile.openstreetmap.org 허용(9행)·Referrer-Policy 충돌 분석(11-osm-tile-policy.md).

## 6. 데이터 페칭/캐시: 현재 useState+useEffect 수동 fetch vs TanStack Query
- 현재: requestIdRef/AbortController race 가드(App.tsx 182-188·307-338)·4s 타임아웃 폴백(services/hira.ts 168)·KV isolate 300s+in-flight dedupe(worker hiraClient 36-79)·Cache-Control max-age=300(api/index 80-85)·staleTime 없음(매 mount refetch? 초기 1회+GPS 재요청).
- TanStack: staleTime default 0 즉시 stale mount/window focus/reconnect background refetch·gcTime 5분 inactive GC·retry 3회 exponential backoff·dedupe queryKey·network-mode online default fetchStatus paused offline continue·offlineFirst·structural sharing JSON only disable 대용량·persistQueryClient 위 4절.
- 현재 도입 시 Breaking Change(App.tsx 재구성) Track C 후보·dedupe/background-refetch/retry 획득.

## 7. 접근성 대조
- WCAG 2.5.8 24x24 or spacing(17-wcag258.md)·markercluster a11y(13)·현재 roving tabindex 단일 탭스톱(InteractiveMap 442-463)·cluster aria-label count only 선택 상태 읽기 불가(110-116)·toast action focusable OK·skip-link focus-visible 확인 필요(layout.css 미확인)·dialog showModal focus trap wrap(modalFocusTrap.ts)·aria-live result count(FilterBar 170-173)·prefers-reduced-motion shouldAnimateMap(InteractiveMap 23-25) 준수.
- Healthdirect/Zocdoc 리뷰 없음 정책 vs 리뷰 UI a11y: 별점 aria-label 필요(미확인 항목).

## 8. 운영성 대조
- 현재: wrangler observability logs head 1 traces 0.01(25-28행)·console.log api_request JSON·health endpoint cachedCount/updatedAt/syncState retryCount retryAfter·알림 없음·CI lint/typecheck/build/verify/npm test/dry-run(ci.yml 37-53).
- Doctolib: observability 사례 없음(미확인)·Healthgrades hosted ELK+PagerDuty(BuiltIn CTO 인터뷰 2016)·Practo Socket.IO 폴링→웹소켓 EC2 소형 1대 4년 5배 성장 유지(medium practo-engineering 12db15d90e17)·React SSR Redis 캐싱 API 660ms→20ms(ateevchopra).
- Zocdoc: Kafka/Snowflake 구인·SOC2/HITRUST 연 1회·license pre-verification.
- 현재 갭: 알림/SLO·E2E Playwright 1종 py only·지도 인터랙션 헤드리스 테스트 없음.
