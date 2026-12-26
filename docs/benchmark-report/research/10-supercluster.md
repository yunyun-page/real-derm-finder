# [연구 원료] Supercluster 클러스터링 성능 (Mapbox 공식 블로그·README 1차 확인)

1차 출처: https://github.com/mapbox/supercluster README, https://blog.mapbox.com/clustering-millions-of-points-on-a-map-with-supercluster-272046ec5c97 (Vladimir Agafonkin, 2016-03-31)
- 알고리즘: hierarchical greedy clustering(Dave Leaver Leaflet.markercluster popularized) — z18 클러스터 결과 재사용해 z17... 지수 감소 처리. greedy clustering per zoom은 전체 19회 처리 필요 회피.
- 공간 인덱스 RBush(최고속 JS 구현 주장) per zoom 인덱싱; screen query instant <1ms.
- 실측 400,000 points 40MB GeoJSON: prepare 123ms; z16 indexed 516ms clustered 156ms(46,805 clusters) … total 972ms all zooms; Web Worker off main thread 처리(렌더 블로킹 없음); 이후 screen query <1ms. 6M points Leaflet 데모(vimeo).
- API: load(points GeoJSON Point/MultiPoint) immutable; getClusters(bbox,zoom); getTile(z,x,y) geojson-vt tile; getClusterExpansionZoom(clusterId) click-to-zoom용; getChildren/getLeaves pagination limit/offset; options radius 40px default, maxZoom 16 capped 30, minPoints 2, nodeSize 64 KD-tree leaf 성능 영향, map/reduce property aggregation sum 예시. source ~200 lines.
- 시사점: 현재 프로젝트 zoomend/moveend마다 container-point 재그룹화 O(n²)+병합 while(InteractiveMap.tsx 263-327행)는 120개 상한이라도 고밀도 지역 확대 시 프레임 드랍 후보; Supercluster RBush 기반 pre-cluster+getClusterExpansionZoom 도입 시 click-to-zoom+즉시 쿼리 가능. 단 selected/highlight imperative 동기+WCAG 2.5.8 타깃 간격 유지 커스텀 로직(mapMarkerLayout.ts)과 통합 설계 필요.
