# 피부과 AI/온라인 서비스 및 병원체인·공공 '피부과 찾기' 리서치 보고서
**조사일: 2026-12-26 | 조사자: 시니어 프로덕트 리서처**

---

## A. 피부암 AI / 온라인 피부과 서비스

### A-1. SkinVision (네덜란드, 피부암 AI 앱)

#### (1) 핵심 기능 인벤토리
- **스마트 카메라 촬영 → 즉시 위험도 평가**: 사진 촬영 후 30초 이내 흑색종 징후 감지 클레임("Detects signs of melanoma in less than 30 seconds") — Google Play 앱 설명(https://play.google.com/store/apps/details?id=com.rubytribe.skinvision.ac)
- **단일 스팟 체크 / 무제한 체크 플랜(3개월·12개월)**: 일회성 구매(구독 자동갱신 아님) — 공식 홈페이지 요금제(https://skinvision.com/), Zendesk 가격 문서(https://skinvision.zendesk.com/hc/en-gb/articles/22945140402844-Pricing-and-Refunds)
- **Body Map(신체 지도)**: 점/스팟 저장·변화 추적, GP와 결과 공유 — 홈페이지 benefit step 4(https://skinvision.com/)
- **피부 타입·위험 프로필 퀴즈, 맞춤 조언, 계절별 자가검진 어시스턴트, 리마인더, Health journey 가이드** — 홈페이지 요금제 bullet(https://skinvision.com/)
- **무료 기능**: 위험 프로필/피부타입 퀴즈, 점 이미지 저장, 지역 UV 정보 — Google Play 설명(https://play.google.com/store/apps/details?id=com.rubytribe.skinvision.ac)
- **AI 판독 + 저신뢰 시 피부과 전문의 패널 리뷰("In Collaboration with Dermatologists")** — 홈페이지(https://skinvision.com/)
- **위험도 결과 후속 액션**: "visit a doctor and with what urgency" 권고, High risk/Low risk next steps FAQ — Zendesk The Assessment 섹션(https://skinvision.zendesk.com/hc/en-gb/categories/200985265-FAQ-SkinVision)
- **보험사 제휴 무료 이용**(네덜란드 CZ·Just·OHRA·NN·FBTO·Zilveren Kruis 등, 2024년 기준) — App Store NL 앱 설명(https://apps.apple.com/nl/app/skinvision-herken-huidkanker/id545293136)
- **B2B: SkinVision Pro(2026-06-16 글로벌 출시)** — 진료 전 의사에 구조화된 정보 제공 플랫폼 — 보도자료(https://skinvision.com/press-release/skinvision-pro-launches-globally-at-hlth-europe)
- 이용자 수: 3M+ 사용자, 7M+ 체크(홈페이지) / "Over 6 million skin checks – 50K+ skin cancers detected"(Google Play 설명)

#### (2) UX/IA 흐름
공식 시작 가이드(https://skinvision.com/getting-started) 및 FAQ 기반:
1. 앱 다운로드(모바일 전용, iOS/Android) → 회원가입·이메일 인증(Zendesk "How to sign up and verify your email")
2. 스팟 촬영(Smart Check Camera) — 가이드: 근접샷·조명 팁(Zendesk "How to take and upload a photo")
3. 알고리즘 즉시 위험도 평가 + 피부타입·위험프로필 기반 personalized advice
4. 결과: Low risk(다음 단계) / High risk(의사 방문 권고+시급성) — Zendesk Low/High risk next steps 문서
5. Body Map 저장·추적, 리마인더 설정, 결과 GP와 공유("How to view and share your assessment")
6. 결제: 단일 체크 또는 3/12개월 플랜(앱 내 Account→Plan에서 구독 만료 확인, 자동갱신 없음 — Zendesk "How to cancel your subscription")
- 검색→필터→예약→리뷰 구조는 앱 내부에 없음(자가검진→의사 방문 권고가 종결점). 예약 기능 없음.

#### (3) 기술스택
- **AI 알고리즘**: CNN(convolutional neural network) 통합, 300,000+ 이미지 학습(피부과 전문의 라벨링) — 공식 Getting Started(https://skinvision.com/getting-started); 논문 Methods: Udrea et al. 2020 JEADV — ML 알고리즘, 131,873장/31,449명 이미지(2016.1–2018.8) 학습(https://pubmed.ncbi.nlm.nih.gov/31494983/, DOI 10.1111/jdv.15935)
- 초기 기술: fractal image analysis(프랙털 기하학) 기반 — Maier et al. 2015 JEADV Methods(https://pubmed.ncbi.nlm.nih.gov/25087492/), HN 인용 창업 스토리(https://news.ycombinator.com/item?id=12300701)
- **규제 기술문서**: EU MDR Class IIa 의료기기 CE(BSI 인증), ISO 정보보안·의료기기 관리 인증 — 홈페이지/보도자료(https://skinvision.com/press-release/skinvision-earns-europes-top-medical-certification-for-ai-powered-skin-cancer-detection, 2025-08-05 "first AI-powered medical device to receive CE registration under EU MDR"), TGA(호주) 등록 — Getting Started(https://skinvision.com/getting-started)
- eIFU 제품 정보: Basic UDI 872089231SV6.0G5 — Instructions for Use 페이지(https://skinvision.com/instructions-for-use)
- 앱: iOS bundle com.scan.SkinVision(iTunes lookup), Android com.rubytribe.skinvision.ac; 웹 Next.js(홈페이지 _next/image 참조). 세부 서버스택 공개 자료 없음 → **미확인**(채용 페이지 현재 공석 없음, https://skinvision1.recruitee.com/)

#### (4) 수익모델/가격
- **B2C 일회성 플랜**(구독 자동갱신 아님): Single Check €6.99 / 3개월 €24.99 / 12개월(연간) €49.99(유로권 NL·BE·DE·IT·ES) — Zendesk Pricing and Refunds(https://skinvision.zendesk.com/hc/en-gb/articles/22945140402844-Pricing-and-Refunds, 2025-10-16 업데이트). 영국 £6.99/£24.99/£49.99, 폴란드 zł31.99/119/235, 호주 A$9.99/34.99/79.99, NZ NZ$11.99/41.99/83.99(동 문서)
- 환불: 3개월/연간 플랜 구매 30일 내 support@skinvision.com 연락 시 환불; 단일 체크는 비환불(동 문서)
- **B2B2C 보험 제휴**: 네덜란드 CZ·Just·OHRA·NN·FBTO·Zilveren Kruis 가입자 무료(2024, 보험사 relatienummer 등록) — App Store NL 설명(https://apps.apple.com/nl/app/skinvision-herken-huidkanker/id545293136); 벨기에 Helan 무료, 타 공제조합 €20 환급(동 문서); 파트너사 H3·Menzis·AXA·Benenden 등 — 홈페이지 파트너 로고(https://skinvision.com/), 보도자료(https://skinvision.com/press-release/h3-insurance-partners-with-skinvision-to-give-members-access-to-ai-powered-skin-cancer-checks)
- B2B SkinVision Pro(의료기관 대상) — 보도자료(https://skinvision.com/press-release/skinvision-pro-launches-globally-at-hlth-europe)

#### (5) 실제 사용자 피드백
**평점**
- iOS NL: **4.51/5 (8,652 ratings, current version)** — iTunes lookup(https://itunes.apple.com/lookup?id=545293136&country=nl), App Store 페이지 "4.5, 8.7K ratings"(https://apps.apple.com/nl/app/545293136)
- Google Play: **10.9K reviews, 1M+ downloads** — Play 페이지(https://play.google.com/store/apps/details?id=com.rubytribe.skinvision.ac)(별점 수치는 페이지에 이미지 렌더링으로 미확인)

**구체 리뷰 인용(Google Play, 2026)**
- M Pruis(2026-10-14): "the app gives me peace of mind. would be great though if you could add a comment, for example if you are using medication that increases the risk of skin cancer..." (https://play.google.com/store/apps/details?id=com.rubytribe.skinvision.ac)
- Caroline Pryce(2026-11-18): "Very reassuring to be able to keep tabs on my moles and get analysis instantly. A few times they have reviewed the pictures afterwards and sent an update..." (동 페이지)
- Tim Addison(2026-11-10) [불만]: "not much use unless you have someone else to perform the scan, and hope they, as an unqualified person, don't miss anything. Still need to see an actual skin specialist to be safe." (동 페이지)

**Reddit/HN 실사용자**
- HN charleshn(2025-04-14): "As someone with a phenotype more subject to skin cancer, I have been using an app called SkinVision for years. From my anecdotal experience it tends to flag the same moles as dermatologists do, and they have actual dermatologists review images where the model has low confidence, so overall pretty happy with it." (https://news.ycombinator.com/item?id=43685617, story: BBC "AI used for skin cancer checks at London hospital" https://www.bbc.com/news/articles/czd3ygd7mrno)
- HN asdefghyk(2025-04-14): SkinVision 웹사이트 클레임 인용 "Research shows the app has a sensitivity of 95% and a specificity of 78%... not available in US" (https://news.ycombinator.com/item?id=43686259)
- HN Ask HN 스레드에서 대안 앱 목록에 포함(https://news.ycombinator.com/item?id=45383834)

**칭찬 포인트 요약**: 즉시 결과·안심(peace of mind), 점 추적/보디맵, 저신뢰 시 전문의 리뷰, 보험 무료 접근(출처: 위 리뷰들).

**의료 정확도 논란(검증 연구·FDA/규제 이슈)**
- 회사 측 주장(95% 민감도/78% 특이도)의 출처는 **SkinVision B.V. 자금 지원·공동저자 포함** Udrea et al. 2020(JEADV): 95.1% 민감도/(전)악성, 특이도 78.3% — 논문(https://pubmed.ncbi.nlm.nih.gov/31494983/) grant "SkinVision B.V., Amsterdam"
- **독립 Erasmus MC ACCURACY 연구(Sangers et al. 2022, Dermatology)**: 785 병변/372명, 전체 민감도 86.9%(95% CI 82.3–90.7), 전체 특이도 **70.4%**; 의심 병변에서 특이도 **45.5%** vs 양성대조 80.1%; iOS 민감도 91.0% vs Android 83.0%(p=0.02). 결론: "The diagnostic accuracy of the mHealth app is far from perfect" (https://pubmed.ncbi.nlm.nih.gov/35124665/, DOI 10.1159/000520474)
- **Maier et al. 2015(독립, LMU 뮌헨)**: 흑색종 민감도 **73%**, 특이도 83% vs 피부과 전문의 임상진단 88%/97% — "inferior to the diagnostic evaluation by a dermatologist"(https://pubmed.ncbi.nlm.nih.gov/25087492/)
- **MSK(미국) 상용 앱 25종 평가(Sun et al. 2022 BJD)**: SkinVision이 연구 내 최고 accuracy 0.81였으나 전체 앱 평균 top-1 민감도 0.28; **"None have US Food and Drug Administration approval"**, CE 마크 보유 앱 중 하나; false reassurance 리스크 경고(https://pmc.ncbi.nlm.nih.gov/articles/PMC9328117/)
- **벨기에 비용효과 연구(Meertens et al. 2026, NPJ Digit Med)**: SkinVision 검출율 melanoma 0.601 vs usual care 0.874, BCC 0.585 vs 0.912, SCC 0.706 vs 0.922; 양성 병변 불필요 의뢰 유발; **"Within the Belgian healthcare setting, the study findings do not support implementation or reimbursement of the app for skin cancer detection."** (https://pubmed.ncbi.nlm.nih.gov/43078949/, DOI 10.1038/s41746-026-03126-y)
- **FDA**: 앱 설명 "Our app is not intended for use in the United States and Canada"(https://play.google.com/store/apps/details?id=com.rubytribe.skinvision.ac); 2026-03-16 **Mayo Clinic와 US FDA 요건 충족 pivotal trial 공동연구 발표** — FDA 미승인 상태에서 미국 진출 준비(https://skinvision.com/press-release/skinvision-collaborates-on-pivotal-trial-to-improve-access-to-dermatology-care-in-the-united-states)
- BMJ 2020 체계적 검토(Freeman et al., BMJ 2020;368:m127): 앱 평가 연구 "poor study design and high risk of bias", 사용 반대 권고(MSK 논문 인용, https://pmc.ncbi.nlm.nih.gov/articles/PMC9328117/)

**최악 불만 Top 5(SkinVision)** — 구체 사례 인용
1. **혼자 촬영 불가/비전문가 촬영 의존**: Tim Addison "not much use unless you have someone else to perform the scan..." (2026-11-10, https://play.google.com/store/apps/details?id=com.rubytribe.skinvision.ac)
2. **정확도 한계(위음성/위양성)**: ACCURACY 연구 특이도 45.5%(의심병변) "far from perfect"(https://pubmed.ncbi.nlm.nih.gov/35124665/); Maier 73% 민감도(https://pubmed.ncbi.nlm.nih.gov/25087492/)
3. **결국 피부과 전문의 진료 필요(대체 불가)**: Tim Addison "Still need to see an actual skin specialist to be safe."(Play 리뷰); MSK "false reassurance" 경고(https://pmc.ncbi.nlm.nih.gov/articles/PMC9328117/)
4. **미국/캐나다 미출시·FDA 미승인**: 앱 설명(https://play.google.com/store/apps/details?id=com.rubytribe.skinvision.ac), MSK "None have FDA approval"(https://pmc.ncbi.nlm.nih.gov/articles/PMC9328117/)
5. **보험 급여 비권장(국가별)**: 벨기에 "do not support implementation or reimbursement"(https://pubmed.ncbi.nlm.nih.gov/43078949/); 단일 체크 비환불 정책(Zendesk https://skinvision.zendesk.com/hc/en-gb/articles/22945140402844-Pricing-and-Refunds)

#### (6) 갈아타기 계기(불만→이탈 사슬)
1. AI 결과 불신(정확도 논란 연구) → "Still need to see an actual skin specialist" → 대면 피부과/온라인 피부과 전문의 서비스(FirstDerm류)로 이탈(출처: Play 리뷰 Tim Addison; Sangers 2022 https://pubmed.ncbi.nlm.nih.gov/35124665/)
2. 고위험 판정 시 앱이 의사 방문을 권고하는 구조 자체가 대면 진료로의 게이트웨이 → 앱 유료 플랜 갱신 불필요(일회성 구조, 자동갱신 없음: Zendesk cancel article https://skinvision.zendesk.com/hc/en-gb/articles/13254376223004-How-to-cancel-your-subscription)
3. 보험 무료 접근 종료/비급여 국가(벨기에 reimbursement 불지지 연구) → 무료 대안 앱 또는 보험 커버 서비스로 이동(출처: https://pubmed.ncbi.nlm.nih.gov/43078949/)
4. Android 기기 민감도 격차(iOS 91.0% vs Android 83.0%) → Android 사용자 이탈 가능성(출처: https://pubmed.ncbi.nlm.nih.gov/35124665/)

---

### A-2. FirstDerm (온라인 피부과 의사)

#### (1) 핵심 기능 인벤토리
- **사진 기반 피부과 전문의(Board-certified) 서면 소견**: 2장 사진(근접+와이드) + 짧은 설명 제출 — 홈페이지(https://www.firstderm.com/)
- **응답시간 선택 8/24/48시간**(가격 차등) — 홈페이지(https://www.firstderm.com/ask-online-dermatologist/)
- **익명성**: 이름·계정 불필요, 케이스 코드(8자리)로 결과 열람 — FAQ(https://www.firstderm.com/faq/)
- **OTC 치료 권고·다음 단계 안내**, 필요시 대면 진료 클리닉 안내("the app can point you to a dermatologist, pediatrician or clinic near you") — How it works(https://www.firstderm.com/how-it-works/)
- **우려별 가이드**: rash/eczema/moles & skin cancer/STI 가이드 — 홈페이지(https://www.firstderm.com/)
- **AI 피부 이미지 검색(Skin Image Search™)** 별도 서비스 — https://www.firstderm.com/ai-dermatology/
- **HÜD dermatoscope** 판매, Spot Cancer 부속 서비스 — 푸터 링크(https://www.firstderm.com/)
- 앱: iOS "Dermatology First Derm"(https://apps.apple.com/us/app/dermatology-first-derm/id564481892), Android(https://play.google.com/store/apps/details?id=com.idoc24.firstderm)
- 규모: 250,000+ users, since 2014(홈페이지); 7 languages, 160+ countries(App 설명); "over 200,000 successfully reviewed cases"(Play 설명); "Over 70% of our users find relief with over-the-counter treatments"(홈페이지)

#### (2) UX/IA 흐름
공식 How it works(https://www.firstderm.com/how-it-works/) 3단계:
1. **Take two photos** — 근접샷(약 20cm)·와이드샷, 자연광; 앱 또는 웹폼
2. **Send your case** — 기간·가려움/통증·변화·나이·성별 답변 → 응답시간(8/24/48h) 선택 → **일회성 결제** → 고유 케이스 코드 발급(이름/계정 없음)
3. **Read your written opinion** — 전문의 서면 소견(가능성·배경설명·다음 단계), push/이메일 알림, 케이스 코드로 열람(View Case 페이지 https://www.firstderm.com/view-my-case-2/)
- 처방 불가(FAQ "Can I get a prescription? No"), 진단 아님 명시; 응급 제외 — FAQ(https://www.firstderm.com/faq/)
- 검색→필터→예약 구조 없음(상담 후 근처 클리닉 안내가 예약의 역할)

#### (3) 기술스택
- **채용공고(1차 출처)**: iOS Developer; **Backend Developer(.NET and Azure)** — skills: ASP.NET, Windows Azure, HTML/CSS/PHP/MYSQL, Ruby on Rails; UI/UX Designer — Join Us 페이지(https://www.firstderm.com/join-us/)
- 웹사이트 WordPress("Powered by WordPress" 푸터, https://www.firstderm.com/)
- 연구 Methods: Börve et al. 2012 MMS teledermatology(홈페이지 Reference \[1\], https://doi.org/10.1258/jtt.2012.120206) — 플랫폼은 사진 MMS/웹폼 기반(논문 Methods는 구체 스택 아님)
- 운영사 iDoc24 Inc, Berkeley CA(홈페이지 푸터)

#### (4) 수익모델/가격
- **1회 상담 비용(응답시간별, 일회성 결제, 구독 없음)**:
  - US: **$34.95(48h) / $49.95(24h) / $69.99(8h)** — FAQ(https://www.firstderm.com/faq/)
  - Europe: **€19.99(48h) / €30.99(24h) / €54.99(8h)**(동 문서)
  - 시작가 "$34.95 (£24 / €19) per consultation" — 상담 페이지(https://www.firstderm.com/ask-online-dermatologist/); Play 설명 "$34.95 (€25/ £20)"(https://play.google.com/store/apps/details?id=com.idoc24.firstderm)
- HSA/FSA 카드 수납(FAQ), PayPal·카드(How payment FAQ)
- 케이스 보관 10년(FAQ), 비식별 데이터 ML/연구 활용(FAQ)
- 의사 네트워크 수수료 모델 세부 공개 없음 → **미확인**

#### (5) 실제 사용자 피드백
**평점**
- iOS US "Dermatology First Derm": **4.22/5 (427 ratings)** — iTunes lookup(https://itunes.apple.com/lookup?id=564481892&country=us)
- Google Play: **244 reviews, 50K+ downloads**, "235 reviews" 표기 — Play 페이지(https://play.google.com/store/apps/details?id=com.idoc24.firstderm)(별점 숫자 이미지 렌더링으로 미확인)

**구체 리뷰 인용**
- Maysar(2021-03-30, Play): "I've been struggling with a skin issue for 2 years... FINALLY I got my answer! ... Extra advice though; it might not show your problem has been answered until you click the case file." 27 helpful(https://play.google.com/store/apps/details?id=com.idoc24.firstderm)
- Kelly Hunter(2025-09-14, Play): "The response time was faster than expected... Would I recommend it? Yes, especially for quick concerns, **but not if you are looking for a prescription**"(동 페이지)
- Darija(2024-07-05, Play) [불만]: "They didn't say I would need to pay immediately after admitting the data... You should have provided at least one for free. There are much more helpful apps there. Waste of time.." 15 helpful(동 페이지; 운영자 답변: pricing starts $34.95)
- 홈페이지 사용후기(Answered in 18h/11h/14h/6h 사례, https://www.firstderm.com/ask-online-dermatologist/)

**칭찬 포인트 요약**: 빠른 응답(예: 48h 구매→30h), 익명성, 명확한 소견·시급성 판단, 여행 중 이용(출처: 위 리뷰들).

**최악 불만 Top 5(FirstDerm)** — 구체 사례 인용
1. **결제 전 paywall 안내 부족**: Darija "They didn't say I would need to pay immediately after admitting the data... Waste of time"(2024-07-05, https://play.google.com/store/apps/details?id=com.idoc24.firstderm)
2. **처방 불가**: Kelly Hunter "not if you are looking for a prescription"(2025-09-14, 동 페이지); FAQ "No, we do not write prescriptions at this time"(https://www.firstderm.com/faq/)
3. **결과 수신 확인 UX**: Maysar "it might not show your problem has been answered until you click the case file"(2021-03-30, 동 페이지)
4. **진단 아님(정보 제공 한계)**: 서비스 자체 "not a formal diagnosis or prescription"(https://www.firstderm.com/how-it-works/) — 처방·확진 필요 사용자 이탈
5. **사진 품질 의존**: FAQ "our doctors may be less certain if the provided images are blurry or out of focus"(https://www.firstderm.com/faq/)
- Reddit/HN 실사용자 글: HN FirstDerm 검색 결과 founder 코멘트 외 실사용자 불만 사례 **미확인**(https://hn.algolia.com/api/v1/search?query=FirstDerm&tags=comment)

#### (6) 갈아타기 계기
1. 처방 필요(여드름·감염 등) → FirstDerm 처분 불가 → 대면 피부과/처방 가능 텔레헬스(예: Play 유사앱 Sesame 4.9, LifeMD 4.8 노출, https://play.google.com/store/apps/details?id=com.idoc24.firstderm similar apps)로 이탈
2. 반복 상담 비용($34.95+) 부담 → 무료 AI 앱·보험 커버 서비스로 이동(Darija 리뷰 "There are much more helpful apps there", 동 페이지)
3. 확진/생검 필요 케이스(FAQ 예: irregular mole biopsy) → 대면 dermatologist 의뢰(https://www.firstderm.com/faq/)

---

## B. 병원체인 / 공공 '피부과 찾기' 기능

### B-1. Kaiser Permanente(US) 피부과 찾기/예약

#### (1) 핵심 기능 인벤토리
- **Doctors & Locations 파인더**: 지역(8개)별 의사·시설 프로필 브라우징; 온라인 프로필 "browse our online profiles here by region, or call Member Services" — Doctors & Locations 페이지(https://healthy.kaiserpermanente.org/doctors-locations, 2025-12-20 스냅샷 http://web.archive.org/web/20251220104121/https://healthy.kaiserpermanente.org/doctors-locations)
- 해시 라우트 필터 예: facility-results?services_label=Urgent Care / Emergency Services(동 페이지 메뉴)
- **멤버 예약**: Appointments & Care → Schedule an appointment(https://healthy.kaiserpermanente.org/secure/appointments/schedule), View upcoming appointments, pre-visit questionnaires(동 페이지 메뉴)
- **Get Care Now(온디맨드)**, **Guide me to care**, **e-visit 시작**, **Message Center(의사 메시지)**, MyChart 포털(https://healthy.kaiserpermanente.org/mychartma/home?datatile=0)
- **의료기관용 timely access 기준 공개**: urgent 48h 이내, routine primary 10 business days, **routine specialty(physician) 15 business days 이내**(California DMHC 기준) — Timely access 페이지(https://healthy.kaiserpermanente.org/doctors-locations/timely-access-to-scheduled-appointments)
- 전화 문의 응답 기준: 의료조언 30분 이내 24/7, CS 10분 이내(동 페이지)
- 무료 통역 서비스(150+ 언어) — 동 페이지

#### (2) UX/IA 흐름(멤버 포털 기반)
1. kp.org → 지역 선택(maryland-virginia-washington-dc 등 8개 region front-door) — https://healthy.kaiserpermanente.org/maryland-virginia-washington-dc/front-door(스냅샷 http://web.archive.org/web/20250808000032/https://healthy.kaiserpermanente.org/maryland-virginia-washington-dc/front-door)
2. "Find a doctor or location"(https://healthy.kaiserpermanente.org/doctors-locations) → 지역별 프로필 검색(전문의·진료과 필터)
3. 멤버 로그인(consumer-sign-on) → Appointments → Schedule an appointment(https://healthy.kaiserpermanente.org/secure/appointments/schedule) 또는 Get Care Now(https://healthy.kaiserpermanente.org/secure/appointments/on-demand-care/care-selection)
4. e-visit(https://healthy.kaiserpermanente.org/secure/appointments/evisits) 또는 메시지(Message Center)로 피부과 선별
5. 예약 후 알림·재예약·취소 관리(View appointments and visits), 사전 문진(questionnaires)
- 리뷰 기능: 파인더 내 별점 리뷰 UI 확인 못함 → **미확인**(멤버 전용 화면)
- 피부과(dermatology) 전용 랜딩·필터 UI 세부: 멤버 로그인 필요로 **미확인**

#### (3) 기술스택
- **MyChart® licensed from Epic Systems Corporation** (kp.org 푸터, ©1999-2024) — Epic 기반 멤버 포털(https://healthy.kaiserpermanente.org/ 스냅샷 푸터)
- 엔지니어링 블로그·채용 스택 공식 문서 확인 못함 → **미확인**

#### (4) 수익모델/가격
- **Kaiser Foundation Health Plan 멤버십(보험+진료 통합, prepaid)**: 개인·가족 플랜 shop-plans(https://healthy.kaiserpermanente.org/shop-plans), Medicare/Medicaid/ACA(푸터 링크); 지역별 법인: Kaiser Foundation Health Plan of Northern/Southern California and Hawaii 등(푸터, 동 스냅샷)
- 피부과 진료는 멤버십 플랜 혜택(copay 등)으로 제공; 구체 copay 금액 플랜별 상이 → **미확인**(공개 페이지 없음)
- 수익모델: 보험료 수입 + 자체 의료기관 운영 통합케어(about.kaiserpermanente.org "Your personal care team... doctors, hospitals, and health plans are all connected", https://healthy.kaiserpermanente.org/ front-door 스냅샷)

#### (5) 실제 사용자 피드백
- 앱스토어 평점: KP 멤버 앱 별도 조사 못함 → **미확인**
- Reddit/실사용자 인용: 접근 제한(reddit 403)으로 **미확인**
- 공식 불만 채널: Member Services 1-800-464-4000, PALS 등(https://healthy.kaiserpermanente.org/doctors-locations/timely-access-to-scheduled-appointments)
- **최악 불만 Top 5: 실사용자 구체 사례 수집 실패 → 미확인**(공식 timely access 기준 위반 시 DMHC 제소 경로만 확인, 동 페이지)

#### (6) 갈아타기 계기
- 전문의 routine 예약 15 business days 기준 초과 시 "later appointment won't have a negative effect" 면제 조항(동 페이지) → 대기 민원 시 외부 네트워크·급여 외 전문의 이용 가능성(세부 증거 미확인)
- 멤버십 해지/직장 변경 시 KP 네트워크 이탈(구조상 보험 이동이 유일한 갈아타기 경로; 증거 기반 서술 제한 → 미확인 병기)

---

### B-2. NHS(영국) GP referral → 피부과 전문의 흐름

#### (1) 핵심 기능 인벤토리
- **GP 찾기**: Find a GP(잉글랜드 postcode 검색) — https://www.nhs.uk/service-search/find-a-gp
- **병원 찾기**: Find a hospital — https://www.nhs.uk/service-search/hospital(NHS hospitals 페이지 https://www.nhs.uk/nhs-services/hospitals/)
- **전문의 의뢰(referral)**: GP 등록 후 진료 필요성 판단, self-referral 일반 불가 — Referrals for specialist care(https://www.nhs.uk/nhs-services/hospitals/referrals-for-specialist-care/)
- **병원/컨설턴트 선택권**: 첫 외래(first outpatient appointment) 병원·consultant-led team 선택 — 동 페이지
- **NHS e-Referral Service 예약**: GP가 진료실에서 예약 / 온라인 booking reference number+password(또는 access code)로 Manage Your Referral(refer.nhs.uk) / 전화 0345 608 8888 — Book an appointment 페이지(https://www.nhs.uk/nhs-services/hospitals/book-an-appointment/)
- **NHS App 예약·관리**: 동 페이지 "You can also use the NHS App to book or manage your appointment"; NHS App 사용 조건 만13세+잉글랜드 GP 등록(https://www.nhs.uk/nhs-app/)
- **18주 RTT 권리**: 비응급 의뢰 후 consultant-led treatment 시작까지 18주(NHS Constitution) — referrals 페이지(https://www.nhs.uk/nhs-services/hospitals/referrals-for-specialist-care/)
- **피부과(dermatologist) 전환**: GP가 skin cancer 의심 시 specialist(dermatologist) 의뢰 → excision biopsy, 결과 약 2주 — Melanoma tests and next steps(https://www.nhs.uk/conditions/melanoma-skin-cancer/tests-and-next-steps/)
- 리뷰 기능: NHS 서비스 자체 리뷰 시스템(Friends and Family Test 별도) — https://www.nhs.uk/using-the-nhs/about-the-nhs/friends-and-family-test-fft/

#### (2) UX/IA 흐름
1. 증상 발생(nhs.uk conditions A to Z, e.g. melanoma skin cancer https://www.nhs.uk/conditions/melanoma-skin-cancer/)
2. GP 등록·방문(find-a-gp https://www.nhs.uk/service-search/find-a-gp) — GP가 tests/treatment 먼저 제안 가능(referrals 페이지)
3. GP 의뢰 결정 → referral letter(전문의 only with letter) — referrals 페이지
4. 병원·컨설턴트 선택(환자 선택권, 첫 외래) — referrals 페이지
5. 예약: e-Referral(booking reference number+password/access code, refer.nhs.uk) 또는 GP 대리 예약 또는 전화 0345 608 8888 또는 NHS App — book-an-appointment 페이지
6. 외래 진료·검사(excision biopsy 등) → 결과(약 2주) → specialist 설명 — melanoma tests 페이지
7. 18주 이내 consultant-led treatment 시작 권리 — referrals 페이지
- "find a dermatologist" 공개 디렉터리 없음(GP 경유 필수, self-referral 예외: sexual health clinics·A&E) — referrals 페이지

#### (3) 기술스택
- NHS e-Referral Service booking site refer.nhs.uk, Manage Your Referral accessibility statement digital.nhs.uk(https://digital.nhs.uk/services/e-referral-service/document-library/myr-accessibility-statement) — book-an-appointment 페이지 링크
- NHS App(https://www.nhs.uk/nhs-app/) iOS/Android(com.nhs.online.nhsonline Play 링크 동 페이지)
- 세부 스택(백엔드 언어 등) 공식 문서 확인 못함 → **미확인**

#### (4) 수익모델/가격
- **무료(NHS Constitution)**: "Access to NHS services is based on clinical need, not an individual's ability to pay — NHS services are free of charge, except in limited circumstances sanctioned by Parliament." / "You have the right to receive NHS services free of charge..." — NHS Constitution for England(https://www.gov.uk/government/publications/the-nhs-constitution-for-england/the-nhs-constitution-for-england, updated 2023-08-17)
- 조세 재원 national taxation(동 문서 principle 7)
- 처방전 유료 예외(Parl sanctioned limited circumstances, 동 문서) — 피부과 외래 자체는 무료

#### (5) 실제 사용자 피드백
- NHS 서비스 평점(앱) 조사: NHS App 스토어 평점 미확인(접근 제한) → **미확인**
- 대기 관련 사용자 불만: 18주 RTT 기준(https://www.nhs.uk/nhs-services/hospitals/referrals-for-specialist-care/) 대비 실제 대기 현황 통계 페이지 Guide to NHS waiting times(https://www.nhs.uk/nhs-services/hospitals/guide-to-nhs-waiting-times-in-england/) — 구체 리뷰 인용 **미확인**
- **최악 불만 Top 5: 구체 사용자 사례 수집 실패 → 미확인**(단, 구조적 불만 포인트: self-referral 불가·GP gatekeeping "Your GP will probably suggest that you first try various tests or treatment options" — referrals 페이지 https://www.nhs.uk/nhs-services/hospitals/referrals-for-specialist-care/)

#### (6) 갈아타기 계기
1. GP gatekeeping(먼저 tests/treatment 시도 요구) → 대기 지체 시 **사립(Private) 전문의**: "If you want to see a private specialist, you're still advised to get a letter of referral from your GP" — referrals 페이지(https://www.nhs.uk/nhs-services/hospitals/referrals-for-specialist-care/)
2. 18주 초과 대기 시 alternative providers offer 권리(동 페이지 NHS Constitution 인용) → 민간 온라인 서비스(FirstDerm류) 이용 증거 체인: FirstDerm 마케팅 "The average wait time for a dermatology appointment in the US is 40 days. Skip the long wait"(App 설명 https://apps.apple.com/us/app/dermatology-first-derm/id564481892)
3. private specialist 추천 불수용: "your GP is not obliged to accept the specialist's recommendations"(referrals 페이지) → NHS 재이용 복귀 장벽

---

## C. 일본 클리닉 찾기

### C-1. M3(エムスリー) 의사/클리닉 검색 서비스

#### (1) 핵심 기능 인벤토리
- **m3.com 의사 플랫폼**: 의료전문가 members-only 정보·도구 사이트(350,000+ 일본 의사 회원, 6,500,000+ 글로벌 의사 패널) — About M3(https://corporate.m3.com/en/corporate)
- **MR-kun**(2000-10 출시): 제약 MR의 의사 정보 제공 지원 커뮤니케이션 도구 — History(https://corporate.m3.com/en/corporate)
- **QOL-kun**: 의사 유용 정보 선별 마케팅 지원 서비스; m3.com CAREER(의사 채용·경력), Yakucari(약사 구직) — company profile(S&P via stockanalysis https://stockanalysis.com/quote/tyo/2413/company/)
- **AskDoctors**(2005-12 출시, 최초 consumer 서비스): 등록 의사가 일반인 건강 Q&A 응답 — History(https://corporate.m3.com/en/corporate); 사이트(https://www.askdoctors.jp/): 24시간相談 가능, のべ協力医師6,000人, 만족도93% 클레임, 카테고리 검색(피부·아토피·水虫 등 55+ 진료과), 열람 랭킹, 의사2명~21명 다중 응답 사례
- **QLife(자회사 QLife Inc.)**: 日本最大級 병원검색 사이트 QLife.jp 운영 — QLife corporate(https://www.qlife.co.jp/): 월간 600만 이용(2026-08), 피험자회원 120만, 20년 운용
- **M3 DigiKar Smart**(2021-11): 클리닉 예약·진료·캐시리스 원스톱 클라우드 — History(https://corporate.m3.com/en/corporate); AskDoctors 푸터 "クラウド電子カルテならエムスリーデジカル"(https://digikar.m3.com/)
- 온라인 진료 제휴: AskDoctors 푸터 "オンライン診療提携医院(患者目線のクリニック)" k-mesen.jp(https://www.askdoctors.jp/)

#### (2) UX/IA 흐름(AskDoctors 기준, https://www.askdoctors.jp/)
1. 홈 카테고리(인플루엔자 등 태그) 또는 "カテゴリから探す"(内科·皮膚科…55+ 진료과) 클릭
2. Q&A 열람(무료회원 일부 제한) 또는 **医師に相談する**(https://www.askdoctors.jp/introduction?return_to=/topics/add-form) — 텍스트·이미지 첨부 상담(유료회원 월3회)
3. 다중 의사 응답(예: 21名の医師が回答) 확인, "参考になった" 투표
4. 유료회원 전환(프리미엄 월550엔 등)으로 전체 Q&A 무제한·전문분야 지정 상담(정규판)
5. 제휴 온라인 클리닉(k-mesen.jp) 24시간 예약 접수로 연결
- 클리닉 검색→예약 흐름은 QLife.jp(https://www.qlife.jp/hospital/)에서: 都道府県 선택(search_hospital11b_0_13_0_1 형태 URL) → 진료과(kamoku https://www.qlife.jp/kamoku) → 병원 상세·口コミ(환자 101,133건 등) — QLife.jp 2026-01-01 스냅샷(http://web.archive.org/web/20260101194801/https://www.qlife.jp/)
- 예약: QLife 병원 상세 페이지 예약 연동 여부 **미확인**(사이트 접근 403)

#### (3) 기술스택
- M3 그룹 IT: DigiKar 클라우드 전자차트(https://digikar.m3.com/), デジスマ診療 클리닉 지원 시스템(https://digikar.m3.com/digisma), CareWing 방문개호 소프트(https://care-wing.jp/) — AskDoctors 푸터 링크(1차)
- 엔지니어링 블로그/채용 스택: **미확인**(확인 못함)

#### (4) 수익모델/가격
- **제약사 마케팅 수입(의사 대상)**: MR-kun(제약 MR 정보제공 지원, History), QOL-kun marketing support, "sales activities and marketing operations for pharmaceuticals and medical devices"(company profile https://stockanalysis.com/quote/tyo/2413/company/)
- **의사 채용 광고**: m3.com CAREER(2009-12 설립 M3 Career job advertisement and agency businesses for physicians and pharmacists — History https://corporate.m3.com/en/corporate)
- **consumer 구독(AskDoctors)**: Premium 연간 **¥4,950/년**(세금450포함 일괄, 1년 자동갱신) / 월 **¥550/월**(세금50포함); trial 월 ¥330(月1회 상담); Basic 연간 ¥3,960; iOS 앱내결제 trial ¥500/월; 추가 질문권 구매; 환불 없음(日割返金なし) — AskDoctors 요금안내(https://www.askdoctors.jp/help/73), 특정상거래법 표시(https://www.askdoctors.jp/open/trade: 운영사 エムスリー株式会社, 대표 谷村格, 자동갱신)
- **QLife B2B**: 제약 마케팅 지원(患者調査·疾患啓発·受診促進), 디지털 마케팅, 시험 리쿠르팅(피험자 120만) — QLife corporate(https://www.qlife.co.jp/)
- **병원 SaaS**: DigiKar Smart 클리닉 운영 클라우드(History), M3 Solutions EHR(History 2012 CMS consolidation)
- FY2026 연결매출 **¥351.36B(+23.33%)**, 순이익 ¥49.10B — stockanalysis(https://stockanalysis.com/quote/tyo/2413/, S&P 데이터, 2차 출처; 1차 IR https://corporate.m3.com/en/ FY26Q2 tanshin PDF 링크)

#### (5) 실제 사용자 피드백
- AskDoctors 앱(App Store id1516207383 링크, https://www.askdoctors.jp/ 푸터) 평점: **미확인**(미조회)
- QLife 리뷰 수: 医師から3,502건·看護師6,575건·薬剤師3,189건·**患者から101,133건**(2026-01-01 스냅샷 http://web.archive.org/web/20260101194801/https://www.qlife.jp/)
- 구체 리뷰 인용(QLife): "女医さんがいる、待ち時間が少ない、名前ではなく番号で呼んで下さる配慮 みきレディースクリニックの口コミ"(환자 리뷰, 동 스냅샷); "病院の中で薬をもらえるので助かります。院外処方箋ではないので自己負担も減ります…長田病院の口コミ"(간호사 리뷰, 동 스냅샷)
- **M3 이슈**: 2026-12-18 "Notice Regarding Unauthorized Access and Leakage of Personal Information at Consolidated Subsidiaries" IR 공시(https://corporate.m3.com/en/ IR 목록 20261218_Public_E_1.pdf)
- **최악 불만 Top 5: 구체 사용자 사례 수집 실패 → 미확인**(구조적 불만: AskDoctors 해외접속 일시제한 공지 2026-12-25 https://www.askdoctors.jp/; 환불불가·자동갱신 청구 https://www.askdoctors.jp/open/trade)

#### (6) 갈아타기 계기
1. AskDoctors 자동갱신·환불불가(해지 후 갱신일 전일까지 이용, 기납부금 반환 없음) → 갱신일 전 이탈 압력(https://www.askdoctors.jp/open/trade)
2. 상담 월3회 제한(프리미엄) 초과 시 추가 질문권 구매 필요 → 무료 Q&A·병원 직접 예약(QLife/EPARK) 이동(https://www.askdoctors.jp/help/73)
3. 개인정보 유출 공시(2026-12) → 신뢰 이탈(https://corporate.m3.com/en/)

---

### C-2. 일본 클리닉 찾기 앱(EPARKクリニック・病院 등)

#### (1) EPARK(イーパーク) — 앱 기반 검색·예약
- **EPARK Inc.(株式会社EPARK)** 운영: 자본금 9,000만엔, 종업원 617명(2025-03), 관련회사 エンパワーヘルスケア·くすりの窓口 등 — 회사 개요(https://epark.co.jp/company/, 스냅샷 https://web.archive.org/web/20251119105727/https://epark.co.jp/company/)
- **EPARKアプリ(iOS id794312764)**: "日本最大級の検索＆予約サイト EPARK 공식 앱" — 3만+ 시설(飲食店·리ラク·**病院·歯医者·薬局**) 예약·順番待ち 접수; GPS 현재지 검색·지도 검색; 순번 알림·예약이력·즐겨찾기·쿠폰 — App Store 설명(https://apps.apple.com/jp/app/epark%E3%82%A2%E3%83%97%E3%83%AA-%E4%BA%BA%E6%B0%97%E5%BA%97%E3%81%AE%E4%BA%88%E7%B4%84-%E9%80%9A%E8%B2%A9/id794312764)
- **EPARK歯科(エンパワーヘルスケア)**: 전국 치과 검색·예약 플랫폼, 정교 검색+실시간 빈자리 확인+온라인 예약, 광고운영대행·제휴매체 게재; LINE 예약·리마인드; HP制作; MEO — 서비스 페이지(https://www.empower-hc.com/)
- EPARKクリニック·病院 웹 서비스 세부 필터 UI: 사이트 접근 차단(503)으로 **미확인**(앱 설명 기준 병원·치과·약국 검색·예약·순번대기)

#### (2) UX/IA 흐름(EPARK 앱 설명 기반)
1. 앱 실행 → 장르 선택(病院·歯医者·薬局…)
2. **現在地 검색(GPS) 또는 地図 검색**(거리·위치 확인)
3. 시설 선택 → **순번대기 접수(스마트폰) 또는 예약**(대응 시설 한정)
4. 순번 근접 시 **푸시 알림**; 예약이력으로 재예약; 즐겨찾기 관리; 쿠폰 표시
- 리뷰: 앱 내 리뷰 UI **미확인**

#### (3) 기술스택
- EPARK 그룹 서비스: LINE 연동 예약(https://www.empower-hc.com/line), PHP 취약점 공지(クリニックスタイル PHP 보안조치 완료 2026-10-22 https://www.empower-hc.com/news/2566) → PHP 사용 흔적(1차 공지)
- 엔지니어링 블로그/채용 스택 상세 **미확인**

#### (4) 수익모델/가격
- **병원·클리닉 대상 유료 광고·수수료**: EPARK歯科 광고운영대행·제휴매체 게재(https://www.empower-hc.com/), "掲載後の反応がまったく違います" 병원 도입사례(동 페이지 case 782 医療法人社団誓栄会) → clinic listing 광고 모델
- **LINE 공식계정 구축·운영 지원**(유료 서비스, 동 페이지), HP制作 유료 플랜(동 페이지)
- 소비자 앱 무료(無料, App Store formattedPrice 無料 https://apps.apple.com/jp/app/id794312764)
- 이용자 과금 없음(쿠폰·예약 무료) — 앱 설명(동 페이지)

#### (5) 실제 사용자 피드백
- **EPARKアプリ iOS JP 평점 4.54/5, ratings 212,692건**(iTunes search JP https://itunes.apple.com/search?term=EPARK&country=jp&entity=software&limit=20, trackId794312764) — 대규모
- 구체 리뷰 인용: **미확인**(리뷰 페이지 미조회)
- 장애 사례(2026): EPARK歯科 서비스 접속장애 2026-12-17 공지(https://www.empower-hc.com/news/2656), 2026-10 긴급점검 일시정지(https://www.empower-hc.com/news/2557) — B2B 클리닉 대상 영향
- **최악 불만 Top 5: 구체 사용자 사례 수집 실패 → 미확인**(서비스 중단 공지가 유일한 불만 증거)

#### (6) 갈아타기 계기
1. 복수 장르(병원·치과·약국) 원앱 통합 편의 vs 전문 병원검색(QLife 리뷰 10만+건) 정보량 차이 → 목적별 앱 분화 가능성(증거: QLife 리뷰 수 https://www.qlife.jp/ 스냅샷; 추론은 금지, 미확인 병기)
2. 시설 미대응 시 예약 불가("※順番待ち、予約は対応している施設のみ" 앱 설명 https://apps.apple.com/jp/app/id794312764) → 미등록 클리닉은 전화 예약 회귀

---

## 조사 한계
- websearch 도구가 조사 내내 rate limit(HTTP 429) 상태여서 검색 없이 webfetch(직접 URL·web.archive.org·API)로 1차 출처를 확보함. Reddit 직접 접근 403, Trustpilot 403, PubMed HTML 차단으로 각각 HN Algolia·앱스토어·Europe PMC API로 대체.
- Kaiser 멤버 전용 화면(dermatology specialty booking UI), NHS/NHS App 앱 평점, M3/EPARK 앱 개별 리뷰, FirstDerm Reddit 실사용자 글은 확인 실패 → 해당 항목 **미확인** 표기.
- 금액은 각 출처 게시 시점 기준(2025-10~2026-12 확인); SkinVision NL 보험 무료 제공은 2024년 기준 앱 설명 인용.
