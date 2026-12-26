# Phase 3b — 글로벌 의료기관 검색/예약 서비스 1:1 대조 (6대 축)

대상: Zocdoc·Doctolib·Healthgrades·WebMD Care·Practo·Healthdirect(+SkinVision/FirstDerm·일본 수신 시 보완). 원료: research/us-doctor-search-services-report.md(d5bc0cb)·research_health_booking_platforms.md(9ef4db8).

---

## 1. Zocdoc vs 현재

### 축1 기능/엣지케이스
- 실시간 예약(의사 캘린더 직접 표시·24/7 즉시 예약)·보험 필터+캐리어 실시간 검증(In-network Promise·~20,000 플랜)·원격진료(video only 필터·telemedicine 디렉터리)·closed-loop 리뷰(예약 후 내원 환자만·방문 후 매번 이메일 요청·제출 기한 120일·전담 moderation)·필터 거리/성별/평점/언어·알림+사전 문진 인테이크·라이선스 사전 검증("We verify every provider's license before they're bookable")·SOC 2 Type II 연 1회+HITRUST·Care Access Network(Google·Healthgrades·Yelp·보험사 디렉터리·AI 어시스턴트에 예약 엔진 제공)·Zo AI 전화 어시스턴트·175+ EHR 연동·developer API.
- 현재 갭: 예약 전부·보험 필터(국내 건보 무관)·리뷰 closed-loop·라이선스 검증(현재 심평원 등록=원천 신뢰)·보안 인증(SOC2/HITRUST 없음)·EHR 연동 없음.
### 축2 UX
- 공식 5단계: Describe care→Add insurance→Compare doctors(실환자 인증 리뷰)→Pick a time(대면/비디오 슬롯)→Book instantly→리마인더. 43% 예약이 진료시간 외(오후5시~오전9시) 발생(공식 블로그) — off-hours 예약 니즈 실증.
- 현재: 검색→목록→모달 3단. off-hours 대응 없음(야간/주말 필터 없음).
### 축3 아키텍처
- HN 2014 C#/.NET NYC; 2026 구인공고 Python/SQL/C#/Java/Kotlin/TS+Kafka+Avro+Snowflake/Databricks/Iceberg+AWS IaC; Interop EHR sync framework 재설계; Care Access Network MCP 스펙·AI 에이전트 경험(AWS). techblog AI/Claude Code 도입 사례.
- 현재: Cloudflare Worker 단일+KV. 데이터 파이프라인 없음(일배치 sync-hira.mjs만).
### 축4 성능 미확인(공식). 현재 실측 상동(03a 2절).
### 축5 안정성/보안/운영
- pay-per-booking($45~70/booking 공급자 제보·no-show/cancel에도 청구 불만·월 지출 상한 cap·환자 24시간 내 취소 면제)·Sponsored 입찰 모델·공급자 통제(개별 provider off)·SOC2/HITRUST·license pre-verification.
- 현재: 무광고 fail-closed CORS·CSP script-src self. 과금 모델 없음(비교 대상 아님).
### 축6 피드백/이탈 Top5(불만)
1. 리뷰 조작·삭제 의심(1★→5★ 변경 Reddit pbu0pg4·부정 리뷰 삭제 Trustpilot·BBB 2025-05-30).
2. 리뷰 수 vs 실제 예약 괴리(치과 366 5★ 리뷰·실제 2 appointments Reddit pd2lis7).
3. 예약 실행 실패·고객센터 거부(Play EB 2026-12-16·cliff-terhune 리뷰 제출 차단 "details about the visit").
4. 검색 커버리지·필터 결함("no results in my area… use Google instead" Monsae Wrath·Zocdoc 답변 "lists providers who choose our platform").
5. 공급자 과금(취소에도 청구·환불 거부 BBB·LinkedIn Estabrook·ComplaintsBoard $280).
- 칭찬: 예약 편의(HN jchendy side-by-side schedule)·리뷰 신뢰(Dr. Levine "all reviewed actually saw the physician")·보험 필터 유용(Play SI 여성 무슬림 의사 찾기).
- 갈아타기: 커버리지 실망→Google·직접 검색·병원 수취 거부→직통 전화·리뷰 신뢰 붕괴→Google/Yelp/Healthgrades 교차 검증 습관화·공급자 이탈(최고 병원 철수→질 하향 Dr. Levine)·가격 불투명(환자 ballpark 요구 BBB).
- 현재 시사점: 리뷰 UI 도입 시 closed-loop(예약 후 120일)이 신뢰 장치의 레퍼런스·단 공급자 과금 모델은 무광고 정책과 충돌(차용 배제)·"lists providers who choose our platform" 커버리지 한계=현재 전국 1553 전문의 전수 커버리지 USP와 대비(현재 KV cachedCount 1553 실측).

