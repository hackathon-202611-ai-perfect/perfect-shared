---
description: 전체 진행 상황과 서브 에이전트 상태를 보여준다
---

1. Git: 현재 브랜치, `git status --short`, 기본 브랜치 대비 앞선/뒤진 커밋 수, 열린 worktree(`git worktree list`).
2. GitHub: 열린/닫힌 Issue 수(우선순위별), 열린 PR과 리뷰·병합 가능 상태(`gh pr list --json number,title,mergeable,reviewDecision,statusCheckRollup`).
3. Herdr(`HERDR_ENV=1` 일 때만): `herdr agent list` 로 이 작업에서 띄운 에이전트의 상태(working/idle/done/blocked)와 담당 Issue. blocked 면 `herdr agent read` 로 이유를 확인해 보고한다.
4. `.agents/reports/` 의 최신 보고서 요약.
5. 기획서 "기능 범위" 대비 진행률(이 저장소 범위)을 한 줄로.
