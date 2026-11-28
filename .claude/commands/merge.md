---
description: 병합 조건을 확인하고 충족되면 PR을 병합한다
argument-hint: <PR 번호>
---

대상 PR: #$ARGUMENTS — docs/orchestration.md 5장 Step 7을 따른다.

1. `gh pr view $ARGUMENTS --json state,mergeable,reviewDecision,statusCheckRollup,body,headRefName,baseRefName`.
2. 조건을 하나씩 확인하고 표로 보고한다:
   - 테스트 통과 / 빌드 성공: PR 브랜치에서 CLAUDE.md "검증 명령"을 실제 실행
   - Code Review 완료: 리뷰 승인 또는 `/review` 결과
   - 충돌 없음: mergeable
   - Acceptance Criteria 충족: 연결된 Issue(`Closes #n`)의 완료 조건 대조
   - CI 통과: 체크가 없으면 "CI 없음"으로 표시하고 사용자에게 알린다
3. 하나라도 미충족이면 병합하지 않고 이유를 보고한다.
4. 모두 충족하면 **사용자에게 최종 확인을 받은 뒤** 기존 정책대로 병합한다(정책이 없으면 `gh pr merge $ARGUMENTS --squash --delete-branch`). 보호 브랜치·필수 승인을 우회하지 않는다(`--admin` 금지).
5. 병합 후 Issue가 닫혔는지 확인하고, 로컬 기본 브랜치를 최신화한다. `/next` 를 제안한다.
