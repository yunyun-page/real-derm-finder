# 미국 의료기관 검색·예약 서비스 3사 비교 리서치 보고서
**대상 서비스: Zocdoc / Healthgrades / WebMD Find a Doctor(WebMD Care)**
**조사일: 2026-12-26** | 조사 방법: 공식 사이트·앱스토어·구인공고·BBB·Trustpilot·Reddit(HN) 1차 출처 직접 확인, 확인 불가 항목은 **'미확인'** 표기

---

# 1. Zocdoc

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 1차 출처 URL |
|---|---|---|
| 실시간 예약(즉시 예약) | "Book instantly… Book in-network doctors instantly, 24/7", 실시간 예약 가능 시간을 의사 캘린더에서 직접 표시 | https://www.zocdoc.com/about/how-it-works/ (Wayback 2026-12-10 캡처) |
| 보험 필터·보험증 실시간 검증 | "Add your insurance information… For supported plans, we'll verify your coverage with your carrier." In-network Promise FAQ 존재. 앱 내 "Search by your insurance and city to find in-network doctors" | https://www.zocdoc.com/about/how-it-works/ , 앱 리스팅 https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 |
| 보험 플랜 수 | iOS 리스팅 "nearly 20,000 different insurance plans" / Android 리스팅 "over 18,000" (두 리스팅 수치 상이) | https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 , https://play.google.com/store/apps/details?id=com.zocdoc.android |
| 원격진료 | "Easily book in-person or telehealth visits", "video only" 필터, telemedicine 전용 디렉터리 페이지 | https://www.zocdoc.com/doctors/telemedicine , 앱 리스팅 |
| 리뷰 시스템 | 예약 후 실제 내원 환자만 리뷰 가능(closed-loop), 방문 후 매번 리뷰 요청 이메일, 리뷰 제출 기한 예약 후 120일, 별도 전담 moderation 팀, Partner Reviews(제3자 설문) 병기 | https://www.zocdoc.com/about/verifiedreviews/ (검색 캡처) |
| 필터 | 거리·성별·평점·언어 등 ("Filter by what matters to you: distance, gender, ratings, and more") | 앱 리스팅 https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 |
| 알림·사전 문진 | 예약 확정 이메일 + 이메일/문자 리마인더, 방문 전 인테이크 폼·보험 정보 사전 입력 | https://www.zocdoc.com/about/how-it-works/ , 앱 리스팅 |
| 결제(환자) | 환자 무료("Always free for patients… It costs you nothing to search for and schedule") | https://www.zocdoc.com/about/how-it-works/ |
| 의사 네트워크 규모 | 200,000 providers listed / 200+ specialties(공식) vs 앱 iOS "more than 250,000 providers across more than 200 specialties" vs Android "nearly 100,000… 250 specialties"(리스팅 간 상이) | https://www.zocdoc.com/about/how-it-works/ , 앱 리스팅 2종 |
| Care Access Network | Google·Healthgrades·Yelp·보험사 디렉터리·AI 어시스턴트에서 Zocdoc 예약 엔진 제공("Leading search, AI, and health insurance platforms use Zocdoc to power appointment booking") | https://www.zocdoc.com/about/how-it-works/ , https://www.zocdoc.com/business/reach-more-patients/ |
| 공급자 도구 | Zo AI 전화 어시스턴트(24/7 AI phone scheduling), 웹사이트 스케줄링(브랜딩), Patient Communications(reminders/recalls/rescheduling), Analytics, Intake & Insurance 사전 검증, 175+ EHR 연동, Enterprise Solutions, developer API | https://www.zocdoc.com/business/ , https://www.zocdoc.com/business/integrations/ , https://developer.zocdoc.com/ |
| 안전성 | 연 1회 SOC 2 Type II 감사 + HITRUST 인증("Independently audited – Every year") | https://www.zocdoc.com/about/how-it-works/ |
| 의사 라이선스 검증 | "We verify every provider's license before they're bookable" | https://www.zocdoc.com/about/how-it-works/ (patient-help 기사 링크 8843903) |

## (2) UX/IA 흐름 (공식 5단계 + 앱 설명 기반)

