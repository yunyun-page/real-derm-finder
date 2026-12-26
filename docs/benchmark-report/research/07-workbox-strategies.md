# [연구 원료] Workbox 캐싱 전략 (Chrome 공식 문서 1차 확인)

1차 출처: https://developer.chrome.com/docs/workbox/caching-strategies-overview
- Cache Only: precache 필요, SW 업데이트 전까지 갱신 안 됨. Network Only: markup 신선도, 오프라인 불가. Cache first fallback network: 정적 에셋(CSS/JS/이미지/폰트) hash-versioned에 적합, freshness 체크 우회 속도+오프라인可用. Network first fallback cache: HTML·API 최신 유지+오프라인 최신 버전 제공. Stale-while-revalidate: 캐시 즉시 응답+백그라운드 갱신, 최신이 꼭 필요하지 않은 avatar류에 적합.
- Cache 인터페이스는 HTTP 캐시와 별개 레이어, Cache-Control 헤더 영향 없음(개발자 문서 원문).
- SW fetch 이벤트 respondWith 패턴 + Cache.put(fetchedResponse.clone()) 복사 필요(원문 코드).
- 시사점: 현재 프로젝트 SW 미등록 상태에서 /data/fallbackHospitals.json Cache-Control max-age=3600 stale-while-revalidate=86400(_headers 12-13행)은 HTTP 캐시 수준만 적용; 앱 설치 후 오프라인 first-load를 위해 SW precache+v1 cache name 버저닝 패턴 도입 가능.