## 2. Doctolib vs 현재

### 축1 기능
- 슬롯 15분 환자 전용 hold(예약 미확정 자동 반환)·검색 필터 가용일(오늘/3일/7일/14일)·진료비·상담목적·언어 17개(프랑스 수어 포함)·화상진료·협약구역 secteur 1/2/3·OPTAM(2025-09-24 개편)·화상 카드 사전등록 사후 과금·가상 대기실·SMS/이메일 리마인더·의사 반복 무단 불참 환자 차단·메시징·문서 공유·즐겨찾기·대리 예약(본인/가족 구분·복수 기관 전문과/장소/상담유형 옵션)·Doctolib+ 유료 구독·Doctolib Parents 육아 리마인더.
- **공개 리뷰 없음 정책**: 환자 공개 평점/리뷰 불가·의사 희망 시 비공개 만족도 설문(5항목·진료 당일 21시 이메일·결과 의사에게만 공개 최근 6개월 평균·doctolib.fr 미공개) medium.com/doctolib df091adfb3e2 — 리뷰 규제 리스크 회피 사례(Phase 4 차용).
- 현재 갭: 예약 hold·필터 다양성·리뷰 없음 정책(현재 리뷰 없음=동일 정책 이미)·대리 예약·언어 17개(현재 한국어 only).
### 축2 UX
- 홈→검색(이름/전문과/시술+지역 또는 내 주변)→목록(가용일 순)/지도→필터→프로필(진료비/시술/연락처/지시사항/메시지 배너/즐겨찾기/공유)→Prendre rendez-vous 본인/대리인→기관 옵션→상담목적→날짜→지시사항 동의→기진료 여부→Confirm(15분 hold).
- 현재: 모달 내 tel/길찾기/복사/공유(HospitalDetailModal.tsx) 대비 예약 CTA 없음.
### 축3 아키텍처
- Rails 모놀리스 500만 줄·테스트 9만 개(E2E 20%)·multi-services 전환(Java 표준 서비스 ~20+Node 1)·과거 Unicorn/PostgreSQL/Redis/Resque·2022 Elasticsearch+K8s 1,000 컨테이너+Aurora PG 1W 13R 23TB·커뮤니케이션 플랫폼 Kotlin+Spring Boot 3 런타임+Kafka+Firebase+circuit breaker 모놀리스 폴백·데이터 AWS Redshift 2클러스터+Airflow EKS+dbt+Lambda/DynamoDB·언어 전략 Rails 단일문화 탈피 JVM/Node 실트래픽 AI Python(tpc-recrutement 2026-09-29).
- 현재: 단일 Worker+KV 모놀리스 앱(Apps/web 1128행 App.tsx 집중). Doctolib 모놀리스→multi-services 분해 사례=Track C 레퍼런스(breaking monolith security challenges blog 2025-06-24).
### 축4 성능: Doctolib 공식 수치 없음(미확인). 현재 실측 상동.
### 축5 안정성/보안/운영
- 의사 구독료 매출 99%(2024 공시 healthcare.digital)·독일 ARR 20%·ARR 2024 3.48억€→2025 4.22억€·프랑스 온라인 예약 점유 70%+(2022 경쟁당국)·가격 연혁 99→109→129→139/149€(경쟁당국 인용 strategie-appliquee)·텔레컨 +79€/월+과금액 1% HT·Doctolib Médecin 135€/월+Vidal Expert 30€/월+설치비 499€.
- 현재: 무광고·수익 부재. 과금 모델 비교는 Zocdoc pay-per-booking 대비 구독 모델 우위(공급자 이탈 적음 Eugenol 불만 존재).
### 축6 피드백/이탈 Top5
1. 검색 결과 품질 저하·필터 거짓(예약 불가 의사·엉뚱 전문과·visio only·신규 환자 거부 "마지막에 여러 클릭 후 알게 됨" r/AskFrance 1lja70z→전화 예약 복귀).
2. 예약 취소·무단 재조정·현장 도착 무효(Trustpilot 1★ secrétaire 취소·IRM 도착 무효·의사 동의 없이 3회 이동 r/france 1k9qt9e).
3. 고객센터 부재(전화 자동응답 only·limited formula·계정 삭제 미처리 reclamation24 클레임 ADRESSES NON MISES A JOUR).
4. 로그인·버그·주소 미갱신(reclamation24 2026-03-01).
5. 의사 측 요금 인상·독점(99→149€ flambée Eugenol 2023-09-18·해지 사례 Heilpraktiker·독일 동일 병원 두 예약 불가 de.trustpilot 2026-05-24·취소 페널티 es.trustpilot).
- 칭찬: 예약 속도·SMS/메일 리마인더 효과(Reddit rappels sms+mail vraiment bien)·문서/이력 중앙화·Trustpilot 4★ "outil d'utilité publique" BUSSER 2026-11-29.
- 갈아타기: 검색 신뢰 저하→전화 복귀·슬롯 양도 사건→ClicDoc·무단 이동→신뢰 상실·플랫폼 중개만 사후 대응 병원 탓 구조→구전·전화 즉시 이탈(Trustpilot 다수).
- 현재 시사점: 리뷰 없음 정책=현재 무광고 정책과 정합(규제 리스크 회피 레퍼런스)·검색 필터 거짓 정보 불만=현재 HIRA 데이터 정합성 유지의 중요성(영업일 5일 반영 네이버와 동일 리스크).

