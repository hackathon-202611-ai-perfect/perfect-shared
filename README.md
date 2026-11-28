# office-shared (`@office/shared`)

> **AI 업무 메타버스 오피스** — 감시 대신 AI 완료 인증. 리더의 지시를 AI가 체크리스트로 쪼개고, 메신저 캐릭터가 팀원 책상까지 전달하는 2D 오피스 (해커톤 프로젝트)

## 전체 구성 (저장소 3개)

이 프로젝트는 저장소 3개로 나뉘어 있습니다. **같은 부모 폴더 아래에 `shared` `server` `client` 라는 폴더 이름으로** 나란히 받아야 합니다. server·client가 `../shared` 를 참조하기 때문입니다.

```bash
mkdir hackathon && cd hackathon
git clone <office-shared 저장소 주소> shared
git clone <office-server 저장소 주소> server
git clone <office-client 저장소 주소> client
```

```
hackathon/
├─ shared/   인터페이스 계약 (@office/shared) — 실행 없음
├─ server/   Express + Socket.io   http://localhost:3001
└─ client/   React + Phaser        http://localhost:5173
```

실행 (터미널 2개):
```bash
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```
브라우저에서 http://localhost:5173 → 기본 오피스 [입장] → 닉네임·아바타 고르고 입장.

shared(계약)가 바뀌면 `cd shared && git pull` 후 server·client에서 `npm install` 을 다시 실행합니다.

AI 업무 메타버스 오피스의 **인터페이스 계약** 패키지입니다. server와 client가 같은 타입과 검증 함수를 쓰도록 이 패키지 하나를 공유합니다.

```bash
npm install
npm run typecheck
```

| 구분 | 내용 |
|---|---|
| 맵 | `TileKind`, `OfficeMap`, `MapSummary`, `MapInput`, `Rotation`, `ROTATABLE_TILES`, `SOLID_TILES`, 크기 제한 |
| 아바타 | `Appearance`, `HairStyle`, `Accessory`, `DEFAULT_APPEARANCE`, `Profile` |
| 실시간 | `PlayerState`, `ClientToServerEvents`, `ServerToClientEvents`(map:updated, map:deleted 포함), 페이로드 타입 |
| 회의실 | `MeetingTokenAck`, `meeting:token` 이벤트, `meetingRoomName` 헬퍼 |
| 유틸 | `tileAt`, `rotationAt`, `isSolid`, `validateMapInput`, `INVISIBLE_CHARS`(이름·닉네임에 금지된 제어·서식 문자) |

변경 규칙: 새 필드는 optional로 추가(하위 호환). 깨지는 변경은 server·client 후속 작업과 함께 진행하고, 양쪽 담당자의 리뷰를 받습니다.

## 화면 흐름
```
/  홈 ─┬─ [새 맵 만들기] → /editor ── 저장 → /editor/:id + 초대 링크
       └─ [입장] / 초대 링크 → /join/:id  (닉네임·아바타 커스터마이징)
                                   └→ /office/:id  (Phaser 오피스, 실시간 동기화)
```

## 로드맵
- [x] 아바타 커스터마이징, 맵 에디터(타일 회전 포함), 초대 링크 접속, 실시간 이동, 회의실/내 자리 구역 판정
- [ ] 텍스트 지시 → LLM 체크리스트 → 메신저 캐릭터 전달 (easystar.js 길찾기)
- [ ] 화면 공유 → 비전 LLM 완료 판정
- [ ] 카메라 자리 감지(MediaPipe), 회의실 LiveKit 화상
- [ ] Supabase 전환(직급 권한 RLS, 이벤트 로그), 통계 대시보드

설계 문서: [docs/architecture.md](docs/architecture.md) · 요구사항: [docs/development-plan.md](docs/development-plan.md)
