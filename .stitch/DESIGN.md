---
name: "진짜 피부과 찾기 - Matcha Parchment"
description: "건강보험심사평가원(HIRA) 공공데이터 기반 피부과 전문의 의원 탐색 서비스 '진짜 피부과 찾기'의 Matcha Parchment(Warm Olive Cream + Moss Green) & Emil Kowalski Design Engineering 디자인 시스템"
---

# Design System: 진짜 피부과 찾기 (Matcha Parchment)

## Overview

**진짜 피부과 찾기**는 건강보험심사평가원(HIRA) 공공데이터로 검증된 피부과 전문의 의원만 안내하는 위치 기반 의료 탐색 서비스입니다.

기존의 차갑고 획일적인 AI 템플릿 느낌(강한 회색 외곽선으로 둘러싸인 "박스 안의 박스" 구조, 무분별한 틸 배지, 장식용 루프 애니메이션)을 완전히 제거하고, **Matcha Parchment** 팔레트의 차분한 올리브 크림 톤과 **Emil Kowalski Design Engineering** 원칙을 결합해 절제되고 신뢰감 있는 에디토리얼 대시보드를 구현합니다.

- **핵심 표면 구조 (Place light cards on olive-tinted columns)**: 따뜻한 올리브 크림 배경(`#F6F6EE`) 위에 올리브 틴트 컬럼 레일(`#ECECE0`)을 두고, 그 위에 밝은 파치먼트 카드(`#FCFCF8`)와 1px `#DADAC8` 헤어라인 보더를 올려 자연스러운 위계를 만듭니다.
- **절제된 악센트 (Moss Green `#3F6212`)**: 주요 행동 버튼(상세 진료 정보, 전화 문의), 활성 탭/세그먼트, 선택된 카드 및 지도 핀에만 모스 그린을 사용해 시선 분산을 막습니다.
- **Anti-AI-Slop 원칙**: 글로우, 유리 블러(`backdrop-filter`), 장식용 그라데이션, 무한 바운스/펄스 애니메이션, 가공된 의사 프로필·별점·마케팅 문구를 일절 사용하지 않습니다.

## Colors

### Light Mode (Matcha Parchment — Reference Palette)

- **Background (`#F6F6EE`):** 눈부심 없는 따뜻한 올리브 크림 페이지 캔버스
- **Surface (`#ECECE0`):** 올리브 틴트 컬럼, 필터/검색 웰, 세그먼트 트랙, 보조 패널
- **Card / Surface Lowest (`#FCFCF8`):** 올리브 컬럼 위에 올라가는 밝은 파치먼트 카드 및 주요 패널
- **Border (`#DADAC8`):** 1px 헤어라인 구분선 및 카드 테두리 (강한 짙은 회색 외곽선 금지)
- **Border Strong (`#B8BA9E`):** 호버·포커스 직전 단계의 절제된 강조 보더
- **Primary Ink (`#1E2118`):** 본문·제목용 딥 올리브 차콜 잉크 (배경 대비 15.1:1)
- **Muted (`#646958`):** 주소·보조 설명·메타데이터용 뮤트 올리브 잉크 (배경 대비 5.28:1, 서피스 대비 4.81:1 WCAG AA 충족)
- **Accent (`#3F6212`):** 주요 CTA, 활성 네비게이션, 선택 핀용 모스 그린 (흰 텍스트 대비 7.38:1 AAA)
- **Accent Soft (`#E4ECD4` / Ink `#2B440B`):** 피부과 전문의 인증 배지 및 활성 필터 칩 틴트

### Dark Mode (Warm Olive Obsidian)

- **Background (`#141610`):** 깊은 웜 올리브 옵시디언 캔버스
- **Surface (`#1C1F17`):** 올리브 틴트 컬럼 레일 및 입력 웰
- **Card (`#23271D`):** 컬럼 위에 올라가는 차분한 올리브 차콜 카드
- **Border (`#32372A`):** 1px 다크 올리브 헤어라인 보더
- **Primary Ink (`#EFEFE6`):** 따뜻한 파치먼트 오프화이트 텍스트
- **Muted (`#A7AD99`):** 높은 가독성의 세이지 뮤트 텍스트 (7.1:1)
- **Accent (`#A3C962` / On-Accent `#162406`):** 다크 캔버스 위 명료한 세이지 모스 그린 (10.4:1)
- **Channel Colors (예외):** 외부 길찾기 버튼에만 `kakao-yellow` (`#FEE500` / `#191919`), `naver-green` (`#008037` / `#FFFFFF`) 사용

