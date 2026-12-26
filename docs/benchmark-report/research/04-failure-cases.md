# [연구 원료] 실패·정체 사례 조사 보고서 (Phase 2 카테고리4 기초 자료 / 원문 보존)

조사일: 2026-12-26 | 방법: GitHub API·저장소 원문, 공공기관 보도자료 원문, 뉴스 1차 보도, 프로젝트 공식 블로그/이슈 확인. 확인 불가 항목은 미확인 표기.

## 1) 오픈소스 병원찾기 프로젝트 — 아카이브·2년 이상 정체 사례
### 1-1. OpenUpSA/hospital-finder (남아공 "City Press Find a Hospital" 앱)
- 개요: 2014-10-02 생성, Node.js Express + MySQL + Google Geocoding API 기반 근처 병원 검색 웹앱 (홈페이지 hospitals.code4sa.org).
- 징후: GitHub API 기준 마지막 push 2015-10-05 (11년 정체), not archived, open issues 17건, stars 4.
- README 원문: 데이터는 보건부(DoH) 2011/2012 단일 조사 PDF 스크래핑, MySQL 로컬 설치·덤프 임포트 선행 조건, 배포는 Dokku(code4sa.org) 전제, Google Geocoding 브라우저 API 키가 hospitals.js에 하드코딩 — 데이터·인프라·외부 API 3중 의존.
- Issues 2014-10-17 UX 피드백 전부 미처리 open: #45 뒤로가기 안 됨, #44 지도 팝업 병원 오표시, #34 별점 의미 불명, #33 검색 반경 너무 넓음, #36 모바일 panning, #32 위치 미활성화 시 제네릭 에러(안내 없음), #12 길찾기 요청.
- 결정적 사망 신호: #48(2020-04-21, 댓글 0) 배포 실패 — Dokku 컨테이너가 node v0.10.48/npm 2.15.1에서 `util.promisify requires a true ES5 environment` throw, 컨테이너 기동 실패. 의존성 노후화로 서비스 복구 불가.
- 결과: 11년 방치, 이슈 17건 방치, 배포 환경 사망. 원인: 1회성 데이터+인력 없는 시민해커톤성 프로젝트, 외부 API(Google Geocoding)·레거시 스택 의존.

