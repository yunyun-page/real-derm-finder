# [연구 원료] HIRA 상세정보 API (MadmDtlInfoService2.8) 실측 — 진료시간·진료과목 표시 레퍼런스

1차 출처: ApiCook 가이드 https://www.apicook.dev/guides/hira-hospital-hours (2026-09-30 실측), 공공데이터포털 https://www.data.go.kr/data/15001698/openapi.do , 보건의료빅데이터개방시스템 https://opendata.hira.or.kr/op/opc/selectOpnsApi.do?sno=713
- 목록 API hospInfoServicev2/getHospBasisList: yadmNm 부분일치(분당서울대학교병원·강남치과의원 함께 옴, 정작 서울대학교병원 두 번째), 조건 없이 전국 79,879곳 대상 numOfRows=1에도 응답 12초, 종로구(sgguCd=110016) 40곳 1.8초. 이름 검색 시 주소·종별 함께 표시 필요.
- 상세 API MadmDtlInfoService2.8 11개 오퍼레이션 모두 ykiho 필요: getDtlInfo2.8 진료시간/점심/접수/주차(1건), getDgsbjtInfo2.8 진료과목+과목별 전문의수(24건), getTrnsprtInfo2.8 지하철·버스 교통편(13건), getSpclDiagInfo2.8 진료가능분야(30건), getNursigGrdInfo2.8 간호등급(4건), getEqpInfo2.8 시설 병상(1건) 등.
- ykiho 엉터리 값(ABC)도 오류 없이 0건 → 가공 없이 그대로 전달 필요.
- items.item 모양 건수에 따라 ""(0건)·객체(1건)·배열(다건) — toList 정규화 필요. 현재 shared/hospital.ts normalizeHiraItems는 Array.isArray(items)?items:[items] 객체 처리 + !items 빈문자열 처리 존재.
- 진료 시각 trmtMonStart/End 타입 혼재: 앞자리 0이면 문자열("0830") 아니면 숫자(1700). 강북삼성병원 "0830"/1700, 동대문열린의원 1000/1700, 공안과의원 "0900"/1800, 아미나요양병원 "0900"/"0600". 종로구 40곳 중 월요일 시작 16곳 중 12곳 문자열·4곳 숫자. padStart(4,'0') 네자리 문자열 정규화 + toClock("08:30") 필요. 끝이 시작보다 이르거나 "0000" 요일은 "시간 정보 없음" 처리(공안과의원 일요일 0000/0000 + noTrmtSun "휴진").
- lunchWeek/rcvWeek 자유 형식 문장: "12:30 ~ 13:30", "12시30~14시00", "점심시간 없음" 혼재 → 파싱 말고 문장 그대로 표시. noTrmtHoli도 "휴진"뿐 아니라 "오전진료" 가능.
- 무료 쿼터 개발계정 일 10,000회; 운영계정 심의승인 트래픽 증가 가능 (data.go.kr 상세). CORS 미지원(웹 브라우저 직접 호출 불가, 백엔드 프록시 필요) — DB1 https://db1.kr/api/hira-hospital-pharmacy-info/ 인용.
- 응답코드: 00 success / 03 no_data / 20 access_denied / 22 quota_exceeded / 30 invalid_service_key / 31 expired / 32 ip_not_registered (Bridger https://bridger.kr/government-apis/8abaee01-aeaf-476a-9a4a-77c247507339/).
- 제공주기 매일, 요양기관 신고 기준 (국민건강보험법 제43조). 요양기호 암호화 1:1, 복호화 불가.
- 필드 31개: drTotCnt 의사총수, estbDd 개설일자, hospUrl 홈페이지, mdeptSdrCnt 의과전문의, cmdcSdrCnt 한방전문의, detySdrCnt 치과전문의, pnursCnt 조산사, postNo 우편번호(문자열), sgguCdNm/sidoCdNm, distance 실측 float, XPos/YPos 소수점15, radius 미터.