```yaml
colors:
  kakao-yellow: "#FEE500"
  kakao-ink: "#191919"
  naver-green: "#008037"
  naver-ink: "#FFFFFF"
  light:
    background: "#F6F6EE"
    surface: "#ECECE0"
    surface-card: "#FCFCF8"
    surface-hover: "#F3F3E9"
    border: "#DADAC8"
    border-strong: "#B8BA9E"
    ink: "#1E2118"
    muted: "#646958"
    hint: "#6E7361"
    disabled: "#A6AA9B"
    accent: "#3F6212"
    accent-strong: "#324F0E"
    on-accent: "#F6F6EE"
    accent-soft: "#E4ECD4"
    accent-soft-ink: "#2B440B"
    error: "#B42318"
    error-bg: "#FCEAE8"
    error-border: "#D97970"
    toast-bg: "#1E2118"
    toast-text: "#F6F6EE"
    scrim: "rgba(30, 33, 24, 0.44)"
  dark:
    background: "#141610"
    surface: "#1C1F17"
    surface-card: "#23271D"
    surface-hover: "#2B3024"
    border: "#32372A"
    border-strong: "#4B533F"
    ink: "#EFEFE6"
    muted: "#A7AD99"
    hint: "#8C937E"
    disabled: "#5A604E"
    accent: "#A3C962"
    accent-strong: "#B6D87B"
    on-accent: "#162406"
    accent-soft: "#283418"
    accent-soft-ink: "#CBE39F"
    error: "#FCA5A5"
    error-bg: "rgba(252, 165, 165, 0.14)"
    error-border: "rgba(252, 165, 165, 0.34)"
    toast-bg: "#EFEFE6"
    toast-text: "#1E2118"
    scrim: "rgba(10, 12, 8, 0.72)"
```

## Typography & Micro-Details (Emil Kowalski UI Rules)

한글 가독성이 뛰어난 **Noto Sans KR**을 제목·본문에 적용하고, 모든 수치 데이터(결과 수, 거리, 전문의 인원, 전화번호, 갱신 시각)에는 **Spline Sans Mono**와 `font-variant-numeric: tabular-nums`를 강제해 숫자 갱신 시 레이아웃 떨림을 방지합니다.

- **큰 제목 타이트 트래킹:** 모달/페이지 제목은 `-0.025em`, 섹션/카드 제목은 `-0.015em`을 적용해 한글·영문 모두 단단하게 정돈합니다.
- **본문 줄 길이 제한:** 안내 배너, 빈 상태 설명, 면책 문구 등 여러 줄 본문에는 `max-width: 65ch`를 적용합니다.
- **요소 찌그러짐 방지:** 아이콘, 로고, 상태 점, 배지에는 `flex-shrink: 0`을 지정합니다.
- **완만한 스크롤 페이드:** 리스트 하단 스크롤 페이드에는 2스톱 직선 그라데이션 대신 이징 곡선을 따른 다중 컬러 스톱을 사용해 경계선이 보이지 않게 처리합니다.

```yaml
typography:
  headline-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.025em
  headline-md:
    fontFamily: "Noto Sans KR"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.02em
  title-md:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.015em
  body-md:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.005em
  label-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    fontVariantNumeric: "tabular-nums"
```

## Layout & Surface Architecture

- **데스크톱 (`>= 1024px`):** 최대 1320px 컨테이너 안에서 간결한 상단 헤더 + 좌측 440px 올리브 틴트 목록 컬럼(`#ECECE0`) + 우측 1fr 지도 패널의 2열 스플릿 구조.
  - 좌측 목록 컬럼 내부에 필터 요약 헤더와 `#FCFCF8` 밝은 병원 카드들이 정갈하게 놓입니다(Matcha Parchment의 "Place light cards on olive-tinted columns" 구조).
  - 하단 푸터는 별도의 무거운 박스 대신 얇은 상단 헤어라인(`1px solid var(--border)`)만 가진 에디토리얼 메타 바 형태로 정리합니다.
- **모바일 (`< 1024px`):** 단일 열 문서 스크롤 + `목록 보기` / `지도 보기` 세그먼트 전환 + 지도 탭 하단 미리보기 시트 + 상세 정보 바텀시트.
- **터치 타깃:** 모든 인터랙티브 버튼·입력창은 최소 40~44px 높이를 유지합니다.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation, Borders & Shapes

- **헤어라인 위계:** 진한 회색 테두리 대신 1px `#DADAC8`(다크 `#32372A`) 헤어라인과 표면 명도 차이(`#F6F6EE` ↔ `#ECECE0` ↔ `#FCFCF8`)로 구획을 나눕니다.
- **그림자 절제:** 기본 카드는 `0 1px 2px rgba(30, 33, 24, 0.04)` 수준으로 최소화하고, 드롭다운·모달·토스트에만 부드러운 앰비언트 섀도우를 사용합니다.
- **절제된 라운드:** `badge: 6px`, `control: 8px`, `panel: 12px`, `card: 14px`, `sheet-top: 18px`. 알약형(`9999px`)은 상태 점·GPS 마커·시트 핸들·클러스터 배지에만 제한 사용합니다.
- **지도 톤 통합:** Leaflet 타일에 미세한 웜 세피아-그레이 필터(`grayscale(100%) sepia(14%) brightness(101%) contrast(96%)`)를 적용해 차가운 회색 지도가 따뜻한 Matcha Parchment UI와 이질감 없이 어우러지게 합니다.

