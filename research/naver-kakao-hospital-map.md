# [경쟁 서비스 조사] 네이버지도 병원검색 vs 카카오맵 병원검색
**조사 일시: 2026-12-26 기준 | 조사자: 시니어 프로덕트 리서처 (서브에이전트)**
- 1차 출처(공식 사이트/공식 블로그/공식 앱스토어 등록정보/공식 보도자료)를 우선 확인해 URL을 기록. 확인 불가 항목은 **미확인** 표기.
- 추상 형용사(편리하다/좋다 등) 없이 기능·수치·메커니즘 중심으로 서술.

---

# 1. 네이버지도 병원검색 (map.naver.com / Naver Map 앱)

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 1차 출처 URL |
|---|---|---|
| 위치 기반 병원 검색 | 검색창 통합검색(장소·버스·지하철·주소) | https://play.google.com/store/apps/details?id=com.nhn.android.nmap&hl=ko (앱 정보) |
| 진료과목·진료 분야 검색 | ‘지역명+진료과목’ 검색 시 진료 분야 필터 노출. 2026-11-12부터 증상·질병·시술·검진명 검색 확대(사업주 키워드 등록 한도 10→30개), ‘다빈도 진료 질병’이 병원 상세에 자동 노출 | https://help.naver.com/service/30026/contents/25698?lang=ko , https://m.smartplace.naver.com/notices/1162 |
| 실시간 진료중 필터 | 검색 결과 상단 [진료중] 필터 버튼 활성화 시 현재 시각 기준 진료 중 의료기관만 표기(커뮤니티 가이드 기준) | https://medic2023.com/오늘-병원-문-여는-곳/ (블로그) |
| 진료시간 필터 | 동물병원 업종에 ▲24시간 진료 ▲주말 진료 ▲공휴일 진료 필터 도입(2025-12-11부터 네이버앱/웹/지도앱). 사람 병원 업종 적용 여부는 미확인 | https://navercorp.com/media/pressReleasesDetail?seq=33624 |
| 예약 검색 | 네이버 예약 가능 플레이스만 필터링해 노출. 지도앱 v6.0 이상, 검색창 내 예약 아이콘으로 구분. 예약 불가 업체는 정확한 업체명 검색에도 미노출 | https://help.naver.com/service/5637/contents/24778?lang=ko&osType=COMMONOS |
| 실시간 예약 필터(식당·동물병원) | 날짜·시간 선택 시 진료 가능 병원 목록+예약 슬롯 노출, 병원 간 예약 가능 시간 1:N 비교 | https://navercorp.com/media/pressReleasesDetail?seq=33624 |
| 네이버 예약(병의원) | 환자가 네이버 앱에서 직접 예약/변경/취소. 전국 약 1만여 개 병의원 사용 중(공식 소개 페이지). 병의원형: 진료 단위 5분·10·15·30·45·60분 선택, 상품별 당일 예약 여부, 1인당 예약 횟수 제한, 예약 오픈 설정, 진료자 정보 입력, 보호자 대리예약, 휴진 긴급 공지 팝업 | https://smartplace.naver.com/introduction/booking/hospital , https://m.smartplace.naver.com/notices/960 , https://help.naver.com/service/30026/contents/20696 |
| 예약 리마인드 알림 | 방문 당일 3시간 전 또는 방문 전일 오전 9시 네이버 앱 푸시 알림(병원 설정), 환자 직접 취소로 부도율 감소 | https://smartplace.naver.com/introduction/booking/hospital |
| EMR 연동 예약 관리 | 공식 파트너 EMR(케어랩스·오스템·닥프렌즈·덴트웹·한메디·티엔에이치·비엑스엠·세나클소프트·네오소프트뱅크·전능아이티·위버케어·성민네트웍스·나스카랩 13개사)과 실시간 연동, EMR 안에서 통합 관리 | https://smartplace.naver.com/introduction/booking/hospital |
| 전화 연결 | 상세 페이지 전화 버튼(복사 기능). 스마트콜(AR 상담/예약 전화) 병용 시 전화 응대 감소 안내 | https://smartplace.naver.com/introduction/booking/hospital , https://blog.naver.com/n_bookingmt01/222364850124 |
| 톡톡(병원 상담) | 플레이스 톡톡 채팅. 응답률=최근 7일 24시간 내 첫 답장 비율, 상담 7건 이상일 때만 환자 노출, 매일 오전 4시 집계, 10일 미관리 계정 자동 중단, 단체 메시지 월 1회 | https://help.naver.com/service/11830/contents/6966 , https://help.naver.com/service/11830/contents/6318 |
| 방문자 리뷰 | 영수증·결제내역·네이버 예약·주문으로 방문 인증 후 작성. 리뷰 구조: 예약 후/없이 이용 + 대기 시간(바로 입장/10분 이내/30분 이내 등) 선택, 방문일, N번째 방문인증, 수단(결제내역/영수증), 반응 남기기, 팔로우 | https://help.naver.com/service/30026/contents/20499?lang=ko , 사례: https://m.place.naver.com/hospital/1180215267/review/visitor |
| 리뷰 통계(사업주) | 리뷰 수·작성자 성별·연령 제공. 리뷰 내용 분석은 병원 업종 미제공. 플레이스 리포트: 조회 수·예약 신청 수·리뷰 등록 수·스마트콜 통화 수 | https://ojick.com/ko/naver-marketing/naver-place-manager-guide/ (2차, 공식 도움말 인용) |
| 병원 정보 출처 | 진료과목·전문의 수·특수진료장비·우수기관 평가정보=건강보험심사평가원(HIRA) 제공, 영업일 5일 업데이트 기간 후 자동 반영. 전문의 정보 노출 ON/OFF만 사업주 설정 가능 | https://ads.naver.com/notice/13297 , https://chapterdoc.com/articles/hospital-smartplace/ (2차) |
| 질병명 정보 탭 | 심평원 진료 상위 5개 질병명+건보공단 국가검진항목 기본, 총 10개까지 공공데이터 목록에서 선택 등록(자유 입력 불가) | https://hospitalplace.kr/병원-플레이스에-붙는-건강보험심사평 (2차, 고객센터 인용) |
| 길찾기 | 상세 페이지 길찾기 버튼, 대중교통/내비게이션/거리뷰 | https://play.google.com/store/apps/details?id=com.nhn.android.nmap&hl=ko |
| 가격 표시 | 플레이스 정보 항목에 가격 칸 존재(사업주 등록, 비급여 가격 표기 일치 권고). 병의원 예약 상품 등록 메뉴에 ‘예약상품 등록/일정·휴무·가격 설정’ 카테고리 존재. 단, 일반 진료비(급여) 표시 여부·범위는 미확인 | https://help.naver.com/service/30026/category/5908?lang=ko , https://firstseen.co.kr/insights/naver-place-ranking-factors-clinics-2026 (2차) |
| 원격진료 | 2022-02 코로나19 전화상담/비대면진료 병의원 검색+‘전화상담’ 원클릭 연결(HIRA·복지부 API 연동, 매일 업데이트). 현재(2026) 비대면진료 병원 검색 필터 지속 여부 미확인 | https://www.navercorp.com/media/pressReleasesDetail?seq=30709 |
| 공공데이터 연계 | 간호·간병통합서비스 병원 검색(운영 병상수 세부 정보 추가), 2026-10-12 건보공단 연계 | https://www.fnnews.com/news/202610121049251854 (연합뉴스) |
| 별점 | 네이버 도움말상 별점 수집 업종(음식점·쇼핑·숙박 등)에 병원·의료 업종 제외, 병원 방문자 리뷰는 글·사진 위주(2026-11-28 기준). 단 일부 병원 플레이스에 별점 표시 사례 관찰(삼성서울병원 4.36) — 상충, 재확인 필요 | https://help.naver.com/service/30026/contents/20497?lang=ko , https://m.place.naver.com/place/11554044 |

