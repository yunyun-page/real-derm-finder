# [연구 원료] react-window v3 README (1차 확인) — 가상화 트레이드오프

1차 출처: https://github.com/bvaughn/react-window README (v3 API: Grid/List/Hooks)
- List rowHeight number/percentage/function/dynamic cache(useDynamicRowHeight ResizeObserver 측정, 미측정 행 defaultRowHeight/initialRowHeights; key 변경 시 측정값 초기화). Dynamic row heights are more expensive than fixed sizes — prefer predetermined.
- overscanCount 기본 useVirtualizer 3(가장자리 flicker 감소). useIsScrolling scrollend 또는 150ms 없음 후 종료, 스크롤 중 간소화 렌더 패턴.
- scrollToRow align/behavior smooth는 브라우저 아닌 list 자체 애니메이션(행 측정 따라 목적지 보정), scroll-padding 준수(sticky header 여유). scrollElement window/ancestor 지원(페이지와 함께 스크롤, full height + viewport only rows).
- Grid cell sizes must be known ahead of time(정적/derive). SSR defaultHeight/defaultWidth로 초기 행 수 결정.
- rowKey custom key sortable/filterable UX(인덱스 기본 key 경고 stateful row).
- 시사점: 현재 프로젝트 병원 더보기 슬라이스(pagination button)는 DOM 전수 보유 대신 가상화로 전환 시 hover highlight(map imperative) id 매핑·focus 관리(scroll contract)·카드 aria 유지 설계 필요; react-window List scrollElement=window 옵션으로 기존 window scroll UX 유지 가능.
