# 미국 의사 검색·예약 플랫폼 3사 리서치 보고서 — Zocdoc / Healthgrades / WebMD Find a Doctor(WebMD Care)

**조사일: 2026-12-26** | 작성 기준: 공식 페이지·앱스토어·구인공고·불만 게시판 1차 출처 직접 확인(webfetch), 확인 불가 항목은 **미확인** 표기. 웹서치 재시도 없음(Firecrawl 일일 한도 초과로 선행 조사 중단분은 webfetch로 재확인).

---

# 1. Zocdoc

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 1차 출처 URL |
|---|---|---|
| 실시간 예약(환자) | 앱 설명 "View providers' real-time appointment availability, select a convenient time, and click to instantly book an appointment, 24/7"; "Patients typically see a doctor within 24 to 72 hours of booking" | https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 , https://play.google.com/store/apps/details?id=com.zocdoc.android |
| 보험 필터·보험증 검증 | "Search by your insurance and city to find in-network doctors near you"; iOS 리스팅 "Doctors on Zocdoc accept nearly 20,000 different insurance plans", Android 리스팅 "over 18,000"(리스팅 간 상이); 검색 알고리즘 페이지 "if a patient chooses to provide their insurance information when they search, we prioritize displaying doctors that have told us they participate in the patient's insurance" | https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 , https://play.google.com/store/apps/details?id=com.zocdoc.android , https://www.zocdoc.com/about/how-search-works/ (웨이백 20261116054502) |
| 원격진료 | "Easily book in-person or telehealth visits that fit your schedule"(앱 리스팅) | https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 |
| 리뷰 시스템 | Verified Reviews 페이지: "All of the reviews on Zocdoc have been submitted by patients after booking an appointment that the provider indicated they attended"; Zocdoc Patient Reviews와 Partner Reviews(제3자 수집) 2종 병기; "We solicit reviews after each and every appointment"; "On Zocdoc, every review is written by an actual patient… Zocdoc will only post reviews from patients who interacted with the practice they booked their appointment with" | https://www.zocdoc.com/about/verifiedreviews/ (웨이백 20261219140215) |
| 필터 | 앱 리스팅 "Filter by what matters to you: distance, gender, ratings, and more"; 검색 알고리즘 페이지 필터 "availability, gender of doctor, and whether they see patients under age 18" | https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 , https://www.zocdoc.com/about/how-search-works/ |
| 알림·사전 문진 | 앱 리스팅 "Get automatic reminders so you never miss an appointment"; "Fill out your forms ahead of time… intake forms and insurance information on Zocdoc ahead of the visit" | https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 |
| 환자 과금 | 가격 페이지 FAQ "Booking appointments with Zocdoc is free for patients… services are completely separate from any costs patients may have… insurance copays" | https://www.zocdoc.com/business/pricing/ |
| 의사 네트워크 규모 | iOS 리스팅 "more than 250,000 providers across more than 200 specialties" vs Android 리스팅 "nearly 100,000 providers across more than 250 specialties"(리스팅 간 상이); 검색 알고리즘 페이지 "tens of thousands of independent practices and more than 60 leading hospitals and health systems participate" | https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 , https://play.google.com/store/apps/details?id=com.zocdoc.android , https://www.zocdoc.com/about/how-search-works/ |
| 검색 알고리즘 | 환자 입력(증상·방문 사유·전문과·이름)+위치+보험 기준; "gyno"→obstetrician-gynecologist 비의료 용어 매핑; 방문 사유 일치 의사만 노출; 위치 가중; "We prioritize doctors with openings… typical patient on Zocdoc books an appointment within 24 hours from the time of the search"; 클릭·예약·취소·노쇼 피드백으로 최적화; Sponsored Results는 별도 광고 상품으로 "Sponsored Results" 표기, 참여 여부는 핵심 검색 랭킹에 영향 없음, 유료 슬롯에도 환자 중심 기준 충족 필요; "Healthcare providers pay to be included in Zocdoc's marketplace"; "we do not judge or rank providers according to quality" | https://www.zocdoc.com/about/how-search-works/ (웨이백 20261116054502) |
| 의사 자격 검증 | 온보딩 시 active medical license·good standing 확인, specialty·medical education·board certification 확인 후 marketplace 승인; visit reason 자격은 independent third-party medical consultant 검증, 제공자는 정확성 계약상 의무 | https://www.zocdoc.com/about/how-search-works/ (웨이백 20261116054502) |
| Care Access Network(제휴망) | 가격 페이지 "You pay a discovery booking fee only when Zocdoc helps a patient discover and book your providers across Zocdoc.com, the Zocdoc app, or our partner sites"; 파트너 = search engines, review sites, AI assistants, insurance directories 등; "Certain partners have partnered with Zocdoc to make all bookings free to providers, such as insurance directories" | https://www.zocdoc.com/business/pricing/ |
| 공급자 도구 | Practice Solutions 이용 시 per-provider 월 서비스료 별도(가격 페이지); Book Online Button(자사 웹사이트), Google Business Profile 경유 예약 무료; Zo AI 전화 어시스턴트 페이지; 175+ integrations; developer API | https://www.zocdoc.com/business/pricing/ , https://www.zocdoc.com/blog/facts/pay-per-booking-fees-explained/ , https://www.zocdoc.com/business/ai-phone-assistant/ , https://www.zocdoc.com/business/integrations/ , https://developer.zocdoc.com/ |
| SOC 2/HITRUST | 공식 주장(검색 알고리즘 페이지 내 인증 문구) — **미확인**(해당 페이지 본문에서 재확인 안 됨) | https://www.zocdoc.com/about/how-search-works/ |

## (2) UX/IA 흐름 (검색→필터→예약→리뷰)

앱 리스팅 "HOW TO BOOK AND MANAGE CARE WITH ZOCDOC"(출처: https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 ):
1. **Search and compare** — specialty·symptom + location·availability·insurance 입력 → in-network 제공자 목록; 프로필(professional statements·education background·photos·verified reviews and ratings) 비교
2. **Instantly book** — 실시간 가용 슬롯 확인 → 시간 선택 → 24/7 즉시 예약
3. **Prepare for your appointment** — 사전 인테이크 폼·보험 정보 입력
4. **Stay on top of your healthcare** — 알림·맞춤 추천·재예약("View your care team and easily rebook")

