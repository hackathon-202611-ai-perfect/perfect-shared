---
description: Open Issue를 우선순위·의존성과 함께 정리한다
---

1. `gh issue list --state open --limit 200 --json number,title,labels,body,assignees` 로 가져온다.
2. 각 Issue 본문의 "의존성" 항목을 읽어 선행 Issue의 상태(`gh issue view <n> --json state`)를 확인한다.
3. 우선순위(P0→P2) 순으로 표를 만든다: 번호, 제목, 우선순위, 담당 에이전트, 선행 Issue, 실행 가능 여부(선행 모두 닫힘 = 가능).
4. 연결된 열린 PR이 있으면 함께 표시한다 (`gh pr list --search "<번호>"`).
