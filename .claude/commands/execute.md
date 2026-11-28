---
description: 선택한 Issue를 구현·테스트·리뷰·커밋·PR까지 진행한다
argument-hint: <Issue 번호>
---

대상 Issue: #$ARGUMENTS — docs/orchestration.md 5장 Step 1~6을 순서대로 수행한다.

1. `/select` 점검을 아직 안 했다면 먼저 수행한다(선행 Issue 미완료면 중단).
2. 계획을 Issue 코멘트로 남긴다 (`gh issue comment`).
3. Step 1: 기본 브랜치 최신화 후 `feature/$ARGUMENTS-<slug>` (버그면 `fix/`) 브랜치 생성.
4. Step 2: 필요한 서브 에이전트를 Herdr로 띄운다(docs/orchestration.md 2장 "Herdr로 서브 에이전트 띄우기"). 지시서는 `.agents/briefs/$ARGUMENTS-<역할>.md` 에 쓰고, 파일 소유권이 겹치지 않게 한다. 작은 Issue는 직접 구현해도 된다.
5. Step 3: QA — CLAUDE.md "검증 명령"을 모두 실행하고, 완료 조건·테스트 조건을 하나씩 대조한다. 실패하면 담당 에이전트에 재할당한다.
6. Step 4: Code Review — 변경 diff를 검토한다. 중대한 문제는 고친 뒤 3번부터 다시.
7. Step 5: 검증된 변경만 Conventional Commits로 커밋한다 (본문에 `Refs #$ARGUMENTS`).
8. Step 6: push 후 `gh pr create` — 본문은 `.github/pull_request_template.md` 형식, `Closes #$ARGUMENTS` 포함, 실제 테스트 출력 요약을 적는다.
9. 병합은 하지 않는다(`/merge` 로 별도 진행). docs/orchestration.md 8장 형식으로 완료 보고를 한다 — 커밋 해시와 PR 링크는 실제 값만.
