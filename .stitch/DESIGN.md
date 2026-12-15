---
name: "진짜 피부과 찾기 - Clean Skin Teal"
description: "건강보험심사평가원(HIRA) 공공데이터 기반 피부과 전문의 의원 탐색 서비스 '진짜 피부과 찾기'의 클린 스킨 틸(Porcelain White + Deep Teal / Deep Slate Charcoal + Soft Aqua Mint) 디자인 시스템"
---

# Design System: 진짜 피부과 찾기 (Clean Skin Teal)

## Overview

**진짜 피부과 찾기**는 건강보험심사평가원 공공데이터로 검증된 피부과 전문의 의원만 보여주는 위치 기반 의료 탐색 서비스입니다. '깨끗한 피부'라는 서비스 아이덴티티에 맞춰, 라이트 모드에서는 **포슬린 화이트(Porcelain White)** 바탕에 **딥 틸(Deep Teal)**을 중심으로 투명하고 정돈된 클리니컬 미니멀리즘을 구현하고, 다크 모드에서는 **딥 슬레이트 차콜(Deep Slate Charcoal)** 위에 **소프트 아쿠아 민트(Soft Aqua Mint)**를 올려 눈의 피로를 줄이면서도 차분한 신뢰감을 유지합니다.

화려한 블러나 글로우 대신 얇은 헤어라인 보더와 명료한 표면 위계(tonal layers)로 깊이를 표현합니다. 데스크톱에서는 좌측 탐색 목록과 우측 sticky 지도의 2열 스플릿 구조를, 모바일에서는 목록/지도 세그먼트 전환과 하단 시트 상세 모달을 제공합니다.

## Colors

깨끗하고 투명한 피부과 클리닉의 인상을 전달하는 **Deep Teal**을 주 색상으로, 차가운 포슬린 뉴트럴 서피스와 따뜻한 테라코타 톤의 보조 악센트를 조합했습니다.