## (2) UX/인터랙션 흐름과 IA

**앱 메인 IA(하단 탭, v6.0 2025-11-10 개편)**
- 공식 보도자료: ▲발견 ▲예약 ▲대중교통 ▲내비게이션 ▲저장 5개 탭, BI 3D 리브랜딩. MAU 3,000만 돌파, MZ세대 이용자 62%
  - https://navercorp.com/media/pressReleasesDetail?seq=33531
- 지도 고객센터(2026-11-03 이미지 기준): 발견·예약·이동·저장·MY 탭, 탭 위로 올리면 전체 기능 노출/아래로 내리면 최소 모드, 우상단 길찾기 버튼, 시작 홈 탭 설정(이동 탭)
  - https://help.naver.com/service/5637/contents/20776?lang=ko&osType=MOBILE
- MY: 상단 프로필(검색창 우측) — 내 예약·리뷰·기록 통합. MY>예약에서 예약·승차권·항공권·호텔 내역 확인, 방문 예약 건 리뷰 작성
  - https://help.naver.com/service/5637/contents/24781?lang=ko&osType=COMMONOS
- 예약 탭: 예약홈(현위치/지도 주변 예약 업체+전국 인기 장소), 레저·티켓 홈, 체험·클래스 홈, 예약검색(날짜·시간·인원 필터, 결제방식/혜택/음식종류/반려동물동반/분위기/기타시설 필터, 인기순/거리순 정렬, ‘예약 인기 급상승’), 다국어(영·중·일) 지원
  - https://help.naver.com/service/5637/contents/24772?lang=ko&osType=COMMONOS , https://navercorp.com/media/pressReleasesDetail?seq=33531 , https://it.donga.com/107913/

