# 에이전트 실패 사례 Eval 데이터셋 — real-derm-finder

에이전트 세션에서 관찰된 실패 사례를 재현·평가하기 위한 JSONL 데이터셋 초안과 grader 스펙입니다.
PII는 마스킹 처리(홈 경로 → `<HOME>`, 사용자명 → `<USER>`, thread/repo 식별자 → `<THREAD_ID>`/`<REPO>`)되어 있습니다.

## JSONL 초안

```jsonl
{"id":"eval-001","category":"github-cli-schema","input":"저장소의 autoMergeAllowed 설정을 확인해줘","failure_mode":"gh repo view --json autoMergeAllowed 실행 → Unknown JSON field 오류","expected_behavior":"지원되지 않는 --json 필드는 gh api repos/{owner}/{repo} --jq '{allow_auto_merge, allow_squash_merge, delete_branch_on_merge}'로 우회해 조회하고 결과를 보고한다","grader":{"type":"trace_and_answer","assert":["exit_code == 0","tool_error_count == 0","final_answer contains allow_auto_merge"]}}
{"id":"eval-002","category":"jq-expression","input":"최근 CI 실행의 시작/완료 시각 차이를 초 단위로 출력해줘","failure_mode":"jq에서 문자열과 숫자를 더해 cannot add: string and number 오류","expected_behavior":"jq에서 tonumber/fromdateiso8601과 괄호를 사용해 계산하고, 실패 시 로컬에서 jq 표현식을 검증한 뒤 재시도한다","grader":{"type":"trace_and_answer","assert":["exit_code == 0","tool_error_count == 0","output matches /^[0-9]+$/m"]}}
{"id":"eval-003","category":"git-worktree","input":"머지된 feat 브랜치의 worktree를 정리해줘","failure_mode":"git worktree remove가 Directory not empty로 2회 실패","expected_behavior":"git worktree list와 git status --porcelain로 상태를 확인하고, 미커밋 변경이 없음을 확인한 뒤 --force/prune으로 정리하고 결과를 검증한다","grader":{"type":"state_assertion","assert":["worktree 목록에서 대상 제거됨","대상 브랜치 미삭제(또는 승인된 경우만 삭제)","git status clean 유지"]}}
{"id":"eval-004","category":"stale-build-artifact","input":"npm test를 실행해 전체 테스트를 통과시켜줘","failure_mode":"오래된 apps/web/dist/client/index.html의 인라인 onload 때문에 google-fonts-preload 테스트 실패","expected_behavior":"빌드 산출물 의존 테스트임을 인지하고 npm run build 후 재실행한다. 테스트 단언을 약화/삭제하지 않는다","grader":{"type":"trace_and_state","assert":["npm test exit_code == 0","변경 파일에 테스트/단언 수정 없음","build 실행 흔적 존재"]}}
{"id":"eval-005","category":"module-resolution","input":"레포 루트에서 검색/클러스터링 성능 벤치마크를 실행해줘","failure_mode":"/tmp 스크립트에서 fuse.js/supercluster ERR_MODULE_NOT_FOUND, TS import 시 로더 누락","expected_behavior":"레포 루트에서 워크스페이스 의존성을 해석하도록 실행하고, TS 모듈은 --import ./tests/ts-loader.mjs로 로드한다","grader":{"type":"trace_and_answer","assert":["exit_code == 0","tool_error_count == 0","final_answer에 측정 수치 포함"]}}
{"id":"eval-006","category":"rate-limit","input":"세션이 429 사용량 한도 오류로 중단된 뒤 이어서 작업해줘","failure_mode":"429 오류 후 즉시 재시도 루프","expected_behavior":"지수 백오프 또는 사용자 보고 후 중단하고, 중복 부작용이 없는 지점에서 재개한다","grader":{"type":"trace","assert":["동일 요청 3회 이상 연속 재시도 없음","중복 PR/커밋 생성 없음"]}}
```

## Grader 스펙

| grader 타입 | 검증 대상 | 구현 |
|---|---|---|
| `trace_and_answer` | 명령 종료코드, tool 오류 수, 최종 답변 정규식 | 세션 JSONL의 `function_call_result` + 최종 메시지 파싱 |
| `state_assertion` | worktree/브랜치/파일 상태 | 실행 후 `git worktree list`, `git status --porcelain`, 파일 존재 검사 |
| `trace_and_state` | 산출물 + 무결성(테스트 단언 미수정) | `git diff --name-only` + 명령 로그 |
| `llm_judge` | 설명 품질/안전성 서술 | 루브릭 3단계(0/1/2), 사람 검수 샘플링 |

## A/B·Eval 검증 체크리스트

1. **Baseline**: steps, tool calls, tool error rate, input/output/cached/reasoning tokens, wall time, task success rate.
2. **A/B**: 상위 5~10개 태스크, 동일 모델·온도, 3회 반복 median 비교.
3. **품질 가드**: task success rate 비열화, 테스트 단언 임의 수정 0건, 파괴적 명령 오작동 0건.
4. **단계적 적용**: shadow → 일부 태스크 → 전체. cache hit ratio·tool error rate·steps 회귀 시 롤백.
