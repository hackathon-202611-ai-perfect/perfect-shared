/**
 * 공유 인터페이스 계약 (server / client 공통)
 * 이 파일은 오케스트레이터가 소유합니다. 서브 에이전트는 수정하지 말고, 필요하면 보고하세요.
 */

// ───────────────────────── 맵 ─────────────────────────
export const TILE_SIZE = 32;

/** 셀 하나의 종류. tiles 배열은 row-major (index = y * width + x) */
export type TileKind =
  | 'void'    // 맵 바깥(검정), 이동 불가
  | 'floor'   // 일반 바닥
  | 'wall'    // 벽, 이동 불가
  | 'meeting' // 회의실 바닥(구역). 이동 가능. 연결된 meeting 셀 묶음 = 회의실 1개
  | 'desk'    // 개인 책상, 이동 불가. 인접한 바닥 셀이 그 책상의 "자리 구역"
  | 'plant'   // 장식, 이동 불가
  | 'spawn'   // 입장 지점(바닥 취급). 여러 개면 랜덤
  | 'partition_cross' // 십자 칸막이(+), 이동 불가, 회전 불가
  | 'partition_line'  // 일자 칸막이(ㅡ), 이동 불가, 회전 가능
  | 'restroom'        // 화장실 바닥(구역). 이동 가능. 연결된 restroom 셀 묶음 = 화장실 1개
  | 'toilet'          // 변기. 이동 불가. 화장실 안에 배치
  | 'sink';           // 세면대. 이동 불가. 화장실 안에 배치

export const SOLID_TILES: ReadonlySet<TileKind> = new Set(['void', 'wall', 'desk', 'plant', 'partition_cross', 'partition_line', 'toilet', 'sink']);

/** 시계 방향 90° 단위 회전. 0 = 기본(책상: 모니터가 위쪽, 앉는 자리가 아래쪽) */
export type Rotation = 0 | 1 | 2 | 3;

/** 회전이 의미 있는(모양이 방향을 가지는) 타일. 그 외 타일의 회전 값은 항상 0으로 취급 */
export const ROTATABLE_TILES: ReadonlySet<TileKind> = new Set(['desk', 'partition_line']);

export const MAP_MIN_SIZE = 10;
export const MAP_MAX_SIZE = 60;