**병원 검색→상세→예약 흐름(사용자 사이드, 블로그 가이드 사례)**
1. 검색창에 ‘병원’/진료과목 입력 → 진료과목 선택(내과·소아과·치과·안과·이비인후과·한의원·성형외과·피부과·산부인과 등) 
2. ‘예약’ 탭 선택(예약 가능 병원만) → 지도 이동 후 ‘현 지도에서 검색’
3. 병원 선택 → 상세 페이지 ‘예약’ 버튼 → 날짜/시간 탭 → 달력 날짜 선택 → 진료 시간 선택 → 적용 → 예약 정보 확인 → 예약하기 완료(네이버예약 홈에서 확인)
   - 출처(블로그 후기, 2023-11): https://onwonderfultoday.blogspot.com/2023/11/clinicappointment.html
- 2026-06 검색 화면 개편: 병원 포함 업종에 예약·전화·문의 버튼 한 줄 정리, 예약 버튼 색 강조
  - https://m.smartplace.naver.com/notices/1040 (2차 인용: https://firstseen.co.kr/insights/naver-place-ranking-factors-clinics-2026)
- 플레이스 상세 홈탭/예약탭 내 실시간 예약 필터 활용(동물병원 사례, 식당에도 적용)
  - https://navercorp.com/media/pressReleasesDetail?seq=33624

## (3) 기술스택 추정
- **SDK(1차 출처, GitHub)**: 네이버 지도 iOS SDK 데모 Swift(`ios-map-sdk`), Android SDK 데모 Java(`android-map-sdk`), Maps JavaScript API v3 HTML/JS(`maps.js.ncp`), WebView bridge SDK. → 앱 클라이언트는 Swift(iOS)/Java(Android), 웹 지도 JS 기반 추정
  - https://github.com/navermaps
- 음성: Clova 음성명령 내비게이션(앱 권한 안내·주요기능), AI/공간지능 기술력 언급(보도자료)
  - https://play.google.com/store/apps/details?id=com.nhn.android.nmap&hl=ko , https://navercorp.com/media/pressReleasesDetail?seq=33531
- **서버/백엔드 스택: 미확인**(공식 채용공고·기술블로그 개별 확인 미실시 — 웹검색 도구 제한)

## (4) 가격/비즈니스모델
- **사용자 무료**(앱 무료, 광고 포함 표기)
  - https://play.google.com/store/apps/details?id=com.nhn.android.nmap&hl=ko
- **병원 과금**: 네이버 예약만 사용하면 별도 수수료 없음(무료). Npay 결제 연동 시 결제 금액 정산 때 Npay 수수료 부과(예약/주문 Npay 정산·수수료 안내). 프로그램 상품은 이용 완료 시 결제 금액의 4%(건별, 부가세 별도) 판매수수료(프로그램 한정)
  - https://help.naver.com/service/11712/bookmark/7625 , https://help.naver.com/service/30026/contents/20749?lang=ko , https://help.naver.com/service/11712/contents/24230?lang=ko
- 톡톡 무료(광고 상품 별도 과금 가능)
  - https://help.naver.com/service/11830/contents/3617
- **광고**: 네이버애즈 플레이스광고(병의원 업종 검색 결과 전문의 정보 노출 2022-12-08 적용 — 광고 상품 존재 증거), 지도 광고 카테고리 존재
  - https://ads.naver.com/notice/13297 , https://help.naver.com/service/5637/category/3614?lang=ko
- 리뷰 보상·할인 연계는 의료법 제27조 제3항(금품 제공 환자 유인 금지, 위반 3년 이하 징역/3천만 원 이하 벌금) 제약
  - https://www.law.go.kr/법령/의료법 (2차 정리: firstseen.co.kr)
- 2026-11-24~12-23 예약 할인 쿠폰 이벤트 ‘예약N예약’(네이버 전액 부담)에서 병·의원 예약 제외
  - https://m.smartplace.naver.com/notices/1166

## (5) 앱스토어 리뷰·커뮤니티 반복 칭찬/불만
**등록정보(1차)**
- Google Play: 4.7★, 리뷰 29.7만 개, 5,000만+ 다운로드, 지도/내비 #1, 업데이트 2026-12-24 — https://play.google.com/store/apps/details?id=com.nhn.android.nmap&hl=ko
- App Store(iTunes API): 평점 4.17(131,628 평가), 무료 — https://apps.apple.com/kr/app/id311867728 (페이지 내 ‘평가 및 리뷰’ 4.2·13만 개)

**칭찬 포인트(반복)**
1. 통합검색·대중교통·내비게이션 기본 기능 견고함 — 리뷰 “길찾는 지도앱으론 네이버가 최고”(Chloe1120, 2018-02-09) https://apps.apple.com/kr/app/id311867728?see-all=reviews
2. 업데이트 노력·개발자 답변 대응(리뷰 다수에 공식 답변) — 동일 페이지
3. 저장·예약 통합으로 ‘발견→예약→이동’ 원스톱(앱 설명 강조) — https://play.google.com/store/apps/details?id=com.nhn.android.nmap&hl=ko