## 3. Healthgrades·WebMD Care vs 현재
- Healthgrades: NPI 전 의사 무료 프로필 자동 생성("Profiles for Every Doctor in America")·15M+ ratings·Healthgrades Choice star 4.0+·최소 6 reviews·최근 5년 내 written review 5건·active license 기준("Doctors can NOT pay for good reviews, nor pay to remove negative ones")·Featured listings organic 랭킹 불영향 명시·Elevated Profiles $49.95/월(프로모션 $24.97)·Zocdoc 스케줄 위젯 자동 연동(b2b elevated-profiles-zocdoc 2026-04-17)·AWS+K8s+Python/Node/AngularJS+ElasticSearch/Snowflake/Redis/Kafka(BuiltIn 2019)·.NET monolith 재플랫폼 79k LOC 아카이브(LinkedIn Morgan Stone 2024-05).
- WebMD Care: 3M+ physician profiles·8M+ ratings·online booking participating profiles 한정·보험 조건 검색 예시(UnitedHealthcare 수락 신경과)·Claimed Basic 무료/Featured 견적·Reputation Management 유료(리뷰 답글 유료 종속 grades.com 2026-10-22)·리뷰 삭제/수정 불가+신고 절차 과중(NPI·URL·review date 개별 제출)·Vue/React/Angular+SOLR/Elasticsearch 구인공고·Internet Brands 산하 광고 수익.
- 피드백: Healthgrades Trustpilot 1.4~1.5(1★ 92%)·ConsumerAffairs 1.2(331)·불만 Top5: 부정 리뷰 미게재(검열)·가짜 리뷰 방치+의사 반박 삭제·데이터 오류/프로필 무단 생성/탈퇴 불가(은퇴 의사 전 근무지 listing)·리뷰 건수 급증 조작 의심·고객서비스/전화 스팸/계정 볼모. NYAG 2023-10-30 Dr. Mark Mohrmann $100,000 벌금(플랫폼 조작 이용 사례). FTC 공청회 Kay Dean 증언(2024-02-13): 리뷰 사이트 광고 수익 inherent conflict of interest.
- WebMD 불만: 비환자 평점 허용(무결성)·리뷰 답글 유료 종속·삭제/수정 불가 신고 과중·예약 참여 프로필 한정.
- 현재 시사점: 무료 프로필 자동 생성+유료 티어 분리(Healthgrades)·리뷰 무결성 정책 문구("cannot pay for good reviews")는 현재 리뷰 도입 시 참고·광고 수익 conflict(FTC 증언)=무광고 정책 정당화 1차 출처·의사 프로필 무단 생성/탈퇴 불가=의료인 프라이버시 리스크(현재 병원 단위 데이터만).

