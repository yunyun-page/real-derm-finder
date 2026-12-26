# Phase 4 — 최종 종합 검토물 및 고도화 청사진 (FINAL REVIEW)

통합 대상: Phase 1(01-as-is-baseline.md)·Phase 2(02-discovery-and-selection.md)·Phase 3(03a~03d). 모든 수치는 1차 출처 기반(미확인 항목 별도 표기).

---

## 1. Executive Summary & 자동 결정 내역

### 1.1 현재 프로젝트의 객관적 위치
real-derm-finder(진짜 피부과 찾기)는 **HIRA 공공데이터 기반 피부과 전문의 의원 검색 SPA**로, 기술적 완성도(a11y·race-safe fetch·폴백 체인·CORS fail-closed·CSP·vendor split)는 유사 OSS 병원찾기 생태계(대부분 0-9 stars·테스트 없음) 대비 최상위권(Phase 3c). 그러나 **사용자 가치 사슬(검색→비교→접수/예약→방문)에서 6대 경쟁 갭**을 모두 보유: ①전문의 인증·전문의명 검색(akd) ②실시간 진료중/대기/접수(똑닥·굿닥·지도 [진료중]/[영업중]) ③예약 연동(네이버 예약 1만 병의원·카카오톡 예약하기) ④비급여 가격 비교(닥터나우·나만의닥터·캐시닥) ⑤리뷰(5종 앱+지도, 단 규제 리스크) ⑥약국 연계(닥터나우·나만의닥터). 데이터 원천(HIRA)은 네이버지도도 연계(ads.naver.com/notice/13297)해 원천 독점이 무의미한 상태. 무광고·의료법 제56조 준수는 규제 리스크 회피라는 강점이자 수익 모델 부재라는 약점(나만의닥터·AIA 사례).

