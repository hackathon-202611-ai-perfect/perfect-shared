---
description: Issue 구현 결과와 연결된 PR을 검토한다
argument-hint: <Issue 번호>
---

대상 Issue: #$ARGUMENTS — Code Review Agent + QA Agent 역할을 수행한다.

1. `gh issue view $ARGUMENTS` 의 완료 조건·테스트 조건을 가져온다.
2. 연결된 PR을 찾는다: `gh pr list --state all --search "$ARGUMENTS"`. 없으면 현재 브랜치 diff로 검토한다.
3. `gh pr diff <PR>` 로 변경을 읽고 검토한다: 요구사항 누락, 범위 밖 변경, 중복·복잡도, 보안(입력 검증, 비밀키), 성능, 아키텍처·계약 일관성, 컨벤션.
4. PR 브랜치를 받아 CLAUDE.md "검증 명령"을 실제로 실행한다.
5. 완료 조건을 항목별로 충족/미충족 표로 정리한다.
6. 결과를 PR 리뷰로 남긴다: 문제 없으면 `gh pr review --approve` 는 **사용자가 요청한 경우에만**, 아니면 `gh pr review --comment` 또는 `--request-changes` 로 근거와 함께.
