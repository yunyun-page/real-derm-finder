# Phase 2 — 유사 서비스 및 오픈소스 저장소 전수 발굴 → 선정 (Discovery & Selection)

*(본 파일은 Phase 2 최종본입니다. 후보 전수 목록·카테고리별 발굴 결과·선정 대상·선정 기준·제외 사유·자동 결정 내역을 포함합니다.)*

## 0. 발굴 기준 (Phase 1 진단 연동)
Phase 1(01-as-is-baseline.md)에서 확정한 현재 프로젝트의 본질: **HIRA 공공데이터 기반 피부과 전문의 의원 검색 SPA** — 핵심 사용자 흐름은 (1)위치/반경/지역명 검색 → (2)목록+지도 동기화 → (3)병원 상세(전화·길찾기·공유)이며, 경쟁 우위 주장은 "심평원 인증 전문의만" 필터링+의료법 제56조 준수. 격차 후보: 진료시간/예약/리뷰/가격 비교 부재, 오프라인·캐싱 부재, 지도 120핀 상한, 클러스터 O(n²) 재계산, Nominatim/OSM 정책 리스크.

이를 기준으로 카테고리별 전수 발굴을 수행함. 카테고리 3(인접 도메인)·4(실패·정체)는 조사 완료분을 아래에 기록하고, 카테고리 1(직접 경쟁)·2(오픈소스) 후보는 하위 에이전트 결과 수신 후 선정 절에서 병합함.