**최악의 불만 Top 5(반복 클레임, 수치/메커니즘)**
1. **실시간 도착/운영 정보 오차**: “2-3분 남았다해서 기다리면 이미 떠나 다음 버스 시간으로 바뀜”(gustjd015 2022-04-30, 개발자 답변 오차 인정·개선 약속); 지역별 버스 시간 미반영(충남 아산 사례, 시간돌려내라 10-17) — https://apps.apple.com/kr/app/id311867728?see-all=reviews
2. **UI/탭 개편 반복 불만**: v6.0 “네비게이션 탭이랑 대중교통 탭을 섞는 바보가 어디있나요… 타사 앱에서 스파이 데려오신건가요?”(다로 11-02); 광고·알림 과잉 “하단 2026 미쉐린가이드·좌하단 광고·우상단 알림점 정신사납게”(ㅑ라지ㅣㄹ 3-10, 개발자 답변 ‘광고 적절한 수준 노출 검토’) — 동일 페이지
3. **위치표시 오류**: “버스 정거장 반대편에 위치표시… 버스 2번 놓침”(솜아 2026-07-02, Play, 유용 53명) — https://play.google.com/store/apps/details?id=com.nhn.android.nmap&hl=ko
4. **검색 UX 회귀**(2018 사례) 관련도순/지도중심순 2개 옵션, 항목 클릭 시 과확대 — Chloe1120 2018-02-09 — App Store reviews URL 동일
5. **병원 정보 실시간성 부족(커뮤니티)**: “지도 앱 정보는 병원 사정(점심시간·임시 휴진) 실시간 반영이 늦어 출발 직전 전화 확인 필수”, “정보는 어제까지 병원 운영 현황 기준이 많음” — https://medic2023.com/오늘-병원-문-여는-곳/ , https://joen3t.tistory.com/entry/일요일에-문-여는-병원-쉽게-찾는-방법-3단계
- 리뷰 조작 신뢰 이슈(국감 지적 직후 공지): 플레이스 리뷰 권리침해 신고 2023~2025-8월 12.2만 건 중 9.18만 건(약 75%) 삭제(국회의원실 자료 인용 보도) — https://www.newsis.com/view/NISX20250908_0003319149 ; 허위 후기 대량 유통 사건(부산, 707개 업체 2만8,886건, 광고주 19억 원, 업자 구속 송치) — https://biz.sbs.co.kr/amp/article/20000323339

## (6) 사용자가 대안으로 갈아타는 계기(스위치 트리거)
1. **광고/알림 UI 과잉 → 카카오맵 이동**: “애용해왔던 네이버지도를 떠나 카카오맵으로 이동하기 전 마지막 정…”(App Store 리뷰 ㅑ라지ㅣㄹ) — https://apps.apple.com/kr/app/id311867728?see-all=reviews
2. **탭 개편·UX 회귀 시 이탈**: “앱이 업데이트될 때까지 다른 앱으로 잠시 갈아타야겠네요”(Chloe1120), v6.0 탭 개편 불만(다로) — 동일 페이지
3. **운영시간/진료중 정보 오차로 헛걸음 방지 필요 → E-Gen·굿닥·똑닥 병행**: “시스템상 진료중으로 떠 있어도 접수 마감으로 진료 불가, 출발 전 전화 확인 필수… E-Gen이나 지도 앱 통해 약국도 함께 확인” — https://medic2023.com/오늘-병원-문-여는-곳/ , https://fafatree.com/오늘-병원-진료하는-곳-여기서-찾으세요/
4. **실시간 대기인원 부재 → 굿닥/똑닥**: “지도 앱은 병원 탐색에 용이하나 대기시간 정보는 굿닥·똑닥이 가장 구체적… 앱 연동 병원만 표시” — https://talkingsoda.com/entry/동네-병원-실시간-대기현황-확인하는-방법-굿닥-등-활용
5. **예약 연동 병원 한정**: 예약검색은 네이버 예약 가능 업체만 노출(예약 불가 병원 검색 결과 미노출) — https://help.naver.com/service/5637/contents/24778 — 자체 예약 시스템·톡톡·전화로 분기
6. **비대면진료 예약 니즈**: 솔닥 퀵예약링크를 네이버지도(스마트플레이스) 예약 버튼에 URL로 연결해 앱 설치 없이 비대면진료 예약 유도(3rd party 메커니즘) — https://soldocfaq.oopy.io/quicklink

---