## 4. Practo·Healthdirect vs 현재
- Practo: 200,000+ 의사 디렉터리·실시간 슬롯(기예약 회색)·Practo Guarantee·Consult 초 단위 자동 배정(Connect under 2 minutes 24hrs)·Practo Plus 유료(₹1,199~2,999)·Ray SaaS ₹999~1,499/월+RPS 결제 수수료 2%/1.8%·Prime 연결 수수료(₹350~450/건 제보·월 ₹23,000+dr fees 50% Reddit)·리뷰 의사 승인제 불만(Trustpilot 1.3/145)·가격 마크업(1200 vs 800 직접 50% 차 Reddit r/india 1q10czm)·랜덤 배정 품질(22페이지 리포트 80초 read·gastro→psychologist)·NMC 2026-10-06 유료 랭킹·환자당 수수료 가이드라인(규제 압력).
- Healthdirect(호주 공익): 정부 소유 공익회사(주주=보건장관 대표)·24/7 간호사 트리아지 헬프라인(1800 022 222)·Symptom Checker Infermedica CDSS 확률 모델링+호주 국소화 지식베이스·NHSD 150,000 서비스·월 220만+ 검색·FHIR API·위젯·클릭투북(상업 예약 엔진 연동)·벌크빌링 필터+BBPIP 참여 병원 NHSD 등록 의무화(2025-11-01)·Video Call 의료 환경 전용·리뷰 없음·앱 2026 은퇴 웹 이관.
- 현재 시사점: Healthdirect=현재와 동일 공익 무광고 모델의 글로벌 레퍼런스(트리아지 CDSS 도입 검토 Track B 후보·FHIR API 공개=현재 API /api/hospitals 단일 엔드포인트 대비)·Practo 리뷰 승인제/랜덤 배정=안티패턴(Phase 4)·NMC 가이드라인=국내 의료법 제56조와 동궤 규제 전조.

