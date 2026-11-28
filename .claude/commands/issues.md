---
description: 기획서 분석 결과로 이 저장소의 GitHub Issue를 생성한다
argument-hint: [선택: 범위 키워드]
---

docs/orchestration.md 3장 "Issue 생성 규칙"을 따른다. 인자: $ARGUMENTS (비어 있으면 이 저장소 범위 전체)

1. 원격 저장소 확인: `git remote -v`, `gh repo view --json nameWithOwner`. 없으면 Issue 초안을 `.agents/issues-draft.md` 에 쓰고 멈춘 뒤 사용자에게 알린다.
2. 아직 분석 결과가 없으면 `/analyze` 의 1~3단계를 먼저 수행한다.
3. 기존 Issue 확인: `gh issue list --state all --limit 200 --json number,title,labels,state`. 중복은 만들지 않는다.
4. 라벨이 없으면 만든다 (`gh label create <이름> --color <색> --force`): type:*, priority:P0~P2, agent:*, status:blocked.
5. **만들 Issue 목록(제목·우선순위·의존성·담당 에이전트)을 먼저 표로 보여주고 사용자 확인을 받은 뒤** 생성한다.
6. 본문은 `.github/ISSUE_TEMPLATE/task.md` 형식으로 모든 항목을 채운다. 의존성이 있는 Issue는 선행 Issue를 먼저 만들어 번호를 참조한다. 다른 저장소 의존성은 `owner/repo#번호` 로 적는다.
7. `gh issue create --title ... --body-file ... --label ...` 로 생성하고, 생성된 Issue 번호·링크·의존성 그래프를 보고한다.