```yaml
rounded:
  badge: 6px
  control: 8px
  panel: 12px
  card: 14px
  sheet: 18px
  full: 9999px
```

## Motion & Micro-Interaction Rules (`emilkowalski/skills`)

`https://github.com/emilkowalski/skills` (`emil-design-eng`, `improve-animations`, `ui-cheatsheet`, `performance-cheatsheet`)의 디자인 엔지니어링 규칙을 프로젝트 표준으로 고정합니다.

1. **공유 커브·듀레이션 토큰 (임의 `cubic-bezier`·약한 기본 `ease-out` 금지):**
   - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (진입·퇴장·버튼 프레스·드롭다운·모달)
   - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` (화면 내 이동·모핑)
   - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` (모바일 하단 시트 슬라이드)
   - `--duration-press: 160ms`, `--duration-fast: 150ms`, `--duration-normal: 200ms`, `--duration-modal: 240ms`, `--duration-sheet: 380ms`, `--duration-toast: 220ms`
2. **`transition: all` 절대 금지:** 모든 전환은 GPU 합성 속성(`transform`, `opacity`) 및 명시적 색상 속성(`background-color`, `border-color`, `color`, `box-shadow`)만 개별 나열합니다. `width`/`height`/`top`/`left`/`margin`/`padding` 애니메이션을 금지합니다.
3. **`ease-in` 및 `scale(0)` 금지:** 진입 요소는 `scale(0.95~0.97)` + `opacity: 0`에서 시작하며 항상 `var(--ease-out)`을 사용합니다.
4. **프레스 피드백 의무화:** 모든 버튼·칩·탭·아이콘 버튼에 `:active { transform: scale(0.97); }` (`160ms var(--ease-out)`)를 적용해 물리적 반응감을 제공합니다.
5. **트리거 기준 `transform-origin`:** 반경/정렬 드롭다운(`top right`), 최근 검색 패널(`top center`)은 트리거에서 자연스럽게 펼쳐지며, 중앙 모달만 `transform-origin: center`를 유지합니다.
6. **빠르게 반복되는 요소(토스트)는 `@keyframes` 대신 CSS 전환 + `@starting-style`:** 연속 호출 시 0부터 튀지 않고 자연스럽게 리타깃됩니다. 모바일 바텀시트는 고정 px 대신 `translateY(100%)` 기반으로 이동합니다.
7. **빈도 게이트 & 장식 루프 제거:** 무한 바운스(`scrollHintBounce`), 장식 펄스(`pulseRing`), 배경 드리프트(`ambientDrift`)를 모두 제거합니다. 로딩 스피너만 체감 속도를 높이기 위해 `650ms linear`로 간결하게 회전합니다.
8. **포인터 및 모션 축소 게이팅:** 모든 `:hover` 효과는 `@media (hover: hover) and (pointer: fine)` 내부로 한정해 터치 기기 고착 호버를 원천 차단합니다. `@media (prefers-reduced-motion: reduce)`에서는 모든 전환을 0으로 없애는 대신 이동(`transform`)과 반복 애니메이션만 제거하고 부드러운 `opacity`/색상 전환(`150ms`)은 유지합니다.

```yaml
motion:
  press:
    duration: 160ms
    timingFunction: "cubic-bezier(0.23, 1, 0.32, 1)"
  popover:
    duration: 180ms
    timingFunction: "cubic-bezier(0.23, 1, 0.32, 1)"
  modal:
    duration: 240ms
    timingFunction: "cubic-bezier(0.23, 1, 0.32, 1)"
  sheet:
    duration: 380ms
    timingFunction: "cubic-bezier(0.32, 0.72, 0, 1)"
  toast:
    duration: 220ms
    timingFunction: "cubic-bezier(0.23, 1, 0.32, 1)"
  move:
    duration: 200ms
    timingFunction: "cubic-bezier(0.77, 0, 0.175, 1)"
```

## Voice & Content Strategy

- **톤앤매너:** 담백하고 사실적인 한국어 안내체. 과장된 마케팅 문구나 장식 배지 없이 건강보험심사평가원 공공데이터 사실(전문의 수, 거리, 도로명 주소, 종별, 대표 전화번호)만 명료하게 전달합니다.
- **실제 데이터 원칙:** 가공의 의사 사진, 후기, 별점, 영업시간을 지어내지 않습니다.
- **구체적 행동 라벨:** `전화 문의`, `상세 진료 정보`, `위치 재설정`, `주소 복사`, `카카오맵 길찾기`, `네이버지도 길찾기`.