# 2. 카카오맵 병원 (map.kakao.com / Kakao Map 앱)

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 1차 출처 URL |
|---|---|---|
| 위치 기반 병원 검색 | 통합검색(버스번호·정류장·장소), ‘이 지역 재검색’ | https://play.google.com/store/apps/details?id=net.daum.android.map&hl=ko (앱 정보) |
| 검색 필터(병원 포함) | 검색 결과 우상단 필터 버튼, 병원도 필터 가능, [영업중] 버튼으로 현재 문 연 곳 확인(2021-08-26 도입) | https://kakaomap.tistory.com/346 |
| 검색 개편(앱 6.0.0+, 2025-01-23) | 듀얼뷰(목록+지도 동시), 목록에서 병원 운영정보 1:N 비교, 마커 위 운영시간 표시, 퀵필터, 숙소 예약 필터 | https://kakaomap.tistory.com/414 |
| 영업시간 관리 정밀도 | 조기영업마감 체크 시 카카오맵에 ‘조기영업마감’ 표시, 임시 영업시간·날짜 지정 휴무·공휴일 영업/휴무 입력(사업주) | https://kakaobusiness.gitbook.io/main/channel/run/mystore.md |
| 가격 표시 | 매장관리 가격정보: 상품명·가격 필수(개수 제한 없음), 추천 상품 최대 2개 강조 노출, 변동가격 체크 가능. 병원 비급여 상품 가격 등록 구조 존재(의료법상 할인 문구 주의) | https://kakaobusiness.gitbook.io/main/channel/run/mystore.md |
| 예약(카카오톡 예약하기 연동) | 카카오맵 검색리스트+장소 상세 내 카카오톡 예약하기 버튼·상품 노출. 예약 가능 장소에 ‘예약’ 태그. 검색창 ‘카카오톡 예약하기’ 검색 시 예약 가능 장소만 필터. 맵 안 결제(카카오 계정 연동 가입), 쿠폰·혜택 필터. 지도 위 예약 장소 표시 off 설정 | https://kakaobusiness.gitbook.io/main/tool/booking.md , https://kakaomap.tistory.com/370 |
| 병원 예약 버튼 조건 | 카카오맵 병원 예약 버튼=카카오톡 예약하기 입점(PC 파트너센터, 병원 업종 모바일 입점 불가). 숙박·레저/티켓·병원 업종 모바일 파트너센터 입점 불가 공지 | https://pf.kakao.com/_BLImxj/110572477 , https://kakaobusiness.gitbook.io/main/tool/booking/undefined/undefined-1.md |
| 병의원 예약(카카오톡 예약하기) | 병의원/한의원/동물병원: 예약/변경/취소 과정 톡채널 채팅+알림톡 응대, 연동 관리. 예약 완료/방문 알림톡 발송. 입점 시 자동 비즈니스 채널 전환(별도 인증 불필요), 채널 홈·채팅방 메뉴 예약 링크 노출, 채널 친구 예약 링크 메시지 재방문 유도 | https://business.kakao.com/info/booking , https://kakaobusiness.gitbook.io/main/tool/booking.md |
| 병원 공식협력사 | 나스카랩(1877-1171), 닥프렌즈(doctalk.co.kr/reservation), 굿닥(gdcs@goodoc.co.kr) — 예약하기 입점·연동 대행 | https://business.kakao.com/info/booking |
| 케어챗(카카오헬스케어) 병원 예약 | 카카오톡 더보기>예약하기>[병원] 카테고리(4,800만 유저), 카카오맵 [병원명] 검색>[예약] 탭>케어챗 예약. 케어챗 도입 시 별도 절차 없이 카카오 예약하기+카카오맵 예약 버튼 활성화. 의원급 병원은 입점 제한 가능 | https://www.karechat.ai/ , https://www.karechat.ai/inquiry-form |
| 케어챗 기능 | 외래: 진료 예약/확인/변경/취소·대리예약·진료접수·대기/순번 안내·오늘의 일정·사전문진. 입원/퇴원: 입원 확인·동의서·병실 배정·식단 관리. 결제: 진료비 결제·하이패스·환불. 마이데이터 진료이력·투약이력 | https://www.karechat.ai/ |
| 전화 | 장소 상세 하단 고정 전화 버튼(스크롤 내려도 고정), 상단 예약·배달 등 구매 버튼 | https://kakaomap.tistory.com/401 |
| 전용번호(전화예약 통계) | 카카오맵 노출용 무료 가상번호 ARS 인증 발급, 실제 번호 대신 노출, 통화 리포트(일평균 통화량·시간대별 추이·매체별 비율) | https://kakaobusiness.gitbook.io/main/channel/run/mystore.md |
| 후기(장소평가) | 앱에서 작성(장소당 1개, 익명 후기 장소 상세 미노출, PC웹 작성 가능·모바일웹 불가), 삭제 웹 가능. 사장님픽 최대 3개 우선 노출, 후기 노출여부 설정 시 전체 미노출+‘후기 미제공’ 문구. 예약 이용자 후기 결제 인증 마크·현장 사진 인증 마크. 장소 세이프 모드 | https://kakaomap.tistory.com/358 , https://kakaomap.tistory.com/416 , https://kakaobusiness.gitbook.io/main/channel/run/mystore.md , https://www.inews24.com/view/1909797 (2차) |
| 원격진료 | 2022-02 코로나19 전화상담 병의원 검색(‘코로나19 전화상담 병원’ 등 키워드, 전국 7천여 개, HIRA 데이터) 앱·웹·PC 제공. 현재 비대면진료 검색 필터 지속 여부 미확인 | https://www.kakaocorp.com/page/detail/9679 |
| 공공데이터 연계 | 신속항원검사 기관·선별진료소 검색(공공데이터포털 API+중앙사고수습본부), 국민안심병원 343개소 검색(2020), 간호·간병통합서비스 병원 검색(2026-10 건보공단) | https://www.kakaocorp.com/page/detail/10935 , https://tech.kakao.com/posts/387 , https://www.fnnews.com/news/202610121049251854 |
| 방문자 빅데이터 | 장소 연령별/성별/요일별 정보 제공(앱 설명) | https://play.google.com/store/apps/details?id=net.daum.android.map&hl=ko |
| 전문가 검색(의료 제외) | 톡디지털카드 자격증 검증 전문가(에어컨 수리·청소·레슨·필라테스 등) 톡 채팅 문의·예약 — 병원 업종 해당 여부 미확인 | https://kakaomap.tistory.com/417 , https://kakaomap.tistory.com/418 |
| 실내지도 | 건물 내 위치 확인(커뮤니티 가이드) | https://joen3t.tistory.com/entry/일요일에-문-여는-병원-쉽게-찾는-방법-3단계 (2차) |

