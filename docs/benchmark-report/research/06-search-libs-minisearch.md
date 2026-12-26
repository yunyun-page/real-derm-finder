# [연구 원료] 클라이언트 검색 라이브러리 비교 (MiniSearch 공식 블로그·README 1차 확인)

1차 출처: https://github.com/lucaong/minisearch (README v7.2.0), https://lucaongaro.eu/blog/2019/01/30/minisearch-client-side-fulltext-search-engine.html (2019-01-30), 벤치마크 https://github.com/lucaong/minisearch/tree/master/benchmarks
- MiniSearch: radix tree 기반 inverted index, common prefix 1회 저장 → 인덱스가 원본 컬렉션 크기와 동일 차수, 경우에 따라 더 작음. lookup O(term length). prefix 검색 효율. fuzzy = radix tree traversal edit budget 방식(색인 작게 유지, CPU 조금 더 사용). Tf-Idf ranking. field boosting. add/remove 문서 실시간. autoSuggest out of box(부분 쿼리로 완성어 추천, relevance 순). zero deps. ES2018.
- 실측 주장(작성자): 데모 ~5000 songs 페이지 로드마다 fraction of second 인덱싱, 타이핑 실시간 검색 no detectable latency.
- Fuse.js: Bitap 알고리즘 fuzzy 우수하나 매 검색마다 전체 컬렉션 순회 → 큰 컬렉션에서 noticeable delay(작성자 측정 사례). 소규모 컬렉션에 적합.
- Lunr.js: MiniSearch와 유사 성능, 인덱스 공간 MiniSearch가 보통 Lunr의 절반 미만(동일 컬렉션). Lunr immutable index(생성 후 변경 불가→재색인 필요), stemming/언어 지원 내장, advanced query language(와일드카드 양끝 등), autoSuggest 없음. 유지보수良好(작성자 평가).
- 시사점: 현재 프로젝트 token AND includes() 매칭(no ranking, no fuzzy, no prefix, no suggest) 대비 MiniSearch 도입 시 ranking/fuzzy/prefix/suggest 확보 가능, 1553병원 규모에서는 인덱스 메모리 문제 없음.
