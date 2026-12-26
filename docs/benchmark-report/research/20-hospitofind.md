# [연구 원료] MikkyPrestige/hospitoFind README·구조 실측 (본 에이전트 직접 확인)

1차 출처: https://github.com/MikkyPrestige/hospitoFind (stars 5·forks 1·issues 9 open·PRs 16·commits 370·updated Oct 21·라이선스 미확인), 백엔드 https://github.com/MikkyPrestige/hospitoFind-server(Node/Redis/Express/MongoDB, stars 1 updated Oct 21), 데모 hospitofind.online.
- 스택: React(hooks+context) TypeScript Vite SCSS Modules React Router v6 Axios Auth0 social login Mapbox GL JS. PWA installable mobile/desktop. dark/light toggle.
- Features(README 원문): AI chat symptom-based hospital matching; global directory search filters location-based queries; hospital details photo services hours map; user dashboard favorites recently viewed health history; admin dashboard manage hospitals users symptom mappings data imports; OSM import tool dry-run preview; batch-approve pending submissions.
- Architecture(README 원문): reusable components custom hooks lazy-loaded pages; API centralized Axios instance automatic token handling request/response interceptors; auth local JWT refresh token Auth0 social.
- 레포 구성: .husky e2e(Playwright config) test-results docs api public src eslint prettier tsconfig vite vercel staging docs/STAGING.md.
- 시사점: 병원찾기 OSS 중 가장 완성형(370 commits·e2e·admin·AI chat)이나 stars 5로 실전 검증 미흡; Mapbox GL JS(유료 벤더) 사용 = 현재 프로젝트 OSM 무료 정책과 대비.
