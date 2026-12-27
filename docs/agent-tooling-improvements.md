# 에이전트 도구 호출 개선안 — real-derm-finder 작업 세션 교훈

세션(`01a2b2c8-...`, 42 steps / 57 tool calls / tool 오류 8건) 관찰 기반 도구 개선 후보. PII 마스킹 적용.

## Bash 도구 설명 addendum (diff 초안)

```diff
# Bash tool description addendum
+ - gh CLI: `gh repo view --json`은 고정 필드만 지원한다. `allow_auto_merge` 같은 저장소 설정은
+   `gh api repos/{owner}/{repo} --jq '{allow_auto_merge, allow_squash_merge, delete_branch_on_merge}'`로 조회한다.
+ - jq: 산술 연산은 괄호로 묶고 숫자 문자열은 `tonumber`로 변환한다. 복잡한 문자열 연결보다 projection을 쓴다.
+ - 소스 파일 확인은 Read/Grep을 우선하고, 400줄 초과 파일은 offset/limit으로 필요한 구간만 읽는다.
+ - `git worktree remove` 전에 `git worktree list`와 `git status --porcelain`로 미커밋 변경을 확인한다.
```

## ToolSearch 스키마 (proposal)

```diff
 {
   "queries": string[],
   "tool_names": string[],
-  "top_k": number
+  "top_k": number,
+  "include_schema": boolean,   // default true
+  "max_chars": number          // default 4000
 }
```

9KB 응답이 컨텍스트를 팽창시켜 옵션 추가로 응답 제한.

## DeferExecuteTool 스키마 (proposal)

```diff
 {
   "toolName": string,
-  "params": object
+  "params": object,
+  "max_output_chars": number   // default 8000, 초과 시 truncation notice
 }
```

## 도구별 관찰 요약

| 도구 | 호출 수 | 오류/재시도 | 관찰 |
|---|---|---|---|
| Bash | 49 | tool 오류 총 8건 중 대부분 | gh `--json` 필드 오류, jq 연산 오류, worktree 실패 2회, stale dist 테스트 실패, 벤치 모듈 해석 실패 |
| DeferExecuteTool | 5 | — | t3 도구 검색/메타 응답 9,043 / 7,849 / 5,678자 |
| Read | 2 | 0 | 대용량 출력 7,201자 |
| ToolSearch | 1 | 0 | |

## 고수준 도구 누락

- GitHub PR/이슈 트리아지 typed 도구(또는 MCP GitHub) 제공 → jq/필드 오류 반복 방지
- `run_checks`(lint→typecheck→build→test 순서 보장, 실패 요약) → stale dist 실패 재시도 루프 방지
- t3 thread 도구를 초기 노출 목록에 포함해 discovery 왕복 제거(DeferExecuteTool 5회)
- 독립 조회는 병렬 tool call, 연쇄 명령은 1회 호출로 묶기(42 steps / 57 calls)

## 연산 효율화 절감안 요약

| # | 절감안 | 기대 효과 |
|---|---|---|
| 1 | Bash 출력 상한 + `--jq` projection 표준화 | 대형 출력 제거 |
| 2 | PR merge를 스크립트 1~2회 호출로 묶기 | 25 calls/16 steps → 3~5 calls |
| 3 | worktree 진단+정리를 단일 명령으로 | 10 steps/118s → 2~3 steps |
| 4 | stale dist 원인 해결 | test diag 5 steps/86s 제거 |
| 5 | ToolSearch/DeferExecuteTool 페이로드 축소 | 9KB 응답 제거 |
| 6 | 대용량 파일 Read 최소화(Grep+offset/limit) | 컨텍스트 절감 |
| 7 | 프롬프트 캐시 안정화(동적 컨텍스트 뒤쪽, 시스템/도구 정의 고정) | 96.6% 캐시 유지 |
| 8 | 모델 라우팅: 단순 상태 확인 경량 모델, 디버깅 상위 모델 | 비용/지연 절감 |
| 9 | 단계 후 전체 상태 재조회 제거(명령 출력으로 검증) | steps 감소 |
| 10 | 동일 오류 2회 반복 시 조기 중단·보고 규칙 | 429/네트워크 루프 방지 |
