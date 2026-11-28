# 아키텍처 (1단계)

```
Browser (React + Phaser)                Server (Express + Socket.io)          Storage
 ├ /editor ── REST /api/maps ─────────▶ routes/maps.ts ──────────────────────▶ store/mapStore.ts → maps.json
 │                                       └ PUT 시 realtime.broadcastMapUpdate ─┐
 └ /office ── Socket.io (room = mapId) ▶ realtime/rooms.ts ◀────────────────────┘
```

## 입장 시퀀스
1. `/join/:id` 에서 프로필(닉네임+외형)을 `localStorage['office.profile']` 에 저장
2. `/office/:id` → `io()` 연결 → `room:join {mapId, nickname, appearance}`
3. 서버: 검증 → spawn 셀 랜덤 배치 → ack `{self, players, map}` / 방에 `player:joined`
4. 클라: ack로 Phaser 씬 생성, 이후 `player:move`(≤15Hz) 송신, `player:moved` 수신 시 보간

## 이벤트 (정의: `shared/src/index.ts`)
| 방향 | 이벤트 | 설명 |
|---|---|---|
| C→S | `room:join` (ack) | 입장 |
| C→S | `player:move` | 위치·방향·이동 여부. 서버가 맵 범위로 clamp, 30Hz 초과 무시 |
| C→S | `player:zone` | 구역 변경 시에만 (`meeting` / `desk` / `null`) |
| C→S | `room:leave` | 퇴장 (disconnect도 동일 처리) |
| C→S | `meeting:token` (ack) | 회의실 LiveKit 토큰 요청. ack = `MeetingTokenAck` |
| S→C | `player:joined` / `player:moved` / `player:zone` / `player:left` | 같은 방 방송 |
| S→C | `map:updated` | 에디터 저장 시 접속자에게 즉시 반영 (서버가 먼저 접속자 좌표를 새 맵에 맞춤) |
| S→C | `map:deleted` | 접속 중인 맵이 삭제됨 → 클라이언트는 삭제 안내 화면, 서버는 방 정리 |

## 맵 모델
`tiles: TileKind[]` (row-major, `index = y*width + x`), 선택 필드 `rotations: (0|1|2|3)[]` (시계 방향 90° 단위, 지금은 책상만 의미 있음 — 0이면 의자가 아래). 충돌 타일: `void` `wall` `desk` `plant`.
구역은 타일에서 파생합니다. `meeting` 셀 = 회의실, `desk` 에 상하좌우로 붙은 바닥 = 내 자리.
충돌과 구역 판정은 클라이언트에서, 범위 검증은 서버에서 합니다.

## 설계 결정
- **계약 우선**: 타입·이벤트를 `shared/` 하나에 두고 server·client가 같은 파일을 import합니다. 형식이 어긋나면 컴파일 오류로 드러납니다.
- **에셋 없음**: 아바타는 32×48 픽셀 버퍼에 부위별로 그리고 외곽선을 자동으로 두릅니다. 외형 조합마다 스프라이트시트 텍스처를 캐시합니다.
- **지연 로딩**: Phaser(~1.5MB)는 `/office` 청크에만 들어갑니다.
