# [연구 원료] univerxe/talk2doc README 실측 (본 에이전트 직접 확인) — Korea 병원찾기 OSS

1차 출처: https://github.com/univerxe/talk2doc (stars 0 commits 3 hackathon Grand Prize 대상 MakerSpace Global Hackathon Dongguk University team of 4 3 days)
- 문제 정의(README 원문): 한국 거주 외국인 250만명·건보 130만명 but hospital website/phone Korean only; 기존 플랫폼 Korean locals or medical tourists target; everyday foreign residents need nearby clinic speaking their language — gap.
- Workflow: 1 Search filter hospitals by language and location → 2 Diagnose AI symptom check right clinic type → 3 Book confirm appointment or request human/AI translator → 4 Review rating so next foreigner knows.
- Features: hospital search by language&location staff speak your language not Google Translate; AI symptom triage; translator booking human/AI; community reviews ratings notes foreigners.
- Tech: Next.js 16 App Router TS5 shadcn/ui+Radix+Tailwind4 Vercel AI SDK React Hook Form+Zod Vercel deploy.
- What We Learned: specific user Sara in Seoul Russian-speaking resident; scoping cut 3 features first hour; pitching story not feature list.
- 시사점: 다국어(언어 필터) 병원찾기 플로우(Search→Diagnose→Book→Review)와 AI 증상 트라이지 UI 레퍼런스; 현재 프로젝트 한국어 only·리뷰 없음과 대비. stars 0 실전 검증 없음(해커톤 데모).
