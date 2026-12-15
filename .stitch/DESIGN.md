---
name: 진짜 피부과 찾기
colors:
  background: '#f3f1f6'
  surface: '#f3f1f6'
  surface-container-lowest: '#fbfaff'
  surface-container-low: '#f3f1f6'
  surface-container: '#ece8f1'
  surface-container-high: '#e2dcea'
  on-background: '#302d37'
  on-surface: '#302d37'
  on-surface-variant: '#56515e'
  primary: '#65527f'
  on-primary: '#ffffff'
  primary-container: '#65527f'
  on-primary-container: '#ffffff'
  inverse-primary: '#bba9dc'
  secondary: '#ff8d28'
  on-secondary: '#ffffff'
  secondary-container: '#ffe3c7'
  on-secondary-container: '#7a3c00'
  tertiary: '#0369a1'
  on-tertiary: '#ffffff'
  tertiary-container: '#dff0fa'
  on-tertiary-container: '#034a70'
  error: '#c83d5b'
  on-error: '#ffffff'
  error-container: '#fbe4e9'
  on-error-container: '#8f2138'
  outline: '#877e92'
  outline-variant: '#d8d2e0'
typography:
  display-lg:
    fontFamily: 'Pretendard Variable'
    fontSize: 18px
    fontWeight: '800'
    lineHeight: 22px
    letterSpacing: -0.035em
  headline-md:
    fontFamily: 'Pretendard Variable'
    fontSize: 18px
    fontWeight: '800'
    lineHeight: 22px
    letterSpacing: -0.03em
  title-md:
    fontFamily: 'Pretendard Variable'
    fontSize: 17px
    fontWeight: '700'
    lineHeight: 22px
    letterSpacing: -0.02em
  body-base:
    fontFamily: 'Pretendard Variable'
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 23px
    letterSpacing: -0.012em
  body-sm:
    fontFamily: 'Pretendard Variable'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: -0.012em
  label-base:
    fontFamily: 'Pretendard Variable'
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: -0.012em
  caption-sm:
    fontFamily: 'Pretendard Variable'
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: -0.01em
rounded:
  sm: 4px
  DEFAULT: 4px
  md: 6px
  lg: 6px
  xl: 6px
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 14px
  lg: 16px
  xl: 24px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 16px
---

# Design System: 진짜 피부과 찾기
**Project ID:** 13325818787648329159

## 1. Visual Theme & Atmosphere

진짜 피부과 찾기는 건강보험심사평가원 공공데이터로 검증된 피부과 전문의 의원만 보여주는 위치 기반 탐색 서비스입니다. 현재 디자인은 화려한 유리 질감보다 종이처럼 평평하고 절제된 표면을 지향합니다 — 최근 개편에서 블러와 글로우를 제거하고, 얇은 선과 옅은 그림자로만 깊이를 표현합니다. 배경은 쿨한 라벤더 그레이(`#f3f1f6`)이고, 표면은 거의 흰색에 가까운 반투명 패널이 얇은 보더로 구분됩니다.

밀도는 정보형 서비스답게 높지만 답답하지 않습니다. 헤더에 브랜드·위치·검색이 한 패널에 들어 있고, 본문은 목록과 지도가 나란히 붙는 스플릿 구조입니다. 라벤더 퍼플이 선택·포커스·주요 행동을 맡고, 오렌지는 스크롤 진행바 같은 아주 작은 브랜드 악센트로만 남습니다. 전체 톤은 차갑고 단정하며, 의료 정보의 신뢰감을 장식으로 과장하지 않습니다.

## 2. Color Palette & Roles

### Primary Foundation
- **Lavender Base** `#f3f1f6` — 라이트모드 페이지 배경. 쿨톤 뉴트럴로 흰 패널이 떠 보이게 합니다.
- **Panel White** `rgba(255,255,255,0.68)` (fallback `#fbfaff`) — 모든 패널·카드의 기본 표면입니다. 강한 패널은 `rgba(255,255,255,0.9)`입니다.
- **Graphite Text** `#302d37` — 본문 텍스트. 제목은 더 강한 `#211e27`, 보조 텍스트 `#56515e`, 힌트 `#716b79` 순으로 위계를 만듭니다.
- **Hairline Border** `rgba(50,42,61,0.12)` — 패널 경계선. 선택·포커스 시에만 라벤더 보더가 강해집니다.

