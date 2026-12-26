# [연구 원료] Leaflet.markercluster v2.0.0 README (1차 확인) — 클러스터링 레퍼런스

1차 출처: https://github.com/Leaflet/Leaflet.markercluster README (v2.0.0, Leaflet 2.0 and 1.9 지원; Leaflet 1.0-1.8은 1.5.3)
- 옵션: maxClusterRadius 80px default(함수 가능), disableClusteringAtZoom, removeOutsideVisibleBounds true default(성능) — **off-screen 마커 keyboard/screen reader 접근 위해 끄라고 명시**, singleMarkerMode, zoomToBoundsOnClick true, spiderfyOnMaxZoom true, showCoverageOnHover true(coverage polygon), iconCreateFunction custom(색 원 default count 10/100 경계), clusterLabel default c => `${c.getChildCount()} markers`(스크린리더 번역 가능), animate true default animationDuration 300ms, prefers-reduced-motion 시 fade(이동 애니메이션 대체).
- chunkedLoading false default: addLayers 약 0.4s/200k markers desktop; chunkInterval 200ms work/chunk, chunkDelay 50ms between chunks, chunkProgress 콜백 진행바.
- 이벤트: marker click/mouseover group 위임, cluster 접두 clusterclick/clusterdblclick/clustermouseover… e.layer.getChildCount(); preventDefault로 zoomToBoundsOnClick 대체 가능; spiderfied/unspiderfied/animationend.
- 메서드: addLayers 배열 일괄 much faster; getVisibleParent(marker) 표시된 자기/클러스터/null; getParent; **zoomToShowLayer(marker, callback) 클릭 없이 확대+spiderfy 후 콜백**; refreshClusters 데이터 변경 재드로(일괄 1회 권장); cluster.getChildCount/getAllChildMarkers/getBounds/getConvexHull/zoomToBounds({padding})/spiderfy().
- 접근성 섹션(공식): 클러스터 Tab 도달 버튼, screen reader "N markers"(clusterLabel), Enter activate, Leaflet 2.0 Space; spiderfy 토글 aria-expanded + spread markers tab order 바로 다음 + Escape 복귀; **Leaflet 1.9/2.0.0-beta.1에서 팝업 연 후 Escape 버그(2.0.0-beta.2 수정)**.
- TypeScript types Leaflet 2.0용 내장; 1.9는 @types/leaflet.markercluster 유지.
- 플러그인 생태계: FeatureGroup.SubGroup(레이어 on/off), LayerSupport, Freezable(maxZoom+1 freeze), PlacementStrategies(clock/concentric), **List(클러스터 마커 모바일 목록)**.
- 라이선스 MIT, creator Dave Leaver.
- 시사점: 현재 프로젝트 자체 구현 클러스터(34px 그리드) 대비 markercluster v2 spiderfy/zoomToShowLayer/coverage-on-hover/a11y 내장 제공하나 WCAG 2.5.8 타깃 간격(34px 커스텀)과 selected/highlight imperative 동기(mapMarkerLayout.ts) 재설계 필요; removeOutsideVisibleBounds=true 시 off-screen 핀 keyboard 접근 상실(현재 로직은 off-viewport 제거 안 함) 트레이드오프 명시.