- **Primary (Light `#005154` / Dark `#87D3D6`):** 주요 CTA(상세 진료 정보), 활성 세그먼트, 선택된 카드 및 지도 핀 강조에 사용합니다.
- **Secondary (Light `#486364` / Dark `#AFCCCD`):** 전문의 수 배지, 거리 정보, 보조 필터 칩에 사용합니다.
- **Surface (Light `#F7FAF9` / Dark `#101414`):** 순백(#FFFFFF)이나 순흑(#000000)의 눈부심과 할레이션을 피한 미세한 청록 기운의 뉴트럴 배경입니다.
- **Channel Colors:** 길찾기 외부 연동 버튼에만 `kakao-yellow` (`#FEE500`)와 `naver-green` (`#03C75A`)을 예외적으로 사용합니다.

```yaml
colors:
  kakao-yellow: "#FEE500"
  kakao-ink: "#191919"
  naver-green: "#008037"
  naver-ink: "#FFFFFF"
  light:
    primary: "#005154"
    on-primary: "#FFFFFF"
    primary-container: "#0F6B6E"
    on-primary-container: "#9CE9EC"
    secondary: "#486364"
    on-secondary: "#FFFFFF"
    secondary-container: "#CAE8E9"
    on-secondary-container: "#4E696A"
    tertiary: "#6F3B18"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#8C522D"
    on-tertiary-container: "#FFD3BB"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAF9"
    on-background: "#181C1C"
    surface: "#F7FAF9"
    surface-dim: "#D8DBDA"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F4"
    surface-container: "#ECEEEE"
    surface-container-high: "#E6E9E8"
    surface-container-highest: "#E0E3E3"
    on-surface: "#181C1C"
    surface-variant: "#DAE5E4"
    on-surface-variant: "#3F4949"
    outline: "#6F7979"
    outline-variant: "#BEC9C8"
    inverse-surface: "#2D3131"
    inverse-on-surface: "#EEF1F1"
    inverse-primary: "#87D3D6"
  dark:
    primary: "#87D3D6"
    on-primary: "#003738"
    primary-container: "#0F6B6E"
    on-primary-container: "#9CE9EC"
    secondary: "#AFCCCD"
    on-secondary: "#193536"
    secondary-container: "#304B4C"
    on-secondary-container: "#9EBBBB"
    tertiary: "#FFB68C"
    on-tertiary: "#512302"
    tertiary-container: "#8C522D"
    on-tertiary-container: "#FFD3BB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101414"
    on-background: "#E0E3E3"
    surface: "#101414"
    surface-dim: "#101414"
    surface-bright: "#363A3A"
    surface-container-lowest: "#0B0F0F"
    surface-container-low: "#181C1C"
    surface-container: "#1C2020"
    surface-container-high: "#272B2B"
    surface-container-highest: "#323535"
    on-surface: "#E0E3E3"
    surface-variant: "#3F4949"
    on-surface-variant: "#BEC9C8"
    outline: "#889393"
    outline-variant: "#3F4949"
    inverse-surface: "#E0E3E3"
    inverse-on-surface: "#2D3131"
    inverse-primary: "#0A696C"
```

## Typography

한글 가독성이 뛰어난 **Noto Sans KR**을 제목과 본문 전체에 적용하고, 거리(`295m`), 전문의 수(`2명`), 전화번호 등 수치 정보에는 **Spline Sans Mono**(`tabular-nums`)를 사용해 스캔 시 줄이 흔들리지 않도록 정렬합니다.

```yaml
typography:
  headline-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Noto Sans KR"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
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
    letterSpacing: 0px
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
    letterSpacing: 0px
```

## Layout & Spacing

데스크톱은 최대 1320px 컨테이너 안에서 좌측 440px 의원 목록 + 우측 sticky 지도의 2열 스플릿 그리드를 사용합니다. 모바일(390px)은 단일 열에 `목록 보기` / `지도 보기` 세그먼트 토글을 제공합니다. 4px 기본 그리드(`gutter-xs` 4px ~ `section` 32px)를 엄격히 지키며, 모든 터치 타깃과 버튼은 최소 40~44px 높이를 확보합니다.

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

## Elevation & Depth

글로우나 블러(`backdrop-blur`) 없이, 표면 톤 차이(`surface` → `surface-container-lowest` / `surface-container-low`)와 1px `outline-variant` 헤어라인 보더로 계층을 나눕니다. 모달·하단 시트만 옅은 앰비언트 섀도우(`shadow-lg`)와 스크림으로 배경과 분리합니다.

## Shapes

알약형(`rounded-full`) 버튼·칩·지도 핀을 사용하지 않고, 정갈한 의료 서비스에 어울리는 절제된 사각 라운드(`sm: 6px` 배지·칩·지도 핀, `DEFAULT: 8px` 버튼·아이콘 버튼·입력창, `md: 12px` 헤더·필터 패널, `lg: 16px` 카드·지도·모달)로 모서리 곡률을 통일합니다. `full`은 2~14px 원형 상태 점이나 GPS 위치 마커에만 제한적으로 사용합니다. 중첩 컨테이너는 외부 반경에서 패딩만큼 안쪽 반경을 줄여 시각적 어긋남을 방지합니다.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

상태 전환(호버, 선택, 북마크 토글)은 120ms `ease-out`으로 즉각 반응하고, 상세 모달·하단 시트 진입은 200ms 감속 커브로 안정감을 줍니다. 루프 애니메이션이나 장식용 펄스는 사용하지 않으며 `prefers-reduced-motion`을 준수합니다.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **톤앤매너:** 담백하고 사실적인 한국어 안내체. 과장된 마케팅 수식어 없이 건강보험심사평가원 공공데이터 사실(전문의 수, 거리, 도로명 주소, 종별, 전화번호)만 명료하게 전달합니다.
- **실제 데이터 원칙:** 가공의 의사 프로필, 사진, 주차·편의시설 정보는 지어내지 않으며, 상세 정보는 페이지 이동이 아닌 인페이지 팝업(데스크톱 모달 / 모바일 하단 시트)으로 제공합니다.
- **행동 라벨:** `전화 문의`, `상세 진료 정보`, `위치 재설정`, `주소 복사`, `카카오맵 길찾기`, `네이버지도 길찾기`처럼 구체적인 동사/목적어로 표기합니다.

## Components

- `components/button.html` — Primary, Secondary, Icon, With-Icon 버튼 (`button-primary`, `button-primary-disabled`, `button-secondary`, `button-icon`, `button-with-icon`)
- `components/card.html` — 안내 배너 및 의원 목록 카드 (`card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`)
- `components/chip.html` — 지역 추천 칩, 필터 칩, 입력 칩 (`chip-action`, `chip-filter-selected`, `chip-input`, `chip-with-icon`)
- `components/searchbar.html` — 상단 통합 검색바 (`searchbar-standard`, `searchbar-with-suggestions`)
- `components/typography.html` — 타이포그래피 계층 견본 (`typography-display`, `typography-body`, `typography-label`)