## (2) UX/인터랙션 흐름과 IA
- **장소상세(앱 5.18.0+, 2024-07-29 개편)**: 정보 박스 상단에 예약·배달 등 구매 버튼 그룹, 스크롤 시 하단 길찾기·전화 고정 버튼, 후기 추천 포인트 그래프 표시, 사진 지도+함께 보기, 매장관리 연결 계정으로 예약·톡채널 비즈 기능 연결
  - https://kakaomap.tistory.com/401
- **웹 장소상세(2025-02-26)**: 예약·배달·소식받기는 **카카오맵 앱 설치 시 정상 이용 가능**(웹→앱 의존), 후기 작성/조회도 앱 필요
  - https://kakaomap.tistory.com/415 , https://kakaomap.tistory.com/416
- **검색→상세→예약 흐름**: 검색 결과·장소패널의 ‘예약’ 태그 확인 → 장소 상세 예약 버튼(앱) → 카카오톡 예약하기 결제까지 맵 안에서 완료 → 지도·장소상세·마이로그에서 예약 확인, 예약 장소 지도 표시(off 가능), 마이로그 통계
  - https://kakaomap.tistory.com/370
- **PC 지도(2026-09-29)**: 지도 상단 바로가기 음식점·카페·편의점·숙박, 더보기에서 병원·약국 업종과 예약하기·헤어샵 등 예약 가능 장소 탐색
  - https://kakaomap.tistory.com/463
- **병원 예약(케어챗) 흐름**: 카카오맵 [병원명] 검색 → [예약] 탭 → 케어챗 예약하기(톡채널 챗봇)
  - https://www.karechat.ai/
- **후기 작성 흐름**: 장소 상세 후기 탭 → 별점(1~5)·장점 선택(맛/가성비/친절/분위기 등)·내용·사진 → 등록(앱), PC웹 작성 가능
  - https://m.blog.naver.com/whdudrl6/223750512704 (2차)

## (3) 기술스택 추정
- **SDK(1차)**: Kakao Maps API(JS SDK) 공식 문서 https://apis.map.kakao.com/ ; 앱 설명 벡터 기반 3D 지도·360º 회전·스카이뷰(WebGL/벡터 렌더링 추정)
  - https://play.google.com/store/apps/details?id=net.daum.android.map&hl=ko
- 조직 오픈소스 언어(전사, map 특정 아님): Python/Go/JS/Swift/Java — https://github.com/kakao
- **서버/백엔드 스택: 미확인**(공식 채용공고·기술블로그 개별 확인 미실시)

## (4) 가격/비즈니스모델
- **사용자 무료**(광고 포함 표기, App Store 무료)
  - https://play.google.com/store/apps/details?id=net.daum.android.map&hl=ko , https://apps.apple.com/kr/app/id304608425
- **병원 과금(예약하기 정산)**: 예약 결제 상품=결제대금에서 결제수단별 수수료(카카오페이 카드/머니/신용카드/휴대폰결제/무통장입금/포인트) 차감 정산, 이용완료+1영업일 지급, 취소수수료 별도. **병의원 별도 입점료·정액 수수료·수수료율은 문서 미공개(미확인)**. 예약만(결제 없음) 상품=정산정보 입력 불필요(별도 이용료 없음 단정 불가)
  - https://kakaobusiness.gitbook.io/main/tool/booking/pc/undefined-5.md , https://kakaobusiness.gitbook.io/main/tool/booking.md?ask=카카오톡%20예약하기%20수수료%20병의원%20과금