## 선정 절차 및 자동 결정 내역 (Phase 2)
선정 기준(자동 결정): (a) 현재 프로젝트 USP(심평원 인증 전문의 필터+무광고)와 직접 충돌·보완하는 대상, (b) 6축 대조 시 현재 프로젝트 격차를 가장 명확히 드러내는 대상, (c) 1차 출처 검증 가능성. 제외 사유는 각 항에 명시. 하위 에이전트 보고서 원문: repo-root research/*.md(커밋 9ef4db8·b965ab0·d5bc0cb·9299b33·0020468) 및 docs/benchmark-report/research/*.

## 카테고리 1 — 직접 경쟁 상용 서비스 (발굴 후보, 본 에이전트 1차 확인분)
연구 원료 research/00-mine-korean-*.md (굿닥·닥터나우 메인/목록 실측), akd.or.kr 조사(헬스경향 기사 인용).
1. **굿닥(Goodoc)** goodoc.co.kr — Next.js SSR, 진료과별 병원찾기(/hospitals?department=피부과) 12종 배지 필터(진료중/야간/휴일/여의사/증상/약·주사/예방접종…), 백신 최저가, 미리접수·비대면·약수령·건강관리 4대 서비스, 누적 다운로드 1,000만+/평점 4.8/제휴 6,000+/2025 진료수 1,500만+(자사 표기). 앱 본체+웹 랜딩 구조.
2. **닥터나우(Doctornow)** doctornow.co.kr — 대한민국 1위 비대면 진료 앱(900만 선택·평점 4.8·후기 120만+·2026 소비자만족지수 1위 자사 표기), 병원찾기 value prop "위치·진료시간·전문의 여부·후기 4축 비교", 증상 칩 mode=NEAR&sortType=DISTANCE, 비급여 최저가(여드름 이소트레티노인·탈모), 처방전 앱전송+팩스 자동전송 복지부 가이드 준수 디테일, 제휴/광고 안내 페이지 별도(수익 채널).
3. **대한피부과의사회 우리동네 피부과 전문의(akd.or.kr)** — 지역명/병원명/전문의명 카테고리 검색, 피부과전문의 빨간 마크 인증(헬스경향 2024-07-26 https://www.k-health.com/news/articleView.html?idxno=73610). 공식 단체 운영 신뢰성+전문의명 검색 = 현재 프로젝트(전문의 이름 데이터 없음)와 직접 대비.
4. **HIRA 병원정보서비스 공공데이터** data.go.kr/data/15001698 — 현재 프로젝트 데이터 원천 자체; 병원찾기 웹(410 소멸 확인) 대비 OpenAPI 중심.
5. **똑닥(비브로스)** iOS 4.68(32,168) — 병원별 실시간 대기현황·바로 접수+내 순서 확인·예약·전국 병원 검색(주말·공휴일 문 여는 병원)·처방전 QR 등록·생체인증. 커뮤니티: 의원급 실시간 대기인원 특화 앱으로 굿닥·똑닥 병행 언급(talkingsoda).
6. **나만의닥터(merakiplace)** iOS 4.71(7,373) — 2023-08-30 비대면 진료 종료→병원찾기·예약 중심 전환 사례(연합뉴스); 2026 등록정보 비대면 재광고 상충(미확인); 최저가 지도(마운자로/위고비/탈모/여드름/백신/수액)·문 연 병원 지도·의료마이데이터·앱테크 포인트.
7. **솔닥(Soldoc)** iOS 4.86(675, 소규모) — 비대면진료+비대면약처방·병원찾기·접수·서류 자동발급·진료비 자동결제·피부과 포함 7과목 비대면·탈모/여드름 증상별 예약; 네이버지도 스마트플레이스 예약 버튼 퀵예약링크 연동 사례(soldocfaq.oopy.io/quicklink).
8. **캐시닥(Cashdoc)** iOS 4.65(20,197) — 365일 24시간 예약 가능 병원·약국·실방문자 인증 병원후기·비급여 시술 전국 최저가·진료내역조회·실비청구·포인트 리워드.
9. **강남언니(UNNI·힐링페이퍼)** iOS 4.63(27,067)·5,400개 병원·18개 시술 카테고리(여드름·흉터·모공·피부관리 포함)·영수증 인증+작성 강요·대리 페널티 정책·가격 1:N 비교·수다방·EN/JA/KO/ZH/TH — 시술 커머스형 피부과 경쟁. **규제 리스크 관측**: 공정위 뒷광고 시정명령 병원 노출 실측.
10. **여신티켓(패스트레인)** iOS 4.79(11,256)·Play 100만+·4.82(7,535)·27,000여 곳 병원 등록(자사)·내돈내산 후기 172만~180만+(자사)·AI 피부연구소(셀카 분석·Google LLC 위탁)·부작용 안심케어(DB손보 위탁)·전문의 수 표시·중개 플랫폼 약관(통신판매 중개·병원·회원 당사자 책임)·ISMS+ISO27001·여신캐시·페이백 리텐션.
11. **바비톡** iOS 4.43(8,144)·누적 1,000만(자사)·3중 검증 후기(상담 유저 한정 내돈내산·부작용 후기·발품 가격)·찜리스트 비교·클린 캠페인 24시간 필터링.
12. **모두닥** iOS 4.30(3,538) — 안과/치과 최저가·병원 직접 제출 가격표·영수증 인증 리뷰 525,592개(2025-12-31 자사)·임직원/대학생 할인몰(입점 병원 한정 최저가).
13. **네이버지도 병원검색** MAU 3,054만(지도앱 1위)·HIRA 원천 병원 정보(진료과목·전문의 수·장비·평가정보, 영업일 5일 후 반영·전문의 정보 노출 ON/OFF 사업주 설정)·증상·질병·시술·검진명 검색 확대(키워드 10→30개)·네이버 예약 병의원 약 1만여 개·병의원형 진료단위 5·10·15·30·45·60분·EMR 연동 파트너 13개사·리마인드 푸시(당일 3시간 전/전일 09시)·방문자 리뷰(영수증·결제·예약 인증·대기시간·방문일 메타데이터)·예약 사용 시 별도 수수료 없음(Npay 결제 시 Npay 수수료).
14. **카카오맵 병원** MAU 1,340만·[영업중] 필터(2021-08)·듀얼뷰·목록 운영정보 1:N 비교·마커 위 운영시간·조기영업마감 표시·임시 영업시간·날짜 지정 휴무·공휴일 영업/휴무 입력·예약 버튼=카카오톡 예약하기 입점 전제(의원급 모바일 입점 불가)·케어챗 도입 시 예약하기+예약 버튼 활성화·후기 장소당 1개·익명 미노출·사장님픽 3개·후기 미제공 설정 가능·사업주 등록+이용자 제보 원천(NAP 불일치 헛걸음).
15. **글로벌**: Zocdoc(iOS 4.88/191,989·pay-per-booking $45~70/booking 공급자 과금·Care Access Network로 Google/Healthgrades/Yelp/보험사/AI에 예약 엔진 제공·closed-loop 리뷰 예약 후 120일·license 사전 검증·SOC2/HITRUST·43% 예약 진료시간 외)·Doctolib(42만 의료전문인·9,000만 이용자·슬롯 15분 hold·공개 리뷰 없음 정책·의사 구독료 매출 99%·Essentiel 229€/Standard 229€/Plus 349€/Intégral 489€/월·단품 149€·AI 전화 99€/월·Rails 모놀리스 500만 줄·테스트 9만 개)·Healthgrades(NPI 전 의사 무료 프로필·15M+ ratings·Healthgrades Choice 기준 star 4.0+·최소 6 reviews·의사 유료 리뷰 불가 정책·AWS+K8s+Python/Node/AngularJS+ElasticSearch·.NET monolith 재플랫폼 79k LOC 아카이브)·WebMD Care(3사 중)·Practo(200,000+ 의사·Ray SaaS ₹999~1,499/월·Prime 연결 수수료·리뷰 의사 승인제 불만·NMC 2026-10-06 유료 랭킹 가이드라인)·Healthdirect(호주 공익 정부 소유·Symptom Checker Infermedica CDSS·NHSD 150,000 서비스 FHIR API·클릭투북·벌크빌링 필터·리뷰 없음·앱 2026 은퇴 웹 이관)·SkinVision/FirstDerm/일본(수신 대기 중).

## 카테고리 1 선정(자동 결정)
핵심 벤치마크 Top: **굿닥(접수/대기/필터)**, **닥터나우(4축 비교+비급여 최저가+규제 준수 디테일)**, **akd.or.kr(전문의명 검색+인증 마크)**, **네이버지도 병원검색(공공데이터 연계+예약 인프라)**, **Zocdoc(예약 엔진 분산·리뷰 closed-loop·공급자 과금 모델)**, **Doctolib(의사 구독 B2B2C·리뷰 없음 정책)**. 보조: 똑닥(대기)·여신티켓/강남언니(시술 커머스 규제)·Healthdirect(공익 트리아지 모델). 제외: 카카오맵(사업주 등록 중심·예약 입점 한계로 보조 유지)·캐시닥/모두닥(리워드 과금 모델=의료법 리스크로 벤치마크 배제, 안티패턴 근거로 전환).

## 카테고리 2 — 최상위 오픈소스 저장소 (발굴 후보, 본 에이전트 1차 확인분)
연구 원료 research/18·20·21·22 (GitHub 전수 실측). 생태계 자체가 저품질(병원찾기 topic 12건 최대 5 stars)임을 확인.
1. **MikkyPrestige/hospitoFind** stars 5·370 commits·issues 9·PRs 16·Playwright e2e·React+TS+Vite+Mapbox GL JS+Auth0+PWA — 병원찾기 OSS 최완성형(README Features/Architecture 원문 보존, 연구 원료 20). Backend hospitoFind-server Node/Redis/Express/MongoDB.
2. **univerxe/talk2doc** stars 0·3 commits hackathon 대상 — Korea 외국인 언어별 병원찾기 Next.js16+shadcn/ui+Vercel AI SDK Search→Diagnose→Book→Review flow(연구 원료 21). 한국 도메인 유사성.
3. **aayush-arya/lifeline-ai** stars 7 React19+TS full-stack healthcare dashboard hospital finder SOS JWT appointments updated Aug 27(미상세).
4. **Muhammadabrarrayhan2/geohealth** stars 0 Indonesia nationwide hospital discovery NextJS+Leaflet geospatial(미상세).
5. **UTKARSHSHARMA718/Hospital-near-me** stars 0 React Google Sign-In live location adjustable radius(미상세).
6. 제외 사유 예비: OpenUpSA/hospital-finder(11년 정체·배포 사망)·buildafrica/hospitalsghana(아카이브)·medy-io/hospital-finder(7.5년 정체) — Phase 4 안티패턴 사례로 전환(카테고리4 중복).
7. 하위 에이전트 전수 발굴분(연구 원료 research/24-oss-repos.md): 심층 12개 ashhal-kaleem/ai-derm-assistant(피부과 clinic finder·Google Places circle·cap guard·Nominatim+Photon fallback·130 pytest)·kir25/geocoding(PostGIS GiST KNN warm 0.19-0.40ms·90 tests·db:verify plan assert)·sachinkrcodes/blood-bank-finder-live(Overpass bbox snap+10min 캐시+mirror fallback·RLS·SQL tests)·barhouum7/gazaAidSync(★9·markercluster custom iconCreateFunction NEEDS_SUPPORT red badge·Zustand·Clerk)·SarmaHighOnCode/GoldenHour(API_CONTRACT.md·Accept token first-accept·31 pytest)·piyush-thefool-dev/Emergency_Path_Finder(A* admissible heuristic·67 unit·diurnal multipliers·Kalman)·geohealth(weighted scoring transparent score_breakdown·voice keyword)·r1shabhsharma05/Mini-Project Healthcare Hub(★6·favorites CRUD·테스트 자인 없음)·hasan2733/panic-support-website(★6 Fork24·이슈 254·Vitest rules emulator CI·불만 Top5)·kapilbhise neo4j recommender(라이선스 없음·debug.log 커밋)·NYC COVID locator(정적 bed)·aua-members-directory(postcode distance-ranked cards). 추가 전수 MAHMOUDELSAYED7/Dr.Ai ★31 Flutter 최다스타·GuardAurora ★9 SOS Google Maps deep link only·Paraboly/react-osm-geocoding ★8 Nominatim wrapper·PedroNestor2077/clinic-finder-react-query React Query caching study 등.

## 카테고리 2 선정(자동 결정)
핵심: **ashhal-kaleem/ai-derm-assistant(도메인 동일+안전장치 모범)**, **kir25/geocoding(geo-search 인프라 모범)**, **barhouum7/gazaAidSync(markercluster 실전 커스텀)**, **SarmaHighOnCode/GoldenHour(API contract+CI 모범)**, **hasan2733/panic-support-website(이슈 운영·커뮤니티 모범)**. 보조: blood-bank-finder-live(Overpass fallback)·Emergency_Path_Finder(A* 라우팅·현재 불필요)·geohealth(투명 스코어링 UI)·Mini-Project(favorites CRUD 패턴)·MikkyPrestige/hospitoFind(병원찾기 최완성형)·univerxe/talk2doc(다국어 AI flow). 제외: 라이선스 없는 repos(kapilbhise·Mini-Project는 패턴만 참조)·Dr.Ai Flutter(비React)·GuardAurora All rights reserved(라이선스 호환성).

---

## 카테고리 3 — 인접 도메인 베스트 프랙티스 (발굴 후보·선정)
현재 프로젝트가 차용할 수 있는 인접 레퍼런스 후보(연구 원료: research/02-adjacent-best-practices.md, 06~18 각 파일):
1. **클라이언트 검색**: Fuse.js v7(token search BM25+IDF, CJK Intl.Segmenter, worker) / MiniSearch(radix tree, 절반 메모리, autoSuggest) / FlexSearch(CJK encoder, light 4.5KB gzip) / Lunr(14언어 stemming). 현재 프로젝트 token AND includes 대비 ranking/fuzzy/prefix/suggest 확보 후보.
2. **긴 목록 가상화**: react-window v2.5.7(<2KB gzip rewrite) / TanStack Virtual v3(headless, overscan 1, chat anchor, snapshot restore). 현재 병원 더 보기 슬라이스 대체 후보.
3. **지도 클러스터링**: Leaflet.markercluster v2.0.0(2026-11-25, spiderfy/a11y/chunked) / Supercluster(RBush, 400k 972ms, <1ms screen query, immutable). 현재 InteractiveMap 자체 O(n²) 재그룹화 대체 후보.
4. **PWA 오프라인**: Workbox strategies(CacheFirst revisioned assets / NetworkFirst API / StaleWhileRevalidate avatar류 / precacheAndRoute cache-first / offlineFirst network-mode pattern). 현재 SW 미등록 대체 후보. 단 OSM 타일 offline precache는 tile policy 금지(연구 원료 11-osm-tile-policy.md).
5. **지오코딩/타일 정책 컴플라이언스**: Nominatim 1 req/s 합산·Referer/UA 식별·switch-without-update·proxy+caching 권장; OSM tile attribution/UA/Referer/cache 7일·hard-code 금지. 현재 위치.ts 하드코딩·Referrer-Policy strict-origin-when-cross-origin 충돌 분석 완료(연구 원료 16).
6. **데이터 페칭/캐시**: TanStack Query network-mode offlineFirst + persistQueryClient(gcTime>=maxAge 24h, IndexedDB persister, buster). 현재 useState+useEffect 수동 fetch 대체 후보(Breaking Change 큼).
7. **접근성**: WCAG 2.5.8 target 24px/Spacing 예외·map pins Essential 예외(현재 34px 보수 설계 확인, 연구 원료 17).

선정(자동 결정): Phase 3에서 6축 대조 시 위 1·3·4·6을 핵심 레퍼런스로, 2·5·7을 보조 레퍼런스로 사용. 이유: 현재 프로젝트 병목(검색 ranking 부재·클러스터 재계산·오프라인 부재·수동 fetch)을 직접 해결하는 패턴 보유.

## 카테고리 4 — 실패·정체 사례 (발굴 후보·선정)
연구 원료 research/04-failure-cases.md 전수. 핵심 선정 사례:
1. OpenUpSA/hospital-finder(11년 방치·배포 사망·이슈 17건 방치) — 데이터 1회성+외부API+레거시 3중 의존 사망 경로.
2. buildafrica/hospitalsghana 아카이브(봇 PR만 남은 정체) — 사람 기여 중단 패턴.
3. 나만의닥터 진료 종료→병원찾기 전환(규제 직격) — 비의료 부가서비스만 가능 한계 실증.
4. 롯데 캐즐·SK 킵웰·케어나우·보험사 연쇄 종료 — 적자·MAU 이탈·의료법 규제 공통.
5. Leaflet.markercluster 5년 릴리즈 공백(v1.5.3 lock-in, v2 breaking) — 플랫폼 의존 lock-in 리스크(현재 프로젝트 Leaflet 1.9.4 의존 직접 적용).
6. Nominatim 403 앱 전체 장애 사례들(climate-epidemics #112 등) — 위치기반 앱 검색 기능 정지 실증(현재 프로젝트 reverseGeocode 의존 직접 적용).
7. 의료법 제56조 적발 286건·강남 페이백 58명·가짜리뷰 2만8886건·뒷광고 시정명령 — 리뷰/랭킹 UI 규제 리스크(현재 프로젝트 무광고 정책 유지 근거).
8. Google Maps 유료화 NUKEMAP $200→$1800/월·In Der Apotheke $5000/월 — 지도 벤더 lock-in 비용(현재 OSM 무료 타일의 장기 정책 리스크와 대비).

선정(자동 결정): 1·2(오픈소스 정체), 5(의존 lock-in), 6(공유 자원 정책), 7(규제), 8(벤더 비용)을 Phase 3·4 안티패턴 근거로 사용. 3·4는 비즈니스 모델(광고·예약 수익) 배제 근거로 사용.

---