### 1-2. buildafrica/hospitalsghana (가나 병원 DB PWA) — 아카이브
- 징후: GitHub API archived: true, "archived by the owner on Nov 2, 2023. It is now read-only." 마지막 push 2023-07-08 (이마저 dependabot[bot] 보안 PR #57 병합이 마지막). stars 8 / forks 13, open issues 4.
- 원인: 저장소 README/이슈에 아카이브 사유 명시 없음 → 미확인. 활동 이력은 all-contributors bot·dependabot 봇 PR이 대부분(2019-10~2023-07), 사람 기여 중단 후 봇 유지보수만 남은 정체 패턴.
- 결과: read-only 아카이브, open issue 4건 frozen.

### 1-3. medy-io/hospital-finder (미국 PA 병원찾기) — 프로토타입 유기
- 징후: 생성 2019-06-23, 마지막 push 2019-08-12 (약 7.5년 정체), stars 1, open issues 0. README 전문이 "This project was bootstrapped with Create React App" 뿐 → 기획/유지보수 사유 미확인, 데모 홈페이지 crsmyz.github.io/pa-hospital-finder 잔존.
- 결과: 2개월 만에 개발 중단, 저장소 방치.

### 1-4. (참고) EliasAfara/The-Finder — Android 주변 병원·식당 찾기 앱, 아카이브(생성 2020-07-27, push 2021-01-28, stars 0). 아카이브 사유 미확인.

## 2) 서비스 종료된 국내 헬스케어 앱
### 2-1. 나만의닥터 — 비대면진료 종료 후 "병원 추천·정보검색·예약" 중심 전환 (규제 직격 사례)
- 원인: 정부 비대면진료 시범사업 지침상 초진 원칙 제외 + 재택 의약품 수령 불가로 이용 급감, 8월 말 계도기간 종료 후 법적 부담. 공동대표 선재원: "시범사업 지침에 따라 초진만 진료가 가능하고 약 배송이 되지 않는다. 서비스를 유지할 만큼 이용 건수가 나오지 않기 때문에 플랫폼 기능을 구현할 이유가 없다… (비대면진료를) 잠정 중단한다."
- 징후: 업계 이용 건수 2위 사업자가 진료서비스(2023-08-29까지) 종료. 같은 기사에서 업계 1위 닥터나우도 "서비스 축소나 사업 전환을 검토", 진료취소 대폭 발생 보고.
- 결과: 2023-08-30부 진료 종료, 대면진료 의료기관 추천·정보검색과 예약 중심 플랫폼으로 운영 전환(병원찾기·예약 플랫폼 자체는 유지). 이후 성과 미확인.
- 1차 출처: 연합뉴스 2023-08-24 https://www.yna.co.kr/view/AKR20230824178400530

### 2-2. 롯데헬스케어 '캐즐' — 출시 1년4개월 만 종료→법인 청산
- 원인: 적자 지속(금감원 전자공시: 영업손실 2022년 112억원·2023년 229억원, 매출 2023년 8억원), 롯데지주 700억 출자+500억 유상증자 추가에도 수익성 미개선. 롯데 측: "개인맞춤형 디지털 헬스케어 사업은 지속성장하기 어렵다고 판단".
- 징후: 2024-11-27 사용자 안내문 "12월 26일 캐즐 앱 서비스 종료"(고객센터 12-31까지), 잔여 포인트·쿠폰·마일리지 환급 없이 자동 소멸 공지. 건강검진 데이터·유전자검사·기업 건강검진 예약 기능 포함(검진 예약 12-23까지, 결과조회 12-24까지).
- 결과: 2024-12-24 임시주총 법인 청산 결의, 서비스 이달 31일 모두 종료, 2025 상반기 청산 마무리.

### 2-3. SK C&C '킵웰' — 9개월 만 종료(이용자 확장 실패)
- 원인: 업계 "삼성·애플 기본 건강관리 앱과 대체 앱이 많아 활성화 안 됨… 사설보험 연계·리워드 더 많은 앱들에 이용자 확장 어려움". MAU(모바일인덱스, 안드로이드): 2022-08 7,700명 → 2022-11 4만5,000명 → 2023-03 9,100명.
- 결과: 2023-04-03 종료 공지, 5-31 중단, 쿠폰·포인트 소멸, 개인정보 파기 안내.

### 2-4. KGC인삼공사 '케어나우' — 6년7개월 만 종료 (서비스 개편)
- 원인(공식): "정관장 매장·온라인몰·케어나우로 나뉜 멤버스 회원 관리를 정관장 멤버스 서비스로 통합하는 과정" — 서비스 개편 차원. 2018-01 출시(2022-10 리뉴얼) 후 2024-08-20 종료.

### 2-5. 보험사 헬스케어 앱 연쇄 종료(의료법 규제 공통 원인)
- 교보생명 '케어(Kare)': 2020-08 오픈, 2024 종료 공지(정식 12-31, 11-13부터 대부분 중단) — 통합앱으로 기능 이전, 대체 플랫폼 신규 구축 없음.
- 신한생명 '하우핏' 2021-03 론칭→2023-09 종료(2년6개월), 운영사 신한큐브온 적자로 요양 사업 전환·사명 변경(신한라이프케어).
- AIA생명 '바이탈리티' 한국만 종료(2026-01, 12개국 중 유일): AIA 관계자 "국내에서는 의료법 영향으로 건강데이터를 활용한 고도화된 서비스 구현이 쉽지 않다… 단순한 형태의 서비스에 머물 수밖에 없어 이용자 입장에서 매력도가 낮다", "병원 예약이나 상담 지원 등 비의료 중심 부가서비스는 가능하지만 진단·리스크 분석 등 핵심 영역은 제약이 크다". 보험사 기준 세 번째 철수 사례로 집계.

### 2-6. 에버메디(전국 병원검색·예약) — IE/Flash 종료로 예약 서비스 이용 중지(공식 공지)
- 병원검색·예약 서비스 사이트 공지: "IE 옛날 버전은 플래시 중단과 2022-06-15 서비스 종료 문제로 에버메디 예약 서비스 이용 중지… 최신 웹브라우저(크롬, 엣지, 웨일)로 이용 바랍니다." → 레거시(IE/Flash) 의존이 서비스 장애·중단으로 직결된 사례.
- (참고 대조) 굿닥은 카카오톡 예약하기 병원 카테고리 협력사 참여(2025-12-04)로 채널 확장 — https://zdnet.co.kr/view?no=20251204134458

## 3) Leaflet.markercluster 유지보수 정체
- 마지막 릴리즈: v1.5.3 / v1.5.4 2021-10-18 (CHANGELOG; npm 최신 stable 1.5.3, "For Leaflet 1.0–1.8, use 1.5.3"). 이후 GitHub releases: v2.0.0-beta.1 2026-11-04("The first beta of 2.0 and the first release since 2021"), beta.2 2026-11-13, v2.0.0 정식 2026-11-25("The first release since 2021"). → 약 5년(2021-10→2026-11) 릴리즈 공백.
- 이슈 수: 정체기 말 GitHub 이슈 페이지 Open 133건(2026-10-03 집계) → v2.0.0 베타·정식 전후 117건 closed(2026-11-01 이후), 현재 open 18건(2026-12-26 GitHub API type:issue 기준, open PR 0). v2.0.0 노트: "over 30 bugs are fixed", 이슈 #774~#1131 대량 참조.
- 원인: ① CHANGELOG 1.5.4 항 "(part of repo mgmt responsibilities transferred to @ykzeng)" — 관리 이관 후 공백. ② 플러그인이 Leaflet 내부(private) API에 의존해 Leaflet 2 호환 재작성이 필요(공개 API 전환 명시). ③ 사용자 대기 증거: issue #1115 "Compatibility with 2.0"(2025-04-22, 반응 +22) "When leaflet 2.0 comes out, are there plans to update this module?" → mourner가 v2.0.0 출시일 2026-11-25 close.
- 결과(생태계 타격): React 래퍼 react-leaflet-cluster #50(2026-11-13, mourner 직접 "I maintain Leaflet and Leaflet.markercluster… It would be great if react-leaflet-cluster could support both") 미지원; fleetyards dependabot PR #6577 maintainer 댓글(2026-12-04) "markercluster 2.0 ships types that only type-check against Leaflet 2, which is still in beta. Staying on 1.5.3 until Leaflet 2 is stable" — 프로덕션 서비스가 5년 묵은 1.5.3에 lock-in; 1.5.3은 Leaflet 2 미탑재(#1127 본문 비교표). v2.0.0은 ESM 전환·global 제거·CSS 의존 제거 등 breaking change로 이전 서비스 전환 비용 큼.

## 4) OSM/Nominatim 정책 위반 차단 사례
- 정책(1차): OSM 운영재단 Nominatim Usage Policy — Unacceptable Use: "Auto-complete search… Systematic queries(reverse queries in a grid, complete lists of postcodes/towns, downloading all POIs)… Scraping of details… Reselling… will get you banned." Bulk geocoding discouraged; public API를 no-code/low-code/vibe-coding 플랫폼에 내장 금지. 출처: https://operations.osmfoundation.org/policies/nominatim/
- 차단 메커니즘(운영진 블로그): pnorman diary(2022-03-13): "The most common cause of being blocked is bulk geocoding exceeding 1 request per second. Going over this will trigger automatic IP blocks. These are automatically lifted after several hours." 출처: https://www.openstreetmap.org/user/pnorman/diary/398773
- 사례 A — 앱 전체 장애: idm-oxford/climate-epidemics #112(2026-12-22): 앱(geopy, user_agent="climepi")이 2026-12-22 HTTP 403 "Access blocked — you have violated the usage policy"; 결과 "Place search failures stall the app and are reported as 'Place not found'" — 위치기반 앱 검색 기능 정지.
- 사례 B — IP 차단 재확인 요청: osm-search/Nominatim #3877(2025-11-12) "IP appears to be blocked — request for clarification on usage policy violation" → maintainer: "Blocking and unblock is automatic. Please wait 24 hours… need SLAs… better served by a commercial provider."
- 사례 C — 앱 사용자 합산 제한: Discussion #3801(2025-07-30) 403 → lonvia(2025-07-31): "the 1 request/s limit is for the sum of requests made by the users of your application/website… likely that you have hit that limit and need to… use a different geocoding solution."
- 사례 D — WordPress 플러그인 백엔드: Discussion #3505(2024-08-08): 플러그인 과다 요청→Nominatim이 IP 차단→Varnish 503.
- 사례 E — 모바일 Webview collateral damage: OSM 포럼(2025-08-25/26) lonvia: "The current block should only hit Android webview… I'm sorry if your app is collateral damage but our usage policy is very clear about the requirement to send a custom referrer or user agent… If you send queries in any kind of automatic or scripted fashion… you will hit the limits pretty quickly."
- 결과 공통: 403 "Access blocked" 페이지(사용자 안내: custom Referer/UA 확인, bulk 금지, "block usually goes away after some hours"), 과다 요청 시 429; IP 단위 차단이라 NAT/오피스·호스팅 공유 IP 전체 영향, 차단 중 재시도는 연장, 자동 해제 수시간~24h. 가이드: overpass.ch https://overpass.ch/guides/nominatim-access-blocked , 블로그 https://spatialworkflow.io/geocode-with-nominatim-python (2026-10-01: default library UA `python-requests/2.x` blocked).

## 5) 의료법 제56조 위반 병원 광고·알선 적발 사례(공식 보도자료)
### 5-1. 보건복지부 — 치료경험담 등 불법의료광고 286건 적발(2022-04-18)
- 적발: 2022-02-03~04-01 의료광고 모니터링 415건 중 위법 소지 286건 지자체 조치 요청. 의료법 제56조제1항(의료광고 주체를 의료인·의료기관의 장·개설자로 한정 → 비의료인 의료광고 위반) 및 제56조제2항제2호(치료경험담 광고 금지: 협찬·비용지원 등 대가 수수 후기). "메일 등 별도 연락을 통해 의료기관 정보공유 및 소개하는 경우 불법 소개·알선 정황". 매체별 블로그 239건(83.6%) 최다.
- 처벌(보도자료 명시): 환자 유인·알선 3년 이하 징역 또는 3,000만원 이하 벌금 및 의료인 자격정지 2개월; 거짓·과장 광고 등 1년 이하 징역 또는 1,000만원 이하 벌금 및 업무정지 1~2개월; 시정명령·행정처분·형사고발 조치 요청.

### 5-2. 강남권 환자 알선 '진료비 페이백' 브로커 58명 송치(서울경찰청, 2026-11-10 발표)
- 적발: 브로커 2명이 병원 홍보·마케팅 업체를 차려 강남권 병의원 13곳과 형식적 계약, 환자 802명 알선 대가로 진료비 20~30% 페이백 약 17억원 수수(모집책 37명에 10~15% 재분배). 보험설계사·병원 코디네이터 출신 모집책 동원.
- 결과: 2026-10-30 58명 불구속 송치(브로커 2·모집책 37·병원 관계자 19, 병원장 9명 포함; 의사 9명); 연루 병원 성형외과 3·일반병원 3·부인과 2 등 13곳, 일부 폐업 확인; 최대 병원 환자 200여명·수수료 5.3억; 사무장병원·보험사기 수사 확대. 경찰: "과도한 환자 유치 경쟁 과열… 불법 수수료 충당 과잉진료·보험사기로 이어져 보험료 인상 유발".

### 5-3. 병원 가짜 리뷰 대행 조직 검거(부산경찰청, 2026-07-20)
- 적발: 광고주(병원·식당 등 707개 업체, 병원 34.5%로 최다) → 대행사 → 실행사(구속 송치) → 개발사(IP 변조·매크로) 4단 분업. 2020-10-30~2026-01-20 도용 계정으로 허위 긍정 후기 2만8,886건, 수익 19억원(추징보전 17억8,500만원). 리뷰어 건당 700~800원, 월 1,000만원 낸 광고주도 병원. 플랫폼은 도용 계정 보호조치·허위 후기 비공개 처리.
- 결과: 실행사 대표 구속 송치 등 24명 검거(불구속 23명), 광고주 추가 수사.

### 5-4. 공정위 — 성형외과 '뒷광고' 시정명령(2026-07-12, 표시광고법)
- 적발: 뷰성형외과·에이비성형외과의원·디에이성형외과(강남·서초)가 홍보모델(소비자)에게 수술비 할인 등 대가를 지급하고 성형 수술 후기를 의료미용 앱·인터넷 카페·병원 홈페이지에 작성하게 하면서 경제적 이해관계를 누락(표시·광고의 공정화에 관한 법률 제3조제1항제2호 기만적 광고). 2018년부터 2026-05 말까지 지속(한겨레: 7년간). 카카오톡으로 글자수 지정·전후 사진 관리 정황.
- 결과: 시정명령(향후금지명령 등) 부과, 뷰성형외과는 공표명령(홈페이지 전체화면 6분의1 크기 6일간 제재사실 공개).

## 6) Google Maps API 유료화로 타격받은 서비스 사례
- 정책 변화(1차): 2018-05-02 Google Maps Platform 발표 — Standard·Premium 통합 pay-as-you-go 단일 과금, 첫 $200/월 무료, 2018-06-11부터 유효 API 키 + GCP 결제(billing) 계정 필수, 키 없으면 워터마크·저해상도 지도·API 오류. 7-16 기존 무료키 사용자 신규 과금 적용. 출처: https://developers.googleblog.com/introducing-google-maps-platform
- 가격 충격: 동적 지도 1,000회당 $0.50→$7(1,400%), Places 자동완성 $0.50→$17(34,000%), 지오코딩 $0.50→$5(1,000%) — storelocatorwidgets 비교 https://www.storelocatorwidgets.com/blogpost/20460/ ; 무료 지도 25,000/day→$200 credit/month TSH.io https://tsh.io/blog/time-of-transition-what-are-the-google-maps-api-alternatives
### 6-1. NUKEMAP — 요금 10배 폭등→Mapbox+Leaflet→Protomaps 자체호스팅
- 징후: 2016 유료화 후 월 최대 ~$200(기관 부담) → 2018 재편 후 월 $1,800(연 $20,000+, 메인 호스팅 비용의 수배). Google 비영리 프로그램은 교육기관(소속 대학) 제외되어 지원 불가. Wellerstein 트윗(2018-10-24): "200K map loads/month에 Google이 >$1,000/월 청구… 광고를 달아도 지속 불가".
- 결과: Mapbox + Leaflet 전환(great circle 플러그인 직접 작성), "Mapbox 지원은 모든 면에서 Google의 정반대". 이후 Mapbox 고사용 시기(우크라이나 침공期) 고가·재할인 재신청 요구·리뷰 작성 요구 불호 → 2023 Protomaps(OSM 기반, 자체호스팅) 이전(Wikipedia NUKEMAP), 2026-02-10 roadmap: Cloudflare 호스팅 Protomaps "much cheaper than Google Maps, Mapbox, whatever".
### 6-2. In Der Apotheke(독일 약국 찾기) — 유지비 $5,000/월 폭등→대체재 비교·전환
- 징후(자사 블로그): 종전 무료 범위 월 75만 API calls → 월 2.8만 calls로 축소(1/30), 초과분 1,000 calls당 $0.50→$7(14배). Google에서 "heavy user" 메일 통보 후 협의 결과 서비스 유지 비용 $5,000/월로 다른 모든 유지비 초과.
- 결과: 필요 기능만 고려해 Mapbox·MapTiler·TomTom 비교, 실측 비교(15,000 방문당 Google $80 vs Mapbox/MapTiler 약 $9) 후 전환 검토, "앞으로 Google 서비스에서 떠날 것".
### 6-3. 국내 타격 사례
- 다이닝코드(맛집 검색 스타트업) 구글 지도 API → 네이버지도로 전환(2018-06 기준, 전자신문). 승차공유(우버 등) "비용 부담 늘었지만 고객 전가 불가… 요금 반영 않는 방안 마련". 이베이·스타벅스 국내는 카카오맵 사용(무료 월 웹·모바일 각 30만건, 구글 정태지도 무료 월 10만건 대비 최대 90배). 출처: 전자신문 https://m.etnews.com/20180611000332
- storelocatorwidgets: 영향받는 고객 위해 Mapbox 통합(자사 블로그 위 URL). IT조선: 삼성전자·LG전자 등 글로벌 대기업 "구글맵 대체재 없어 사실상 비용 증가 우려", 2011년 1차 유료화(10월까지 유예 후 셧다운 통보) 언급 https://it.chosun.com/news/articleView.html?idxno=2018051885056 . ZDNet Korea: 키리스 무료 사용 국내 기업 다수에 비상, 워터마크·저해상도 제공 https://zdnet.co.kr/view?no=20180608124750
- 미확인: The Verge 2018-07-17 developer-impact 기사(URL 404 접근 불가) — 수치 인용은 TSH.io/storelocatorwidgets 원문으로 대체.

## 종합 시사점
1. 데이터 1회성 + 외부 API·레거시 의존은 서비스 사망 경로(OpenUpSA 2011/12 조사+Google Geocoding 키 하드코딩+node 0.10 배포 실패; 에버메디 IE/Flash). 데이터 갱신 파이프라인·API 키 관리·스택 현대화를 설계 시점에 확보해야 함.
2. 공유 자원 정책 위반은 IP 단위 자동 차단으로 앱 검색 기능 전체 장애(Nominatim 403→"Place not found" stall; 1 req/s는 앱 사용자 합산). 폴백 지오코더·캐싱·UA 식별이 UX 연속성의 필수 장치.
3. 플랫폼 의존성 lock-in은 정체를 서비스 리스크로 전이(Leaflet.markercluster 5년 공백 동안 프로덕션은 1.5.3 잔류, breaking-change v2 전환 비용; react-leaflet-cluster 미지원).
4. 의료 규제(의료법 제56조 광고·알선, 비대면 초진 제한)는 병원찾기·예약 플랫폼의 기능 범위를 직접 제약 — 나만의닥터 진료 종료·AIA 바이탈리티 한국만 종료는 "비의료 부가서비스만 가능" 한계의 실증 사례. 리뷰·후기 기반 랭킹 UI는 적발(공정위·복지부·경찰)의 직접 표적이 되므로 대가성·알선성이 의심되는 게시물의 노출 제어 필요.
5. 지도 API 과금 정책 변경은 비용 폭등→전환 강제(NUKEMAP $200→$1,800/월, In Der Apotheke $5,000/월) — 멀티벤더·오픈소스 타일(Protomaps/OSM) 자체호스팅이 장기 유지비 안정성 면에서 유효.