- **광고**: 카카오 비즈보드(톡 친구목록·채팅목록 상단)로 예약상품 광고 완결 마케팅 상품 존재
  - https://kakaobusiness.gitbook.io/main/tool/booking.md
- 채널 메시지(예약·취소 알림·쿠폰) 발송은 채널 메시지 과금 체계와 연동(세부 단가 미확인)
- 매장관리·전용번호 무료(가상번호 무료 발급)
  - https://kakaobusiness.gitbook.io/main/channel/run/mystore.md
- 리뷰 조건 할인·사은품: 의료법 제27조 제3항 제약 동일 적용
- 사례: 엠레드 의원 카카오톡 예약하기 도입 후 친구 수 +161%(카카오 공식 비즈니스 인사이트)
  - https://business.kakao.com/info/insight/33

## (5) 앱스토어 리뷰·커뮤니티 반복 칭찬/불만
**등록정보(1차)**
- Google Play: 리뷰 13.7만 개, 10M+ 다운로드, 지도/내비 #4, 업데이트 2026-12-22, 광고 포함 — https://play.google.com/store/apps/details?id=net.daum.android.map&hl=ko (별점 수치는 페이지 그래픽 렌더링으로 텍스트 미추출; 동 페이지 유사앱 카드 노출 3.7, 제3자 트래커 3.96★/137K ratings/1★ 20% — https://rankingtower.com/app/net.daum.android.map )
- App Store: 4.7★, 19만 개 평가(190,994), 무료 — https://apps.apple.com/kr/app/id304608425 (iTunes API 평점 4.66654)

**칭찬 포인트(반복)**
1. 길찾기·경로 품질: “네이버 맵보다 카카오 맵이 훨씬 편하다고 느껴서 수년간 사용중”(cinnamonpretzel 2025-12-01) — https://apps.apple.com/kr/app/id304608425?see-all=reviews
2. 동네 맛집·장소 콘텐츠: “동네맛집같은거(이거 ㄹㅇ 잘함)”(밍망몽뮹묭뮹 2025-02-25) — 동일 페이지
3. 이지역재검색 포괄 검색: “잘 안나오는 가게들 검색 가능한 게 카카오맵의 큰 장점”(gongzzi 2025-02-07, 개편 전) — 동일 페이지
4. 개발자 답변 신속(개편 사과·30개 결과 표시 변경 안내) — luvul 2025-02-09 개발자 답변 — 동일 페이지

**최악의 불만 Top 5(반복 클레임, 수치/메커니즘)**
1. **2025-02 검색 개편 UX 퇴보(다수 집중)**: “지도 화면 반쯤 가려짐… 이지역재검색 포괄 안 됨… 원래 버전으로 돌아가고 싶어요”(gongzzi 2025-02-07); “영업중이라고만 뜨고 몇시까지인지는 안떠서 일일이 눌러 들어가야”(dwronn 2025-02-23); “리스트 크기 조절 안 됨… 재검색 5번→1번… 지도 휙휙”(Lim_ 2025-02-08); “이지역재검색 여러번 기능 없음 이거 없음 쓸 이유 없음”(밍망몽뮹묭뮹 2025-02-25); “자꾸 먼거리 다른 장소 확대… 다른 동네 떠서”(luvul 2025-02-09, 개발자 답변: 기존 15개→최대 30개 결과 표시로 축척 축소) — 모두 https://apps.apple.com/kr/app/id304608425?see-all=reviews
2. **폐업 장소 미정리**: “폐업한 장소 좀 알아서 없애주세요… 저장한 곳 수기로 하나씩 눌러봐야”(김피g 2025-10-04) — 동일 페이지
3. **위치 권한 항상 요구 반복 alert**: “항상으로 하지 않으면 기능 사용 불가… 지속해서 alert”(cinnamonpretzel 2025-12-01); Play 공지훈 2025-11-13(유용 114명) “항상이 아니면 친구 위치 공유 안 되게 바뀐 것과 신체활동 권한 요구 매우 불편… 심야 위치 요청 기록” — https://play.google.com/store/apps/details?id=net.daum.android.map&hl=ko
4. **Android 앱 품질·네비 치중**: “지도가 예전보다 무지 무거워요… 맵에서 너무 네비게이션으로 치우침… 지하철 출구번호 왜그리 작아요… 전용도로 제외 옵션 안내시작 후 터치해야”(노영탄 2026-05-20, 유용 78명) — https://play.google.com/store/apps/details?id=net.daum.android.map&hl=ko
5. **위치 정확도·경로 고정(iOS)**: “업데이트 하고 현재위치 못잡아… precise location on/off 해도 안 고쳐짐”(qorhv 9-28); “아이폰 경로 고정 없어 매번 다시 검색”(쓰제 2025-12-11) — App Store reviews URL 동일
- 병원 관련 반복 클레임(커뮤니티): 카카오맵 병원 정보는 “진료 중 여부·운영시간 중심, 실시간 대기인원 없음(연동 병원 한정)” — https://talkingsoda.com/entry/동네-병원-실시간-대기현황-확인하는-방법-굿닥-등-활용

