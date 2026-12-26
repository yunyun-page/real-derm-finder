# [연구 원료] TanStack Query 캐시/오프라인 패턴 (공식 문서 1차 확인)

1차 출처: https://tanstack.com/query/latest/docs/framework/react/guides/caching , https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient
- 기본값: staleTime 0(즉시 stale), gcTime 5분(300000ms) inactive 쿼리 GC. 동일 queryKey 인스턴스 중복 마운트 시 캐시 즉시 반환+백그라운드 refetch, status 공유.
- persistQueryClient: restore(즉시)·subscribe(캐시 변경마다 save, 쓰로틀 1s) maxAge default 24h·buster로 무효화·expired/busted/error/empty 시 removeClient. gcTime hydration 시 24h 이상(또는 maxAge 이상) 설정 필수, 안 그러면 GC가 먼저 삭제. 최대 setTimeout 24일 제한.
- PersistQueryClientProvider: React 라이프사이클 구독·복원 중 fetch 방지(fetchingState idle), useIsRestoring. createAsyncStoragePersister localStorage / IndexedDB persister 예시(idb-keyval, Web Storage 5MB 한계·직렬화 필요 대비 IndexedDB 빠름·Date/File 저장).
- 시사점: 현재 프로젝트는 useState+useEffect 수동 fetch(race AbortController)라 TanStack 도입 시 캐시/dedupe/background-refetch/persist 획득; 단 Breaking Change 큼(App.tsx 재구성).