### Accent & Interactive
- **Brand Lavender** `#65527f` — 주요 버튼(상세 진료 정보, 전화 문의), 활성 세그먼트, 선택 카드 보더, 포커스 링. 라이트모드에서는 흰 글자와 함께 쓰는 유일한 채도색입니다.
- **Signal Orange** `#ff8d28` — 장식용 브랜드 악센트. 실제로는 스크롤 진행바 채움(`#b54d00`)에 쓰이며, CTA에는 쓰지 않습니다.
- **Distance Blue** `#0369a1` (배경 `rgba(2,132,199,0.1)`) — 거리 배지 전용. 전문의 배지는 라벤더 틴트 배경(`#55436f` 텍스트)입니다.
- **Channel Colors** — 카카오 버튼 `#fee500` 배경/검정 글자, 네이버 버튼 `#03c75a` 배경/흰 글자. 지도 길찾기 버튼에만 등장합니다.

### Typography & Text Hierarchy
- 모든 텍스트는 위 Graphite 계열 토큰을 따르며, 역전 텍스트는 `#ffffff`입니다. 다크모드에서는 본문이 `#e3dfe9`, 제목이 `#f4f1f8`로 반전됩니다.

### Functional States
- **Danger Rose** `#c83d5b` (배경 `rgba(200,61,91,0.11)`) — 삭제/오류성 강조. 저장 해제 토스트 등 파괴적 피드백에 사용합니다.
- **Dark Mode** — 배경 `#100f12`, 패널 `rgba(34,31,38,0.78)`, 브랜드 라벤더 `#bba9dc`, 오렌지 `#ffad68`, 거리 파랑 `#a4d8ec`. 라이트 레이아웃을 그대로 유지한 채 토큰만 바뀝니다.

## 3. Typography Rules

### Hierarchy & Weights
- 단일 폰트 Pretendard Variable(폴백: Pretendard, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR)을 전 계층에 씁니다. 장식용 폰트는 없습니다.
- 브랜드 타이틀: 18px / 800 / 자간 -0.035em. 병원명(카드): 18px 수준의 제목 토큰 `--text-title`. 모달 제목도 같은 크기입니다.
- 본문: 15px / 400 / 행간 1.55 / 자간 -0.012em. 보조 텍스트 14px, 캡션 13px.
- 강조는 굵기(600–800)로만 만들며, 오버라인/대문자 라벨은 쓰지 않습니다.

### Spacing Principles
- 자간은 제목에서 더 타이트(-0.03em 안팎)하고 본문은 -0.012em으로 살짝 조입니다. 한글 keep-all 줄바꿈을 기본으로 합니다.

## 4. Component Stylings

### Buttons
- 모서리 4px, 최소 높이 44px, 아이콘+텍스트 가로 정렬. 프라이머리는 솔리드 Brand Lavender + 흰 글자, 보조는 반투명 패널 + 보더 + Graphite 글자입니다.
- 호버는 밝기 1.05배 또는 배경 농도 상승, 액티브는 scale(0.97) 살짝 눌림. 포커스 링은 2px 라벤더 아웃라인입니다.
- 세그먼트 토글(모바일 목록/지도)은 활성 탭이 라벤더 솔리드로 반전됩니다.

### Cards & Containers
- 병원 카드는 radius 6px, 얇은 보더, 옅은 그림자(`0 1px 2px`)만 있습니다. 선택 시 강한 패널 배경 + 라벤더 보더로 바뀌고, 호버 시 배경이 조금 진해집니다.
- 카드 구성: 상단 배지 행(전문의 수 배지 + 거리 배지 + 우측 하트 북마크 아이콘 버튼), 병원명(클릭 시 상세), 주소/역 정보, 하단 액션 행(전화 문의 보조 버튼 + 상세 진료 정보 프라이머리 버튼) 순입니다.
- 패널류는 전부 같은 표면 시스템을 공유합니다: `.glass-panel`(기본), `.glass-panel-strong`(모달·드롭다운·하단 시트), 알림 배너, 상태 카드(빈 결과/오류/로딩 스켈레톤), 푸터 박스.

### Navigation
- 헤더는 단일 패널 안에 브랜드 락업(윤윤 허브 로고 32px + 구분선 + 앱 아이콘 32px + 타이틀), 테마 토글, 현재 위치 바, 검색창, 추천 검색 칩이 세로로 쌓인 구조입니다.
- 검색 칩과 필터 칩은 pill이 아닌 4px 각진 작은 버튼입니다. 반경(3km 기본)/정렬 드롭다운은 강한 패널 메뉴로 열립니다.

