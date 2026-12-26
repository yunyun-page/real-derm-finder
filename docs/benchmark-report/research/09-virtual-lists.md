# [연구 원료] TanStack Virtual v3 (공식 홈페이지 1차 확인)

1차 출처: https://tanstack.com/virtual/latest
- "Render only what matters, without surrendering the scroll surface": viewport 계산, 측정 불가 항목 측정, scroll contract 유지. 100k rows 데모 total rows 100,000 mounted 10, visible range 1-6 overscan 4 each side, full scroll range 4,200,000px. 다운로드 1.3B total / 60,722,061 weekly / stars 7,271(자사 표기).
- 동적 높이: estimate로 full scroll range 즉시, 실제 측정 refine(window 진입 시) offscreen DOM node 없이. end-anchored lists(채팅) follow only at end, loading older preserve current message. scroll surfaces: page/element/rows-columns/sticky/lanes. navigation snapshot leave→return restore measured coordinate system(offset+anchor) not approximate index.
- 시사점: 현재 프로젝트 병원 더 보기 버튼 슬라이스(20/40/60...) 방식은 DOM 전수 보유; 전국 통합검색 결과 수백건 시 가상화 도입 가능하나 카드 aria/hover highlight 동기(map imperative)와 결합 시 scroll contract 유지 설계 필요.