공식 "How to find and book a doctor on Zocdoc — Five simple steps" (출처: https://www.zocdoc.com/about/how-it-works/ ):
1. **Describe the care you're looking for** — specialty·증상·건강 고민 검색 또는 질문 답변으로 연결
2. **Add your insurance information** — 처음부터 보험 적용 의사 표시, 지원 플랜은 캐리어 실시간 검증
3. **Compare doctors** — 실환자 인증 리뷰 기반 비교
4. **Pick a time** — 대면/비디오 실시간 예약 가능 시간 확인
5. **Book instantly** — 24/7 즉시 예약 → 이메일 예약 상세 + 이메일/문자 리마인더

앱 리스팅의 보완 흐름(출처: App Store 리스팅): 홈 → 보험+도시 검색 → specialty/availability/procedure 브라우즈 → 필터(거리·성별·평점 등) → 프로필(professional statement·education·photos·verified reviews) → 실시간 슬롯 선택 → 즉시 예약 → 사전 인테이크 폼 작성 → 리마인더 → 재예약. 리뷰 작성은 방문 후 이메일 "Leave Feedback" 링크 또는 계정 내 'Leave Feedback'(예약 후 120일 이내) (출처: https://www.zocdoc.com/about/verifiedreviews/ ).
공급자 측 흐름: EHR 연동으로 실시간 가용성 동기화 → 예약 시 환자 상세·보험·방문 사유가 함께 도착 (출처: https://www.zocdoc.com/business/reach-more-patients/ ). 통계: 예약의 43%가 진료시간 외(오후 5시~오전 9시)에 발생 (출처: https://www.zocdoc.com/blog/facts/national-reach-provider-acquisition/ ).

## (3) 기술스택

- **HN 댓글(2014-11)**: "ZocDoc in NYC uses C#/.NET stack." — https://news.ycombinator.com/item?id=8545572 (과거 스택; 현재와 상이 가능)
- **Senior Software Engineer, Data 구인공고(2026)**: Python, SQL, C#/Java/Kotlin/TypeScript 중 하나 이상의 정적 타입 언어, Kafka, Avro/Protobuf/JSON Schema/OpenAPI, Snowflake/Databricks/Iceberg, AWS 클라우드, IaC — https://www.zocdoc.com/about/careers-list/8227741/
- **Senior Staff Software Engineer, Interop 구인공고**: AWS 환경, EHR 연동 sync framework 재설계 — https://www.zocdoc.com/about/careers-list/8072568/
- **Staff Software Engineer, Care Access Network 구인공고**: MCP 스펙·AI 에이전트 경험, AWS 클라우드 인프라, API 설계 — https://www.zocdoc.com/about/careers-list/8415009/
- 엔지니어링 블로그(https://www.zocdoc.com/techblog/)에서 AI/Claude Code 도입 사례 다수 게재(예: "How We Actually Trained 300 Engineers to Be AI-Native")
- **프론트엔드 프레임워크(React 등) 구체 확인: 미확인** (구인공고에 명시 안 됨)

## (4) 수익모델 / 가격

**공식 모델 — pay-per-booking**(출처: https://www.zocdoc.com/blog/facts/pay-per-booking-fees-explained/ , 2025-12-17):
- "pay when a new patient books with a new provider" — 신규 환자가 Marketplace 또는 제휴 파트너 경로로 예약할 때 1회 booking fee 부과, 예약 시점에 청구. 금액은 specialty와 location에 따라 상이(구체 단가 미공개). 가입비·월 구독료·최소 지출 없음.
- 기존 환자 예약, 병원 웹사이트(Book Online Button), Google Business Profile, 일부 헬스케어 플랫폼 경유 예약은 무료.
- 환자 24시간 내 취소 시 선의로 면제 가능; "new patient" 오기재 시 7일 내 claim → 크레딧.
- 공급자 통제: 월 지출 상한(monthly spend cap, Sponsored Results 비용은 cap에 불산입), spend 일시 정지, 개별 provider off 가능.
- 후기 블로그: "There's no fee for bookings from existing patients. Bookings from your website, Google Business Profile, and select healthcare platforms are also free." (출처: https://www.zocdoc.com/blog/facts/national-reach-provider-acquisition/ )

**실제 과금 사례(사용자 제보, 금액)**
- $45/booking: "The referral fee of $45 per booked visit" + 취소 면제 상한(cap) 존재, "a single day of cancellations resulted in nearly $300 in referral charges" + Sponsored listing은 visit당 입찰(bid) 모델 — Ruthmary Estabrook LinkedIn(2026-01-30) https://www.linkedin.com/posts/estabrook7849_zocdoc-friend-or-foe-for-new-and-established-activity-7422826770065793024-20TH
- $70/booking: "the $70/booking, especially for small private pay clinics… Patients pretty much never cancel on their own within the 24-hour window. They no-show or cancel about 90% of the time in our case" — SmartCustomer 리뷰(2023-12-22) https://www.smartcustomer.com/reviews/zocdoc.com
- 치료사 사례: "$70 referral fee out of the $80 I charge for a second appointment… charged for FIVE referrals even though only two of them showed up… Claimed loss: $280" — ComplaintsBoard https://www.complaintsboard.com/zocdoc-b120204
- "$115 for every fake patients" — SmartCustomer Zaidoon O.(2025-08-08) https://www.smartcustomer.com/reviews/zocdoc.com
- "$80 per new patient visit… $160 cap" — PissedConsumer https://www.pissedconsumer.com/zocdoc/RT-F.html
- "$560" 24시간 내 취소 건에도 청구 — ComplaintsBoard jessrr(2024-12-11) https://www.complaintsboard.com/zocdoccom-predatory-one-side-business-to-scam-providers-c1982337
- Sponsored result charge $133 환불 거부 사례 — BBB complaint https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints?page=7
- Reddit 공급자 댓글: "we have about a 48% no show rate. So just under $90 per new patient that actually shows up" → booking fee 약 $45~48 추정 https://www.reddit.com/r/AskNYC/comments/1d6w6ru/are_zocdoc_reviews_real_or_fake/owwggf3/
- 역사적: 2014년 HN "ZocDoc… charges a steep $300 per month" (구독형 시절) https://news.ycombinator.com/item?id=8164160
- **환자 과금**: 검색·예약 무료(공식). 단, 노쇼/취소 수수료 정책 존재(FAQ "Will I be charged if I miss an appointment?") https://www.zocdoc.com/about/how-it-works/ ; 환자 과금 실제 사례는 BBB complaint 2025-03-06(보험 정보 실수로 예약 취소+late cancellation fee, "text threatening to send me to medical claims", 계정 잠금) https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints?page=7
- Enterprise Solutions 가격: **미확인**(demo 요청 방식)

## (5) 실제 사용자 피드백

**앱스토어 평점**
- iOS 'Zocdoc - Find and book doctors': **4.88점(191,989 ratings, v4.249, 2026-12-21)** iTunes Lookup API https://itunes.apple.com/lookup?id=391062219 (페이지: https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 4.9/192K)
- Google Play: **4.8점(58.7K reviews)** https://play.google.com/store/apps/details?id=com.zocdoc.android (분포 5★ 88% / 1★ 2%, AppDashboard https://appdashboard.app/app/com.zocdoc.android )
- Trustpilot zocdoc.com: 리뷰 요약 "Looking at 1,389 reviews, reviewers overwhelmingly had a great experience… Some reviewers were not happy with unexpected provider switches or insurance discrepancies discovered after scheduling their visits online." https://www.trustpilot.com/review/www.zocdoc.com
- SmartCustomer zocdoc.com: **3.3점(1,426 reviews, 1★ 28%)** https://www.smartcustomer.com/reviews/zocdoc.com
- BBB: **3년간 155건, 최근 12개월 40건** 컴플레인 https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints

**칭찬 포인트(사례 인용)**
- 예약 편의: HN jchendy(2015) "Even after meeting my doctors, I still use ZocDoc to schedule appointments… put my schedule and the doctors schedule side-by-side as opposed to calling the receptionist." https://news.ycombinator.com/item?id=9905196
- 리뷰 신뢰성: Dr. Evelyn Levine(심장내과, YouTube 인터뷰) "when you look at a doctor that's reviewed on Zocdoc, all those people that reviewed the doctor actually saw the physician… I think that's a huge plus." https://www.youtube.com/watch?v=ZkqKDUXbxTE
- 검색 유용성: HN joseman(2014, 치과 2차 경험) "Dentists also get reviews from verified patients, which builds credibility (vs Yelp reviews from anyone)." https://news.ycombinator.com/item?id=8164812
- Play 리뷰 S I(2026-12-13): "It's easy to find female Muslim doctors on here… It does a fairly good job of showing who is covered by your insurance" https://play.google.com/store/apps/details?id=com.zocdoc.android

**최악 불만 Top 5(Zocdoc)**
1. **리뷰 조작·삭제 의심** — Reddit Opposite_Pizza_8481: "they changed my previous 1 star reviews to 5 stars… They do not allow you to edit your reviews, so I can't change them back or delete them." https://www.reddit.com/r/AskNYC/comments/1d6w6ru/are_zocdoc_reviews_real_or_fake/pbu0pg4/ ; Trustpilot 1★: "This app hid my negative review of an audiologist… The doctor has over 500 five-star reviews which I now find completely fishy and false." https://www.trustpilot.com/review/www.zocdoc.com ; BBB 환자(2025-05-30): "I gave one of my past doctors a bad review on ZocDoc… ZocDoc removed the poor review. Why?" https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints?page=7
2. **리뷰 수 vs 실제 예약 괴리** — Reddit Beneficial-Bite315: 치과에 366개의 5★ 리뷰를 보고 예약했으나 병원 측 "they only got 2 appointments ever over zocdoc… all the 364 reviews on zocdoc are fake" https://www.reddit.com/r/AskNYC/comments/1d6w6ru/are_zocdoc_reviews_real_or_fake/pd2lis7/
3. **예약 실행 실패·고객센터** — Play 리뷰 E B(2026-12-16): "I booked an appointment and not only never received the login but upon calling for the zoom login… I was told there was no appointment booked. When I asked to file a complaint I was refused… given an email and phone number… doesn't belong to me" https://play.google.com/store/apps/details?id=com.zocdoc.android ; Reddit cliff-terhune(72세, 청력검사): 의사 노쇼 후 "I tried to leave feedback… could not submit a review because it contained 'details about the visit.'… I will NEVER us Zocdoc again." https://www.reddit.com/r/AskNYC/comments/1d6w6ru/are_zocdoc_reviews_real_or_fake/nzk8qen/
4. **검색 커버리지·필터 결함** — Play Alicia Bobcheck(2022): "There's still no way to filter out doctors that aren't in your network… 'REDO SEARCH IN THIS AREA' button… zooms into areas that are scores of miles away… only a tenth of the actual doctors in my area are searchable" https://play.google.com/store/apps/details?id=com.zocdoc.android ; Monsae Wrath(2026-12-02): "no results in my area… there are about a dozen different eye care options alone within 20 minutes of me… use Google instead."(Zocdoc 답변: "Zocdoc lists providers who choose our platform") same URL
5. **공급자 과금(no-show/취소에도 청구·환불 거부)** — BBB 공급자(2025-05-21): "I've gotten 10+ referrals and only 1 is possibly committed… All of these result in zoc-doc charging my credit card for referrals that could never have amounted to anything… they would not connect me with a supervisor" https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints?page=7 ; 치료사: "This month, I was charged for FIVE referrals even though only two of them showed up… Claimed loss: $280" https://www.complaintsboard.com/zocdoc-b120204 ; LinkedIn Estabrook 취소 면제 cap 초과로 "referral fees for canceled appointments despite having done nothing wrong" https://www.linkedin.com/posts/estabrook7849_zocdoc-friend-or-foe-for-new-and-established-activity-7422826770065793024-20TH

## (6) 갈아타기 계기 (불만→이탈 사슬, 증거 기반)

- **커버리지 실망 → 검색 대체재**: "use Google instead"(Monsae Wrath, 위 URL) — 지역 내 platform 참여 의사 부족(Zocdoc 자체 답변 인정)이 Google·병원 직접 검색으로 이탈.
- **예약 실패·지원 거부 → 직접 예약/타 플랫폼**: "I will NEVER us Zocdoc again"(cliff-terhune), complaint 거부·엉뚱한 연락처(E B) → 병원 직통 전화 예약·경쟁 플랫폼 이동.
- **리뷰 신뢰 붕괴 → 교차 검증 습관화**: r/AskNYC 스레드 OP "Most of the reviews on zocdoc are 5 stars and those good reviews just do not look real… Maybe I am not giving zocdoc the amount of trust it deserves" https://www.reddit.com/r/AskNYC/comments/1d6w6ru/are_zocdoc_reviews_real_or_fake/ → 사용자가 Google·Yelp·Healthgrades 병행 확인.
- **공급자 이탈(질 하향) → 환자 품질 이탈**: Dr. Levine "A lot of the best hospitals and best doctors getting tired of Zocdoc… pulling out. So, you may be seeing less qualified doctors who accept Zocdoc." https://www.youtube.com/watch?v=ZkqKDUXbxTE ; 공급자 Reddit zavp2 "Not happy but still building so are keeping it up for now" (유지 중이나 불만) https://www.reddit.com/r/AskNYC/comments/1d6w6ru/are_zocdoc_reviews_real_or_fake/owwggf3/ ; SmartCustomer "Disappointed Doctor's Office": "This platform has been a huge waste of our time, energy, and resources… feels predatory" https://www.smartcustomer.com/reviews/zocdoc.com
- **가격 불투명성(환자) → 비용 공개 채널 선호**: BBB 환자(2025-05-30) "ZocDoc does not disclose the cost of the appointments… Why can't there be a ballpark estimate when you confirm an appointment?" https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints?page=7

---

# 2. Healthgrades

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 출처 URL |
|---|---|---|
| 전국민 의사 프로필 | NPI Registry 등재 모든 의사 무료 프로필 자동 생성("Profiles for Every Doctor in America", "nearly every physician… has a free profile") | https://www.healthgrades.com/ , https://www.healthgrades.com/about/healthgrades-methodologies |
| 리뷰 규모 | 15M+ patient ratings(홈) / 10M+ ratings(메소드 FAQ) / doctor-reviews 카운터 17,939,950건 | https://www.healthgrades.com/ , https://www.healthgrades.com/doctor-reviews |
| 검색·필터 | name/specialty/condition/procedure + 위치; 필터 insurance·distance·availability·reviews·gender·age·specialty; sort closest/highest rated/proprietary "most relevant"(experience+satisfaction+hospital quality+distance+availability) | https://www.healthgrades.com/about/healthgrades-methodologies FAQ |
| 예약(3경로) | ① 프로필 내 online scheduling ② appointment request(Healthgrades 팀이 대신 예약) ③ 프로필 전화번호 직접 통화 | https://www.healthgrades.com/about/healthgrades-methodologies FAQ |
| 원격진료 | telehealth 필터(availability=telehealth), on-demand telehealth 연결("Schedule a virtual visit – Find and book an on-demand telehealth appointment") | https://www.healthgrades.com/usearch?what=Mental%20Health&entityCode=PS1020&searchType=PracticingSpecialty&availability=telehealth , https://www.healthgrades.com/about |
| 병원 품질 | hospital quality measures, specialty별 Top Hospitals, Experience Check & Background Check | https://www.healthgrades.com/find-a-doctor , https://www.healthgrades.com/about/patient-reviews |
| Healthgrades Choice | 유료 영향 없음 명시; 기준 star 4.0+·최소 6 reviews·최근 5년 내 written review 5건·active license | https://www.healthgrades.com/about/healthgrades-methodologies |
| 리뷰 정책 | "Doctors can NOT pay for good reviews, nor pay to remove negative ones. Fraudulent reviews are remove immediately" | https://www.healthgrades.com/about/patient-reviews |
| 공급자 도구 | 무료 claim(photo·bio·review 응답), Elevated Profiles(유료), Advertising Solutions(OAS add-on으로 EMR 연동 예약·취소·재예약), Medchat·ai 연동(월 8,000+ appointment requests 자동화) | https://b2b.healthgrades.com/insights/blog/turn-clicks-into-appointments-5-ways-to-strengthen-your-doctor-profile/ , https://b2b.healthgrades.com/insights/case-study/healthgrades-leverages-medchats-ai-technology-to-increase-operational-efficiency-and-user-experience/ |
| 앱(과거) | map search, insurance card 저장, Care Teams(가족별), tap-to-call, Get Directions, telehealth 필터, 온라인 스케줄링 필터, office/staff/wait time 세부 평점 | https://apkfab.com/healthgrades-find-doctors-manage-your-healthcare/com.healthgrades.ally |

## (2) UX/IA 흐름

공식 FAQ 기반(출처: https://www.healthgrades.com/about/healthgrades-methodologies , https://www.healthgrades.com/find-a-doctor ):
1. 홈 상단 search bar에 name/specialty/condition/procedure + location(시/주) 입력 → 검색
2. 결과 목록: 평점·거리·provider attributes("Appt. wasn't rushed / Listened-answered questions / Found trustworthy") 노출
3. 필터: practice area·ratings·insurance accepted·distance·availability·gender·age·specialty / sort: closest·highest rated·most relevant
4. 프로필: 경력·교육·board certification·awards·care philosophy(일부 영상)·patient reviews(별점=recommend %·office/staff/wait time 세부) 
5. 예약: online scheduling(일부) / appointment request(Healthgrades 팀 중개) / 전화 — 3경로
6. 방문 전 준비: appointment guides·checklist 콘텐츠("Prepare – Learn what you need to know and which questions to ask")
7. 리뷰: 프로필 내 "LEAVE A REVIEW" 팝업 폼 → star rating(추천 가능성)·sub-ratings·optional text(community guidelines 적용)
앱 흐름(APK 설명, 위 apkfab URL): map-based search → 필터 → 프로필 → telehealth 필터·on-demand 연결 → online scheduling 필터 → tap to call → Get Directions → Care Teams(가족 구성원별) → 방문 후 rate/review.

## (3) 기술스택

- **Built In Colorado 인터뷰(2019, 데이터엔지니어링 SVP Beata Puncevic)**: "We run on AWS infrastructure… deployed in containers, and we leverage Kubernetes. The code base is primarily Python, Node.js and AngularJS, and we use Snowflake, ElasticSearch, Redis and Kafka… event-driven enterprise data platform"; 팀 스킬 "Python, Scala, Node.js, ElasticSearch, Redis, AWS, Kubernetes and Docker"; CRM UI "Angular" — https://www.builtincolorado.com/articles/working-at-healthgrades-tech-culture
- **CTO Bill Bell 인터뷰(2016)**: ColdFusion(2011) → ASP.NET services-first → "JavaScript as a first-class citizen… moved most of our front-end stack to Angular and ReactJS"; AWS 이전 완료, CloudFormation 자동 배포, hosted ELK(ElasticSearch·Logstash·Kibana)+PagerDuty — https://www.builtincolorado.com/articles/healthgrades-cto-bill-bell-interview
- **RVO Health Senior Software Engineer, Healthgrades 구인공고(2026-12)**: Backend ".NET Core, C#, Node.js, Python" / Frontend "React.js, TypeScript, Redux or Context API" / DB·캐시 "ElasticSearch/OpenSearch, Apache Solr, Redis, Snowflake, MS SQL Server, MySQL" / "GitHub-based CI/CD… AWS Cloud" — https://www.linkedin.com/jobs/view/sr-software-engineer-healthgrades-hcp-at-rvo-health-4233145444
- **재플랫폼 증거(2024-05)**: Director of SWE Morgan Stone "Healthgrades web engineering teams completed a successful re-platform off a .NET monolith… archived 79k lines of code" — https://www.linkedin.com/posts/morganstone_last-month-healthgrades-web-engineering-activity-7194102640450887680-4xeR
- LinkedIn 회사 테크스택 페이지(snowflake, salesforce, react, python, postgresql, yext, zendesk 등 50/65 표시) — https://linkedin.com/company/healthgrades

## (4) 수익모델 / 가격

- **소비자 무료·광고 기반**: "Is Healthgrades free? Yes. Healthgrades is advertiser supported and therefore free for consumers to use." — https://www.healthgrades.com/about/healthgrades-methodologies
- **의사 기본 프로필 무료 claim**, 광고 옵션은 hospital/medical group 대상, sponsored profile로 명시 표시 — same URL
- **Featured listings**: "paid listings above the organic marketplace search results… clearly marked as 'Featured'… participation or non-participation in Sponsored Results does not impact their ranking in the core marketplace search results" — same URL
- **Elevated Profiles(개인 의사/최대 100인 그룹)**: 정가 **$49.95/월 또는 $479.40/년**; 2026-12-31까지 프로모션 **$24.97/월 또는 $239.70/년(50% 할인)**; "Monthly pricing will return to $49.95 per month after the first 12 months of your subscription. Yearly… $479.40… auto-renew… cancel → profile reverts to the standard version." 포함 기능: engage with patient reviews·no competitor ads·no third-party ads·distinctive profile design·link to scheduling platform; 표준 무료 프로필 대비 competitor ads 제거 등 — https://elevated.healthgrades.com/ , https://b2b.healthgrades.com/elevated-profiles/
- **Zocdoc 연동**: "Your Zocdoc scheduling widget can appear automatically on your Elevated Profile" / "Real-time availability – Your Zocdoc schedule appears automatically on your Healthgrades profile" (2026-04-17) — https://b2b.healthgrades.com/elevated-profiles-zocdoc/ (Healthgrades가 Zocdoc 파트너 네트워크 수익 구조의 일부)
- Health systems 광고(OAS add-on 등) 단가: **미확인**(demo/문의 방식) — https://b2b.healthgrades.com/solutions/health-systems/advertising-solutions/ (경로: turn-clicks 기사)
- 공급자 과금 관련 사용자 주장(참고): "Healthgrades makes you purchase your already created profile in order to have any control over reviews… if you don't want to pay the extortion fee, those fake reviews will stay live" — ConsumerAffairs Matt(2025-08-10) https://www.consumeraffairs.com/online/healthgrades.html (단, 공식 과금 구조와 상충 가능, 주장으로만 기록)

## (5) 실제 사용자 피드백

**평점**
- Trustpilot healthgrades.com: **1.4~1.5점(54~69 reviews, 1★ 92%)** https://www.trustpilot.com/review/healthgrades.com?page=2 , https://ca.trustpilot.com/review/healthgrades.com
- ConsumerAffairs: **1.2점(331 reviews, 1★ 94%, 2026-12-24 업데이트)** https://www.consumeraffairs.com/online/healthgrades.html
- 앱: iOS 'Healthgrades Care Organizer' 마지막 확인 평점 **4.0(2,240 ratings, v3.2.0)**(제3자 트래커) https://appstor.io/app/healthgrades-right-doctors-and-hospitals-right-your-fingerti ; **2026-12-26 iTunes App Store 검색 결과 Healthgrades 앱 미검색(철회/미확인)**, Android com.healthgrades.ally Play 페이지 404(직접 확인) — 앱 현황 **미확인**

**칭찬 포인트**
- 홈페이지 사용자 증언: "Since I've found this website, I always check the reviews for any doctor I need to see." https://www.healthgrades.com/family-practice-directory
- 앱 사용자 증언(2017 스토어 설명 인용): "This app takes the crazy out of organizing my family's doctors… Mom approved!" https://www.stahuj.cz/ios/zdravi-a-fitness/healthgrades/
- 블로거 사례: 이사 후 ADHD 처방 소아과 의사 찾기 성공 https://shopperstrategy.com/informed-medical-decisions-with-the-free-healthgrades-app/

**최악 불만 Top 5(Healthgrades)**
1. **환자 리뷰 검열(부정 리뷰 미게재)** — Trustpilot michele dow(2026-04-02): "healthgrades is a scam it has to be paid for my doctors and medical facilities because they do not post anything that's negative… use another website healthgrades full on scan" https://ca.trustpilot.com/review/healthgrades.com ; Edyta Feret(2026-03-17): "They do not publish a negative reviews from patients… I assume they are paid by doctors not to publish any bad reviews." same URL ; ConsumerAffairs Emil Hartford(2025-10-19): 1★ 비뇨의학과 리뷰 게재 거부 "Healthgrades refused to post my review claiming all kinds of false and invalid reasons… revise my review and make it positive" https://www.consumeraffairs.com/online/healthgrades.html ; R. S. San Diego(2026-02-04): "Healthgrades.com only allows the positive reviews to be published… Tyrannical censorship at work!" same URL
2. **가짜 리뷰 방치·의사 반박 삭제(공급자 피해)** — Trustpilot Mike Wells(2025-02-14): "Reported an obvious fake review… The review stated we 'used a 16 gauge needle' for anesthesia… flagged for years… Healthgrades continues to justify the review and now has removed my reply." https://ca.trustpilot.com/review/healthgrades.com ; ConsumerAffairs Kelly(2026-05-06): "Had a disgruntled ex write a nasty review about me… their reply was basically that because it 'seems legit' they can't remove it… Do not trust this site." https://www.consumeraffairs.com/online/healthgrades.html ; Trustpilot Jan 31 2025: "Company uses Healthcare provider info without provider consent… There is no fact check if who left the review is an actual patient… Call for collective lawsuit" https://ca.trustpilot.com/review/healthgrades.com
3. **데이터 오류·프로필 무단 생성·탈퇴 불가** — ConsumerAffairs Lisa Atlanta(2026-11-03): "much of the data is inaccurate, incomplete, or outdated. Many physician profiles contain incorrect practice details" https://www.consumeraffairs.com/online/healthgrades.html ; Allen retired physician(2025-02-21): "They have me listed as working at my previous place of employment as well as three other facilities, where I never practiced… they wanted me to prove… I would not trust anything this company states… Yelp and US news site would be much better options." same URL ; Linda Hamburg(2026-10-30): "Revealing a provider's age to the public is completely inappropriate… And not giving providers any option to remove a profile makes things even worse." same URL ; Nasim(2025-02-27): "They also force you to keep an account open with no option to delete your account or opt out." same URL
4. **리뷰 건수의 급증 조작 의심(환자)** — Trustpilot Helen(2026-01-12): "This doctor only had 1 star reviews until August 2025. Then out of nowhere he had a dozen 5 star reviews spread throughout 2025 that were not there before… Healthgrades is lying about not posting fakes reviews" https://ca.trustpilot.com/review/healthgrades.com ; J Bronx(2026-07-10 ConsumerAffairs): "If a doctor has no reviews, as soon as I post a negative one, 20 wonderful reviews suddenly show up. I would bet my life the doctor posted all of them." https://www.consumeraffairs.com/online/healthgrades.html ; Trustpilot Jul 3 2023: "fake reviews – Dr. Jeffrey Brooks MD… All of this doctor's reviews are 4 or 5 stars. Over 400 reviews… Totally bogus." https://ca.trustpilot.com/review/healthgrades.com
5. **고객서비스·전화 스팸·계정 볼모** — ConsumerAffairs Cee(2026-10-17): "They have no support and if you 'signup' You are apparently never allowed to leave… Just let me go!!!! Delete my acct and reviews." https://www.consumeraffairs.com/online/healthgrades.html ; catherine(2025-05-14): "Extremely pushy and rude. They call over and over… they keep calling back and harassing you." same URL ; eric(2025-04-09): "I'm here because of the calls I get every day like 20-40 of them… they keep calling and insisting that I give them my Medicare info" same URL ; Thao(2026-04-08): "I wrote a request regarding a review because it is untrue and I never receive a response." same URL

(참고: 2023-10-30 뉴욕주 법무장관은 Healthgrades·Zocdoc·Vitals 등에서 리뷰를 조작한 정형외과의 Dr. Mark Mohrmann에게 $100,000 벌금 — 플랫폼들이 조작에 이용된 사례 https://ag.ny.gov/press-release/2023/attorney-general-james-secures-100000-manhattan-doctor-who-manipulated-online )

## (6) 갈아타기 계기 (Healthgrades)

- **부정 리뷰 미게재 → 타 플랫폼 이탈(환자)**: S. S. Sterling Heights(2024-10-25 ConsumerAffairs): Healthgrades 리뷰 게재 거부 후 "However, Webmd. Google, Yelp, and Vitalis all published it within a few hours." https://www.consumeraffairs.com/online/healthgrades.html ; Trustpilot May 22 2023: "This Healthgrades company is FALSE. They protect paying advertisers by not publishing negative reviews… I have connected with 14 other individuals who have witnessed this very corrupt conduct" https://ca.trustpilot.com/review/healthgrades.com
- **공급자 추천 채널 전환**: Allen Redwood(2025-02-21): "if patients wish to look up doctors and reviews… Yelp and US news site would be much better options." https://www.consumeraffairs.com/online/healthgrades.html ; C. Ellicott City(2024-02-15): "A trusted source will be on a doctor's practice website or personal webpage and even word of mouth… Do not use this trashy website." same URL
- **공급자 현장 이탈 위협**: Seren Honolulu(2024-07-24): "There is no recourse for doctors, and this makes me reluctant to continue practicing in such an area if my reputation is compromised by a few vindictive… individuals" https://www.consumeraffairs.com/online/healthgrades.html ; Trustpilot May 4 2024: "They just posting the fake negative reviews to force business pay them." https://ca.trustpilot.com/review/healthgrades.com → 유료 프로필 구매 압박→타 마케팅 채널 이전.
- **리뷰 신뢰성 상실 → AI/검색 우회**: FTC 공청회 증언(2024-02-13, Kay Dean): "The medical reviews sites weren't looking out for consumers either… suspicious review patterns on both Healthgrades and Vitals… Most review sites earn revenue from businesses advertising on their sites… creating an inherent conflict of interest." https://search.ftc.gov/system/files/ftc_gov/pdf/transcript-consumer-reviews-and-testimonials-rule-informal-hearing-feb-13-2024.pdf

---

# 3. WebMD Find a Doctor (WebMD Care, doctor.webmd.com)

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 출처 URL |
|---|---|---|
| 디렉터리 규모 | "Profiles for 3 million+ physicians", "8 million+ Physician Ratings & Reviews" | https://doctor.webmd.com/ (Wayback 2026-12-24 캡처) |
| 온라인 예약 | "Book appointments online including Video Visit and Chat Now options" — 단, 참여 프로필에 한함("those features show up on participating profiles rather than universally") | https://doctor.webmd.com/ , https://bestdoc.com/blog/patients/zocdoc-vs-webmd-care/ (2026-07-22) |
| 보험 필터 | 검색 예시 "Neurologists who take UnitedHealthcare", 조건 검색 "Dermatologists who treat children / Female OBGYNs" | https://doctor.webmd.com/ (Wayback) |
| 예약 방식(공급자) | Online Booking widget로 appointment requests → WebMD portal에서 view/accept/flag/reschedule ("Appointment requests you accept or reschedule in the WebMD portal") | https://fillthelobby.com/blog/zocdoc-for-providers (2026-10-16, WebMD help center 인용) , https://go.webmdcare.com/doctor/claim/2 |
| 병원 | award-winning hospitals by specialty, WebMD Choice Awards(환자+제공자 의견 기반 hospital recognition) | https://doctor.webmd.com/ (Wayback) , https://doctor.webmd.com/choice-awards |
| 프로필 단계 | Unclaimed / Claimed Basic(무료, contact·specialties·education·insurance 커스터마이징) / Featured(유료) | https://customercare.webmd.com/hc/en-us/articles/49306571689613-What-s-the-difference-between-an-Unclaimed-Claimed-Basic-and-Featured-Profile (2026-12-06) |
| 리뷰 | provider profiles star ratings+written reviews; 환자 리뷰 게재·신고 절차(Customer Care "Directory Profile & Reviews for WebMD/Vitals" option, NPI 필요); providers cannot remove/modify reviews | https://www.grades.com/review-sites/webmd/ (2026-10-22) |
| 공급자 유료 기능 | Featured: visit website link·click-to-call·telemedicine button·prominent placement·Online Booking widget(embeddable website/Google My Business/Facebook)·Reputation Management(8x more reviews, respond·alert·pin)·Competitive Intercept(경쟁자 Basic Profile에 노출)·remove competitor ads·account manager+monthly reporting | https://customercare.webmd.com/hc/en-us/articles/55721918507028-What-is-a-Featured-Profile-and-how-can-I-get-one (2026-11-16) , https://go.webmdcare.com/doctor/claim/2 |
| WebMD 앱(Doctor Directory 포함) | Doctor Finder(위치/도시/state/zip), 저장 기능, WebMD Rx(처방 최저가, free·no registration), Symptom Checker 등 | https://apps.apple.com/us/app/webmd-symptom-checker/id295076329 , https://play.google.com/store/apps/details?id=com.webmd.android |

## (2) UX/IA 흐름

홈페이지(Wayback 2026-12-24) 기준: 홈(doctor.webmd.com) → "Find Doctors and Dentists Near You" 위치(Zip) 입력 + specialty quick link(Cardiologist / Dermatologists who treat children / Female OBGYNs / Neurologists who take UnitedHealthcare) → 결과(specialty 디렉터리, 예: "Best Family Physicians in Los Angeles… View 4402 providers… 24398 reviews… direct you to online scheduling" https://doctor.webmd.com/providers/specialty/family-medicine/california/los-angeles ) → provider overview 페이지(평점·리뷰·View Full Profile·전화) → 예약: participating profile에서 online booking / Video Visit / Chat Now / appointment request(날짜·시간 선택, Featured) → 공급자 portal에서 request accept/reschedule → 방문 후 리뷰(provider profile rating). WebMD Choice Awards hospital rankings 별도 경로. 앱 흐름: Symptom Checker 등 메인 기능 → Doctor Directory(현재 위치/city/state/zip) → 저장. 제3자 비교(2026-07-22): "WebMD Care to research widely, and Zocdoc to lock in a specific appointment" — https://bestdoc.com/blog/patients/zocdoc-vs-webmd-care/
리뷰 신고 절차(공식): Customer Care article → Contact Us → Submit a Request → "Directory Profile & Reviews for WebMD/Vitals" 선택 → NPI·의사명·listing URL·review date 제공, 의사별 개별 제출 — https://www.grades.com/review-sites/webmd/ (인용: https://customercare.webmd.com/hc/en-us/articles/13473568974349-Updating-Correcting-Physician-Directory-Listing-or-Review-Concern )

## (3) 기술스택

- **Associate Engineer 구인공고(Newark NJ, 2026, WebMD Health Corp./Internet Brands)**: "modern JavaScript frameworks (Vue.js, React, or Angular)… RESTful APIs using Node.js/Express or Python… Preferred: SOLR / Lucene query experience" — https://www.padmi.ai/jobs/webmd/associate-engineer-job-id-2026-1484--b580143b-cb7a-41fd-b2fa-c277e3c50ca6 , https://www.indeed.com/viewjob?from=serp&jk=45adc1db22cef38c
- **Software Engineer 구인공고(Navi Mumbai, Built In)**: "C#, .NET, .NET Core, MS SQL Server, Python… Apache SOLR or Elasticsearch… Kubernetes" — https://builtin.com/job/software-engineer/11676038
- **Lead Software Engineer 구인공고(Boise)**: "C#… .Net Framework… .NET Core… SQL… RESTful web services… integrating with Electronic Health Record Systems (EHRs) such as Epic, Cerner, Meditech, eClinicalWorks… FHIR… Front-end frameworks such as React, Angular, or Vue… Docker… PostgreSQL" — https://www.talentify.io/job/lead-software-engineer-boise-idaho-us-webmd-olrovfwpnl-equal-1
- **Web Applications Developer(2021, Atlanta)**: "HTML5, CSS3, JavaScript (ES6), VueJS, jQuery… Vue.js (preferred), React.js, Angular.js… REST/SOAP/JSON… Jasmine, mocha, Cypress" — https://huntr.co/job/617471aa85b763004b6f6862
- **Alion 집계(2026-12-15, 구인공고 58건 분석)**: SQL 14%·JavaScript 12%·Python 12%·SAS; Vertica 7%·Snowflake 5%·Amazon Redshift; Azure 9%·GCP 7%·AWS 7%; Tableau 17%·jQuery·LangGraph·Playwright·Vue.js — https://alion.io/company/webmd/technologies
- WebMD Health Services 엔지니어 LinkedIn(Azure Serverless·CosmosDB·EventGrid·C# .NET 6/7·React) — https://linkedin.com/in/patrickdelancy (동일 회사 계열 참고)

## (4) 수익모델 / 가격

- **기본 프로필 무료 claim**: "CLAIM YOUR FREE BASIC PROFILE WITH WEBMD CARE DIRECTORIES" — https://go.webmdcare.com/doctor/claim/2 ; Claimed Basic free(customize contact·specialties·education·insurance) — https://customercare.webmd.com/hc/en-us/articles/49306571689613
- **Featured Profile: 공개 단가 없음, 견적 방식** — "Featured Profile: top local placement, booking, review requests, no competitor ads, syndication to Vitals, at a price given on request" (verified 2026-10-25) https://physicianads.com/directory/doctor-listing-sites/webmd-care/ ; "WebMD's help pages that we could read do not state a price… the upgrade link leads to a sales form" (2026-11-06) https://localseocitationbuilder.com/blog/vitals-webmd-doctor-profile ; WebMD support article도 가격 미기재 https://customercare.webmd.com/hc/en-us/articles/55721918507028
- **Reputation Management: 상위 유료 티어, 가격 미공개(on request)** — https://sekin.in/products/webmd-physician-directory/ (read 2026-10-15: "Featured Profile On request / Reputation Management On request / Basic Profile Free")
- **사용자 과금**: 앱 무료(Google Play "Contains ads"), WebMD Rx "100% free to use. No registration required… savings may reach up to 80% off cash price" — https://play.google.com/store/apps/details?id=com.webmd.android , 앱 리스팅
- **네트워크 광고 수익**: footer "For Advertisers – mediakit.webmd.com", "WebMD LLC, an Internet Brands company" — https://doctor.webmd.com/ (Wayback) . 의사 건당 수수료(per-booking) 모델 아님 — help center가 per-lead/per-booking 과금 플랫폼과 대비(출처: fillthelobby 인용) https://fillthelobby.com/blog/zocdoc-for-providers
- WebMD Health Corp. 자체(Nasdaq WBMD) 소속 표기는 앱 설명 중 구(舊) 문구; 현재 Internet Brands 산하 — https://doctor.webmd.com/ footer

## (5) 실제 사용자 피드백

**평점**
- WebMD 앱(iOS 'WebMD: Symptom Checker', Doctor Directory 포함): **4.73점(136,481 ratings, v11.36, 2026-11-30)** iTunes API https://itunes.apple.com/lookup?id=295076329 (페이지 https://apps.apple.com/us/app/webmd-symptom-checker/id295076329 4.7/136K)
- Google Play com.webmd.android: **4.1점(64.4K reviews, Contains ads, 10M+ downloads, updated 2026-12-08)** https://play.google.com/store/apps/details?id=com.webmd.android
- Trustpilot www.webmd.com: "Poor TrustScore 2 out of 5 106 reviews" — https://www.trustpilot.com/review/www.webmd.com (검색 캡처)
- WebMD Care 디렉터리 자체 앱: 별도 앱 없음(WebMD 앱 내 Doctor Directory) — 디렉터리 전용 평점 **미확인**; Grades.com 샘플 평균 4.6(n=21, 소표본) https://www.grades.com/review-sites/webmd/

**칭찬 포인트**
- 브로드 리서치 적합: "WebMD Care is built for that kind of browsing… strong for reading around a decision and comparing many doctors at once" https://bestdoc.com/blog/patients/zocdoc-vs-webmd-care/ (2026-07-22)
- 게재 속도: S. S.(2024-10-25 ConsumerAffairs, Healthgrades 거부 대비) "Webmd. Google, Yelp, and Vitalis all published it within a few hours." https://www.consumeraffairs.com/online/healthgrades.html
- 앱 기능 리뷰(Play, 2019-08-28, 275 helpful): "The articles, drug interaction and other utilities have been improved. This is a great tool to track and learn more about your medical needs." https://play.google.com/store/apps/details?id=com.webmd.android

**최악 불만 Top 5(WebMD Find a Doctor/WebMD Care)**
1. **비환자 평점 허용(리뷰 무결성)** — Trustpilot: "WebMD allows non-patients to rate providers. The absolutel WORST customer service and outreach." https://www.trustpilot.com/review/www.webmd.com (검색 캡처); Grades.com 가이드: "reviews on the directory are user content… There is no fact check if who left the review is an actual patient"에 준하는 규칙 부재 확인 — https://www.grades.com/review-sites/webmd/ (WebMD Guidelines는 unlawful·defamatory 등 금지, 실제 환자 여부 검증 규정 없음 확인)
2. **리뷰 답글·관리가 유료에 종속** — "WebMD's provider information page ties responding to patient reviews to its paid Reputation Management product… Its lists of Basic and Featured Profile features do not include review responses." https://www.grades.com/review-sites/webmd/ (2026-10-22) → 무료 프로필 공급자는 리뷰 대응 불가
3. **리뷰 삭제·수정 불가 + 신고 절차 과중** — "Providers cannot edit or delete reviews. Only WebMD customer service can remove one, after an internal check." 신고 시 의사별 NPI·URL·review date 개별 제출 필요 — https://www.grades.com/review-sites/webmd/ , https://customercare.webmd.com/hc/en-us/articles/13473568974349-Updating-Correcting-Physician-Directory-Listing-or-Review-Concern
4. **예약·원격진료가 참여 프로필에만 존재** — "WebMD Care promotes the ability to book appointments online, including Video Visit and Chat Now options, but those features show up on participating profiles rather than universally." https://bestdoc.com/blog/patients/zocdoc-vs-webmd-care/ ; FAQ "Yes, on participating profiles." same URL
5. **앱 품질·회귀(WebMD 앱)** — Play Debbie MacGregor(2026-12-13): "Several years ago… this used to be a very good, easy, workable app… I asked for symptoms of diabetes and got a list of drugs instead." https://play.google.com/store/apps/details?id=com.webmd.android ; Martin MG(2026-12-05): "When clicking on the profile tab, the app goes into a never-ending loop… App needs dark mode option" same URL
(참고: WebMD 네트워크 Vitals.com에서도 리뷰 폭주 사례 — HN 2010 "All her feedback was from yesterday" https://news.ycombinator.com/item?id=1479742 ; NY AG Mohrmann 사건은 Vitals(WebMD 네트워크) 포함 조작 https://ag.ny.gov/press-release/2023/attorney-general-james-secures-100000-manhattan-doctor-who-manipulated-online )

## (6) 갈아타기 계기 (WebMD Care)

- **유료 종속 구조(리뷰 대응·배치) → 무료 프로필 공급자의 이탈/유료 경쟁**: Grades.com "Replying to reviews… tied to its paid Reputation Management product… Basic and Featured Profile features do not include review responses" https://www.grades.com/review-sites/webmd/ → 경쟁 플랫폼(Google 등 무료 대응)으로 공급자 이탈 가능성.
- **견적 방식 가격(미공개) → 구매 전 타사 비교 유도**: "ask for the price and the contract term before agreeing… ask WebMD for the term, the renewal and the cancellation process in writing" https://localseocitationbuilder.com/blog/vitals-webmd-doctor-profile (2026-11-06) → 계약 조건 불투명이 전환 장벽으로 작용.
- **비환자 평점 허용(신뢰) → 환자 이탈**: Trustpilot 인용(위) "WebMD allows non-patients to rate providers"는 의사 선택 기준으로 WebMD 리뷰 신뢰도 하락 요인; 대안으로 Google·Healthgrades 병행(ConsumerAffairs S.S. 사례는 역방향-게재 속도로 WebMD 선택).
- **예약 기능 제한(참여 프로필 한정) → 예약 목적 사용자는 Zocdoc 등으로 이동**: "reach for WebMD Care to research widely, and Zocdoc to lock in a specific appointment" https://bestdoc.com/blog/patients/zocdoc-vs-webmd-care/ — 리서치 완료 후 예약 실행 단계에서 이탈하는 구조적 계기.
- **앱 회귀 불만 → 대체 건강 앱**: Debbie MacGregor 리뷰(위 Play URL)는 Symptom Checker 기능 회귀를 지적하며 과거 버전 대비 이탈 정서 시사.

---

## 교차 비교 요약 (3사, 확인된 사실만)
- **예약 완결성**: Zocdoc 즉시 예약(24/7) > Healthgrades 3경로(일부 online scheduling + Healthgrades 중개 request + 전화) > WebMD Care 참여 프로필만 online booking/Video Visit/Chat Now.
- **리뷰 검증**: Zocdoc booked-visit closed-loop(공식) vs Healthgrades/WebMD는 비환자 평점 가능(Trustpilot·Grades.com 확인) — 단 Zocdoc도 리뷰 삭제·변경 의심 제보 다수(Reddit·Trustpilot·BBB).
- **과금 방향**: Zocdoc pay-per-booking(신규환자 예약 건당, specialty/location별 상이, 사례 $45~$80/건) vs Healthgrades 구독형 Elevated $49.95/월(+광고) vs WebMD Care 무료 Basic + Featured 견적(미공개).
- **공통 리스크**: 3사 모두 2023 NY AG 리뷰조작 사건(Mohrmann)에 노출된 플랫폼(Zocdoc·Healthgrades·Vitals 포함) https://ag.ny.gov/press-release/2023/attorney-general-james-secures-100000-manhattan-doctor-who-manipulated-online ; FTC 공청회 "review sites earn revenue from businesses advertising… inherent conflict of interest" https://search.ftc.gov/system/files/ftc_gov/pdf/transcript-consumer-reviews-and-testimonials-rule-informal-hearing-feb-13-2024.pdf

**확인 불가 항목 일람(미확인)**: Zocdoc 프론트엔드 프레임워크·specialty별 공식 단가표·Enterprise 가격·Sponsored bid 최저가; Healthgrades health-system 광고 단가·OAS add-on 가격·앱 현행 평점(스토어 철회 추정); WebMD Care Featured Profile·Reputation Management 공개 가격·디렉터리 전용 앱 평점.