### 1.2 가장 치명적인 격차 5가지
1. **운영정보(진료시간/진료중/휴일) 부재** — HIRA 기본정보에 진료시간 없음에도 상세 API(MadmDtlInfoService2.8 getDtlInfo2.8·getTrnsprtInfo2.8) 미연동(Phase 1 1.3절·research/05). 지도 앱 헛걸음 불만(medic2023·firstseen)의 직접 원인=이탈 사슬 1순위.
2. **접수/대기/예약 전무** — 사용자 흐름 종결점 부재(똑닥 4.68·굿닥 미리접수 대비). Zocdoc 예약의 43% off-hours(공식 블로그) 니즈 미충족.
3. **검색 품질(ranking/fuzzy/오타/자동완성 부재)** — token AND includes 0랭킹(hospitalSearch.ts 62-104). 닥터나우 증상 칩 mode=NEAR&sortType=DISTANCE·굿닥 12종 필터 대비 필터 2종.
4. **지도 스케일링 한계** — 120핀 상한·zoomend O(n²) 재계산·최대줌 순환 id순(InteractiveMap.tsx). 전국 통합검색 결과 수백건 시 데이터 완전성 갭.
5. **공유 자원 정책 컴플라이언스** — Nominatim UA 미설정·hardcode·캐싱 없음·동시 2회 역지오코딩(1 req/s 합산 위반 후보 research/16)·OSM tile hardcode URL·Referrer-Policy strict-origin-when-cross-origin 충돌(미확인 잔여). 차단 시 앱 검색 기능 전체 장애 사례 실증(climate-epidemics #112).

### 1.3 가장 강력한 벤치마크 톱3
1. **굿닥+똑닥(접수/대기/필터 UX)** — 12종 배지 필터+미리접수+실시간 대기. 커뮤니티 "지도 앱 대기정보 제한적→굿닥·똑닥 병행" 이탈 사슬의 종결점.
2. **닥터나우(4축 비교+비급여 최저가+규제 준수 디테일)** — value prop 4축(위치/진료시간/전문의 여부/후기)은 현재 USP(전문의)와 결합 시 차별화 문장 후보; 광고 단가표 공개(ads.doctornow.co.kr)로 수익 모델 참고.
3. **akd.or.kr(전문의명 검색+인증 마크)** — 동일 USP 축 공신력 채널. 전문의명 데이터(HIRA drTotCnt·상세 getDgsbjtInfo2.8 과목별 전문의) 확보가 핵심.
(보조: Zocdoc closed-loop 리뷰+라이선스 검증·Doctolib 리뷰 없음 정책·Healthdirect 공익 트리아지·ai-derm-assistant 안전장치·kir25 geo-search 인프라)

### 1.4 자동 결정 내역(에이전트 추천 값으로 자율 결정한 항목)
- 조사 범위: 국내 상용 13종+지도 2종+글로벌 9종+OSS 40여 개 전수 중 선정 기준 (a)USP 충돌/보완 (b)6축 격차 명확성 (c)1차 출처 검증 가능으로 축소(02 선정 절).
- 비교 대상 선정: 카카오맵·캐시닥·모두닥은 리워드/입점 모델=의료법 리스크로 벤치마크 배제(안티패턴 근거로 전환).
- OSS 선정: 스타 수보다 설계 품질 우선(Dr.Ai ★31 Flutter 비React 제외·GuardAurora All rights reserved 라이선스 제외).
- Track 우선순위: 기존 구조 유지 최우선(Track A 즉시 투입) → 비침해 기능 고도화(Track B) → 구조 개편(Track C) 순으로 임팩트/리스크 비율 자동 결정.
- 미확인 잔여: 굿닥·닥터나우 병원 과금 단가·서버 스택 전수·akd 상세 UX·일본 클리닉 찾기(수신 실패 시)·Google Play 평점 텍스트 일부·라이선스 미표기 OSS 5곳.

---

## 2. 종합 비교 매트릭스 (표)

현재 프로젝트(real-derm-finder)를 첫 열에 고정. ○=있음/강함 △=제한적 ✗=없음(출처: Phase 3a/b/c/d 각 절·평점=App Store 2026-12-26 iTunes API 스냅샷).

| 항목 | **현재 프로젝트** | 굿닥 | 닥터나우 | akd.or.kr | 똑닥 | 네이버지도 | 카카오맵 | Zocdoc | Doctolib | Healthdirect |
|---|---|---|---|---|---|---|---|---|---|---|
| 전문의 인증/명 검색 | ○심평원 등록 필터·✗전문의명 | △여의사 배지 | △전문의 여부 표기 | **○인증 마크+전문의명**(유일) | ✗ | △HIRA 전문의 수 ON/OFF 사업주 설정 | ✗ | ○license 사전 검증 | ○의사 프로필 | ✗디렉터리 |
| 진료시간 표시 | ✗ | △배지 중심 | ○4축 비교 | ✗ | △영업시간 | ○운영정보 | ○조기영업마감·임시 휴무 | ○슬롯 캘린더 | ○슬롯+가용일 필터 | ○영업시간 필터 |
| 접수/대기/예약 | ✗ | ○미리접수+실시간 대기 | ○방문+비대면 예약 | ✗ | **○대기순서+바로접수** | ○네이버 예약 병의원 약1만 | △카카오톡 예약하기 입점 병원 한정 | **○즉시 예약 24/7** | **○슬롯 15분 hold** | △클릭투북 연동 |
| 리뷰 | ✗정책 없음 | ○방문자 리뷰 60만+ | ○진료 후기 110만+ | ✗ | ✗ | ○방문 인증 리뷰+메타데이터 | △장소당 1개·익명 미노출 | ○closed-loop 예약 후 120일 | **✗공개 리뷰 없음 정책** | ✗리뷰 없음 |
| 가격 비교 | ✗ | △백신 최저가 4종 | ○비급여 최저가(탈모/여드름/백신) | ✗ | ✗ | △플레이스 가격칸 | △매장관리 가격정보 | △보험 플랜 필터 2만 | ○진료비 필터+협약구역 | ○벌크빌링 필터+등록 의무화 |
| 검색 필터/랭킹 | △반경+정렬 2종·0랭킹 | ○12종 배지 필터 | ○4축+증상 칩 NEAR/DISTANCE | △지역/병원/전문의명 3카테고리 | ○검색+대기+예약 | ○증상/질병/시술/검진 30키워드 | △[영업중] 필터 | ○거리/성별/평점/언어 | ○가용일/진료비/목적/언어17/협약 | ○유형/벌크빌링/휠체어/텔레헬스 |
| 지도 | ○Leaflet OSM 자체클러스터 120핀 상한 | △앱 내 지도(웹 목록형) | △약국 지도 | ✗ | ✗ | **○MAU 3,054만 지도앱 1위** | ○MAU 1,340만 듀얼뷰 | △지도뷰 | ○지도뷰 | ✗ |
| 오프라인/PWA | △manifest only·✗서비스워커 | 앱 본체 | 앱 본체 | ✗ | 앱 본체 | 앱 | 앱 | 앱 | 앱 | 웹 |
| 공공데이터 연계 | **○HIRA 원천 직접+일배치 sync** | △자사 7만 DB | △자사 | △학회 | △연동 병원 한정 | ○HIRA+건보공단 영업일5일 반영 | △사업주 등록+제보 | ✗ | ✗국가별 | ○NHSD 15만 FHIR API |
| 라이선스/가격 | 무광고 무료·수익 ✗ | 온라인진료실 Basic 10만/월·Standard 50만/월·매출 125억(2022 비급여 광고+스토어) | 광고 CPP 15만~420만 공개·병원 제휴 무료 | 비영리(연회비·후원 배너) | 멤버십 월 1,000원(2023-09 유료화)·병원 입점 무료 | 예약 사용 수수료 없음·Npay 별도·프로그램 4% | 입점료·수수료율 미공개 | pay-per-booking $45~70 제보 | 의사 구독 99~489€/월·환자 무료 | 공익 정부 소유 무료 |
| 규모/평판 | repo stars 1·issues 0·공개 MAU ✗ | DL 1,000만+ iOS 4.70(12,962) | 900만+ iOS 4.80(31,600) | 단체 공신력 | iOS 4.68(32,168) | MAU 3,054만 | MAU 1,340만 | iOS 4.88(191,989) Trustpilot 혼재 | 4.8(66.7만 ratings) Trustpilot 4.0 | 공익 20년 |
| 핵심 강점 | a11y 완성·race-safe·fail-closed CORS/CSP·전문의 전수 1553 실측 | 접수/대기 인프라+필터 UX | 규제 준수 디테일+최저가+광고 단가 공개 | 공신력 마크+전문의명 검색 | 대기순서 UX 특화 | 공공데이터+예약 인프라+리뷰 인증 | 운영정보 정밀도(조기마감/휴무) | 예약 엔진 분산(Care Access)·라이선스 검증·SOC2 | 의사 구독 B2B2C 매출99%·리뷰 없음 정책 | 트리아지 CDSS Infermedica·FHIR 공개 |
| 핵심 약점 | 사용자 가치 사슬 6갭·정책 리스크(Nominatim/OSM)·폴백 스냅샷 하드코딩 | 제휴 병원 한정 표시 | 리뷰 승인제 의혹(글로벌 Practo와 동궤 아님 국내 미확인) | 검색 UX 단순·모바일 미대응 추정 | 연동 병원 한정 | 광고/알림 과잉 이탈·운영정보 오차 헛걸음 | 사업주 등록 NAP 불일치·예약 입점 한계 | 공급자 과금 불만·커버리지 platform-choice 한정·리뷰 조작 의혹 | 검색 필터 거짓 불만·독점 요금 인상·고객센터 부재 | 리뷰 없음·앱 2026 은퇴 |

---

## 3. 차용할 베스트 프랙틱스 vs 절대 피해야 할 안티패턴

### 3.1 영역별 핵심 설계 원칙(차용)
- **운영정보**: HIRA 상세 API 2단 구조(ykiho→getDtlInfo2.8 진료시간/점심/접수/주차·getTrnsprtInfo2.8 교통편·getDgsbjtInfo2.8 진료과목+과목별 전문의)로 모달 정보량 확장(ApiCook 실측: trmtMonStart 문자열/숫자 혼재 padStart(4,'0') 정규화·lunchWeek 자유 문장 그대로 표시·0000/끝<시작 요일 "시간 정보 없음" 처리·noTrmtHoli "오전진료" 가능·ykiho 가공 없이 전달·items ""/객체/배열 toList).
- **검색**: Fuse.js Token Search BM25 IDF+Intl.Segmenter CJK(오타 허용+랭킹) 또는 MiniSearch radix+autoSuggest(자동완성) — 현재 AND includes 대체(03d 1절 수치). 필터: 굿닥 12종 배지 중 의료법 비침해 항목(진료중/야간/휴일/여의사) 채택·닥터나우 증상 칩 mode=NEAR&sortType=DISTANCE URL 패턴.
- **클러스터링**: Leaflet.markercluster v2(Leaflet 1.9 지원) spiderfyOnMaxZoom+zoomToBoundsOnClick+clusterLabel+aria-expanded 채택 검토(커스텀 34px WCAG 로직 유지 시 03d 2절 트레이드오프) 또는 Supercluster pre-cluster+getClusterExpansionZoom(click-to-zoom)+Web Worker(400k 972ms·screen <1ms).
- **오프라인**: Workbox precacheAndRoute(CacheFirst revisioned assets)+NetworkFirst API(/api/hospitals fallback cache)+offlineFirst network-mode 패턴·persistQueryClient IndexedDB(gcTime>=maxAge 24h·buster)·**OSM 타일 offline precache 금지**(vector tiles provider terms permit 시만).
- **정책 컴플라이언스**: Nominatim Referer/UA 식별+proxy+caching+switch-without-update(env URL)·1 req/s 합산 준수(역지오코딩 1회/세션 캐시)·OSM tile Referer end-to-end·attribution visible·cache 7일·hard-code 해제·Zocdoc license pre-verification+SOC2/HITRUST 연1회(현재 규모 대비 과잉·단 장기 목표).
- **API 계약**: GoldenHour API_CONTRACT.md shared contract+schemas mirror·ai-derm /health model_version model_mode degraded source-of-truth+cap guard unavailable UX(현재 /api/health 확장 후보)·kir25 ZERO_RESULTS 200 no-match≠404+db:verify plan assert CI.
- **리뷰 정책(규제)**: Doctolib 공개 리뷰 없음 정책(비공개 만족도 설문 의사에게만)·Zocdoc closed-loop(예약 후 120일·내원 환자만·moderation)·Healthgrades "cannot pay for good reviews" 문구·강남언니 영수증 인증+페널티·바비톡 상담 유저 한정 작성·FirstDerm written opinion not diagnosis 면책 문구 — 국내 의료법 제56조/제27조 적발 사례(복지부 286건·페이백 58명·가짜리뷰 2만8,886건) 대응 설계.
- **공익 모델**: Healthdirect 정부 소유 공익+트리아지 CDSS+FHIR API 공개·NHS 카테고리 허브+self-referral·akd 신고 센터 연계(현재 무광고 정책과 정합).

### 3.2 절대 피해야 할 안티패턴(출처)
1. 리뷰 의사 승인제(Practo Trustpilot 1.3·"won't post negative without permission")·부정 리뷰 미게재(Healthgrades 1★92% Trustpilot 검열 클레임)·리뷰 조작/삭제(Zocdoc Reddit pbu0pg4)·가짜 리뷰 방치(NYAG Mohrmann $100,000·부산 가짜리뷰 2만8,886건 병원 34.5%).
2. 공급자 과금 no-show/취소 청구(Zocdoc $45~70·ComplaintsBoard $280)·독점 요금 인상(Doctolib 99→149€ Eugenol·monopole 클레임)·유료 랭킹(NMC 2026-10-06 가이드라인 전조).
3. 검색 필터 거짓 정보(Doctolib r/AskFrance "derniier moment après plusieurs clics")·커버리지 platform-choice 한정(Zocdoc "lists providers who choose our platform").
4. 데이터 1회성+API 키 하드코딩+레거시 배포(OpenUpSA 사망·에버메디 IE/Flash)·봇 PR만 남은 유지보수(hospitalsghana)·5년 릴리즈 공백 lock-in(Leaflet.markercluster 1.5.3 잔류 fleetyards #6577).
5. 공유 자원 정책 위반(Nominatim 403 앱 전체 장애 climate-epidemics #112·auto-complete client-side 금지·OSM offline prefetch 금지·z≥14 wide scan)·벤더 lock-in 비용(Google Maps NUKEMAP $200→$1,800/월·In Der Apotheke $5,000/월).
6. 리워드/페이백 리텐션(여신티켓 페이백·나만의닥터 닥터캐시=의료법 제27조 제3항 적발 표적)·중개 면책 남용(여신티켓 약관 병원 당사자 책임)·AI 진단 주장(SkinVision CE 의료기기 규제 영역·FirstDerm 면책 문구 없이 진단 주장 금지).
7. 프로필 무단 생성/탈퇴 불가(Healthgrades 은퇴 의사 전 근무지 listing ConsumerAffairs)·연령 공개(프라이버시).
9. **접수/예약 데이터 보유 플랫폼 보안 사고**: 굿닥 API 인증 취약점 유출 9만3332명(2026-11-27·다크웹 580만행 샘플 확인 boannews)·강남언니 계열 172만명(시술 내역·사진 포함 2026-12-11) — 민감 의료 데이터 보유 시 SOC2/HITRUST급 통제 필요(Zocdoc 연1회)·현재 최소 데이터 정책 유지가 방어선(Phase 3a 굿닥 축5).
10. **접수 유료화 게이트(똑닥)**: 멤버십 월 1,000원 도입 후 "그냥 병원 전화합니다… 삭제" 이탈(Disroway)·노인 배제(FruitageS2)·병원 강요 종속 불만(yennie22) — 핵심 사용자 흐름 과금=이탈 트리거 실증(Track B3 무료 링크 게이트웨이 유지 근거).
8. 앱 본체 강제 웹 게이트(굿닥·닥터나우 웹 랜딩+앱 전환) — 현재 SPA 완결형 유지하되 앱 전환 게이트 도입은 채널 전략 검토 대상(미확정).

---

## 4. 현재 코드베이스 적용 고도화 청사진 (To-Be Upgrade Plan)

모든 항목 필수 명시: **[벤치마크 출처 / 현재 프로젝트 문제점·실제 파일·모듈 경로 / 구체적 구현·리팩토링 방안 / 기대 효과 / 도입 리스크·기존 기능 영향(Breaking Change) 여부]**

### Track A — 즉시 투입·고임팩트 (기존 구조 유지)

**A1. Nominatim/OSM 정책 컴플라이언스 긴급 패치**
[출처: operations.osmfoundation.org/policies/nominatim·tiles (research/16·11) / 현재: src/utils/location.ts 11-25행 fetch UA 미설정·URL hardcode·캐싱 없음·App.tsx 397/443행+locationRefresh.ts 116행 동시 2회 호출·worker/index.ts 22행 Referrer-Policy strict-origin-when-cross-origin·InteractiveMap.tsx 16행 OSM_TILES hardcode / 방안(구현 완료, feat/benchmark-track-a1-a7 bcddacc): 브라우저 fetch는 User-Agent를 설정할 수 없어(Chrome silently drop·MDN/Chromium 571722) **Worker 프록시 /api/reverse 신설** — Worker가 upstream 호출 시 User-Agent 'real-derm-finder/1.0 (+https://derm.yunyun.page)' 서버 측 설정·결과 1시간 isolate 캐시+in-flight dedupe·브라우저 1시간 localStorage 캐시+동일 좌표 in-flight dedupe(src/utils/location.ts)·URL VITE_GEOCODER_BASE_URL 전환(기본 same-origin /api/reverse)·upstream NOMINATIM_BASE_URL Worker env(--var 주입, switch-without-update)·CSP connect-src에서 nominatim.openstreetmap.org 제거(브라우저 직접 호출 폐쇄, worker/index.ts 10행·public/_headers)·tile URL VITE_OSM_TILE_URL env 전환+attribution 유지·allowlist 파라미터 검증 400(open-proxy 방지)·호출 경로 통합은 모듈 in-flight dedupe로 네트워크 1회 보장(호출 지점은 흐름별 유지·runLocationRefresh 병렬 테스트와 정합) / 기대: 403/429 차단 예방(앱 검색 기능 전체 장애 사례 climate-epidemics #112)·정책 위반 해소·Referer-Policy strict-origin 유지(프록시로 Referer 불필요) / 리스크: UA 문자열 단순 변경만으로 block 해제 보장 없음(policy §8 deployed headers 검증 필요·Workers outbound UA 실제 전송 여부 배포 후 Network-panel 검증)·Breaking Change: Worker 라우트 신설+location.ts 전면 교체(기존 reverseGeocode 시그니처 유지)]

**A2. 폴백 스냅샷 갱신 파이프라인 자동화**
[출처: OpenUpSA 사망 경로·sync-hira.yml 일배치 / 현재: App.tsx 59행 FALLBACK_SNAPSHOT_DATE '2026.11.03' 하드코딩·public/data/fallbackHospitals.json 수동 관리 / 방안: GitHub Actions 월1회 fallback JSON 재생성 워크플로(sync-hira.mjs 재사용→KV bulk 대신 public/data 쓰기 PR 자동 생성)·날짜 footer 연동 자동화(App.tsx 1097-1107행 분기) / 기대: 폴백 데이터 1회성 리스크 해소(정체 안티패턴 제거) / 리스크: PR 자동 생성 시 리뷰 부재 병합 위험·Breaking Change 없음]

**A3. 검색 랭킹/오타 최소 도입(Fuse.js Token Search basic)**
[출처: fusejs.io performance 10k ~7ms·Token Search BM25 IDF (research/15) / 현재: src/utils/hospitalSearch.ts 62-104 token AND includes 0랭킹·오타 0허용 / 방안: Fuse basic build(~6.8kB gzip) keys name/address/addressDetail/stationInfo·useTokenSearch true tokenMatch all(AND 유지)·includeMatches indices 없음·sortHospitals 연동(거리/전문의 정렬 우선·score 보조)·인덱싱 useMemo 기존 구조 재사용(indexHospitals 대체) / 기대: 오타 허용+BM25 랭킹(rare term high)·체감 검색 품질 / 리스크: 한글 tokenizer Intl.Segmenter 환경 의존(ES2020+)·기존 tests/hospitalSearch.test.ts 기대값 변경 필요·Breaking Change: hospitalSearch util 전면 교체(모듈 내 함수 시그니처 유지 시 App.tsx 영향 최소)]

**A4. 지도 클러스터 chunkedLoading+click-to-zoom 도입**
[출처: Leaflet.markercluster v2 README addLayers 0.4s/200k·chunkInterval 200ms·zoomToBoundsOnClick·getClusterExpansionZoom(Supercluster) (research/13·10) / 현재: InteractiveMap.tsx 263-327 O(n²) 재그룹화·373-377 최대줌 id순 순환 / 방안: Supercluster pre-cluster Web Worker(400k 972ms·screen <1ms) lazy load 후 getClusters(bbox,zoom) 렌더·click 시 getClusterExpansionZoom split zoom·최대줌 순환 getLeaves(limit 10 offset 순환→id순 개선)·기존 WCAG 2.5.8 34px 로직(mapMarkerLayout.ts) 유지 병기 / 기대: 고밀도 지역 프레임 드랍 해소·120핀 상한 제거(전수 렌더)·순환 선택 의도 매핑 / 리스크: Supercluster immutable 재load 설계(데이터 변경 시)·marker id-keyed 재사용 로직(markerEntriesRef) 재작성·Breaking Change: InteractiveMap.tsx 클러스터 모듈 교체(컴포넌트 props 유지)]

**A5. 빈 상태/에러 UX 보강(의료법 비침해)**
[출처: 굿닥 empty state 실측·akd "조건에 맞는 병원이 없습니다" / 현재: App.tsx 979-1015 state-card 분기 단순 / 방안: 검색결과 없음 카드에 지역명 예시 확장+전국 폴백 검색 제안 버튼·위치 권한 거부 시 수동 좌표 입력(현재 DEFAULT_COORDS 고정) / 기대: 이탈률 저감 / 리스크: 없음·Breaking Change 없음]

**A6. 운영 모니터링/알림 최소**
[출처: Healthgrades hosted ELK+PagerDuty·현재 wrangler observability logs head1 traces 0.01 / 현재: 알림 없음·health endpoint 있음 / 방안: sync-hira.yml 실패 시 GitHub Actions 알림(workflow fail→Slack webhook step 추가)·KV 캐시 에이징 alert(/api/health updatedAt 48h 이상 경과 시 degraded 플래그 추가 worker/api/index.ts 11-45) / 기대: 데이터 신선도 장애 조기 감지 / 리스크: secrets 추가(웹훅)·Breaking Change 없음]

**A7. CSP-font 충돌 해소**
[출처: 배포 CSP script-src 'self' 실측(연구 01 4절 12)·AGENTS.md #7 / 현재: index.html 33행 <link onload=...> 인라인 핸들러 CSP 차단 후보·google-fonts-preload.test.mjs 66-70행 onload 패턴 강제 / 방안(구현 완료, bcddacc): index.html preload link id google-fonts-preload 부여+onload 제거·외부 public/fonts-init.js(load 이벤트→rel stylesheet 승격, CSP-safe addEventListener)·<script src="/fonts-init.js"> head 추가·google-fonts-preload.test.mjs 병행 수정(onload 패턴→id+외부 스크립트 1건+onload 부재 검증, noscript fallback 유지) / 기대: Google Fonts 비동기 적용 복구(system-font 폴백 해제)·CSP script-src 'self' 위반 해소 / 리스크: preload load 이벤트 listener 부착 시점(파서 동기 실행으로 안전)·Breaking Change: index.html+test 동반 변경(완료)]

### Track B — 핵심 기능·UX 고도화 및 차별화 (경쟁작 약점 공략)

**B1. 운영정보 모달 확장(HIRA 상세 API 2단계)**
[출처: ApiCook 실측 MadmDtlInfoService2.8 getDtlInfo2.8/trmtMonStart 타입 혼재 padStart(4,'0')·lunchWeek 자유문장·noTrmtHoli '오전진료'·items ""/객체/배열 toList (research/05) / 현재: HospitalDetailModal.tsx 184-235 모달 정보 6종(주소/전문의/종별/전화)·진료시간/교통편/진료과목 없음·ykiho 필드 shared/hospital.ts HiraApiItem 존재·상세 API 미연동 / 방안: Worker /api/hospital-detail?ykiho= proxy(기존 CORS fail-closed 패턴 재사용·HIRA 시크릿 Worker 없음 주의 AGENTS 6절→GitHub Actions pre-warm KV 또는 Worker secret 최소화)·모달 진료시간(요일별 trmt*/toClock 정규화)·점심/접수 문장 그대로·휴진 noTrmtSun/Holi·교통편 getTrnsprtInfo2.8 지하철/버스·진료과목 getDgsbjtInfo2.8 과목별 전문의(전문의명 표시 기반) / 기대: 지도 앱 헛걸음 불만 해결(medic2023 이탈 사슬 차단)·4축 비교 첫축 확보 / 리스크: HIRA 상세 API 쿼터 일 10,000회(개발계정) 도입 시 quota cap guard 필요(ai-derm places_usage 패턴 degraded UX)·ykiho 엉터리 0건 오류 없음 주의·Breaking Change: 모달 컴포넌트 확장(기존 props 유지·신규 필드 조건부 렌더)]

**B2. 전문의명/인증 마크 연계(차별화 코어)**
[출처: akd.or.kr 전문의명 검색+빨간 마크(헬스경향)·HIRA getDgsbjtInfo2.8 과목별 전문의 수·drTotCnt 미활용 / 현재: packages/shared/src/hospital.ts normalizeHiraItems mdeptSdrCnt 인원만·drTotCnt 인터페이스만(Phase 1 1.3절)·전문의 이름 데이터 없음 / 방안: sync-hira.mjs 수집 필드 확장(drTotCnt·과목별 전문의) KV payload v2 키·모달 전문의 프로필 탭(인원+과목)·대한피부과의사회 인증 마크 게재 협의(akd 신고 센터 연계는 규제 확인 필요) / 기대: USP "진짜 전문의" 강화(사칭 일반의 구별 니즈)·akd 대비 검색 UX 우위 / 리스크: 학회 협의 채널 미확보(미확인)·개인정보(의사명) 공개 범위 법적 검토 필요·Breaking Change: Hospital 타입 필드 추가(shared 패키지 버전 관리)]

**B3. 접수/대기 연동 게이트웨이(비침해 중개)**
[출처: 똑닥 대기순서·굿닥 미리접수·네이버 예약 1만 병의원·솔닥 퀵예약링크 네이버지도 연동 사례 / 현재: 접수/대기/예약 전무·tel 링크만(HospitalCard.tsx 57-64) / 방안: 병원 상세에 외부 접수 링크 뱃지(병원 자체 접수 페이지/네이버 예약 URL 등록형) 도입·딥링크 ?hospital=<id> 공유 확장(예약 파라미터 병기) / 기대: 사용자 흐름 종결점 확보(이탈 사슬 차단)·입점/제휴 없이 중개형·의료법 알선 리스크 회피(링크 노출=정보제공·대가 없음 기존 정책 유지) / 리스크: 알선 오인 소지(법무 검토)·링크 신선도(폐업 병원 URL dead)·Breaking Change 없음]

**B4. 비급여 가격 비교 미니맵(의료광고 심의 범위 내)**
[출처: 닥터나우 비급여 최저가·굿닥 백신 최저가·의료광고 심의 FAQ 대응 / 현재: 가격 표시 전무 / 방안: HIRA 비급여 데이터 없음→공공데이터 연계(건보공단 비급여 항목·미확인) 대신 자체 수집 배제·의료광고 심의 필요 항목은 보류·백신 가격만 공공 비교 링크(굿닥 /contents/vaccines 패턴) / 기대: 경쟁작 대비 최소한의 가격 정보 / 리스크: 의료광고 심의(표시광고법)·Breaking Change 없음]

**B5. 다국어/외국인 지원 최소(언어 태그)**
[출처: talk2doc 언어 필터 flow·닥터나우 외국인 여권 인증·강남언니 EN/JA/KO/ZH/TH / 현재: 한국어 only / 방안: 병원 stationInfo 언어 태그 없음→외국어 진료 병원 표시 없음(데이터 부재 미확인)·UI 언어팩 EN 추가( i18n 최소)·해외 사용자 심평원 인증 설명 영문 footer / 기대: talk2doc 타깃(250만 외국인) 니즈 일부 / 리스크: 데이터 원천에 언어 정보 없음(미확인)·Breaking Change: i18n 도입 시 문자열 전수 이관(중간)]

**B6. 증상 칩/카테고리 허브 IA**
[출처: 닥터나우 어떻게 아프세요 칩 mode=NEAR&sortType=DISTANCE·굿닥 진료과 그리드·NHS 카테고리 허브 / 현재: 검색창 단일(Header.tsx 299-315)·FilterBar title 분기 / 방안: 랜딩 없이 헤더 하단 증상 칩(여드름/탈모/아토피/건선) 추가→검색어 프리셋+지역 병합 기존 로직 재사용(App.tsx 548-613 region merge)·정렬 파라미터 URL 노출(닥터나우 패턴) / 기대: SEO 랜딩 없이 진입 경로 다양화·SPA 딥링크 확장 / 리스크: 칩 클릭=검색어 주입 기존 최근검색 저장 로직 연동(App.tsx 228-244)·Breaking Change 없음]

**B7. 리뷰 도입 시 최소 검증(규제 안전) — 장기 예비**
[출처: Doctolib 리뷰 없음 정책·Zocdoc closed-loop·FirstDerm 면책·적발 사례 / 현재: 리뷰 없음 / 방안: 도입 시 예약 연동 없으므로 closed-loop 불가→방문 인증 수단 부재로 **리뷰 도입 보류**·대신 병원 정보 오류 제보(신고) 기능만(akd 신고 센터 패턴·의료법 비침해) / 기대: 규제 리스크 회피(적발 표적 회피)·데이터 정합성 개선 / 리스크: 제보 악용(허위 제보) 필터링 필요·Breaking Change 없음]

### Track C — 구조적 리팩토링·성능 스케일링

**C1. 데이터 계층 분리(TanStack Query 도입)**
[출처: TanStack caching/persist docs (research/08)·PedroNestor clinic-finder-react-query 사례 / 현재: App.tsx useState 25개+useEffect fetch 수동·race AbortController 자체 구현 182-188행 / 방안: @tanstack/react-query 도입 queryKey ['hospitals',lat,lng,radius]·staleTime 300s(KV max-age 연동)·gcTime 24h+persistQueryClient IndexedDB(maxAge 24h·buster 버전)·networkMode offlineFirst(SW intercepting 전제)·retry 3회 backoff 기본 / 기대: dedupe·background-refetch·오프라인 큐·persist 획득·App.tsx 분해(1128행 단일 파일 해소) / 리스크: Breaking Change 최대(App.tsx 전면 재구성·기존 requestIdRef 로직 폐기·테스트 재작성)·Track C 우선순위 최하]

**C2. Worker API 계층화(/api/hospitals 분해+FHIR-lite)**
[출처: Healthdirect NHSD FHIR API 공개·kir25 /health·GoldenHour API_CONTRACT / 현재: worker/api/index.ts 단일 핸들러·/api/health 확장 미약 / 방안: OpenAPI 명세 추가(현재 없음)·/api/hospitals radius 서버 필터 유지+all=true pagination(cursor)·/health degraded+model_version+quota 플래그(ai-derm 패턴)·응답 items ""/객체/배열 toList 정규화(HIRA 상세 대비) / 기대: 클라이언트 단순화·제3자 연계(FHIR) 기반 / 리스크: 배포 Worker 단일 유지 시 엔드포인트 추가 무난·Breaking Change: API 응답 shape 변경 시 프론트 services/hira.ts 전면 수정]

**C3. 서버 사이드 geo-search 인프라(PostGIS)**
[출처: kir25 PostGIS GiST KNN warm 0.19-0.40ms·db:verify plan assert·GoldenHour schema / 현재: 클라이언트 Haversine 전수 계산(hospitalSearch.ts filterNearbyHospitals 109-128·worker/api/index.ts 60-70 재계산) / 방안: Workers+D1/PostGIS 불가(KV only)→현재 구조 유지하되 KV payload 좌표 인덱스 precompute(거리 1회 캐시)로 클라이언트 부하 경감 / 기대: 모바일 저사양 계산 감소 / 리스크: KV value 크기 증가·Breaking Change 없음(선택)]

**C4. 모놀리스 App.tsx 컴포넌트 분해+테스트 강화**
[출처: Doctolib breaking monolith multi-services blog·GoldenHour API_CONTRACT·kir25 90 tests db:verify / 현재: App.tsx 1128행·App 레벨 통합 테스트 없음(Phase 1 4절 9) / 방안: hooks/useHospitalSearch 커스텀 훅 추출·App 오케스트레이션 5개 도메인 훅 분리·Playwright E2E map hover/modal flow 추가(py 1종 확장)·db:verify형 plan assert CI step 추가 / 기대: 유지보수성·회귀 방지 / 리스크: 리팩토링 중 기능 회귀(점진 PR)·Breaking Change: 컴포넌트 props 이동]

**C5. 벡터 타일/자체 타일 장기 검토**
[출처: OSM tile policy offline 금지·vector tiles provider terms permit offline packaging·NUKEMAP Protomaps Cloudflare 자체호스팅 $저감 / 현재: tile.openstreetmap.org 직접·hardcode / 방안: Protomaps vector tiles Cloudflare R2 자체호스팅(벤더 lock-in 회피·offline 허용)·타일 전환 env 스위치 유지 / 기대: 정책 리스크 해소+오프라인 타일 기반(PWA Track A/C 결합) / 리스크: 타일 스타일 재작업(Leaflet-GL/maplibre 전환 Breaking Change 큼)·Track C 후순위]

---

## 5. 검증된 1차 출처 목록 (실제 확인)

### 공식 문서/정책
- OSM Tile Usage Policy https://operations.osmfoundation.org/policies/tiles/ · Nominatim Usage Policy https://operations.osmfoundation.org/policies/nominatim/ · Nominatim Reverse docs https://nominatim.org/release-docs/latest/api/Reverse/ · vector tiles policy https://operations.osmfoundation.org/policies/vector/ · tile-attribution issues https://github.com/openstreetmap/tile-attribution/issues · pnorman diary https://www.openstreetmap.org/user/pnorman/diary/398773
- WCAG 2.2 SC 2.5.8 https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Workbox strategies https://developer.chrome.com/docs/workbox/caching-strategies-overview · modules/workbox-strategies · modules/workbox-precaching
- TanStack Query caching https://tanstack.com/query/latest/docs/framework/react/guides/caching · important-defaults · network-mode · plugins/persistQueryClient · Virtual https://tanstack.com/virtual/latest · react-window https://github.com/bvaughn/react-window
- Fuse.js https://github.com/krisk/Fuse · performance https://fusejs.io/performance.html · MiniSearch https://github.com/lucaong/minisearch · blog https://lucaongaro.eu/blog/2019/01/30/minisearch-client-side-fulltext-search-engine.html · FlexSearch https://github.com/nextapps-de/flexsearch · bench https://nextapps-de.github.io/flexsearch/ · Lunr https://lunrjs.com/
- Leaflet.markercluster https://github.com/Leaflet/Leaflet.markercluster (releases v2.0.0·CHANGELOG·issue #1115·#1127) · Supercluster https://github.com/mapbox/supercluster · Mapbox blog https://blog.mapbox.com/clustering-millions-of-points-on-a-map-with-supercluster-272046ec5c97
- Google Maps Platform https://developers.googleblog.com/introducing-google-maps-platform · NUKEMAP https://blog.nuclearsecrecy.com/2019/12/13/why-nukemap-isnt-on-google-maps-anymore · In Der Apotheke https://www.inderapotheke.de/blog/farewell-google-maps

### 공공데이터/HIRA
- data.go.kr 15001698 https://www.data.go.kr/data/15001698/openapi.do · opendata.hira.or.kr 목록 https://opendata.hira.or.kr/op/opc/selectOpnsApi.do?sno=713 · ApiCook 실측 https://www.apicook.dev/guides/hira-hospital-hours · DB1 https://db1.kr/api/hira-hospital-pharmacy-info/ · Bridger https://bridger.kr/government-apis/8abaee01-aeaf-476a-9a4a-77c247507339/

### 국내 서비스(실측)
- 굿닥 https://www.goodoc.co.kr/ · /hospitals?department=피부과 · 앱 https://apps.apple.com/kr/app/id517637141 · 닥터나우 https://www.doctornow.co.kr/ · /hospitals · 광고 https://ads.doctornow.co.kr · 제휴 https://company.doctornow.co.kr/partnership · 앱 https://apps.apple.com/kr/app/id1513718380 · 똑닥 https://apps.apple.com/kr/app/id1014889755 · 나만의닥터 https://apps.apple.com/kr/app/id1584940053 · 솔닥 https://apps.apple.com/kr/app/id1667730511 · 퀵링크 https://soldocfaq.oopy.io/quicklink · 캐시닥 https://apps.apple.com/kr/app/id1483471584 · 강남언니 https://www.gangnamunni.com/ · 앱 https://apps.apple.com/kr/app/id1035105027 · 여신티켓 https://www.yeoshin.co.kr · 앱 https://apps.apple.com/kr/app/id1228558605 · 바비톡 https://apps.apple.com/kr/app/id757934825 · 모두닥 https://apps.apple.com/kr/app/id1438086768 · akd https://akd.or.kr/dermatologist/local · 헬스경향 https://www.k-health.com/news/articleView.html?idxno=73610 · 네이버지도 공지 https://ads.naver.com/notice/13297 · https://smartplace.naver.com/introduction/booking/hospital · 예약 도움말 https://help.naver.com/service/5637/contents/24778 · 리뷰 https://help.naver.com/service/30026/contents/20499 · 카카오맵 https://kakaomap.tistory.com/346 · 414 · 358 · 케어챗 https://www.karechat.ai/inquiry-form · 커뮤니티 https://talkingsoda.com/entry/동네-병원-실시간-대기현황-확인하는-방법-굿닥-등-활용 · https://medic2023.com/오늘-병원-문-여는-곳/ · 연합뉴스 나만의닥터 https://www.yna.co.kr/view/AKR20230824178400530 · 캐즐 https://www.yna.co.kr/view/AKR20241127157600017 · 킵웰 https://www.yna.co.kr/view/AKR20230403099800017 · 케어나우 https://www.yna.co.kr/view/AKR20240717100900030 · 보험사 https://bizhankook.com/articles/28416.html · AIA https://www.g-enews.com/article/Finance/2026/04/202604171607545194e30fcb1ba8_1 · 복지부 286건 https://www.mohw.go.kr/board.es?act=view&bid=0027&list_no=371102&mid=a10503010100 · 페이백 https://www.yna.co.kr/view/AKR20261110064800004 · 가짜리뷰 https://www.yna.co.kr/view/AKR20260720065300051 · 공정위 https://ftc.go.kr/www/selectBbsNttView.do?bordCd=3&key=12&nttSn=47721

### 글로벌(실측)
- Zocdoc how-it-works https://www.zocdoc.com/about/how-it-works · verifiedreviews https://www.zocdoc.com/about/verifiedreviews/ · business https://www.zocdoc.com/business/ · pay-per-booking blog https://www.zocdoc.com/blog/facts/pay-per-booking-fees-explained/ · 앱 https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 · Trustpilot https://www.trustpilot.com/review/www.zocdoc.com · BBB complaints https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints · HN https://news.ycombinator.com/item?id=8545572 · LinkedIn Estabrook https://www.linkedin.com/posts/estabrook7849_...
- Doctolib corporate PDF https://media.doctolib.com/image/upload/mkg/file/doctolib_corporate_presentation_2025.pdf · slot hold https://doctolibpatient.zendesk.com/hc/fr/articles/360025316194 · 리뷰 없음 https://medium.com/doctolib/il-ny-aucun-avis-de-patient-sur-doctolib-df091adfb3e2 · 설문 https://doctolib.zendesk.com/hc/fr/articles/4404677615764 · 가격 https://info.doctolib.fr/tarifs · 모놀리스 https://medium.com/doctolib/breaking-a-monolith-security-challenges-of-migrating-a-big-app-to-multi-services-4944609df8b1 · Trustpilot https://fr.trustpilot.com/review/www.doctolib.fr · Eugenol https://forum.eugenol.com/sujets/431484-flambee-tarifs-doctolib · Reddit r/AskFrance https://www.reddit.com/r/AskFrance/comments/1lja70z/
- Healthgrades methodologies https://www.healthgrades.com/about/healthgrades-methodologies · patient-reviews https://www.healthgrades.com/about/patient-reviews · Elevated https://elevated.healthgrades.com/ · BuiltIn https://www.builtincolorado.com/articles/working-at-healthgrades-tech-culture · Trustpilot https://ca.trustpilot.com/review/healthgrades.com · ConsumerAffairs https://www.consumeraffairs.com/online/healthgrades.html · NYAG https://ag.ny.gov/press-release/2023/attorney-general-james-secures-100000-manhattan-doctor-who-manipulated-online · FTC transcript https://search.ftc.gov/system/files/ftc_gov/pdf/transcript-consumer-reviews-and-testimonials-rule-informal-hearing-feb-13-2024.pdf
- WebMD Care https://doctor.webmd.com/ · grades.com https://www.grades.com/review-sites/webmd/ · bestdoc 비교 https://bestdoc.com/blog/patients/zocdoc-vs-webmd-care/
- Practo https://www.practo.com/ · Ray plans https://www.practo.com/providers/clinics/ray/plans · Prime https://www.practo.com/providers/prime · Ray realtime https://medium.com/practo-engineering/building-realtime-interfaces-for-saas-12db15d90e17 · Trustpilot https://www.trustpilot.com/review/practo.com · swasthy https://swasthy.ai/blog/why-patients-dont-book-through-apps · Reddit r/india https://www.reddit.com/r/india/comments/1q10czm/
- Healthdirect https://about.healthdirect.gov.au/what-we-do/portfolio · NHSD about · triage statement https://www.healthdirect.gov.au/quality-and-safety-of-healthdirects-triage-service-statement · NHS service-search https://www.nhs.uk/service-search
- SkinVision https://skinvision.com/ · FirstDerm https://www.firstderm.com/ · ref Börve doi 10.1258/jtt.2012.120206

### 오픈소스(실측)
- hospitoFind https://github.com/MikkyPrestige/hospitoFind · talk2doc https://github.com/univerxe/talk2doc · ai-derm-assistant https://github.com/ashhal-kaleem/ai-derm-assistant · kir25/geocoding · blood-bank-finder-live · gazaAidSync https://github.com/barhouum7/gazaAidSync · GoldenHour https://github.com/SarmaHighOnCode/GoldenHour · Emergency_Path_Finder https://github.com/piyush-thefool-dev/Emergency_Path_Finder · geohealth https://github.com/Muhammadabrarrayhan2/geohealth · Mini-Project https://github.com/r1shabhsharma05/Mini-Project · panic-support https://github.com/hasan2733/panic-support-website · OpenUpSA/hospital-finder https://github.com/OpenUpSA/hospital-finder (issues #48·#45) · hospitalsghana https://github.com/buildafrica/hospitalsghana · react-leaflet-cluster #50 https://github.com/akursat/react-leaflet-cluster/issues/50 · fleetyards #6577 https://github.com/fleetyards/fleetyards/pull/6577 · Nominatim 사례 climate-epidemics #112 https://github.com/idm-oxford/climate-epidemics/issues/112 · #3877 https://github.com/osm-search/Nominatim/issues/3877 · discussion #3801 https://github.com/osm-search/Nominatim/discussions/3801 · #3505 https://github.com/osm-search/Nominatim/discussions/3505 · 포럼 https://community.openstreetmap.org/t/nominatim-api-blocked-on-mobile/134784
- 실측(본 에이전트): derm.yunyun.page HEAD CSP·/api/health cachedCount 1553 updatedAt 2026-12-24T23:28:11.132Z·/api/hospitals lat37.5665 lng126.978 radius3000 384ms count 25·all=true 1553건 163ms (2026-12-26)

*미확인 잔여 일괄: 굿닥·닥터나우 병원 과금 단가 일부·모든 서버/백엔드 스택 잔여·akd 연회비 금액·Google Play 평점 텍스트 일부·라이선스 미표기 OSS 5곳·Kaiser 파인더 리뷰 UI·NHS App·M3/EPARK 개별 리뷰 원문(403 차단)·Healthgrades/WebMD Trustpilot 원문(403)·Healthgrades/WebMD Featured 단가(on request)·굿닥 onlinebiz 세부·닥터나우 리뷰 저평가 요인 4~5위·모모 앱 존재 여부·FirstDerm 의사 네트워크 수수료·일본 M3 EPARK 리뷰 Top5 구체 사례(수집 실패).*

## 3.3 공통 갈아타기 계기 패턴(글로벌 교차, 근거 기반) — Track 설계 입력
1. 중개 수수료 구조 노출→직접 예약 회귀(Practo 마크업 1200 vs 800 50%·Zocdoc $540 surprise fee·Doctolib monopole 불만) — 가격 투명성 결여가 환자·공급자 동시 이탈 트리거.
2. 리뷰 신뢰 붕괴→교차 검증 채널 이동(Healthgrades 부정 리뷰 미게재→WebMD·Google·Yelp 수시간 내 게재 후 이탈·Practo 승인제→word of mouth·Doctolib 공개 리뷰 부재=구전 의존).
3. 예약 사후 대응 부재(취소·재조정·고객센터)→전화 채널 복귀(Doctolib appeler directement les cabinets·Practo 병원 수취 거부·Zocdoc 사무실 취소·재예약 강요).
4. 공급자 비용 인상→플랫폼 탈출(Doctolib 99→149€ 계약 해지·Zocdoc $3,600→건당 전환기 NYU Langone·ENT & Allergy 해지·Practo cheap labour).
5. 공공 무료 서비스 과잉 트리아지·게이트웨이 지체→민간/대면 이탈(Healthdirect 빨간 화면 ED 지시 $82·NHS GP gatekeeping→사립 전문의 referral letter 권고·FirstDerm US 40일 대기 타깃 마케팅·SkinVision 고위험 판정→대면 게이트웨이).