## 5. SkinVision·FirstDerm(피부과 AI/telederm) vs 현재 (하위 에이전트 최종+본 실측 research/25·26)
- SkinVision 정확도 논란(검증 연구): 회사 95% 민감도/78% 특이도 주장 Udrea et al. 2020 JEADV grant SkinVision B.V.(pubmed 31494983)·독립 Erasmus MC ACCURACY Sangers et al. 2022 Dermatology 785 병변/372명 전체 민감도 86.9%(CI 82.3-90.7)·특이도 70.4%·의심 병변 특이도 45.5% vs 양성대조 80.1%·iOS 민감도 91.0% vs Android 83.0%(p=0.02) 결론 far from perfect(pubmed 35124665)·Maier et al. 2015 LMU 흑색종 민감도 73% 특이도 83% vs 전문의 88%/97% inferior(pubmed 25087492)·MSK Sun et al. 2022 BJD 상용 앱 25종 SkinVision 최고 accuracy 0.81·전체 앱 top-1 민감도 평균 0.28·None FDA approval false reassurance 경고(PMC9328117)·벨기에 Meertens et al. 2026 NPJ melanoma 검출 0.601 vs usual care 0.874·BCC 0.585 vs 0.912·SCC 0.706 vs 0.922 do not support reimbursement(pubmed 43078949)·FDA 미승인 US/Canada 미출시 Play 설명·Mayo Clinic US pivotal trial 협력 2026-03-16·BMJ 2020 Freeman poor study design high risk of bias.
- SkinVision 규제/수익: EU MDR Class IIa CE BSI 2025-08-05 first AI medical device CE under MDR·TGA·eIFU Basic UDI·Single €6.99/3mo €24.99/12mo €49.99·영국 £6.99/24.99/49.99·호주 A$9.99/34.99/79.99·환불 3개월/연 30일·단일 비환불·B2B2C 보험 NL CZ Just OHRA NN FBTO Zilveren Kruis 2024·벨기에 Helan 무료·B2B SkinVision Pro 2026-06-16 글로벌·불만 Top5: 혼자 촬영 불가(Tim Addison)·정확도 위음성/위양성·결국 전문의 필요 still need to see an actual skin specialist·US/Canada 미출시·보험 급여 비권장 국가·iOS vs Android 기기 격차 이탈 가능성.
- FirstDerm 최종: 가격 US $34.95(48h)/$49.95(24h)/$69.99(8h)·Europe €19.99/30.99/54.99·시작가 $34.95(£24/€19)·HSA/FSA·PayPal·케이스 보관 10년 비식별 ML 연구 활용·의사 네트워크 수수료 미확인·iOS US 4.22/427·Play 244 reviews 50K+·불만 Top5: 결제 paywall 안내 부족(Darija waste of time)·처방 불가(Kelly Hunter·FAQ No prescriptions)·결과 수신 확인 UX(Maysar)·진단 아님 한계·사진 품질 의존 blurry·갈아타기: 처방 필요→Sesame 4.9 LifeMD 4.8 similar apps 노출 이탈·반복 비용→무료 AI 앱·확진 생검→대면 의뢰 FAQ irregular mole biopsy.
- 현재 대비(통합): AI spot scanning은 의료기기 규제(EU MDR Class IIa·국내 의료기기법) 영역=검색 서비스 범위 외(도입 시 규제·정확도 논란 독립연구 특이도 70.4%/의심병변 45.5%로 의료 주장 금지 근거)·telederm written opinion 구조=비대면진료 시범사업 규제(나만의닥터 사례)와 충돌 가능성·처방 불가 면책(FirstDerm FAQ No prescriptions·not formal diagnosis)이 국내 의료광고 대응 레퍼런스·condition library SEO=현재 콘텐츠 부재 갭·insurer B2B2C=수익 모델 후보(무광고 정책과 정합 여부 검토 필요·미확인)·SkinVision mobile only web=랜딩 게이트(굿닥·닥터나우와 동일 채널 전략).
- 일본 클리닉 찾기(하위 에이전트 최종 수신): **M3(エムスリー)**: m3.com 의사 members-only 350,000+ 일본 의사·MR-kun 2000-10 제약 MR 도구·QOL-kun·AskDoctors 2005-12 consumer Q&A 등록 의사 일반인 건강 Q&A 24시간相談 가능 협력의사 6,000명 만족도 93% 클레임·피부/아토피/水虫 등 55+ 진료과·랭킹 의사 2명~21명 다중 응답·Premium 월 ¥550/연 ¥4,950 자동갱신 환불불가·Q&A 유료회원 월3회 상담·제휴 온라인 클리닉 k-mesen.jp·QLife 자회사 병원검색 월 600만 이용·환자 리뷰 101,133건(의사 3,502·간호 6,575·약사 3,189)·M3 자회사 개인정보 유출 IR 공시 2026-12-18·해외접속 일시제한 2026-12-25·FY2026 연결매출 ¥351.36B +23.33%.
- **EPARK**: EPARKアプリ iOS 4.54/212,692 ratings·3만+ 시설 병원/치과/약국 예약·순번대기 접수(대응 시설만 "※順番待ち、予約は対応している施設のみ")·GPS 현재지 검색·순번 근접 푸시·예약이력·즐겨찾기·쿠폰·EPARK歯科 정교 검색 실시간 빈자리·LINE 예약 리마인드·HP制作 MEO 유료·PHP 취약점 공지 2026-10-22(empower-hc news/2566)·접속장애 2026-12-17 공지·클리닉 광고·LINE·HP 유료 수익.
- 시사점(일본): 구독 게이트 Q&A(AskDoctors ¥550) vs 무료 원앱 순번대기(EPARK)·병원검색 리뷰 볼륨 QLife 101,133건·제약 마케팅 수익(M3)이 공익 무광고 모델과 대비되는 수익 구조·개인정보 유출 IR 공시=보안 리스크 사례 추가(굿닥·강남언니와 동궤).
