# office-shared — Claude 작업 안내

이 저장소는 **AI 업무 메타버스 오피스**(해커톤 프로젝트)를 구성하는 저장소 중 하나다.
작업 방식은 아래에서 불러오는 오케스트레이션 가이드를 따른다.

@docs/orchestration.md

---

## 이 저장소

server·client가 함께 쓰는 **인터페이스 계약** 패키지(`@office/shared`). 타입, Socket.io 이벤트, REST 형식, 맵 검증 함수가 `src/index.ts` 한 파일에 있다. 실행되는 앱은 없다.

전체 구성(저장소 3개):
| 저장소 | 역할 |
|---|---|
| `office-shared` | 인터페이스 계약 (`@office/shared`) |
| `office-server` | Express + Socket.io 백엔드 |
| `office-client` | React + Phaser 웹 클라이언트 |

> 실제 저장소 이름이 다르면 `gh repo view --json nameWithOwner` 로 확인하고 그 이름을 쓴다.

## 구조
```
src/index.ts   # 계약 전체: 맵(TileKind, OfficeMap, Rotation …), 아바타(Appearance …), 실시간(PlayerState, *Events), 유틸(tileAt, rotationAt, validateMapInput)
```

## 현재 구현 상태
- 맵: 타일 7종, 셀별 회전(책상), 크기 10~60, 입력 검증
- 아바타: 외형(피부·머리 5종·색·상하의·액세서리 3종), 프로필
- 실시간: 입장/이동/구역/퇴장, map:updated
- **미정의(기획서 기준 남은 계약)**: 업무 지시/체크리스트(tasks), 완료 인증(verifications), 이벤트 로그(events), 직급·권한(members.role), 메신저 캐릭터 이동 이벤트(task:created/task:updated 등)

Issue를 만들기 전에 위 "완료" 항목과 겹치지 않는지 코드로 확인한다.

## 이 저장소의 에이전트 구성
- **Architect Agent**가 주 담당: 계약 변경 설계, server·client 영향 분석
- Backend/Frontend Agent는 이 저장소를 직접 고치지 않고, 계약 변경이 필요하면 이 저장소에 Issue를 요청한다
- QA Agent: 타입 검사 + 사용하는 쪽(server·client) 타입 검사로 영향 확인

## 저장소 경계
- 이 저장소: 타입·이벤트·검증 함수 등 **양쪽이 공유해야 하는 것만**. 서버 로직, UI 코드는 넣지 않는다.
- 계약 변경은 **하위 호환**을 우선한다(새 필드는 optional). 깨지는 변경이면 Issue에 `breaking` 을 명시하고 server·client 후속 Issue를 함께 만든다.
- 변경 PR에는 server·client 담당자의 리뷰가 필요하다. server·client 쪽 대응 Issue 링크를 PR에 적는다.

## shared 가져오는 방식
세 저장소는 같은 부모 폴더(`hackathon/`) 아래 `shared/` `server/` `client/` 라는 이름으로 나란히 clone 되어 있다. server·client는 `package.json` 의 `"@office/shared": "file:../shared"` 로 계약을 가져온다. 계약을 최신으로 받으려면 `cd ../shared && git pull` 후 `npm install` 을 다시 실행한다. 옆 저장소(`../shared` 등)는 **읽기만** 하고, 고칠 일이 있으면 그 저장소의 Issue로 만든다.

## 검증 명령
```bash
npm install
npm run typecheck          # 이 패키지 타입 검사
# 영향 확인: server·client 저장소에서 이 브랜치를 가리키게 한 뒤 각자 npm run typecheck
```
테스트 프레임워크(vitest 등)가 아직 없다. 새 테스트가 필요하면 기존 방식(server 저장소는 `src/scripts/smoke.ts` 확장, 순수 함수는 `tsx` 로 실행되는 확인 스크립트)을 따르거나, 프레임워크 도입을 별도 Issue로 만든다.
CI(GitHub Actions)도 아직 없다 — 병합 조건의 "CI 통과"는 위 명령의 로컬 실행 결과로 대신하고 PR에 그렇게 적는다.

## 커밋 / 브랜치
- 브랜치: `feature/<이슈번호>-<slug>`, `fix/<이슈번호>-<slug>`
- 커밋: Conventional Commits, scope: `shared`, `contract`, `map`, `avatar`, `realtime`
- 식별자는 영어, 주석·UI 문구·Issue·PR은 한국어
- 파일 하나에 관심사 하나, 250줄 안팎. 파일 맨 위에 역할 주석.

## 참고 문서
- 개발기획서: `docs/development-plan.md` (요구사항의 기준)
- Issue 형식: `.github/ISSUE_TEMPLATE/task.md` / PR 형식: `.github/pull_request_template.md`
- 슬래시 명령: `.claude/commands/` (`/analyze` `/issues` `/issues-list` `/select` `/execute` `/status` `/review` `/merge` `/next`)