검색 알고리즘 페이지 보완(출처: https://www.zocdoc.com/about/how-search-works/ ): 검색창에 symptom·visit reason·specialty·doctor's name + location + insurance 입력 → 환자 중심 기준(visit reason·insurance·location·availability) 순위 → 필터(availability·gender·under-18) → 지도로 범위 조정. 리뷰는 예약 후 provider가 내원 표시한 환자만 작성(출처: https://www.zocdoc.com/about/verifiedreviews/ ).

공급자 측 흐름: EHR 연동·캘린더 통합으로 실시간 가용성 동기화(출처: provider-help 10859404 "If you use a Calendar Integration you can cancel directly in your EHR"). 예약 통계 43% off-hours — **미확인**(선행 블로그 인용, URL 복원 안 됨).

## (3) 기술스택

- **Staff Software Engineer, Appointment Management(채용공고, 게시 2026-10-12)**: "primarily using C#/.NET and AWS technologies (DynamoDB, Lambdas, SQS/SNS, Kinesis). We also use React/TypeScript on the frontend"; NYC base $180,000–$270,000 — https://job-boards.greenhouse.io/zocdoc/jobs/8265706 (게시판: https://boards.greenhouse.io/zocdoc )
- 채용 게시판 현행 엔지니어링 직무: Senior Software Engineer Data(8227741), Senior Staff Software Engineer Interop(8072568), Staff Software Engineer Care Access Network(8415009), Senior Software Engineer Zo(8446991), Staff Platform Engineer AI Enablement(7994223) 등 — https://boards.greenhouse.io/zocdoc , https://boards.greenhouse.io/zocdoc?page=2
- **테크블로그**: AI/Claude Code 중심 게재("How AI Is Changing the Way Data Science Works at Zocdoc", "If CEOs Expect Our Teams to Use AI, We Must Go First" CEO Oliver Kharraz 등) — https://www.zocdoc.com/techblog/
- 프론트엔드 프레임워크(React) 구체 확인: 채용공고 8265706 "React/TypeScript on the frontend"로 확인
- 데이터 플랫폼(Snowflake 등) 세부: **미확인**(관련 공고 원문 미확보)

## (4) 수익모델 / 가격

**현행 공식 모델 — pay-per-booking(discovery booking fee)**
- 가입비·구독료 없음, Zocdoc가 환자 유입·예약에 기여할 때만 booking fee(출처: https://www.zocdoc.com/business/pricing/ )
- provider-help #10859404 "Understanding Zocdoc pricing and billing": 신규 환자가 Zocdoc 앱·웹사이트를 통해 예약 시 one-time booking fee, **예약 시점에 청구, 내원 여부와 무관**; 전문과·지역별 상이(복수 전문과 제공자는 최고 요율 전문과 기준); 요율은 외부 기관 fair market value 분석(노쇼·환자 취소율 반영); 기존 환자 예약·Book Online Button·Google Business Profile 경유는 무료; 월 초 전월 30일분 인보이스; 신규/기존 오기재 7일 내 claim → 확인 시 credit; 24시간 내 취소는 선의 면제 가능(예약 후 24시간 내·진료 전 취소 시 청구 안 될 수 있음); booking fee를 환자에게 전가 금지(User Agreement·Community Standards 위반 시 플랫폼 제거 사유) — https://www.zocdoc.com/provider-help/en/articles/10859404-understanding-zocdoc-pricing-and-billing (웨이백 20260415150322)
- Paper Gown 블로그(2025-12-17): "pay when a new patient books with a new provider"; 마케팅 수수료로 방문 결과와 무관; 월 spend cap(Sponsored Results 비용 불산입), spend 일시 정지, 개별 provider off 가능; 무료 채널(Book Online Button·Google Business Profile·select healthcare platforms) — https://www.zocdoc.com/blog/facts/pay-per-booking-fees-explained/

**요금제 전환 이력(2019)**
- CNBC(2019-01-29): 구독제 철폐·건당 과금 전환; "A typical subscription charge comes to $3,600 a year per doctor"; NY 피부과 Peter Chien "$35 for a new patient and $80 if the person is seeing a procedural dermatology specialist… costs would go up seven-fold"; booking fee는 노쇼에도 적용; NY 4/1 시행·주별 롤아웃; 이미 5개주 시행, 첫 주 provider 참여 +80%; Medicare/Medicaid NY 환자 "until we have affirmative confirmation that it's okay" 중단 — https://www.cnbc.com/2019/01/29/zocdoc-moves-ahead-with-its-new-business-model-change.html
- Fierce Healthcare(2019-08-28): "physicians now pay an annual licensing fee that starts at $299, which covers account setup and maintenance, rather than the previous price of $3,000 a year"; "charge for new patients booking through Zocdoc that ranges from $35 to $110 based on their specialty"; primary care < high-priced specialists; existing patient bookings는 연 라이선스료에 포함; third-party valuation firm이 주별·전문과별 단가 산정; 8개주(GA CO WA PA CT NY NJ IN) 운영; GA 2018-04 첫 전환 provider 참여 약 +100%; NYU Langone·ENT & Allergy Associates 계약 해지; ENT Dan Arick "$60 booking fee" 웹사이트 링크 회피; Andras Fenyves "If there's anyone that wants to compete with them, I will sign up immediately"; 누적 투자 $223M(Benioff·Bezos·Goldman·Khosla) — https://www.fiercehealthcare.com/practices/some-new-york-doctors-unhappy-about-zocdoc-s-new-pricing-model-company-says-it-was (웨이백 20190829175939)

**사용자 제보 실제 과금 사례(금액, 불만 게시판)**
- PRAJAKTA A(2020-08-28, 마취통증의학과 개원의): "$80 per new patient visit… charged about $450–480 for 6 patients who have yet to show up… charged… within 24 hours of making the appointment regardless of the outcome… all requests for refund have been denied" Loss $400 — https://www.pissedconsumer.com/zocdoc/RT-F.html
- Diane Batshaw Eisman(2021-07-16): "$40 for each patient that booked… after a little more than a month… almost $3000… partner is charged 85 dollars per booking as he is a cardiologist. Nobody told me" — https://www.complaintsboard.com/zocdoc-b120204
- Provider-CO(2021-06-24, 침술사): "annual contract, paying $300+ up front… $30 per patient booking… lost $30 on each… approximately $120 per month… terminated my account early losing out of 3 more months" — https://www.complaintsboard.com/zocdoc-b120204
- T. Jacobi(2024-03-05): "$35 per new patient booking (finder's fee)… monthly budget of say $300… budget down to $0… no longer found on Zocdoc until replenished" — https://www.complaintsboard.com/zocdoc-b120204
- Angelique Leal-hatim(2021-03-03): "still getting billed 85.00 per patient scheduled even when a patient puts the WRONG INSURANCE INFORMATION" — https://www.complaintsboard.com/zocdoc-b120204
- fuzzypen(2026-09-04): "charged $657.00 for random bookings overnight… fake contract charging me 73.00 per referral" — https://www.complaintsboard.com/zocdoc-b120204
- Hatice Y(2020-12-10): "Additional unauthorized charges… Loss $2000" — https://www.pissedconsumer.com/zocdoc/RT-F.html
- 환자 과금: 예약 자체 무료(공식) — https://www.zocdoc.com/business/pricing/ ; 환자 late cancellation fee 사례(2025-03-06 BBB) — **미확인**(BBB 페이지 봇 차단, 선행 캡처 URL: https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints?page=7 )
- Enterprise Solutions 가격: **미확인**(demo 요청 방식, https://www.zocdoc.com/about/enterprise/ )

## (5) 사용자 피드백(평점·리뷰 인용·칭찬·최악불만 Top5)

**평점**
- iOS 'Zocdoc - Find and book doctors': App Store 페이지 **4.9 out of 5, 192K Ratings**(v4.249, 4d ago) — https://apps.apple.com/us/app/zocdoc-find-and-book-doctors/id391062219 ; iTunes Lookup API averageUserRating 4.88(userRatingCount 191,989, v4.249, currentVersionReleaseDate 2026-12-21) — https://itunes.apple.com/lookup?id=391062219
- Google Play com.zocdoc.android: **4.8★/5.8만 리뷰**(선행 확보 수치, Play 정적 HTML 평점 미노출) — https://play.google.com/store/apps/details?id=com.zocdoc.android
- PissedConsumer ZocDoc: 2.7/5(6 reviews, 67% unfavorable) — https://www.pissedconsumer.com/zocdoc/RT-F.html
- ComplaintsBoard ZocDoc: 1.6/5(10 reviews·35 complaints, 해결 1건/2%) — https://www.complaintsboard.com/zocdoc-b120204
- Trustpilot zocdoc.com: **미확인**(직접 fetch 403; 선행 확보: 1,389 reviews overview 문구 "reviewers overwhelmingly had a great experience… unexpected provider switches or insurance discrepancies") — https://www.trustpilot.com/review/www.zocdoc.com
- BBB 3년 155건/최근 12개월 40건: **미확인**(봇 차단) — https://www.bbb.org/us/ny/new-york/profile/doctor-referral/zocdoc-0121-133783/complaints

**칭찬 포인트(인용)**
- iOS Hbcroze2(2026-12-08): "I have never seen a website that you can find any type of doctor… it already knew what insurance I had! This website literally saved my life… I was able to find an amazing psychiatrist" — https://apps.apple.com/us/app/391062219?see-all=reviews&platform=iphone
- iOS Lataslata(2026-11-17): "Their customer service team reached out to me on a Sunday to let me know and make sure I got rescheduled for the same day with a different doctor… Will continue using Zocdoc" — same URL
- iOS Shama155(2026-08-27): "it has been great finding doctors who can see at a short notice… Otherwise we will end up calling 10s of doctors offices and they will give appointments 2-3 months out" — same URL
- iOS HillaryLynne8507(2026-08-28): "I recently changed my insurance and none of my doctors were in network… Until I found ZocDoc! They make it so easy to find doctors that are in-network" — same URL
- iOS Bandita1(2026-08-26): "It located the Dr I wanted to see and took my insurance. I made my appointment in less than 10 mins. I find it so much easier than searching through my health insurance website" — same URL
- ComplaintsBoard M. Konopelski(공급자): "ZocDoc has been absolutely incredible for my practice… patients love how easy it is to book with me… reviews are great because it's not just the annoyed people who leave reviews" — https://www.complaintsboard.com/zocdoc-b120204

**최악 불만 Top 5(Zocdoc)**
1. **예약 후 24시간 내·노쇼에도 청구·환불 거부(공급자 과금)** — PRAJAKTA A 인용(위 PissedConsumer URL); Diane Batshaw Eisman "$3000… cardiologist 85 dollars" (ComplaintsBoard URL); Provider-CO "$30 per booking… lost money despite almost 30 5-star patient reviews… STAY AWAY" (ComplaintsBoard URL)
2. **전문과별 단가 미고지·청구 불일치** — Angelique "85.00 per patient… wrong insurance… ALL ZOCDOC WANTS IS TO COLLECT MONIES WITHOUT TRULY EARNING IT"(ComplaintsBoard URL); fuzzypen "$73 per referral… fake contract"(ComplaintsBoard URL)
3. **예약 실행 오류·정보 오류로 환자 피해** — FrankQ0223(2018-10-29): "It stated that Dr. Paul M. Brisson… was in my network… She then tells me that Dr. Brisson was not in Cigna Open Access Plus Network and my fee would be $540.00… he is never in the office on Mondays"(ComplaintsBoard URL); Michael Gasparino(2022-05-20): "office was dark… waited 40 minutes… spent over 100.00 and never saw the doctor"(ComplaintsBoard URL); Sbdom(2021-05-25): "False medical listings… The 'doctor' I saw did not attend medical school… Zocdoc did not publish my review"(ComplaintsBoard URL)
4. **리뷰 미게재·검열** — Sbdom 인용(위); Elizabeth KittyCat(2022-04-12): covid vaccine 무료임에도 "since I don't have insurance I'm paying for the visit myself… The site doesn't provide the cost"(ComplaintsBoard URL); iOS bansaibill(2026-09-11): "It used to be really good, but lately there seem so few doctors… set the filter for within a mile and it came up with 2… I looked at my insurance site and there were probably more than 50"(App Store see-all URL)
5. **고객센터·계정 볼모** — B. Cormier(2024-03-02): "Could NOT be a worse medical assistance site… What is this cloak of secrecy at Zocdoc?"(ComplaintsBoard URL); Arun Sekaran(2022-12-01 댓글): "Zocdoc is a complete fraud and has to be investigated… suspended my account"(ComplaintsBoard URL); PissedConsumer JoanMary H(2026-12-17): "I made an appointment online, but I don't know how to use the code part"(PissedConsumer URL)

## (6) 갈아타기 계기

- **공급자 과금 부담 → 경쟁 플랫폼 즉시 전환 의사**: Andras Fenyves "Right now they don't have a good competitor. If there's anyone that wants to compete with them, I will sign up immediately"(Fierce Healthcare URL); NYU Langone 자체 온라인 스케줄링 시스템 보유로 계약 미갱신(동일 기사)
- **대형 그룹 이탈 → 환자 커버리지↓**: ENT & Allergy Associates(미국 최대 ENT) 계약 해지(동일 기사); iOS bansaibill Manhattan 내 1마일 필터 결과 2건 vs 보험사 사이트 50+ → 보험사 디렉터리·Google 직접 검색 이탈(App Store see-all URL)
- **예약 실패·환불 거부 → 직접 예약/타 플랫폼**: Michael Gasparino Lyft $98 보상 요구(ComplaintsBoard URL); Lisa Guess(2021-11-16): 병원 사무실이 ZocDoc 예약 취소·재예약 강요 "It is very disappointing… not easy to establish medical care in a new state"(ComplaintsBoard URL)
- **리뷰 신뢰↓ → 교차 검증**: Sbdom "Zocdoc did not publish my review… encourage the fraud"(ComplaintsBoard URL); BBB 환자(2025-05-30) 부정 리뷰 삭제 문의 — **미확인**(봇 차단, 선행 캡처 BBB page=7 URL)
- **가격 비공개(환자) → 비용 공개 채널 선호**: Elizabeth KittyCat covid vaccine 비용 미표시(ComplaintsBoard URL); FrankQ0223 $540 surprise fee(ComplaintsBoard URL)

---

# 2. Healthgrades

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 1차 출처 URL |
|---|---|---|
| 전국민 의사 프로필 | "making profiles available for nearly every physician in America. Every doctor or other healthcare professional who has a listing with the National Professional Identifier Registry has a free profile"; 무료 claim으로 photo·care philosophy 추가 가능 | https://www.healthgrades.com/about/healthgrades-methodologies (웨이백 20261224152312) |
| 리뷰 규모 | "Profiles on Healthgrades feature more than 10 million patient ratings" | same URL |
| 검색·필터 | name/specialty/condition/procedure + location; 필터 insurance·distance·availability·patient reviews·gender·age·specialty; sort closest/highest rated/proprietary "most relevant"(experience + satisfaction ratings + hospital quality scores + distance + appointment availability) | same URL |
| 예약 3경로 | ① 프로필 내 online scheduling ② appointment request("request the appointment and our Healthgrades teams book it for you with the doctor") ③ 프로필 전화 직접 통화; "You will get an appointment reminder… either from Healthgrades or from the provider"; 취소는 의사 사무실 직접 전화 | same URL |
| Featured listings(광고) | "paid listings above the organic marketplace search results… clearly marked as 'Featured'… participation or non-participation in Sponsored Results does not impact their ranking in the core marketplace search results"; sponsored profiles 명시 표시 | same URL |
| Healthgrades Choice | 유료 영향 없음 명시; 경험(claims data 6개월 갱신)·병원 품질(연 1회)·환자 만족·medical sanctions(월 2회) 기준; "have not paid for or influenced this designation in any way" | same URL |
| Patient Favorite | star 4.0 이상·최소 6 reviews·최근 5년 내 written review 5건·active license 무징계; badge 유료·영향 없음 | same URL |
| 리뷰 정책 | "Do doctors pay for good reviews? No… pay to have bad reviews removed? No"; "Fraudulent reviews are immediately removed"; 게재 전 confirmation·auditing process; guidelines 위반(명예훼손·모욕 등) 미게재, 5일 내 미게재 시 미게재 가능성 안내; 리뷰 수정·삭제는 계정 'My Reviews' 또는 Reviews@healthgrades.com | same URL |
| 공급자 도구 | 무료 claim(photo·bio·review 응답은 Elevated Profiles 유료 기능), Elevated Profiles(개인/최대 100인 그룹), Advertising Solutions(health systems 대상) | https://premium.healthgrades.com/ , https://b2b.healthgrades.com/elevated-profiles/ , https://www.healthgrades.com/about/press-room |
| 병원 품질 | risk-adjusted mortality·in-hospital complications 기반 hospital ratings, annually review; America's Best Hospitals·Specialty Excellence 등 어워드 | same URL |
| Experience Check & Medical License Public Record Check | 프로필 내 경험(condition/procedure treatment frequency)·의료 면허 공개 기록(malpractice·disciplinary·board actions) | same URL |
| LGBTQ+ affirming badge | 프로필 배지로 Diversity·inclusivity 제공자 연결 | same URL |
| 계정 | 무료 consumer account로 save doctors·"request/book online appointments for featured doctors" | same URL |
| 소유 | "Healthgrades is an RVO Health company"(© 2026 Healthgrades Marketplace LLC); Wikipedia: RVO Health는 Red Ventures와 Optum(UnitedHealth Group)의 파트너십, 2022년 설립 | https://www.healthgrades.com/about/healthgrades-methodologies (footer) , https://en.wikipedia.org/wiki/Healthgrades |

## (2) UX/IA 흐름 (검색→필터→예약→리뷰)

공식 FAQ 기반(출처: https://www.healthgrades.com/about/healthgrades-methodologies ):
1. 홈 상단 search bar에 name/specialty/condition/procedure + location 입력 → 검색(FAQ "How do I find a doctor on your site?")
2. 결과 필터 insurance·distance·availability·patient reviews·gender·age·specialty / sort closest·highest rated·most relevant
3. 프로필: 경력·교육·board certification·awards·care philosophy(claim 시)·patient reviews(별점=recommend %·office/staff/wait time 세부 — Wikipedia: survey evaluates "a doctor's communication skills, the friendliness of the office staff, and whether it's easy to get an urgent appointment" https://en.wikipedia.org/wiki/Healthgrades )
4. 예약: ① online scheduling(일부) ② appointment request(Healthgrades 팀 중개) ③ 전화 — 3경로(FAQ Appointments)
5. 방문 전 준비: appointment guides·checklist 콘텐츠(https://resources.healthgrades.com/right-care/appointment-guides , footer 링크)
6. 리뷰: 프로필 "LEAVE A REVIEW" 클릭 → pop-up form(FAQ "How do I leave a review for a doctor?"); 계정으로 수정·삭제 가능(FAQ)
- 앱: Healthgrades 공식 앱은 App Store 검색 결과 없음(iTunes search term=healthgrades 46건 중 Healthgrades 앱 0건 — 직접 확인), Google Play com.healthgrades.ally 404(직접 확인) → 앱 현황 **삭제·미확인**, 앱 평점 **미확인**(스토어 철회)

## (3) 기술스택

- Built In Colorado(2019-05-01) Beata Puncevic SVP Data Engineering: "We run on AWS infrastructure… deployed in containers, and we leverage Kubernetes. The code base is primarily Python, Node.js and AngularJS, and we use Snowflake, ElasticSearch, Redis and Kafka… event-driven enterprise data platform"; 팀 스킬 "Python, Scala, Node.js, ElasticSearch, Redis, AWS, Kubernetes and Docker"; CRM UI Angular(Ashwin Rao "building new UI components in Angular… NoSQL queries") — https://www.builtincolorado.com/articles/working-at-healthgrades-tech-culture
- CTO Bill Bell 인터뷰(2016-08-24): 2011 ColdFusion→ASP.NET services-first 전환 → "JavaScript as a first-class citizen… moved most of our front-end stack to Angular and ReactJS"; healthgrades.com AWS 이전 완료·CloudFormation 자동 배포·hosted ELK(ElasticSearch·Logstash·Kibana)+PagerDuty — https://www.builtincolorado.com/articles/healthgrades-cto-bill-bell-interview
- RVO Health(모회사) 채용: LinkedIn "Sr Software Engineer, Healthgrades HCP" 공고(React.js·TypeScript·Redux·.NET Core·C#·Node.js·Python·ElasticSearch/OpenSearch·Solr·Redis·Snowflake·MS SQL·AWS Cloud GitHub CI/CD) — **미확인**(공고 삭제 404, 선행 캡처 URL: https://www.linkedin.com/jobs/view/sr-software-engineer-healthgrades-hcp-at-rvo-health-4233145444 )
- RVO Health Early Careers Data Analyst 공고: Python/R·SQL·Pandas·Tableau 데이터 분석 툴킷, hybrid Charlotte(1101 Red Ventures Dr Fort Mill SC) — https://rvohealth.com/job-position

## (4) 수익모델 / 가격

- **소비자 무료·광고 기반**: "Is Healthgrades free? Yes. Healthgrades is advertiser supported and therefore free for consumers to use." — https://www.healthgrades.com/about/healthgrades-methodologies
- **의사 기본 프로필 무료 claim**(update.healthgrades.com), 광고 옵션은 hospital/medical group 대상, sponsored profile 명시 — same URL
- **Elevated Profiles(개인 의사/최대 100인 그룹) 정가 $49.95/월 또는 $479.40/년** — https://b2b.healthgrades.com/elevated-profiles/ ("Elevated plans are $49.95 per month or $479.40 annually"); 2026-12-31까지 50% 할인 프로모션 **$24.97/월 또는 $239.70/년**("Save 50% on an Elevated profile. Offer ends December 31, 2026… Monthly pricing will return to $49.95 per month after the first 12 months of your subscription" — 프로모션 종료 후 정가 복귀 문구는 premium 페이지 캡처 기준) — https://premium.healthgrades.com/
- Elevated Profile 포함 기능: no competitor listings·no consumer ads·distinctive profile design·integrated scheduling link(자사 예약 시스템 링크); premium 페이지 "Your Zocdoc scheduling widget can appear automatically on your Elevated Profile… Not currently on Zocdoc? You can add your own custom scheduling link" — https://premium.healthgrades.com/ , https://b2b.healthgrades.com/elevated-profiles/
- 100인 초과 그룹: elevatedprofile@healthgrades.com 문의 — https://premium.healthgrades.com/
- **Zocdoc 제휴**: Healthgrades 보도자료(2025-12-04) "Zocdoc Now Powers Real-time Appointment Booking on Healthgrades, Improving Patients' Access to Care" — https://resources.healthgrades.com/about/press-room/zocdoc-now-powers-real-time-appointment-booking-on-healthgrades-improving-patients-access-to-care (지역 차단으로 원문 미확보, 제목·일자는 보도자실 목록 캡처 기준 https://www.healthgrades.com/about/press-room 웨이백 20261220175629); Zocdoc provider-help 관련 문서 "How Zocdoc partners with Healthgrades"(2026-04 캡처 내 관련 문서 링크, 현재 404) — https://www.zocdoc.com/provider-help/en/articles/12977267-how-zocdoc-partners-with-healthgrades
- Health systems 광고(OAS add-on 등) 단가: **미확인**(demo/문의 방식, https://b2b.healthgrades.com/solutions/health-systems/advertising-solutions/ )
- 공급자 과금 주장(참고): ConsumerAffairs Matt(2025-08-10) "Healthgrades makes you purchase your already created profile in order to have any control over reviews… if you don't want to pay the extortion fee, those fake reviews will stay live"(공식 과금 구조와 상충 가능, 주장으로 기록) — https://www.consumeraffairs.com/online/healthgrades.html

## (5) 사용자 피드백(평점·리뷰 인용·칭찬·최악불만 Top5)

**평점**
- Trustpilot healthgrades.com: **1.4/5(89 reviews, 1★ 92%)**(선행 확보 수치, 직접 fetch 403) — https://www.trustpilot.com/review/healthgrades.com ; 웨이백 2023-06-11 캡처: TrustScore 1.9/18 reviews(1★ 83%) — https://web.archive.org/web/20230611154325/https://www.trustpilot.com/review/healthgrades.com
- ConsumerAffairs: **1.2(331 reviews, 1★ 94%, updated Dec. 24, 2026)** — https://www.consumeraffairs.com/online/healthgrades.html
- SmartCustomer(구 SiteJabber): **2.7(135 reviews, 1★ 59%)** — https://www.sitejabber.com/reviews/healthgrades.com (SiteJabber→SmartCustomer 리브랜드, redirect 확인)
- PissedConsumer Healthgrades: 1.4/120 Reviews "I write a factual review that Healthgrades refused to publish…" — https://healthgrades.pissedconsumer.com/review.html (ZocDoc 페이지 내 similar companies 목록)
- 앱: 스토어 삭제로 **미확인**(App Store 검색 0건·Play 404 직접 확인)

**칭찬 포인트(인용)**
- ConsumerAffairs Kerry Cadillac MI(2026-02-25, 환자): "Dr. \*\* is a 5 star Dentist!… compassionate care, supportive office staff, easy to talk to and listens… Patient for life" — https://www.consumeraffairs.com/online/healthgrades.html
- ConsumerAffairs D Nashville TN(2026-01-15, 환자): "Dr \*\*… best bedside manner… travel over 315 miles to my appointment… staff Nancy and the team are awesome" — same URL
- SmartCustomer Mary M(2024-06-13, 환자): "Dr. Svestks listens… wonderful bedside manner… I had the best experience with him and Fair oaks hospital" — https://www.sitejabber.com/reviews/healthgrades.com
- SmartCustomer Max T(2022-01-06, 환자): "Dr Joseph Ricotta performed a difficult procedure… highly recommended… I will be back on the tennis courts in about a month" — same URL
- Trustpilot Marilee(2020-06-02, 5★): "Easy to use! Plus, trustworthy reviews… clinical quality ratings for hospitals are especially helpful… I found my orthopedic surgeon thanks to Healthgrades!" — https://web.archive.org/web/20230611154325/https://www.trustpilot.com/review/healthgrades.com

**최악 불만 Top 5(Healthgrades)**
1. **부정 리뷰 미게재·검열(환자)** — Artur Omaha NE(2026-11-23): "They refused and don't publish honest opinions about doctors and dentist. I would not rely on their website at all"(ConsumerAffairs URL); R. S. San Diego(2026-02-04): "only allows the positive reviews… Tyrannical censorship at work"(ConsumerAffairs URL); Emil Hartford(2025-10-19): 1★ 비뇨의학과 리뷰 게재 거부 "they just wanted from me to revise my review and make it positive"(ConsumerAffairs URL); Cam Rio Rancho(2026-03-26): "They will force you to change your review if it's negative"(ConsumerAffairs URL)
2. **가짜 리뷰 방치·공급자 피해(반박 삭제)** — Kelly New York(2026-05-06): "Had a disgruntled ex write a nasty review… because it 'seems legit' they can't remove it… all they have to do is check a box saying they were a patient"(ConsumerAffairs URL); Mike Frisco(2025-02-13): fake review "'used a 16 gauge needle'… flagged for years… now has removed my reply"(ConsumerAffairs URL); L. G. Aurora(2025-01-31): "steal/buy Healthcare provider info and opens an account without consent… Waiting for a mass collective lawsuit"(ConsumerAffairs URL); Seren Honolulu(2024-07-24): "slandered by a drug seeker… There is no recourse for doctors… reluctant to continue practicing in such an area"(ConsumerAffairs URL)
3. **데이터 오류·프로필 무단 생성·탈퇴 불가** — Lisa Atlanta(2026-11-03): "much of the data is inaccurate, incomplete, or outdated. Many physician profiles contain incorrect practice details"(ConsumerAffairs URL); Allen Redwood City(2025-02-21, 은퇴 의사): "They have me listed as working at my previous place… three other facilities, where I never practiced… Yelp and US news site would be much better options"(ConsumerAffairs URL); Linda Hamburg(2026-10-30): "Revealing a provider's age… not giving providers any option to remove a profile"(ConsumerAffairs URL); Nasim Chicago(2025-02-27): "force you to keep an account open with no option to delete"(ConsumerAffairs URL)
4. **리뷰 급증 조작 의심** — J Bronx NY(2026-07-10): "If a doctor has no reviews, as soon as I post a negative one, 20 wonderful reviews suddenly show up. I would bet my life the doctor posted all of them"(ConsumerAffairs URL); Ginny D New York(SmartCustomer 2023-04-09): "bombard me with requests for reviews… high volume of 5 Star surveys results in real negative reviews getting buried or deleted… Healthgrades is deceptive"(sitejabber URL); Rd R California(SmartCustomer 2023-06-11): "Not honest with ratings and never display all reviews… never update the Star rating after one star negative reviews are accepted"(sitejabber URL)
5. **고객서비스·전화 스팸·계정 볼모** — Cee Philadelphia(2026-10-17): "They have no support and if you 'signup' You are apparently never allowed to leave… Just let me go!!!! Delete my acct and reviews"(ConsumerAffairs URL); catherine Mission Viejo(2025-05-14): "Extremely pushy and rude. They call over and over… keep calling back and harassing you"(ConsumerAffairs URL); eric Tampa(2025-04-09): "calls I get every day like 20-40 of them… insist that I give them my Medicare info and start swearing"(ConsumerAffairs URL); Trustpilot Tiffany Najberg(2023-05-30): "Mission Impossible: Contact Healthgrades… I am losing many patients because they have me located in Virginia and I am actually in Louisiana… trying for YEARS… never, ever respond"(웨이백 Trustpilot URL)
- 참고(평점 방법론 비판): Wikipedia "ratings have been criticized for oversights in the methodology… Nash et al. 'black box' rating scales"; JAMA 2002 Krumholz "standardized mortality rates were comparable or even better in the lower-rated hospital in more than 90% of the comparisons"; 2010 AOL auto-renew 비판(2011년 consumer credit card product 전면 중단); Consumer Reports 2016 malpractice 미공개 사례 — https://en.wikipedia.org/wiki/Healthgrades

## (6) 갈아타기 계기 (Healthgrades)

- **부정 리뷰 미게재 → 타 플랫폼 이탈(환자)**: S. S. Sterling Heights(2024-10-25): Healthgrades 게재 거부 후 "Webmd. Google, Yelp, and Vitalis all published it within a few hours" — https://www.consumeraffairs.com/online/healthgrades.html ; Trustpilot Ron(2023-05-22): "They protect paying advertisers by not publishing negative reviews… I have connected with 14 other individuals who have witnessed this very corrupt conduct" — https://web.archive.org/web/20230611154325/https://www.trustpilot.com/review/healthgrades.com
- **공급자 추천 채널 전환**: Allen(은퇴 의사) "Yelp and US news site would be much better options"(ConsumerAffairs URL); C. Ellicott City(2024-02-15): "A trusted source will be on a doctor's practice website or personal webpage and even word of mouth… Do not use this trashy website"(ConsumerAffairs URL)
- **공급자 현장 이탈 위협**: Seren Honolulu "reluctant to continue practicing in such an area if my reputation is compromised"(ConsumerAffairs URL); Susan K Colorado(SmartCustomer 2022-12-03): "scolding me and threatening I could be banned… The site is corrupt catering to Doctors who have paid accounts"(sitejabber URL)
- **유료 종속(리뷰 통제) → 타 마케팅 채널**: Matt Portland "extortion fee"(ConsumerAffairs URL); SmartCustomer Elena C(2025-01-31): "Call for collective lawsuit… no support to remove the review even if flagged"(sitejabber URL)
- **평점 방법론 신뢰↓ → AI/검색 우회**: Wikipedia black box 비판·JAMA 2002 90% 비교(Nash et al. 인용) — https://en.wikipedia.org/wiki/Healthgrades

---

# 3. WebMD Find a Doctor (WebMD Care, doctor.webmd.com)

## (1) 핵심 기능 인벤토리

| 기능 | 내용 | 1차 출처 URL |
|---|---|---|
| 디렉터리 규모 | 홈 "Profiles for **3 million+ physicians**"; "8 million+ Physician Ratings & Reviews"; "Book appointments online including Video Visit and Chat Now options"; "Find award winning hospitals by specialty" | https://doctor.webmd.com/ (웨이백 20261224104722) |
| 검색 예시 | 홈 quick link "Cardiologist / Dermatologists who treat children / Female OBGYNs / Neurologists who take UnitedHealthcare"(보험+조건 검색) | same URL |
| WebMD Choice Awards | "the only hospital recognition program based on the opinion of patients and health care providers" | same URL |
| 프로필 단계(공급자) | Basic Profiles(무료 claim: Contact Information·Ratings & Reviews·Specialties·Education & Training·Accepted Forms of Insurance) / Featured Profiles(Everything in Basic + Prominent Placement·Removal of Competitor Ads·Online Booking·Click-to-Call Button·Visit Website Button·Competitive Intercept·Dedicated Account Manager·Reporting Dashboard·Branding Opportunities & more) / Featured Profiles & Reputation Management(Everything in Basic & Featured + Manage Reviews Across Multiple Directories·Reveal Patient Sentiment·Compare Reputation with Selected Competitors·Syndicate Reviews Across Directories) | https://doctor.webmd.com/learnmore (웨이백 20261210034452) |
| 온라인 북킹 위젯 | "All Featured Profiles include a customizable Online Booking widget. With Online Booking you can choose appointment types, procedures, and embed the calendar widget onto your practice's website"; Attract Patients: visit website link·click-to-call·optional telemedicine services button, "prominently placed across both WebMD and Vitals directories" | same URL |
| Reputation Management | "Capture 8x more reviews with Reputation Management. Now you can respond to patient reviews, receive alerts when new reviews are posted, and pin your most impactful reviews to the top of your profile" | same URL |
| 방문자 수 | "18 million Unique monthly visitors… 1 in 4 Adults use WebMD every month… 85% Of users see a doctor in 30 days… 14 million Doctor reviews & ratings" | same URL |
| 검색 경로 | "Patients can search provider profiles on both WebMD and Vitals.com by location, specialty, condition, and procedure" | same URL |
| 예약 요청(공급자 portal) | Online Booking widget로 appointment requests → 공급자 portal view/accept/flag/reschedule — **미확인**(help center 인용 2차, 원문 미확보; learnmore 페이지 widget embed 문구로 대체) | https://doctor.webmd.com/learnmore/online-booking/ |
| 병원 | award-winning hospitals by specialty, WebMD Choice Awards hospital rankings 별도 경로(홈) | https://doctor.webmd.com/ (웨이백) , https://doctor.webmd.com/choice-awards |
| 앱 | WebMD iOS 앱 'WebMD: Symptom Checker' 내 Doctor Directory("Find the closest doctors and specialists based on your current location or search by city, state or zip") — 디렉터리 전용 앱 없음 | https://itunes.apple.com/lookup?id=295076329 (description) |
| 소유 | © 2005-2026 WebMD LLC, an Internet Brands company(footer); WebMD Health Corp./Internet Brands 채용공고 About: WebMD Health Network includes Vitals Consumer Services | https://doctor.webmd.com/learnmore footer , https://www.padmi.ai/jobs/webmd/associate-engineer-job-id-2026-1484--b580143b-cb7a-41fd-b2fa-c277e3c50ca6 |

## (2) UX/IA 흐름 (검색→필터→예약→리뷰)

홈(웨이백 20261224104722) 기준: 홈(doctor.webmd.com) → Zip 입력 + specialty quick link(Cardiologist / Dermatologists who treat children / Female OBGYNs / Neurologists who take UnitedHealthcare) → 결과(specialty 디렉터리·BY SPECIALTY 목록) → provider overview(평점·리뷰·View Full Profile·전화) → 예약: participating profile에서 online booking / Video Visit / Chat Now(홈 "Book appointments online including Video Visit and Chat Now options") / appointment request(날짜·시간 선택, Featured) → 공급자 portal accept/reschedule(위젯 embed 문구) → 방문 후 리뷰(provider profile rating). WebMD Choice Awards hospital rankings 별도 경로(choice-awards). 앱 흐름: WebMD Symptom Checker 앱 Doctor Directory(현재 위치/city/state/zip) → 저장 — https://itunes.apple.com/lookup?id=295076329 . 리뷰 신고 절차(Customer Care "Directory Profile & Reviews for WebMD/Vitals" option·NPI 필요) — **미확인**(customercare.webmd.com 원문 미확보, 2차 인용 https://www.grades.com/review-sites/webmd/ )

## (3) 기술스택

- **Associate Engineer(WebMD Health Corp./Internet Brands, Jobvite o110zfwl, 2026)**: "Develop responsive… web applications using modern JavaScript frameworks (Vue.js, React, or Angular) Build and consume RESTful APIs using Node.js/Express or Python… Preferred Skills SOLR / Lucene query experience"; salary range $82,000–$87,400 — https://www.padmi.ai/jobs/webmd/associate-engineer-job-id-2026-1484--b580143b-cb7a-41fd-b2fa-c277e3c50ca6 (원본: https://jobs.jobvite.com/webmd/job/o110zfwl )
- **Software Engineer(Navi Mumbai, Built In, removed 2026-10-19)**: "C#, .NET, .NET Core, MS SQL Server, Python… Apache SOLR or Elasticsearch… Kubernetes… Develop APIs using Apache SOLR and NodeJS" — https://builtin.com/job/software-engineer/11676038
- WebMD Health Services 엔지니어 LinkedIn(Azure Serverless·CosmosDB·EventGrid·C# .NET 6/7·React) — **미확인**(LinkedIn 차단, 선행 캡처 https://linkedin.com/in/patrickdelancy )
- 디렉터리(WebMD Care) 전용 스택: **미확인**(위 구인공고는 WebMD Health Corp. 전체 기준)

## (4) 수익모델 / 가격

- **기본 프로필 무료 claim**: "Claim and customize your profile today. It's free, easy, and only takes a few minutes… CLAIM YOUR FREE BASIC PROFILE" — https://doctor.webmd.com/learnmore (웨이백 20261210034452) , claim 경로 https://go.webmdcare.com/claim-profile
- **Featured Profile: 공개 단가 없음, 견적 방식** — learnmore "Get pricing" 버튼 → https://go.webmdcare.com/demo-request ; "Upgrade Your Profile / Request a Demo"(featured-profiles 페이지) — https://doctor.webmd.com/learnmore/featured-profiles/ (웨이백 20261209195439) ; 제3자 확인(2026-10-25): "Published price: Free basic profile; Featured Profile priced on request No published price The page offers a 'Get pricing' form" — https://physicianads.com/directory/doctor-listing-sites/webmd-care/
- **Reputation Management: 상위 유료 티어, 가격 미공개(on request)** — learnmore "Featured Profiles & Reputation Management… Request Demo" → https://go.webmdcare.com/reputation-management (웨이백 learnmore URL); 제3자 sekin.in "Featured Profile On request / Reputation Management On request / Basic Profile Free" — **미확인**(원문 미확보)
- 사용자 과금: 앱 무료(WebMD Rx "100% free… No registration required" 앱 설명) — https://itunes.apple.com/lookup?id=295076329 ; 네트워크 광고 수익: footer "For Advertisers – mediakit.webmd.com" — https://doctor.webmd.com/learnmore footer
- 의사 건당 수수료(per-booking) 모델 아님 — help center가 per-lead/per-booking 과금 플랫폼과 대비 — **미확인**(2차 인용)

## (5) 사용자 피드백(평점·리뷰 인용·칭찬·최악불만 Top5)

**평점**
- WebMD Find a Doctor(WebMD Care) 디렉터리 전용 앱: **없음**(WebMD 앱 내 Doctor Directory) — 디렉터리 전용 평점 **미확인**
- WebMD 앱 iOS 'WebMD: Symptom Checker'(Doctor Directory 포함): **4.73★(136,481 ratings, v11.36, updated 2026-11-30)** iTunes Lookup API averageUserRating 4.73127 — https://itunes.apple.com/lookup?id=295076329 (페이지 https://apps.apple.com/us/app/webmd-symptom-checker/id295076329 )
- Google Play com.webmd.android: **4.1★ / 64.4K reviews**(직접 확인 "Rated 4.1 stars… 64.4K reviews") — https://play.google.com/store/apps/details?id=com.webmd.android
- Trustpilot www.webmd.com: **미확인**(fetch 차단, 선행 확보 "Poor TrustScore 2 out of 5 106 reviews") — https://www.trustpilot.com/review/www.webmd.com

**칭찬 포인트(인용)**
- 게재 속도: ConsumerAffairs S. S.(2024-10-25, Healthgrades 거부 대비) "Webmd. Google, Yelp, and Vitalis all published it within a few hours" — https://www.consumeraffairs.com/online/healthgrades.html
- 브로드 리서치 적합: bestdoc.com(2026-07-22) "WebMD Care is built for that kind of browsing… strong for reading around a decision and comparing many doctors at once" — **미확인**(원문 미확보, 2차 인용 https://bestdoc.com/blog/patients/zocdoc-vs-webmd-care/ )
- 앱 기능 리뷰(Play, 2019-08-28, 275 helpful): "The articles, drug interaction and other utilities have been improved. This is a great tool to track and learn more about your medical needs." — **미확인**(Play 정적 HTML 리뷰 미노출, 선행 캡처)
- SmartCustomer WebMD 인접 앱 평점: Medscape iOS 3.96(1,951) 동일 게열 — https://itunes.apple.com/search?term=webmd&entity=software (직접 확인 목록)

**최악 불만 Top 5(WebMD Find a Doctor/WebMD Care)**
1. **비환자 평점 허용(리뷰 무결성)** — Trustpilot 인용 "WebMD allows non-patients to rate providers" — **미확인**(원문 차단, 선행 캡처 https://www.trustpilot.com/review/www.webmd.com ); HN 네트워크 사례: mahmud(2010-07-02) Vitals.com Dr_Maria_New "All her feedback was from yesterday. The wider this news circulates the more scarce information on her research will become."(뉴스 노출 후 리뷰 폭주) — https://news.ycombinator.com/item?id=1479742
2. **리뷰 답글·관리가 유료에 종속** — Grades.com 가이드(2026-10-22) "WebMD's provider information page ties responding to patient reviews to its paid Reputation Management product… Its lists of Basic and Featured Profile features do not include review responses" — **미확인**(원문 미확보, 2차 인용 https://www.grades.com/review-sites/webmd/ ); learnmore 공식: Reputation Management tier에 respond·alerts·pin 포함(무료 Basic 제외) — https://doctor.webmd.com/learnmore (웨이백)
3. **예약·원격진료 참여 프로필 한정** — 홈 "Book appointments online including Video Visit and Chat Now options"(참여 프로필에 한함은 bestdoc FAQ 인용 — **미확인**) — https://doctor.webmd.com/ (웨이백)
4. **리뷰 삭제·수정 불가 + 신고 절차 과중** — Grades.com "Providers cannot edit or delete reviews. Only WebMD customer service can remove one, after an internal check." 의사별 NPI·URL·review date 개별 제출 — **미확인**(2차 인용)
5. **앱 품질 회귀(WebMD 앱)** — Play Debbie MacGregor(2026-12-13): "Several years ago… this used to be a very good, easy, workable app… I asked for symptoms of diabetes and got a list of drugs instead." — **미확인**(Play 정적 HTML 리뷰 미노출, 선행 캡처 https://play.google.com/store/apps/details?id=com.webmd.android )
- 참고: WebMD 네트워크 Vitals.com 리뷰 폭주 HN 2010(위 item 1479742); NY AG Mohrmann 사건은 Vitals(WebMD 네트워크) 포함 조작 — **미확인**(원문 미확보, 2차 인용 https://ag.ny.gov/press-release/2023/attorney-general-james-secures-100000-manhattan-doctor-who-manipulated-online )

## (6) 갈아타기 계기 (WebMD Care)

- **유료 종속 구조(리뷰 대응·배치) → 무료 프로필 공급자 이탈/유료 경쟁**: Grades.com "Replying to reviews… tied to its paid Reputation Management product… Basic and Featured Profile features do not include review responses"(2차 인용) → Google 등 무료 대응 채널로 공급자 이탈 가능성 — **미확인**
- **견적 방식 가격(미공개) → 구매 전 타사 비교**: physicianads "ask for the price and the contract term before agreeing" — https://physicianads.com/directory/doctor-listing-sites/webmd-care/ ; localseocitationbuilder "ask WebMD for the term, the renewal and the cancellation process in writing" — **미확인**(원문 미확보)
- **비환자 평점 허용(신뢰) → 환자 이탈**: Trustpilot 인용(위)은 의사 선택 기준으로 WebMD 리뷰 신뢰도 하락 요인; 대안 Google·Healthgrades 병행(ConsumerAffairs S.S. 사례는 역방향-게재 속도로 WebMD·Vitals 선택)
- **예약 기능 제한(참여 프로필 한정) → 예약 목적 사용자 이탈**: "reach for WebMD Care to research widely, and Zocdoc to lock in a specific appointment"(bestdoc 2차 인용) — **미확인**
- **Reddit 피드백: fetch 차단(403)으로 미확인** — old.reddit.com/www.reddit.com search 모두 차단, r.jina.ai도 "You've been blocked by network security" — https://www.reddit.com/search/?q=webmd%20find%20a%20doctor

---

## 교차 비교 요약 (3사, 확인된 사실만)
- **예약 완결성**: Zocdoc 즉시 예약 24/7(앱 리스팅) > Healthgrades 3경로(일부 online scheduling + Healthgrades 중개 request + 전화, methodologies FAQ) > WebMD Care online booking/Video Visit/Chat Now(홈 문구, 참여 프로필 범위 미확인).
- **리뷰 검증**: Zocdoc booked-visit closed-loop 공식(verifiedreviews) vs Healthgrades "Doctors can NOT pay for good reviews, nor pay to remove negative ones. Fraudulent reviews are remove immediately"(methodologies FAQ) vs WebMD 비환자 평점 가능 제보(Trustpilot·HN 사례) — 단 Zocdoc도 리뷰 삭제·변경 의심 제보 다수(ComplaintsBoard Sbdom·BBB).
- **과금 방향**: Zocdoc pay-per-booking(신규환자 예약 건당, 전문과·지역별 상이, 사례 $30~$85/건+연 라이선스 $299) vs Healthgrades 구독형 Elevated $49.95/월(+광고, Zocdoc 위젯 제휴) vs WebMD Care 무료 Basic + Featured 견적(미공개).
- **평점**: Zocdoc iOS 4.9★/192K vs Healthgrades Trustpilot 1.4/5(89 reviews) vs WebMD 앱 iOS 4.73★(Doctor Directory 포함) — 소비자 앱 평점과 디렉터리 신뢰 평점이 반드시 일치하지 않음.
- **공통 리스크**: 3사 모두 리뷰 플랫폼 광고/과금 구조("review sites earn revenue from businesses advertising" FTC 공청회 인용 — **미확인**, 2차) — https://search.ftc.gov/system/files/ftc_gov/pdf/transcript-consumer-reviews-and-testimonials-rule-informal-hearing-feb-13-2024.pdf

**확인 불가 항목 일람(미확인)**: Zocdoc specialty별 공식 단가표·Enterprise 가격·Sponsored bid 최저가·SOC 2/HITRUST 문구·BBB·Trustpilot 원문(봇 차단)·43% off-hours 통계; Healthgrades health-system 광고 단가·앱 현행 평점(스토어 삭제)·LinkedIn 공고 원문(삭제)·BBB URL; WebMD Care Featured Profile·Reputation Management 공개 가격(견적 방식으로 결론)·디렉터리 전용 앱 평점·Reddit 피드백(차단)·Grades.com·bestdoc·NY AG 원문(2차 인용).