### Inputs & Forms
- 검색창은 반투명 배경 + 얇은 보더의 각진 입력이며, 포커스 시 라벤더 보더/링이 표시됩니다. 위치 재설정 버튼이 검색창 옆에 붙습니다.

### Domain-Specific Components
- **전문의 배지** — "피부과 전문의 N명" 라벤더 틴트 배지. 거리 배지와 한 쌍으로 카드 최상단에 둡니다.
- **지도 핀** — 병원명 라벨이 달린 라벤더 핀(Leaflet divIcon). 선택/호버 시 강조 상태가 됩니다. 모바일 지도에서 핀을 누르면 하단 시트(미리보기)가 뜨고, 시트에서 상세 보기로 모달이 열립니다.
- **상세 모달** — 데스크톱은 중앙 다이얼로그, 모바일은 하단 시트형 풀폭스 시트입니다. 구성: 배지 행, 병원명, 종별/역 정보, 심평원 공인 인증 배너, 주소 카드(복사 버튼), 전문의 인원/기관 종별/전화 행, 카카오·네이버 길찾기 버튼, 전화 문의 프라이머리 버튼, 면책 문구.
- **토스트** — 하단 중앙 고정 다크 필(`#232529` 계열), 되돌리기 액션을 담을 수 있습니다.

## 5. Layout Principles

### Grid & Structure
- 콘텐츠 최대폭 1320px, 좌우 16px 여백. 1024px 이상에서는 목록 450px + 지도 나머지( sticky )의 2열 스플릿, 그 아래에서는 목록/지도 세그먼트 토글로 전환합니다.
- 세로 간격은 14px(`md` 토큰)가 기준이고, 헤더 패널 내부 간격 11–16px, 카드 목록 간격도 작게 유지해 한 화면에 많은 의원을 보여줍니다.

### Whitespace Strategy
- 4px 배수 스페이싱. 섹션 사이의 큰 여백 없이 패널을 연속 배치하는 정보 밀집형 레이아웃입니다. 카드 내부 여백이 촘촘해 스캔 속도를 우선합니다.

### Alignment & Visual Balance
- 좌측 정렬이 기본입니다. 헤더만 브랜드 좌/테마 토글 우의 양단 정렬이고, 본문은 목록(정보) 좌, 지도(공간) 우의 고정 분할입니다.

### Responsive Behavior & Touch
- 모바일(1023px 이하): 목록/지도 탭 전환. 지도 탭에서는 패널이 화면을 채우고 선택 병원 미리보기 시트가 하단에 붙습니다. 상세 모달은 하단 시트형이 됩니다.
- 모든 버튼·탭 최소 높이 44px. `prefers-reduced-motion`에서는 장식 애니메이션을 사실상 제거합니다.

## 6. Design System Notes for Stitch Generation

### Language to Use
- "flat matte lavender-gray canvas, white translucent panels with hairline borders, deep plum-lavender primary actions (#65527f), small square 4–6px corners, no blur no glow, Pretendard Korean typography, dense scannable medical listing with sticky map split view"

### Color References
- Brand Lavender `#65527f`, Signal Orange `#ff8d28`, Lavender Base `#f3f1f6`, Graphite Text `#302d37`, Distance Blue `#0369a1`, Danger Rose `#c83d5b`. Dark: bg `#100f12`, primary `#bba9dc`.

### Component Prompts
- "Hospital listing card: specialist-count lavender badge and distance badge on top row, heart bookmark icon button at right, hospital name in 18px extrabold, address and nearest station in gray, bottom row with outlined phone button and solid lavender '상세 진료 정보' button, 6px radius, hairline border, flat"
- "Mobile map view: full-height Leaflet map with labeled lavender pins, bottom preview sheet with specialist badge, hospital name, address, phone button and lavender detail button"
- "Hospital detail modal: centered dialog on desktop and bottom sheet on mobile, certification banner for HIRA-registered specialists, address copy button, Kakao yellow and Naver green directions buttons, lavender call button, small disclaimer text"

### Incremental Iteration
- 리디자인 시 참조 화면(캔버스의 '참조:' 화면 6종)이 현재 운영 UI의 진짜 상태이므로, 정보 구조·카피·상태(목록/지도/모달/다크)는 그대로 유지하고 표면 질감과 여백, 위계 강조 방식만 바꾸는 방식으로 반복하세요. 기존 생성 화면은 이전 DESIGN.md 추정치 기반이라 실제 토큰과 다릅니다.
