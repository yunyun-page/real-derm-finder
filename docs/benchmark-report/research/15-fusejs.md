# [연구 원료] Fuse.js README (1차 확인) — v7 Token Search

1차 출처: https://github.com/krisk/Fuse README
- Myers bit-parallel single-pass fuzzy core(typo/partial out of box). 7.6 beta: fuzzy 3.5~11x faster, indexes up to 10x less memory same results(#869 discussion).
- Token Search useTokenSearch: multi-word 각 term 독립 fuzzy + BM25-style IDF ranking, rare term high weight, word order independent, tokenMatch 'all'(filtering AND)/default 'any'; custom tokenize regex/function node.js c++, Intl.Segmenter CJK/Thai word segmentation Unicode-aware default.
- Extended Search operators =exact ^prefix !not; Object Query $fuzzy/$eq/$contains/$startsWith/$endsWith/$not/$and/$or strict validate throw; Logical Search $and/$or; includeMatches character-level indices highlighting; weighted keys boost; Dynamic Collections add/remove live.
- FuseWorker Web Workers parallel ~5x faster on 100K docs, async search; function-valued options unsupported in worker.
- Builds Full ~8.6kB gzip Fuzzy+Extended+Logical+Token; Basic ~6.8kB fuzzy only.
- 시사점: 오타 허용+BM25 랭킹+CJK Segmenter 조합으로 현재 token AND includes 대체 가능; small-medium datasets client-side 명시. 벤더 주장 수치는 실측 권장.
