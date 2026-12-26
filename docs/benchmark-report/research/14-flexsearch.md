# [연구 원료] FlexSearch README 벤치마크·옵션 (1차 확인, 벤더 자체 벤치마크임을 유의)

1차 출처: https://github.com/nextapps-de/flexsearch README (v0.8.2), 벤치마크 페이지 https://nextapps-de.github.io/flexsearch/
- 벤더 자체 벤치(terms/sec, 높을수록 좋음, Gulliver's Travels): flexsearch Single 50,955,718 / Multi 11,912,730 / Large 13,981,110 / NotFound 51,706,499, Memory 16(가장 적음). 대비 fuse Single 422 Memory 247,107; minisearch 30,589 Memory 4,777; lunr 11,527 Memory 2,443; elasticlunr 14,326 Memory 3,073; wade 60,473. (벤더 벤치마크이므로 상대 비교로만 참고)
- CJK charset preset 존재(한국어 지원 명시), tokenizer strict/exact default full term memory factor 1 / forward n / reverse bidirectional 2n-1 / tolerant 2(n-2)+2 / full n*(n-1) 메모리 트레이드오프 표.
- suggest: true search 옵션(불완전 매치 fallback, scoring 유지 첫 결과가 perfect match에 가장 가까움); auto-balanced cache by popularity/last queries (cache slots, searchCache); resolution scoring slots formula 2*floor(sqrt(content.length)); context search depth/bidirectional window; fastupdate +30% index size; numeric IDs 권장(메모리 영향 큼, stringified numeric → parseInt 권장); presets memory/performance/match/score/default; bundles light 4.5kb gzip / compact 11.4kb / bundle 16.3kb; Apache 2.0.
- Persistent Indexes: IndexedDB(브라우저) 등 DB 어댑터; Worker indexes Web+Node 병렬; Fast-Boot serialization SSR.
- 시사점: 한국어 CJK encoder+tolerant/full tokenizer 조합으로 오타 허용 검색 구현 가능; 1553병원 규모면 light bundle로 충분. 벤더 벤치 수치 과신 금지, 실측 권장.