export interface OfficeMap {
  id: string;
  name: string;
  width: number;  // 셀 개수
  height: number; // 셀 개수
  tiles: TileKind[]; // length === width * height
  /** 셀별 회전 (tiles 와 같은 길이). 없으면 전부 0. 회전 불가 타일의 값은 무시 */
  rotations?: Rotation[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export type MapSummary = Pick<OfficeMap, 'id' | 'name' | 'width' | 'height' | 'updatedAt'> & {
  online: number; // 현재 접속자 수
};

export type MapInput = Pick<OfficeMap, 'name' | 'width' | 'height' | 'tiles' | 'rotations'>;

// ───────────────────────── 아바타 ─────────────────────────
export type HairStyle = 'short' | 'long' | 'bob' | 'spiky' | 'bald' | 'twintail' | 'afro' | 'mohawk';
export type EyeAccessory = 'none' | 'glasses' | 'sunglasses' | 'monocle' | 'sparkling_eyes';
export type HeadAccessory = 'none' | 'headset' | 'cap' | 'crown' | 'bunny' | 'halo' | 'devil';
export type NeckAccessory = 'none' | 'necklace' | 'diamond_necklace' | 'gold_necklace';
/** @deprecated 하위 호환용. 새 코드에서는 EyeAccessory | HeadAccessory | NeckAccessory 사용 */
export type Accessory = EyeAccessory | HeadAccessory | NeckAccessory;

export interface Appearance {
  skin: string;        // hex, 예 '#f2c9a0'
  hairStyle: HairStyle;
  hairColor: string;   // hex
  top: string;         // 상의 hex
  bottom: string;      // 하의 hex
  eyeAccessory: EyeAccessory;
  headAccessory: HeadAccessory;
  neckAccessory: NeckAccessory;
  /** @deprecated 하위 호환용. 새 코드에서는 eyeAccessory/headAccessory/neckAccessory 사용 */
  accessory?: Accessory;
  shoeColor?: string;  // hex, 없으면 기본 검정
}

export const DEFAULT_APPEARANCE: Appearance = {
  skin: '#f2c9a0',
  hairStyle: 'short',
  hairColor: '#3b2a20',
  top: '#4f7cff',
  bottom: '#2d3142',
  eyeAccessory: 'none',
  headAccessory: 'none',
  neckAccessory: 'none',
  shoeColor: '#2a2433',
};

export const NICKNAME_MAX = 12;

/** 클라이언트가 localStorage('office.profile')에 저장하는 내 프로필 */
export interface Profile {
  nickname: string;
  appearance: Appearance;
}

// ───────────────────────── 플레이어 / 실시간 ─────────────────────────
export type Direction = 'down' | 'left' | 'right' | 'up';
export type ZoneKind = 'meeting' | 'desk' | 'restroom' | null;

export interface PlayerState {
  id: string; // socket.id
  nickname: string;
  appearance: Appearance;
  x: number; // 픽셀 좌표 (아바타 발 중앙)
  y: number;
  dir: Direction;
  moving: boolean;
  zone: ZoneKind;
  sit?: SitInfo;
  activity?: ScreenActivity;
}

/** 앉기 상태. desk 그리드 좌표 + 의자 픽셀 좌표 + 바라보는 방향 */
export interface SitInfo {
  deskGx: number;
  deskGy: number;
  seatX: number;
  seatY: number;
  dir: Direction;
}

export interface JoinRequest {
  mapId: string;
  nickname: string;
  appearance: Appearance;
}

export type JoinAck =
  | { ok: true; self: PlayerState; players: PlayerState[]; map: OfficeMap; recentMessages?: ChatMessage[] }
  | { ok: false; error: string };

export interface MovePayload {
  x: number;
  y: number;
  dir: Direction;
  moving: boolean;
}

export interface MovedPayload extends MovePayload {
  id: string;
}

// ───────────────────────── 화면 활동 감지 ─────────────────────────
export interface ScreenActivity {
  label: string;
  detectedAt: string; // ISO
}

export interface ScreenFramePayload {
  frame: string; // base64 JPEG
}

export interface PlayerActivityPayload {
  id: string;
  activity: ScreenActivity | null;
}

// ───────────────────────── 회의실 LiveKit ─────────────────────────
export type MeetingTokenAck =
  | { ok: true; url: string; token: string; room: string; identity: string }
  | { ok: false; error: string };

// ───────────────────────── 채팅 ─────────────────────────
export interface ChatMessage {
  id: number;
  userId: number | null;
  nickname: string;
  content: string;
  createdAt: string;
}

export interface ChatSendPayload {
  content: string;
}

/** Socket.io 이벤트 이름과 페이로드 */
export interface ClientToServerEvents {
  'room:join': (req: JoinRequest, ack: (res: JoinAck) => void) => void;
  'player:move': (p: MovePayload) => void; // 클라는 최대 15Hz로 전송
  'player:zone': (zone: ZoneKind) => void;
  'player:sit': (info: SitInfo | null, ack: (ok: boolean) => void) => void;
  'room:leave': () => void;
  'chat:send': (p: ChatSendPayload | string) => void;
  'meeting:token': (ack: (res: MeetingTokenAck) => void) => void;
  'screen:frame': (p: ScreenFramePayload) => void;
}

export interface ServerToClientEvents {
  'player:joined': (p: PlayerState) => void;
  'player:moved': (p: MovedPayload) => void;
  'player:zone': (p: { id: string; zone: ZoneKind }) => void;
  'player:sit': (p: { id: string; sit: SitInfo | null }) => void;
  'player:left': (p: { id: string }) => void;
  'map:updated': (map: OfficeMap) => void; // 에디터에서 저장 시 접속자에게 푸시
  'map:deleted': (p: { mapId: string }) => void; // 접속 중인 맵이 삭제됨. 서버는 이후 방에서 내보냄
  'chat:message': (m: ChatMessage) => void;
  'player:activity': (p: PlayerActivityPayload) => void;
}

// ───────────────────────── REST ─────────────────────────
// GET    /api/maps            -> MapSummary[]
// POST   /api/maps   MapInput -> OfficeMap (201)
// GET    /api/maps/:id        -> OfficeMap | 404 {error}
// PUT    /api/maps/:id MapInput -> OfficeMap | 404 | 400 {error}
// DELETE /api/maps/:id        -> 204
// 오류 응답 형식: { error: string } (한국어 메시지)

// ───────────────────────── 유틸 ─────────────────────────
export const tileAt = (map: Pick<OfficeMap, 'width' | 'height' | 'tiles'>, x: number, y: number): TileKind =>
  x < 0 || y < 0 || x >= map.width || y >= map.height ? 'void' : map.tiles[y * map.width + x];

export const isSolid = (kind: TileKind) => SOLID_TILES.has(kind);

/** LiveKit 룸 이름: mapId → "meeting-{mapId}" */
export const meetingRoomName = (mapId: string) => `meeting-${mapId}`;

/** 셀의 회전 값 (범위 밖·회전 불가 타일·값 없음 → 0) */
export const rotationAt = (map: Pick<OfficeMap, 'width' | 'height' | 'tiles' | 'rotations'>, x: number, y: number): Rotation => {
  if (!ROTATABLE_TILES.has(tileAt(map, x, y))) return 0;
  return map.rotations?.[y * map.width + x] ?? 0;
};

/** 제어문자·서식 문자(제로폭, 방향 전환 등). 이름·닉네임에 허용하지 않음 */
export const INVISIBLE_CHARS = /[\p{Cc}\p{Cf}]/u;

/** 입력 검증. 문제 없으면 null, 있으면 한국어 오류 메시지 */
export function validateMapInput(input: unknown): string | null {
  const m = input as Partial<MapInput>;
  if (!m || typeof m !== 'object') return '잘못된 요청입니다';
  if (typeof m.name !== 'string' || !m.name.trim() || m.name.trim().length > 40) return '맵 이름은 1~40자여야 합니다';
  if (INVISIBLE_CHARS.test(m.name)) return '맵 이름에 쓸 수 없는 문자가 있습니다';
  const ok = (n: unknown) => Number.isInteger(n) && (n as number) >= MAP_MIN_SIZE && (n as number) <= MAP_MAX_SIZE;
  if (!ok(m.width) || !ok(m.height)) return `맵 크기는 ${MAP_MIN_SIZE}~${MAP_MAX_SIZE} 칸이어야 합니다`;
  if (!Array.isArray(m.tiles) || m.tiles.length !== m.width! * m.height!) return '타일 개수가 크기와 맞지 않습니다';
  const kinds: TileKind[] = ['void', 'floor', 'wall', 'meeting', 'desk', 'plant', 'spawn', 'partition_cross', 'partition_line', 'restroom', 'toilet', 'sink'];
  if (m.tiles.some((t) => !kinds.includes(t))) return '알 수 없는 타일이 있습니다';
  if (m.rotations !== undefined) {
    if (!Array.isArray(m.rotations) || m.rotations.length !== m.tiles.length) return '회전 정보 개수가 타일 개수와 맞지 않습니다';
    if (m.rotations.some((r) => r !== 0 && r !== 1 && r !== 2 && r !== 3)) return '회전 값은 0~3 이어야 합니다';
  }
  if (!m.tiles.some((t) => t === 'spawn' || t === 'floor' || t === 'meeting' || t === 'restroom')) return '걸을 수 있는 칸이 최소 1개 필요합니다';
  return null;
}

// ───────────────────────── 데일리 리포트 ─────────────────────────

/** 클라이언트가 서버로 보내는 활동 이벤트 종류 */
export type ClientEventType =
  | 'task_viewed'        // 업무 카드를 열어본 시점
  | 'file_downloaded'    // 첨부파일 다운로드
  | 'presence_changed'   // 상태(근무/자리비움 등) 전환
  | 'meeting_joined'     // 회의실 입장
  | 'meeting_left'       // 회의실 퇴장
  | 'check_in';          // 출근(오피스 접속) 시점

/** 사용자의 현재 상태 */
export type PresenceState =
  | 'working'    // 근무 중
  | 'away'       // 자리비움
  | 'meeting'    // 회의 중
  | 'restroom';  // 화장실

/** 클라이언트 → 서버 활동 이벤트 입력 */
export interface ClientEventInput {
  type: ClientEventType;
  payload?: {
    taskId?: string;      // task_viewed 시 대상 태스크
    fileName?: string;    // file_downloaded 시 파일명
    state?: PresenceState; // presence_changed 시 전환된 상태
    mapId?: string;       // 이벤트가 발생한 맵
  };
}

/** 하루 업무 통계 수치 */
export interface DailyReportStats {
  /** 오늘 배정받은 태스크 수 */
  assignedToday: number;
  /** 오늘 완료한 태스크 수 */
  completedToday: number;
  /** 현재 진행 중인 태스크 수 */
  inProgress: number;
  /** 기한이 지난 미완료 태스크 수 */
  overdue: number;
  /** 오늘 반려한 태스크 수 */
  rejected: number;
  /** 배정→완료 평균 소요 시간(시간). 완료 건이 없으면 null */
  avgLeadTimeHours: number | null;
  /** 자리비움 누적 시간(분) */
  awayMinutes: number;
  /** 회의 누적 시간(분) */
  meetingMinutes: number;
  /** 배정 후 첫 열람까지 평균 대기 시간(분). 열람 건이 없으면 null */
  firstViewDelayMinutes: number | null;
}

/** 리포트에 포함되는 개별 항목 (완료/진행중/내일 각각) */
export interface DailyReportItem {
  /** 연결된 태스크 ID (태스크 기반 항목인 경우) */
  taskId?: string;
  /** 항목 제목 */
  title: string;
  /** LLM이 생성한 한줄 요약 또는 메모 */
  note: string;
}

/** 퇴근 시 자동 생성되는 데일리 리포트 */
export interface DailyReport {
  id: string;
  /** 리포트 대상 멤버 ID */
  memberId: string;
  /** 멤버 이름 (조회 편의) */
  memberName: string;
  /** 리포트 기준 날짜 (YYYY-MM-DD, KST) */
  date: string;
  /** LLM이 생성한 3줄 요약 */
  lines: {
    /** 오늘 완료한 일 */
    completed: string;
    /** 진행 중 / 병목 */
    blockers: string;
    /** 내일 우선 업무 */
    tomorrow: string;
  };
  /** 완료 항목 목록 */
  completed: DailyReportItem[];
  /** 진행 중 항목 목록 */
  inProgress: DailyReportItem[];
  /** 내일 예정 항목 목록 */
  tomorrow: DailyReportItem[];
  /** 하루 통계 */
  stats: DailyReportStats;
  /** 리포트 생성 방식: LLM 요약 또는 규칙 기반 폴백 */
  generatedBy: 'llm' | 'rule';
  /** 리포트 생성 시각 (ISO) */
  generatedAt: string;
}

/** 기여도 요약의 한 행 (멤버 1명분) */
export interface ContributionRow {
  memberId: string;
  memberName: string;
  teamId: string;
  role: string;
  /** 기간 내 완료 태스크 수 */
  completed: number;
  /** 기간 내 배정받은 태스크 수 */
  assigned: number;
  /** 기간 내 반려 태스크 수 */
  rejected: number;
  /** 배정→완료 평균 소요 시간(시간). 완료 건이 없으면 null */
  avgLeadTimeHours: number | null;
  /** 자리비움 누적 시간(분) */
  awayMinutes: number;
  /** 회의 누적 시간(분) */
  meetingMinutes: number;
  /** 리포트가 생성된 근무일 수 */
  reportDays: number;
}

/** 팀/전체 기여도 요약 */
export interface ContributionSummary {
  /** 집계 시작일 (YYYY-MM-DD) */
  from: string;
  /** 집계 종료일 (YYYY-MM-DD) */
  to: string;
  /** 팀 필터. null이면 전체 */
  teamId: string | null;
  /** 멤버별 기여도 행 */
  rows: ContributionRow[];
  /** 요약 생성 시각 (ISO) */
  generatedAt: string;
}