## (6) 사용자가 대안으로 갈아타는 계기(스위치 트리거)
1. **검색 개편 UX 퇴보 시 이탈 선언**: “네이버지도랑 똑같은데 굳이 바꿀 이유가 있었나요 혹시 네이버지도 개발자가 카카오로 이직했나요”(리뷰한당 2025-02-28); “이지역재검색 여러번 없음 쓸 이유 없음”(밍망몽뮹묭뮹) — https://apps.apple.com/kr/app/id304608425?see-all=reviews
2. **마감시간 미표시(영업중 only) → 일일이 상세 진입**: dwronn 2025-02-23 “밤늦게 마감시간 많이 남은 식당 찾을때 다 일일이 눌러야” — 동일 페이지 (병원 야간진료 탐색 동일 메커니즘)
3. **실시간 대기·접수 부재 → 굿닥·똑닥**: “굿닥·똑닥 의원급 실시간 대기인원 제공 특화, 예약·접수 통합… 지도 앱 대기정보 제한적” — https://talkingsoda.com/entry/동네-병원-실시간-대기현황-확인하는-방법-굿닥-등-활용
4. **폐업·정보 불일치 → 전화 확인·타 앱 병행**: 김피g 폐업 클레임; NAP 불일치 시 “전화 문의 늘거나 헛걸음” — https://firstseen.co.kr/insights/kakao-map-tmap-clinic-listing-checklist
5. **후기 밀도 한계**: 익명 후기 미노출·장소당 1개·후기 미제공(전체 블라인드) 설정 가능 → 정보 부족 시 네이버 플레이스(방문자 리뷰+블로그 리뷰) 병행 탐색 유발(메커니즘: https://kakaobusiness.gitbook.io/main/channel/run/mystore.md 후기 노출여부 설정)
6. **병원 예약 입점 병원 한정**: 카카오맵 예약 버튼=카카오톡 예약하기 입점 전제, 의원급 케어챗 입점 제한 가능 → 미입점 병원은 전화·자체 예약 채널로 분기 — https://www.karechat.ai/inquiry-form , https://hospitalplace.kr/카카오톡-예약하기-서비스와-카카오맵-예약-버튼 (2차)

---

# 3. 두 서비스 병원검색 비교 요약(경쟁 과제용)

| 항목 | 네이버지도 병원검색 | 카카오맵 병원 |
|---|---|---|
| 사용자 규모 | MAU 3,054만(2026-09 모바일인덱스, 지도앱 1위) / 공식 MAU 3,000만+ | MAU 1,340만(2026-09) |
| 예약 연동 | 네이버 예약(병의원 약 1만여 개 사용), 병의원형(5분 단위), EMR 연동 13개 파트너, 리마인드 푸시(당일 3시간 전/전일 09시) | 카카오톡 예약하기 입점 병원에 한해 카카오맵 예약 버튼, 케어챗(톡채널) 예약·접수·대기순번·진료비 결제, 알림톡 |
| 리뷰 | 방문자 리뷰(영수증/결제/예약 인증), 대기시간·방문일 메타데이터, 블로그 리뷰 병기 | 후기 장소당 1개, 익명 미노출, 사장님픽 3개, 후기 미제공 설정 가능, 결제 인증 마크 |
| 병원 정보 원천 | HIRA(진료과목·전문의 수·장비·평가)+건보공단+사업주 등록, 증상·질병·시술·검진 검색(30개 키워드) | 사업주 매장관리 등록(영업시간·가격·사진 100장·태그 5개·한줄소개 50자)+이용자 제보(제보리워드 음식점부터) |
| 전화 | 상세 전화 버튼+스마트콜 | 하단 고정 전화 버튼+무료 전용번호(통계 리포트) |
| 가격 | 플레이스 가격 칸+예약상품 가격 설정 카테고리(비급여 표기, 의료법 주의) | 매장관리 가격정보(상품명·가격 필수, 추천 2개) |
| 원격진료 | 2022 코로나 전화상담 원클릭(현재 미확인), 솔닥 등 3rd party 비대면 예약 버튼 URL 연결 사례 | 2022 코로나 전화상담 병의원 검색(현재 미확인), 케어챗에 원격진료 기능 목록 없음(미확인) |

**미확인 항목 정리**: 네이버 사람 병원 업종 ‘진료시간(24시간/주말/공휴일)’ 필터 적용 여부, 양사 비대면진료 검색 필터 현재 제공 여부, 양사 서버 기술스택, 카카오톡 예약하기 병의원 입점 수수료율, 카카오맵 Google Play 별점 텍스트값(그래픽 렌더링), 네이버 병원 업종 별점 수집 제외와 일부 병원 별점 표시 사례 간 상충.
