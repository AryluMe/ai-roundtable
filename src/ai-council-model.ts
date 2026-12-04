export type CouncilReasoningDepth = "fast" | "balanced" | "deep";
export type CouncilDiscussionMode = "decision" | "debate" | "redteam" | "brainstorm";
export type CouncilParticipationMode = "observer" | "roundtable";
export type CouncilStanceVibe = "balanced" | "challenge" | "inspire";
export type CouncilPersonaGroupId = "philosophy" | "tech" | "reality" | "custom";

export type CouncilReasoningDepthOption = {
  id: CouncilReasoningDepth;
  label: string;
  speaker_max_tokens?: number;
  moderator_max_tokens?: number;
  idle_timeout_seconds?: number;
  call_timeout_seconds?: number;
};

export type CouncilActiveSessionInfo = {
  id: string;
  topic?: string;
  status: string;
  current_round: number;
  max_rounds: number;
  current_speaker_name?: string | null;
};

export type CouncilSummaryLabels = {
  divergences: string;
  consensuses: string;
  questions: string;
  count_unit?: string;
  badge?: string;
  crux?: string;
};

export type CouncilDiscussionModeOption = {
  id: CouncilDiscussionMode;
  label: string;
  summary_labels: CouncilSummaryLabels;
};

export type CouncilPersonaGroup = {
  id: CouncilPersonaGroupId;
  label: string;
};

export type CouncilSquad = {
  id: string;
  label: string;
  preset_ids: string[];
};

export const DEFAULT_REASONING_DEPTH: CouncilReasoningDepth = "balanced";
export const DEFAULT_DISCUSSION_MODE: CouncilDiscussionMode = "debate";
export const DEFAULT_PARTICIPATION_MODE: CouncilParticipationMode = "observer";
export const DEFAULT_STANCE_VIBE: CouncilStanceVibe = "balanced";
export const DEFAULT_PERSONA_DISCLAIMER = "内置人物与自定义蒸馏席位均基于公开资料提炼的模拟思考框架视角，不代表人物本人观点";

export const PARTICIPATION_MODE_OPTIONS: ReadonlyArray<{ id: CouncilParticipationMode; label: string }> = [
  { id: "observer", label: "旁观多轮" },
  { id: "roundtable", label: "圆桌共聊" },
];

export const STANCE_VIBE_OPTIONS: ReadonlyArray<{ id: CouncilStanceVibe; label: string }> = [
  { id: "balanced", label: "各抒己见" },
  { id: "challenge", label: "挑刺深挖" },
  { id: "inspire", label: "顺着启发" },
];

export const FOCUS_TAG_SUGGESTIONS: ReadonlyArray<string> = [
  "拆剧情细节",
  "聊人物动机",
  "挑逻辑漏洞",
  "算现实代价",
];

export const REASONING_DEPTH_OPTIONS: ReadonlyArray<CouncilReasoningDepthOption> = [
  { id: "fast", label: "极速" },
  { id: "balanced", label: "均衡" },
  { id: "deep", label: "深度" },
];

export const DISCUSSION_MODE_OPTIONS: ReadonlyArray<CouncilDiscussionModeOption> = [
  {
    id: "decision",
    label: "决策",
    summary_labels: {
      divergences: "方案对比与取舍",
      consensuses: "现实底线共识",
      questions: "下一步验证与止损信号",
      count_unit: "组取舍",
      badge: "对比",
      crux: "拍板关键",
    },
  },
  {
    id: "debate",
    label: "辩论",
    summary_labels: {
      divergences: "核心分歧",
      consensuses: "潜在共识",
      questions: "留给你的启发问题",
      count_unit: "组交锋",
      badge: "VS",
      crux: "真正卡点",
    },
  },
  {
    id: "redteam",
    label: "红队找茬",
    summary_labels: {
      divergences: "致命漏洞与补救",
      consensuses: "必须守住的底线与止损线",
      questions: "优先排查的红队检查项",
      count_unit: "处风险",
      badge: "→",
      crux: "必守底线",
    },
  },
  {
    id: "brainstorm",
    label: "创意碰撞",
    summary_labels: {
      divergences: "高潜力新玩法",
      consensuses: "绕不开的现实限制",
      questions: "最小试水原型与验证",
      count_unit: "个新点子",
      badge: "＋",
      crux: "下周怎么试水",
    },
  },
];

export const PERSONA_GROUP_OPTIONS: ReadonlyArray<CouncilPersonaGroup> = [
  { id: "philosophy", label: "哲学圆桌" },
  { id: "tech", label: "科技与商业" },
  { id: "reality", label: "现实与人间" },
  { id: "custom", label: "我的蒸馏" },
];

export type CouncilRoute = {
  id: string;
  label: string;
  provider_id: string;
  provider_label: string;
  model: string;
  source_kind: string;
};

export type CouncilPreset = {
  id: string;
  name: string;
  lens: string;
  summary: string;
  prompt: string;
  group?: CouncilPersonaGroupId;
  tagline?: string;
  builtin?: boolean;
  mental_models?: string[];
  signature_lens?: string;
  voice_style?: string;
  speaking_examples?: string[];
  blind_spots?: string;
  style_guardrails?: string;
  source_tier?: string;
  source_model?: string;
};

export type CouncilDistillDraft = {
  id?: string;
  name: string;
  lens: string;
  tagline: string;
  group: "custom";
  mental_models: string[];
  signature_lens: string;
  voice_style?: string;
  blind_spots: string;
  style_guardrails: string;
  system_prompt: string;
};

export type CouncilWebSource = {
  title: string;
  url: string;
  site_name?: string;
  date?: string;
  summary?: string;
};

export type CouncilMaterialItem = {
  id: string;
  kind: "image" | "file" | "url";
  title: string;
  summary: string;
  char_count: number;
  media_id?: string;
  thumb_url?: string;
  thumb_expired?: boolean;
  source_url?: string;
  extract_method?: string;
  status?: "ok" | "warning" | string;
  notice?: string;
};

export type CouncilWebSearchState = {
  status: string;
  message: string;
  queries: string[];
  sources: CouncilWebSource[];
};

export type CouncilShareInfo = {
  code: string;
  share_url: string;
  relative_url: string;
  view_count: number;
  created_at: string;
};

export type CouncilDistillResponse = {
  draft: CouncilDistillDraft;
  reasoning?: string;
  route: CouncilRoute;
  latency_ms: number;
  disclaimer: string;
  sources?: CouncilWebSource[];
  search_status?: string;
  search_message?: string;
};

export type CouncilLimits = {
  min_participants: number;
  max_participants: number;
  min_rounds: number;
  max_rounds: number;
  default_rounds: number;
  max_topic_chars: number;
  max_context_chars: number;
  max_user_turn_chars?: number;
  max_followup_question_chars?: number;
  max_focus_tags?: number;
  max_prompt_chars?: number;
  max_speaker_tokens: number;
  max_active_sessions: number;
  max_followups_per_session?: number;
  per_call_timeout_seconds: number;
};

export type CouncilConfig = {
  routes: CouncilRoute[];
  capabilities?: { web_search: boolean; vision: boolean };
  seat_routes?: Record<string, string>;
  default_moderator_route_id?: string;
  presets: CouncilPreset[];
  custom_personas?: CouncilPreset[];
  persona_groups?: CouncilPersonaGroup[];
  squads?: CouncilSquad[];
  discussion_modes?: CouncilDiscussionModeOption[];
  default_discussion_mode?: CouncilDiscussionMode;
  participation_modes?: ReadonlyArray<{ id: CouncilParticipationMode; label: string }>;
  default_participation_mode?: CouncilParticipationMode;
  stance_vibes?: ReadonlyArray<{ id: CouncilStanceVibe; label: string }>;
  default_stance_vibe?: CouncilStanceVibe;
  focus_tag_suggestions?: string[];
  default_opening_enabled?: boolean;
  disclaimer?: string;
  reasoning_depths?: CouncilReasoningDepthOption[];
  default_reasoning_depth?: CouncilReasoningDepth;
  limits: CouncilLimits;
  active_sessions?: CouncilActiveSessionInfo[];
  active_session_count?: number;
};

export type CouncilParticipant = {
  id: string;
  preset_id: string | null;
  name: string;
  lens: string;
  group?: CouncilPersonaGroupId | string;
  prompt: string;
  route_id: string;
  provider_id: string;
  provider_label: string;
  model: string;
};

export type CouncilReadingMode = "compact" | "expanded";

export type CouncilMessage = {
  id: string;
  seq: number;
  round_no: number;
  speaker_id: string;
  speaker_name: string;
  speaker_lens: string;
  reply_to_speaker_name?: string;
  route_id?: string;
  provider_id: string;
  provider_label: string;
  model: string;
  status: "succeeded" | "failed" | string;
  content: string;
  display_content?: string;
  tldr?: string;
  highlights?: string[];
  char_count?: number;
  read_seconds?: number;
  reasoning?: string;
  error_note: string | null;
  latency_ms: number;
  created_at: string;
};

export type CouncilOpening = {
  status: "succeeded" | "failed" | string;
  text?: string;
  error?: string | null;
  route?: CouncilRoute;
  latency_ms?: number;
};

export type CouncilDivergenceSide = {
  speakers: string[];
  stance: string;
};

export type CouncilStructuredDivergence = {
  title: string;
  sides: CouncilDivergenceSide[];
  crux?: string;
};

export type CouncilDivergenceItem = string | CouncilStructuredDivergence;

export type CouncilSummary = {
  status: "succeeded" | "failed" | string;
  verdict?: string;
  divergences?: CouncilDivergenceItem[];
  consensuses?: string[];
  consensus?: string[] | string;
  questions?: string[];
  reasoning?: string;
  raw_text?: string;
  error?: string | null;
  route?: CouncilRoute;
  latency_ms?: number;
};

export type CouncilSessionSummary = {
  id: string;
  topic: string;
  status: string;
  max_rounds: number;
  reasoning_depth?: CouncilReasoningDepth;
  discussion_mode?: CouncilDiscussionMode;
  participation_mode?: CouncilParticipationMode;
  opening_enabled?: boolean;
  has_opening?: boolean;
  can_resume?: boolean;
  current_round: number;
  current_speaker_name: string | null;
  participant_names: string[];
  participant_count: number;
  message_count: number;
  has_summary: boolean;
  created_at: string;
  updated_at: string;
  finished_at: string | null;
};

export type CouncilSessionDetail = {
  id: string;
  topic: string;
  context: string;
  status: string;
  max_rounds: number;
  reasoning_depth?: CouncilReasoningDepth;
  discussion_mode?: CouncilDiscussionMode;
  participation_mode?: CouncilParticipationMode;
  stance_vibe?: CouncilStanceVibe;
  focus_tags?: string[];
  materials?: CouncilMaterialItem[];
  web_search_enabled?: boolean;
  web_search?: CouncilWebSearchState | null;
  followup_count?: number;
  opening_enabled?: boolean;
  opening?: CouncilOpening | null;
  can_resume?: boolean;
  current_round: number;
  current_speaker_id: string | null;
  current_speaker_name: string | null;
  participants: CouncilParticipant[];
  moderator_route: CouncilRoute;
  summary: CouncilSummary | null;
  active_share?: CouncilShareInfo | null;
  error_note: string | null;
  messages: CouncilMessage[];
  created_at: string;
  updated_at: string;
  finished_at: string | null;
};

export type DraftSeat = {
  key: string;
  preset_id: string | null;
  name: string;
  lens: string;
  group?: CouncilPersonaGroupId | string;
  prompt: string;
  route_id: string;
};

export type SessionStatusMeta = {
  label: string;
  color: "iris" | "green" | "amber" | "red" | "gray";
  active: boolean;
};

export const SESSION_STATUS_META: Record<string, SessionStatusMeta> = {
  running: { label: "讨论中", color: "iris", active: true },
  waiting_user: { label: "轮到你发言", color: "iris", active: false },
  pausing: { label: "暂停中", color: "amber", active: true },
  paused: { label: "已暂停", color: "amber", active: false },
  stopping: { label: "中止中", color: "amber", active: true },
  completed: { label: "已完成", color: "green", active: false },
  stopped: { label: "已中止", color: "gray", active: false },
  failed: { label: "未完成", color: "red", active: false },
  interrupted: { label: "已中断", color: "amber", active: false },
};

export function getSessionStatusMeta(status: string): SessionStatusMeta {
  return SESSION_STATUS_META[status] ?? { label: "状态未知", color: "gray", active: false };
}

export function isSessionActive(status: string | null | undefined): boolean {
  return status === "running" || status === "pausing" || status === "stopping";
}

export function canResumeSession(
  session: { status?: string | null; can_resume?: boolean; summary?: { status?: string } | null } | null | undefined,
): boolean {
  if (!session || isSessionActive(session.status) || session.status === "waiting_user") return false;
  if (session.summary?.status === "succeeded") return false;
  if (typeof session.can_resume === "boolean") return session.can_resume;
  return (
    session.status === "paused" ||
    session.status === "interrupted" ||
    session.status === "stopped" ||
    session.status === "failed" ||
    session.status === "completed"
  );
}

export function swapSeats(seats: DraftSeat[], aIndex: number, bIndex: number): DraftSeat[] {
  if (
    aIndex === bIndex ||
    aIndex < 0 ||
    bIndex < 0 ||
    aIndex >= seats.length ||
    bIndex >= seats.length
  ) {
    return seats;
  }
  const next = seats.slice();
  const tmp = next[aIndex];
  next[aIndex] = next[bIndex];
  next[bIndex] = tmp;
  return next;
}

export function reorderSeats(seats: DraftSeat[], fromIndex: number, toIndex: number): DraftSeat[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= seats.length ||
    toIndex >= seats.length
  ) {
    return seats;
  }
  const next = seats.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function formatLatency(ms: number | null | undefined): string {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) return "";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(Math.round(ms / 100) / 10).toFixed(1)}s`;
}

export function roundHeading(roundNo: number, mode?: CouncilDiscussionMode | string): string {
  if (roundNo === 1) {
    if (mode === "decision") return "第 1 轮 · 独立亮牌";
    if (mode === "redteam") return "第 1 轮 · 认领靶面";
    if (mode === "brainstorm") return "第 1 轮 · 跨界发散";
    return "第 1 轮 · 独立破题";
  }
  if (mode === "decision") return `第 ${roundNo} 轮 · 方案压测`;
  if (mode === "redteam") return `第 ${roundNo} 轮 · 深挖连锁坑`;
  if (mode === "brainstorm") return `第 ${roundNo} 轮 · 接力变异`;
  return `第 ${roundNo} 轮 · 交叉交锋`;
}

function preferredRouteId(presetId: string | null, routes: CouncilRoute[], seatRoutes: Record<string, string>): string {
  const assigned = presetId ? seatRoutes[presetId] : undefined;
  return routes.find((route) => route.id === assigned)?.id ?? routes[0]?.id ?? "";
}

export function buildDefaultSeats(presets: CouncilPreset[], routes: CouncilRoute[], seatRoutes: Record<string, string> = {}): DraftSeat[] {
  const preferred = ["socrates", "zhuangzi", "first-principles"];
  const picked = preferred
    .map((id) => presets.find((p) => p.id === id))
    .filter((p): p is CouncilPreset => Boolean(p));
  const list = picked.length >= 2 ? picked : presets.slice(0, 3);
  return list.map((preset) => ({
    key: `preset:${preset.id}`,
    preset_id: preset.id,
    name: preset.name,
    lens: preset.lens,
    group: preset.group ?? "philosophy",
    prompt: preset.prompt,
    route_id: preferredRouteId(preset.id, routes, seatRoutes),
  }));
}

export function applySquadPreset(
  squad: CouncilSquad,
  allPresets: CouncilPreset[],
  routes: CouncilRoute[],
  maxParticipants: number,
  seatRoutes: Record<string, string> = {},
): DraftSeat[] {
  const byId = new Map(allPresets.map((p) => [p.id, p]));
  const picked = squad.preset_ids
    .map((id) => byId.get(id))
    .filter((p): p is CouncilPreset => Boolean(p))
    .slice(0, maxParticipants);
  return picked.map((preset) => ({
    key: `preset:${preset.id}`,
    preset_id: preset.id,
    name: preset.name,
    lens: preset.lens,
    group: preset.group ?? "philosophy",
    prompt: preset.prompt,
    route_id: preferredRouteId(preset.id, routes, seatRoutes),
  }));
}

export function matchesSquad(seats: DraftSeat[], squad: CouncilSquad): boolean {
  if (seats.length !== squad.preset_ids.length) return false;
  const seatIds = new Set(seats.map((s) => s.preset_id).filter(Boolean));
  if (seatIds.size !== squad.preset_ids.length) return false;
  return squad.preset_ids.every((id) => seatIds.has(id));
}

export function hasSimulatedPersona(
  items: ReadonlyArray<{ preset_id?: string | null; group?: string }>,
): boolean {
  return items.some(
    (item) =>
      item.group === "tech" ||
      item.group === "reality" ||
      item.group === "custom" ||
      Boolean(item.preset_id && (item.preset_id.startsWith("custom-"))),
  );
}

export function syncSeatsWithRoutes(seats: DraftSeat[], routes: CouncilRoute[], seatRoutes: Record<string, string> = {}): DraftSeat[] {
  const valid = new Set(routes.map((r) => r.id));
  return seats.map((seat) => ({
    ...seat,
    route_id: valid.has(seat.route_id) ? seat.route_id : preferredRouteId(seat.preset_id, routes, seatRoutes),
  }));
}

export function togglePresetSeat(
  seats: DraftSeat[],
  preset: CouncilPreset,
  routes: CouncilRoute[],
  maxParticipants: number,
  seatRoutes: Record<string, string> = {},
): DraftSeat[] {
  const exists = seats.some((s) => s.preset_id === preset.id);
  if (exists) {
    return seats.filter((s) => s.preset_id !== preset.id);
  }
  if (seats.length >= maxParticipants) {
    return seats;
  }
  const routeId = preferredRouteId(preset.id, routes, seatRoutes);
  return [
    ...seats,
    {
      key: `preset:${preset.id}`,
      preset_id: preset.id,
      name: preset.name,
      lens: preset.lens,
      group: preset.group ?? "philosophy",
        prompt: preset.prompt,
      route_id: routeId,
    },
  ];
}

export function validateDraftInput({
  topic,
  context,
  maxRounds,
  seats,
  limits,
  ready,
}: {
  topic: string;
  context: string;
  ready: boolean;
  maxRounds: number;
  seats: DraftSeat[];
  limits: CouncilLimits;
}): string | null {
  if (!ready) return "当前未启用合规模型路由，请先配置模型";
  const cleanTopic = topic.trim();
  if (!cleanTopic) return "请先输入讨论论题";
  if (cleanTopic.length > limits.max_topic_chars) {
    return `论题不能超过 ${limits.max_topic_chars} 字`;
  }
  if (context.trim().length > limits.max_context_chars) {
    return `补充背景不能超过 ${limits.max_context_chars} 字`;
  }
  if (seats.length < limits.min_participants || seats.length > limits.max_participants) {
    return `请选择 ${limits.min_participants}–${limits.max_participants} 位讨论角色`;
  }
  if (maxRounds < limits.min_rounds || maxRounds > limits.max_rounds) {
    return `讨论轮数须在 ${limits.min_rounds}–${limits.max_rounds} 轮之间`;
  }
  const names = new Set<string>();
  for (const seat of seats) {
    const n = seat.name.trim();
    if (!n) return "存在未命名的讨论角色";
    if (names.has(n)) return `角色名称重复：${n}`;
    names.add(n);
    if (!seat.prompt.trim()) return `请填写「${n}」的立场提示词`;
  }
  return null;
}

export function groupMessagesByRound(messages: CouncilMessage[]): Array<{ roundNo: number; items: CouncilMessage[] }> {
  const buckets = new Map<number, CouncilMessage[]>();
  for (const msg of messages) {
    const list = buckets.get(msg.round_no);
    if (list) list.push(msg);
    else buckets.set(msg.round_no, [msg]);
  }
  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([roundNo, items]) => ({ roundNo, items }));
}

export function resolveActiveSessions(config: CouncilConfig | null | undefined): CouncilActiveSessionInfo[] {
  return config?.active_sessions ?? [];
}

export function resolveActiveSessionCount(config: CouncilConfig | null | undefined): number {
  return config?.active_session_count ?? resolveActiveSessions(config).length;
}

export function normalizeReasoningDepth(raw: string | null | undefined): CouncilReasoningDepth {
  if (raw === "fast" || raw === "balanced" || raw === "deep") return raw;
  return DEFAULT_REASONING_DEPTH;
}

export function getReasoningDepthLabel(raw: string | null | undefined): string {
  const depth = normalizeReasoningDepth(raw);
  return REASONING_DEPTH_OPTIONS.find((item) => item.id === depth)?.label ?? "均衡";
}

export function normalizeDiscussionMode(raw: string | null | undefined): CouncilDiscussionMode {
  if (raw === "decision" || raw === "debate" || raw === "redteam" || raw === "brainstorm") return raw;
  return DEFAULT_DISCUSSION_MODE;
}

export function getDiscussionModeLabel(raw: string | null | undefined): string {
  const mode = normalizeDiscussionMode(raw);
  return DISCUSSION_MODE_OPTIONS.find((item) => item.id === mode)?.label ?? "辩论";
}

export function getSummarySectionLabels(raw: string | null | undefined): CouncilSummaryLabels {
  const mode = normalizeDiscussionMode(raw);
  return (
    DISCUSSION_MODE_OPTIONS.find((item) => item.id === mode)?.summary_labels ?? {
      divergences: "核心分歧",
      consensuses: "潜在共识",
      questions: "留给你的启发问题",
      count_unit: "组交锋",
      badge: "VS",
      crux: "真正卡点",
    }
  );
}

export function getSummaryModeDisplay(raw: string | null | undefined): {
  countUnit: string;
  badge: string;
  cruxLabel: string;
} {
  const mode = normalizeDiscussionMode(raw);
  if (mode === "decision") return { countUnit: "组取舍", badge: "对比", cruxLabel: "拍板关键" };
  if (mode === "redteam") return { countUnit: "处风险", badge: "→", cruxLabel: "必守底线" };
  if (mode === "brainstorm") return { countUnit: "个新点子", badge: "＋", cruxLabel: "下周怎么试水" };
  return { countUnit: "组交锋", badge: "VS", cruxLabel: "真正卡点" };
}

const RAW_JSON_KEY_RE =
  /"(?:verdict|summary|divergences|disagreements|consensuses|agreements|questions|open_questions)"\s*:/i;

export function looksLikeRawJson(text: string | null | undefined): boolean {
  let s = (text ?? "").trim();
  if (!s) return false;
  if (s.startsWith("```")) {
    s = s.replace(/^```(?:json)?\s*/i, "").trim();
  }
  if (s.startsWith("{") && (s.includes('"') || s.includes("'"))) return true;
  return RAW_JSON_KEY_RE.test(s);
}

function isJsonValueTerminator(text: string, quoteEndPos: number): boolean {
  const n = text.length;
  let j = quoteEndPos + 1;
  while (j < n && " \t\r\n".includes(text[j])) j += 1;
  if (j >= n) return true;
  const ch = text[j];
  if (ch === "}" || ch === "]") return true;
  if (ch === ",") {
    let k = j + 1;
    while (k < n && " \t\r\n".includes(text[k])) k += 1;
    if (k >= n || text[k] === '"' || text[k] === "}" || text[k] === "]") return true;
  }
  return false;
}

function scanJsonString(text: string, quotePos: number): { value: string | null; nextPos: number } {
  const n = text.length;
  if (quotePos >= n || text[quotePos] !== '"') return { value: null, nextPos: quotePos };
  let i = quotePos + 1;
  let escaped = false;
  let openCurly = 0;
  let closeCurly = 0;
  let out = "";
  while (i < n) {
    const ch = text[i];
    if (escaped) {
      if (ch === "n") out += "\n";
      else if (ch === "t") out += "\t";
      else if (ch === "r") out += "\r";
      else if (ch === "u" && i + 4 < n) {
        const hex = text.slice(i + 1, i + 5);
        const code = Number.parseInt(hex, 16);
        if (!Number.isNaN(code)) {
          out += String.fromCharCode(code);
          i += 4;
        } else {
          out += "\\u";
        }
      } else {
        out += ch;
      }
      escaped = false;
    } else if (ch === "\\") {
      escaped = true;
    } else if (ch === '"') {
      if (isJsonValueTerminator(text, i)) {
        return { value: out, nextPos: i + 1 };
      }
      if (openCurly <= closeCurly) {
        out += "“";
        openCurly += 1;
      } else {
        out += "”";
        closeCurly += 1;
      }
    } else {
      out += ch;
    }
    i += 1;
  }
  return { value: null, nextPos: n };
}

function extractPartialStringField(text: string, keys: string[]): string {
  const pattern = new RegExp(`"(?:${keys.join("|")})"\\s*:\\s*"`, "i");
  const match = pattern.exec(text);
  if (!match) return "";
  const { value } = scanJsonString(text, match.index + match[0].length - 1);
  if (value !== null) return value.trim();
  // Unclosed verdict string: keep only up to last completed sentence.
  const tail = text
    .slice(match.index + match[0].length)
    .replace(/\\"/g, '"')
    .replace(/\\n/g, " ")
    .replace(/\\\\/g, "\\")
    .replace(/[\s",}\]]+$/, "")
    .trim();
  if (tail.length < 20) return "";
  for (const stop of ["。", "！", "？", "!", "?"]) {
    const idx = tail.lastIndexOf(stop);
    if (idx >= 18) return tail.slice(0, idx + 1).trim();
  }
  return "";
}

function extractPartialArrayField(text: string, keys: string[], limit = 4): string[] {
  const pattern = new RegExp(`"(?:${keys.join("|")})"\\s*:\\s*\\[`, "i");
  const match = pattern.exec(text);
  if (!match) return [];
  let pos = match.index + match[0].length;
  const n = text.length;
  const items: string[] = [];
  while (pos < n) {
    while (pos < n && " \t\r\n,".includes(text[pos])) pos += 1;
    if (pos >= n || text[pos] === "]") break;
    if (text[pos] === '"') {
      const { value, nextPos } = scanJsonString(text, pos);
      if (value === null) break;
      const clean = value.trim();
      if (clean && items.length < limit) items.push(clean);
      pos = nextPos;
      continue;
    }
    break;
  }
  return items;
}

export function isStructuredDivergence(item: unknown): item is CouncilStructuredDivergence {
  if (!item || typeof item !== "object" || Array.isArray(item)) return false;
  const obj = item as Record<string, unknown>;
  return typeof obj.title === "string" && Array.isArray(obj.sides);
}

export function normalizeDivergenceItem(raw: unknown): CouncilDivergenceItem | null {
  if (typeof raw === "string") {
    const clean = raw.trim();
    return clean && !looksLikeRawJson(clean) ? clean : null;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === "string" ? obj.title.trim() : "";
  const crux = typeof obj.crux === "string" ? obj.crux.trim() : "";
  const rawSides = Array.isArray(obj.sides) ? obj.sides : [];
  const sides: CouncilDivergenceSide[] = [];
  for (const s of rawSides.slice(0, 4)) {
    if (!s || typeof s !== "object" || Array.isArray(s)) continue;
    const so = s as Record<string, unknown>;
    const stance = typeof so.stance === "string" ? so.stance.trim() : "";
    if (!stance || looksLikeRawJson(stance)) continue;
    let speakers: string[] = [];
    if (Array.isArray(so.speakers)) {
      speakers = so.speakers
        .filter((x): x is string => typeof x === "string" && Boolean(x.trim()))
        .map((x) => x.trim())
        .slice(0, 4);
    } else if (typeof so.speakers === "string" && so.speakers.trim()) {
      speakers = so.speakers
        .split(/[、,，/&和与]+/)
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 4);
    }
    sides.push({ speakers, stance });
  }
  if (sides.length > 0) {
    return {
      title: title || "核心分歧点",
      sides,
      ...(crux ? { crux } : {}),
    };
  }
  if (title && crux) {
    return { title, sides: [], crux };
  }
  return title && !looksLikeRawJson(title) ? title : null;
}

function normDivergenceList(list: unknown): CouncilDivergenceItem[] {
  if (!Array.isArray(list)) return [];
  const out: CouncilDivergenceItem[] = [];
  for (const item of list) {
    const norm = normalizeDivergenceItem(item);
    if (norm !== null) out.push(norm);
  }
  return out;
}

function normSummaryList(list: unknown): string[] {
  if (typeof list === "string") {
    const clean = list.trim();
    return clean && !looksLikeRawJson(clean) ? [clean] : [];
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is string => typeof item === "string" && Boolean(item.trim()))
    .map((item) => item.trim())
    .filter((item) => !looksLikeRawJson(item));
}

/**
 * Second-line frontend guard ensuring partial or raw `{ "verdict": ...` JSON
 * is never rendered directly to the user, while preserving both structured VS
 * divergences and legacy string divergences.
 */
export function sanitizeSummaryForDisplay(summary: CouncilSummary | null | undefined): CouncilSummary | null {
  if (!summary) return null;
  if (summary.status !== "succeeded") return summary;

  const rawVerdict = (summary.verdict ?? "").trim();
  const rawBackup = (summary.raw_text ?? "").trim();
  const cleanDivergences = normDivergenceList(summary.divergences);
  const rawConsensuses =
    Array.isArray(summary.consensuses) && summary.consensuses.length > 0
      ? summary.consensuses
      : summary.consensus;
  const cleanConsensuses = normSummaryList(rawConsensuses);
  const cleanQuestions = normSummaryList(summary.questions);

  if (!looksLikeRawJson(rawVerdict)) {
    return {
      ...summary,
      verdict: rawVerdict,
      divergences: cleanDivergences,
      consensuses: cleanConsensuses,
      questions: cleanQuestions,
    };
  }

  const source = looksLikeRawJson(rawBackup) ? rawBackup : rawVerdict;
  let stripped = source.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  const braceIdx = stripped.indexOf("{");
  if (braceIdx > 0) stripped = stripped.slice(braceIdx);

  try {
    const parsed = JSON.parse(stripped) as Record<string, unknown>;
    if (parsed && typeof parsed === "object") {
      const v = typeof parsed.verdict === "string" ? parsed.verdict.trim() : "";
      const d = normDivergenceList(parsed.divergences ?? parsed.disagreements);
      const c = normSummaryList(parsed.consensuses ?? parsed.agreements);
      const q = normSummaryList(parsed.questions ?? parsed.open_questions);
      if ((v && !looksLikeRawJson(v)) || d.length || c.length || q.length) {
        return {
          ...summary,
          verdict: looksLikeRawJson(v) ? "" : v,
          divergences: d,
          consensuses: c,
          questions: q,
        };
      }
    }
  } catch {
    /* Fall through to tolerant partial-JSON salvage. */
  }

  const salvagedVerdict = extractPartialStringField(stripped, ["verdict", "summary"]);
  const salvagedDivergences = extractPartialArrayField(stripped, ["divergences", "disagreements"]);
  const salvagedConsensuses = extractPartialArrayField(stripped, ["consensuses", "agreements"]);
  const salvagedQuestions = extractPartialArrayField(stripped, ["questions", "open_questions"]);

  const safeVerdict = looksLikeRawJson(salvagedVerdict) ? "" : salvagedVerdict;
  if (safeVerdict || salvagedDivergences.length || salvagedConsensuses.length || salvagedQuestions.length) {
    return {
      ...summary,
      verdict: safeVerdict,
      divergences: salvagedDivergences,
      consensuses: salvagedConsensuses,
      questions: salvagedQuestions,
    };
  }

  return {
    ...summary,
    status: "failed",
    verdict: "",
    divergences: [],
    consensuses: [],
    questions: [],
    error: summary.error || "主持人总结内容截断，未能解析为结构化结论",
  };
}

export type CouncilProseBlock =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] };

export type CouncilInlineSegment = {
  bold: boolean;
  text: string;
};

const BULLET_LINE_RE = /^\s*[-*•]\s+(.+)$/;
const ORDERED_LINE_RE = /^\s*\d{1,2}[.、]\s+(.+)$/;

/**
 * Safely parse full Chinese prose into natural paragraphs, bullet lists, and numbered lists
 * without ever dropping characters or using raw HTML.
 */
export function parseProseBlocks(raw: string | null | undefined): CouncilProseBlock[] {
  const normalized = (raw ?? "").replace(/\r\n?/g, "\n").trim();
  if (!normalized) return [];

  const blocks: CouncilProseBlock[] = [];
  const lines = normalized.split("\n");
  let ulItems: string[] = [];
  let olItems: string[] = [];

  const flushLists = () => {
    if (ulItems.length > 0) {
      blocks.push({ kind: "ul", items: ulItems });
      ulItems = [];
    }
    if (olItems.length > 0) {
      blocks.push({ kind: "ol", items: olItems });
      olItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushLists();
      continue;
    }
    const bullet = BULLET_LINE_RE.exec(line);
    if (bullet) {
      if (olItems.length > 0) {
        blocks.push({ kind: "ol", items: olItems });
        olItems = [];
      }
      ulItems.push(bullet[1].trim());
      continue;
    }
    const ordered = ORDERED_LINE_RE.exec(line);
    if (ordered) {
      if (ulItems.length > 0) {
        blocks.push({ kind: "ul", items: ulItems });
        ulItems = [];
      }
      olItems.push(ordered[1].trim());
      continue;
    }
    flushLists();
    blocks.push({ kind: "p", text: line });
  }
  flushLists();
  return blocks;
}

/** Safely split `**bold**` inline runs without HTML parsing or losing unmatched markers. */
export function parseInlineSegments(text: string): CouncilInlineSegment[] {
  if (!text || !text.includes("**")) {
    return text ? [{ bold: false, text }] : [];
  }
  const segments: CouncilInlineSegment[] = [];
  const regex = /\*\*([^*\n][^*\n]*?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ bold: false, text: text.slice(lastIndex, match.index) });
    }
    if (match[1]) {
      segments.push({ bold: true, text: match[1] });
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ bold: false, text: text.slice(lastIndex) });
  }
  return segments.length > 0 ? segments : [{ bold: false, text }];
}

const CORE_VIEW_LINE_RE = /^\s*(?:\*\*)?\s*(?:\[核心观点\]|【核心观点】)\s*[:：]?\s*(.+?)\s*(?:\*\*)?\s*$/;
const BOLD_QUOTE_RE = /\*\*([^*\n]{4,80}?)\*\*/g;

const CHITCHAT_PREFIX_RES: ReadonlyArray<RegExp> = [
  /^(?:哈哈+|嘿嘿+|呵呵+|嘻嘻+|有意思(?:极了)?|太有意思了|妙啊|说实话|讲真|老实说|老实讲|坦白讲|说句实在话)\s*[，,：:；;—\-！!。\s]+/,
  /^(?:大家好|各位好|各位老师好|各位朋友好|朋友们好|兄弟们好|家人们好|各位同学好|各位)\s*[，,：:；;—\-！!。]+/,
  /^(?:那)?(?:这轮|这一轮|本轮|这一局|这局|今天|下面|接下来)?\s*(?:咱们|咱|我)?(?:就)?不(?:兜圈子|绕弯子|绕圈子|客套|铺垫|废话|打太极|打哑谜|多废话|多说)了?\s*(?:[，,：:；;—\-！!。]+|(?=(?:直接|先|咱们|我)))/,
  /^(?:那|下面|接下来)?(?:我)?(?:先|来|简单|稍微|粗略)?(?:说两句|聊两句|谈两句|讲两句|插一句|补一句|表个态|亮个态|抛个砖|抛砖引玉(?:一下)?|起个头|开个头|先来|来两句|谈谈看法|说说想法)(?:吧|哈|呀)?\s*[，,：:；;—\-！!。]+/,
  /^(?:那|好|行)?(?:我)?直接(?:点名|点两个人|点几个人|点两位|点三位|点一位|点几位|点个名|点出来|切入正题|进入正题|入正题|直奔主题|说结论|亮结论|亮态度|给结论|开拆|上干货)(?:聊聊|说说|谈谈|讲讲|回应一下)?\s*[，,：:；;—\-！!。]+/,
  /^(?:听完|听了|看了|读完|刚听|听到)(?:前面|上面|刚才|刚刚)?(?:几位|各位|大家|两位|三位|他们)?(?:老师|朋友|嘉宾)?(?:的)?(?:发言|观点|讨论|分析|分享)?\s*[，,：:；;—\-]+/,
  /^(?:我)?(?:接着|顺着|承接|接住|接过)(?:前面|刚才|上面|各位|大家)(?:几位|两位)?(?:的话|的话头|的观点|思路|刚才说的)?\s*[，,：:；;—\-]+/,
  /^(?:我觉得|我认为|感觉)(?:前面|刚才|大家|各位|这几位).*?(?:都有道理|都很有道理|说得挺好|说得对|各有道理|各有各的道理)\s*[，,：:；;—\-！!。]+/,
  /^(?:(?:按|从|用|以|站在|基于)[^，,：:；;。！？!?]{1,18}(?:的)?(?:视角|框架|原理|理论|逻辑|思维|标准)?[，,：:]\s*)?(?:这|这一|本|最后)?(?:一?轮|回合)[，,]?(?:我|咱们)?(?:先|来|再|把|将)?(?:手术刀|解剖刀|镜头|目光|焦点|重点|问题|矛头|话筒|讨论)?(?:直接)?(?:对准|聚焦到?|落到?|瞄准|指向|放到|转向)[^：:—。！？!?]{0,32}(?:[：:]|——|—|--)\s*/,
  /^(?:(?:按|从|用|以|站在|基于)[^，,：:；;。！？!?]{1,18}(?:的)?(?:视角|框架|原理|理论|逻辑|思维|标准)?[，,：:]\s*)?(?:这|这一|本|最后)?(?:一?轮|回合)[，,]?(?:我|咱们)?(?:先|来|再|直接)?(?:把话(?:直接)?(?:挑明|摊开|说透|说白|讲透)(?:了)?说?|摊开说|直白说|挑明了说)(?:吧|哈|呀)?\s*[，,：:；;—\-！!。]+/,
];

const PURE_CHITCHAT_RE =
  /^(?:(?:哈哈+|嘿嘿+|呵呵+|有意思|太有意思了|妙啊|大家好|各位好|各位老师好|朋友们好|兄弟们好)|(?:那)?(?:我)?(?:先说两句|先聊两句|简单聊两句|抛砖引玉(?:一下)?|先表个态|那我先来|我先来吧|下面我来说说|请允许我说几句)|(?:这轮|这一轮|本轮|咱们|我)?(?:就)?不(?:兜圈子|绕弯子|客套|废话)了?|(?:直接)?(?:点名|点两个人|点几个人|点两位|点几位)(?:聊聊|说说|谈谈|回应|来)?(?:吧)?|(?:听完|看了|读完)?(?:前面几位|各位|大家|前面两位的|刚才几位的)(?:发言|观点|分析|讨论)?[，,]?(?:我觉得|我认为|感觉)?(?:都|各自)?(?:挺有道理|都有道理|说得很有道理|说得很对|讲得不错|很有启发)|(?:我)?(?:接着|顺着|承接)(?:前面|刚才)(?:几位)?(?:的话|观点)?(?:简单聊两句|补充几句|说几句|往下拆)?|(?:先说|再说|先聊|先点|点名|先说说|先聊聊)[\u4e00-\u9fff·]{1,12}(?:[、和与跟及][\u4e00-\u9fff·]{1,12})*(?:吧)?|(?:这个问题怎么看|你怎么看|大家怎么看|到底值不值|难道不是吗))[，,：:；;—\-！!。？?\s]*$/;

const META_FRAMING_OPEN_RE =
  /(?:(?:按|从|用|以|站在|基于)[^，,：:；;。！？!?]{1,18}(?:的)?(?:视角|框架|原理|理论|逻辑|思维|标准)?[，,：:]\s*)?(?:(?:这|这一|本|最后)?(?:一?轮|回合)[，,]?\s*)?(?:我|咱们)?(?:先|来|再|想|要|打算|准备)?(?:把|将)?(?:手术刀|解剖刀|镜头|目光|焦点|重点|矛头|话筒)(?:直接)?(?:对准|聚焦到?|落到?|瞄准|指向|放到|转向)|(?:这|这一|本|最后)(?:一?轮|回合)[，,]?\s*(?:我|咱们)?(?:先|来|再)?(?:把|将)?(?:问题|讨论)?(?:直接)?(?:对准|聚焦到?|落到?|瞄准|指向|放到|转向)|(?:这|这一|本|最后)?(?:一?轮|回合)[，,]?\s*(?:我|咱们)?(?:先|来|再)?把话(?:直接)?(?:挑明|摊开|说透|说白|讲透)/;

const META_SUBSTANTIVE_RE =
  /本质上|核心在于|核心是|关键在于|关键是|真正决定|最重要的是|归根结底|说到底|不是.{1,18}而是|与其.{1,18}不如|宁可.{1,18}也|前提是|底线是|代价是|意味着|决定性|但是|然而|恰恰相反|问题在于|盲区在于|低估了|高估了|错在|反驳|不同意|不能只看|别只盯着|相反|反而|因此|所以|因为|导致|才会|必然|否则|一旦|只要.{1,16}就|除非|必须|应该|不要|别拿|值得|不值得/;

const STANCE_STRONG_RE =
  /本质上|核心在于|核心是|关键在于|关键是|真正决定|最重要的是|归根结底|根本问题|说到底|不是.{1,18}而是|与其.{1,18}不如|宁可.{1,18}也|前提是|底线是|代价是|意味着|决定性/;
const STANCE_CONTRAST_RE =
  /但是|然而|恰恰相反|问题在于|盲区在于|低估了|高估了|忽略了|错在|反驳|不同意|没说到点子上|不能只看|别只盯着|取舍|相反|反而|却/;
const STANCE_CAUSAL_RE =
  /因此|所以|因为|导致|决定|才会|必然|否则|一旦|只要.{1,16}就|除非|必须|应该|不要|别拿|先算清|先问清|值得|不值得/;

export function stripInlineMd(text: string): string {
  return (text || "")
    .replace(/\*\*([^*\n]+?)\*\*/g, "$1")
    .replace(/__([^_\n]+?)__/g, "$1")
    .replace(/`([^`\n]+?)`/g, "$1")
    .replace(/^\s*[-*•]\s+/, "")
    .replace(/^\s*\d{1,2}[.、]\s+/, "")
    .replace(/\*\*/g, "")
    .replace(/(^|[^A-Za-z0-9])__/g, "$1")
    .replace(/__(?=[^A-Za-z0-9]|$)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripChitchatPrefix(text: string): string {
  let s = stripInlineMd(text);
  for (let pass = 0; pass < 4; pass += 1) {
    const prev = s;
    for (const rx of CHITCHAT_PREFIX_RES) {
      const m = rx.exec(s);
      if (m) {
        s = s.slice(m[0].length).replace(/^[，,：:；;—\-！!。\s]+/, "");
        break;
      }
    }
    if (s === prev || !s) break;
  }
  return s;
}

export function isChitchatOrMetaSentence(text: string): boolean {
  const s = stripChitchatPrefix(text);
  if (!s) return true;
  const core = s.replace(/[\s。！？!?，、；：:—\-“”"'「」()（）]/g, "");
  if (core.length < 8) return true;
  if (PURE_CHITCHAT_RE.test(s)) return true;
  if (
    core.length <= 28 &&
    /不兜圈子|不绕弯子|直接点名|直接点两个人|直接点几位|抛砖引玉|先说两句|简单聊两句/.test(s) &&
    !(STANCE_STRONG_RE.test(s) || STANCE_CONTRAST_RE.test(s) || STANCE_CAUSAL_RE.test(s))
  ) {
    return true;
  }
  if (core.length <= 56 && META_FRAMING_OPEN_RE.test(s) && !META_SUBSTANTIVE_RE.test(s)) {
    return true;
  }
  return false;
}

function scoreTldrCandidate(text: string, paraBonus = 0, boldBonus = 0): number {
  const s = stripChitchatPrefix(text);
  if (isChitchatOrMetaSentence(s)) return -999;
  let score = paraBonus + boldBonus;
  if (s.length >= 14 && s.length <= 68) score += 24;
  else if (s.length >= 12) score += 10;
  if (s.endsWith("？") || s.endsWith("?")) score -= 38;
  if (STANCE_STRONG_RE.test(s)) score += 24;
  if (STANCE_CONTRAST_RE.test(s)) score += 20;
  if (STANCE_CAUSAL_RE.test(s)) score += 12;
  return score;
}

function truncateSentence(text: string, maxChars = 65): string {
  const cleaned = stripInlineMd(text);
  if (cleaned.length <= maxChars) return cleaned;
  for (const sep of ["。", "！", "？", "；", "，", "、"]) {
    const idx = cleaned.lastIndexOf(sep, maxChars - 1);
    if (idx >= 14) {
      const keepSep = sep === "。" || sep === "！" || sep === "？";
      return cleaned.slice(0, idx + (keepSep ? 1 : 0)).trim() + (keepSep ? "" : "…");
    }
  }
  return cleaned.slice(0, maxChars - 1).replace(/[，、；：\s]+$/, "") + "…";
}

export type ResolvedMessageReadingMeta = {
  tldr: string;
  displayContent: string;
  highlights: string[];
  charCount: number;
  readSeconds: number;
  blocks: CouncilProseBlock[];
  isCollapsible: boolean;
};

/** Deterministic frontend fallback mirroring backend `extract_message_reading_meta`. */
export function extractMessageReadingMetaClient(content: string | null | undefined): {
  tldr: string;
  displayContent: string;
  highlights: string[];
  charCount: number;
  readSeconds: number;
} {
  const raw = (content ?? "").replace(/\r\n?/g, "\n").trim();
  if (!raw) {
    return { tldr: "", displayContent: "", highlights: [], charCount: 0, readSeconds: 0 };
  }
  const lines = raw.split("\n");
  let explicitTldr = "";
  let displayContent = raw;
  const m = CORE_VIEW_LINE_RE.exec(lines[0].trim());
  if (m) {
    const candRaw = stripInlineMd(m[1]);
    const rest = lines.slice(1).join("\n").replace(/^\n+/, "").trim();
    displayContent = rest || candRaw;
    if (candRaw) {
      const cleanedCand = stripChitchatPrefix(candRaw);
      if (cleanedCand && !isChitchatOrMetaSentence(cleanedCand)) {
        explicitTldr = truncateSentence(cleanedCand, 72);
      }
    }
  }
  const highlights: string[] = [];
  const seen = new Set<string>();
  const tldrNorm = explicitTldr.replace(/[\s。！？!?，、；：“”「」"']/g, "");
  BOLD_QUOTE_RE.lastIndex = 0;
  let bm: RegExpExecArray | null;
  while ((bm = BOLD_QUOTE_RE.exec(displayContent)) !== null) {
    const rawQuote = stripInlineMd(bm[1]).replace(/^[：:，、；;\s]+|[：:，、；;\s]+$/g, "");
    const quote = stripChitchatPrefix(rawQuote).replace(/^[：:，、；;\s]+|[：:，、；;\s]+$/g, "");
    if (quote.length < 8 || quote.length > 56 || isChitchatOrMetaSentence(quote)) continue;
    const norm = quote.replace(/[\s。！？!?，、；：“”「」"']/g, "");
    if (!norm || seen.has(norm) || (tldrNorm && norm === tldrNorm)) continue;
    seen.add(norm);
    highlights.push(quote);
    if (highlights.length >= 3) break;
  }
  let tldr = explicitTldr;
  if (!tldr) {
    const paragraphs = displayContent
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const scored: Array<{ score: number; order: number; text: string }> = [];
    let order = 0;
    for (const hl of highlights) {
      if (hl.length >= 14) {
        const sc = scoreTldrCandidate(hl, 0, 18);
        if (sc > -500) {
          scored.push({ score: sc, order, text: hl });
          order += 1;
        }
      }
    }
    paragraphs.forEach((para, pIdx) => {
      const isEdge = pIdx < 2 || pIdx === paragraphs.length - 1;
      const pBonus = isEdge ? 4 : 0;
      const sents = para.split(/(?<=[。！？!?])\s*|\n+/);
      for (const sent of sents) {
        const cleanedSent = stripChitchatPrefix(sent);
        if (cleanedSent.length < 12 || isChitchatOrMetaSentence(cleanedSent)) continue;
        const sc = scoreTldrCandidate(cleanedSent, pBonus, 0);
        if (sc > -500) {
          scored.push({ score: sc, order, text: cleanedSent });
          order += 1;
        }
      }
    });
    if (scored.length > 0) {
      scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.order - b.order));
      tldr = truncateSentence(scored[0].text, 65);
    } else {
      const fallbackClean = stripChitchatPrefix(displayContent);
      tldr = truncateSentence(fallbackClean || displayContent, 65);
    }
  }
  const charCount = stripInlineMd(displayContent).replace(/\s+/g, "").length;
  const readSeconds = charCount > 0 ? Math.max(10, Math.round(charCount / 7.5)) : 0;
  return { tldr, displayContent, highlights, charCount, readSeconds };
}

export function resolveMessageReadingMeta(msg: CouncilMessage): ResolvedMessageReadingMeta {
  const fallback = extractMessageReadingMetaClient(msg.content);
  const displayContent = (msg.display_content && msg.display_content.trim())
    ? msg.display_content.trim()
    : fallback.displayContent;
  let tldr = fallback.tldr;
  if (msg.tldr && msg.tldr.trim()) {
    const cleanedServerTldr = stripChitchatPrefix(msg.tldr.trim());
    if (cleanedServerTldr && !isChitchatOrMetaSentence(cleanedServerTldr)) {
      tldr = truncateSentence(cleanedServerTldr, 72);
    }
  }
  const rawHighlights = Array.isArray(msg.highlights)
    ? msg.highlights.map((h) => stripChitchatPrefix((h || "").trim())).filter((h) => Boolean(h) && !isChitchatOrMetaSentence(h))
    : [];
  const highlights = rawHighlights.length > 0 ? rawHighlights : fallback.highlights;
  const charCount = typeof msg.char_count === "number" && msg.char_count > 0 ? msg.char_count : fallback.charCount;
  const readSeconds = typeof msg.read_seconds === "number" && msg.read_seconds > 0 ? msg.read_seconds : fallback.readSeconds;
  const blocks = parseProseBlocks(displayContent);
  const isCollapsible = charCount > 380 && blocks.length > 2;
  return { tldr, displayContent, highlights, charCount, readSeconds, blocks, isCollapsible };
}

export type ResolvedFullPreview = {
  thesis: string;
  highlights: string[];
  displayContent: string;
  blocks: CouncilProseBlock[];
  charCount: number;
  readSeconds: number;
};

/**
 * Resolve the full core thesis, golden quotes, and prose blocks for the
 * stage preview card so users never encounter `...` ellipses inside previews.
 */
export function resolveFullPreviewThesis(msg: CouncilMessage): ResolvedFullPreview {
  const reading = resolveMessageReadingMeta(msg);
  if (msg.speaker_id === "user") {
    return {
      thesis: reading.displayContent,
      highlights: reading.highlights,
      displayContent: reading.displayContent,
      blocks: reading.blocks,
      charCount: reading.charCount,
      readSeconds: reading.readSeconds,
    };
  }

  let thesis = reading.tldr;
  const rawLines = (msg.content ?? "").replace(/\r\n?/g, "\n").trim().split("\n");
  const firstMatch = rawLines[0] ? CORE_VIEW_LINE_RE.exec(rawLines[0].trim()) : null;
  if (firstMatch) {
    const fullCand = stripChitchatPrefix(stripInlineMd(firstMatch[1]));
    if (fullCand && !isChitchatOrMetaSentence(fullCand)) {
      thesis = fullCand;
    }
  } else if (thesis.endsWith("…")) {
    const stem = thesis.slice(0, -1);
    const sentences = reading.displayContent
      .split(/(?<=[。！？!?])\s*|\n+/)
      .map((s) => stripChitchatPrefix(s))
      .filter(Boolean);
    const fullSent =
      sentences.find((s) => s.startsWith(stem) && s.length > stem.length) ??
      reading.highlights.find((h) => h.startsWith(stem) && h.length > stem.length);
    if (fullSent) {
      thesis = fullSent;
    }
  }

  if (!thesis) {
    const firstValidSent = reading.displayContent
      .split(/(?<=[。！？!?])\s*|\n+/)
      .map((s) => stripChitchatPrefix(s))
      .find((s) => Boolean(s) && !isChitchatOrMetaSentence(s));
    thesis = firstValidSent || stripInlineMd(reading.displayContent);
  }

  return {
    thesis,
    highlights: reading.highlights,
    displayContent: reading.displayContent,
    blocks: reading.blocks,
    charCount: reading.charCount,
    readSeconds: reading.readSeconds,
  };
}

/**
 * Append `@speakerName ` to an existing draft without ever clearing or overwriting
 * text the user has already written.
 */
export function appendMentionDraft(prevDraft: string, speakerName: string): string {
  const cleanName = (speakerName || "").trim();
  const base = prevDraft ?? "";
  if (!cleanName) return base;
  const mention = `@${cleanName}`;
  const trimmedEnd = base.replace(/[ \t]+$/, "");
  if (trimmedEnd.endsWith(mention)) {
    return base.endsWith(" ") ? base : `${trimmedEnd} `;
  }
  if (!base) return `${mention} `;
  const needsSep = !/[\s\n]$/.test(base);
  return `${base}${needsSep ? " " : ""}${mention} `;
}

export function formatReadTime(seconds: number | null | undefined): string {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) return "";
  if (seconds < 60) return `约 ${Math.max(10, Math.round(seconds / 5) * 5)} 秒`;
  const mins = Math.max(1, Math.round(seconds / 60));
  return `约 ${mins} 分钟`;
}

export function splitVerdictLead(verdict: string | null | undefined): { lead: string; rest: string } {
  const text = (verdict ?? "").replace(/\r\n?/g, "\n").trim();
  if (!text) return { lead: "", rest: "" };
  const firstParaBreak = text.indexOf("\n\n");
  if (firstParaBreak > 0 && firstParaBreak <= 90) {
    return {
      lead: text.slice(0, firstParaBreak).trim(),
      rest: text.slice(firstParaBreak).trim(),
    };
  }
  const match = /^(.{8,88}?[。！？!?])\s*([\s\S]+)$/.exec(text);
  if (match && match[2].trim().length >= 8) {
    return { lead: match[1].trim(), rest: match[2].trim() };
  }
  return { lead: text, rest: "" };
}

export function splitLegacyDivergence(text: string): { title: string; body: string } {
  const clean = (text ?? "").trim();
  if (!clean) return { title: "", body: "" };
  const colonIdx = clean.search(/[：:]/);
  if (colonIdx >= 6 && colonIdx <= 28) {
    const head = clean.slice(0, colonIdx).trim();
    const tail = clean.slice(colonIdx + 1).trim();
    if (tail.length >= 16) return { title: head, body: tail };
  }
  const sentenceMatch = /^(.{8,36}?[。！？!?])\s*([\s\S]+)$/.exec(clean);
  if (sentenceMatch && sentenceMatch[2].trim().length >= 18) {
    return { title: sentenceMatch[1].trim(), body: sentenceMatch[2].trim() };
  }
  return { title: "", body: clean };
}

export function resolveShareUrl(share: CouncilShareInfo | null | undefined): string {
  if (share?.relative_url && typeof window !== "undefined") {
    return new URL(share.relative_url, window.location.origin).href;
  }
  return share?.share_url || share?.relative_url || "";
}

/** Build a concise plain-text recap from a completed session. */
export function buildEssenceText(detail: CouncilSessionDetail, shareUrl?: string): string {
  const lines: string[] = [];
  const modeLabel = getDiscussionModeLabel(detail.discussion_mode);
  const labels = getSummarySectionLabels(detail.discussion_mode);
  const seats = detail.participants.map((p) => p.name).join("、");
  lines.push(`【AI 圆桌 · ${modeLabel}】${detail.topic}`);
  if (seats) lines.push(`参与席位：${seats}`);

  const summary = detail.summary;
  if (summary && summary.status === "succeeded") {
    if (summary.verdict?.trim()) {
      lines.push("");
      lines.push(`结论：${stripInlineMd(summary.verdict)}`);
    }
    const divs = summary.divergences ?? [];
    if (divs.length > 0) {
      lines.push("");
      lines.push(`${labels.divergences}：`);
      divs.slice(0, 4).forEach((item, idx) => {
        if (typeof item === "string") {
          lines.push(`${idx + 1}. ${stripInlineMd(item)}`);
        } else {
          const sidesStr = item.sides
            .map((s) => `${s.speakers.length ? s.speakers.join("、") + "：" : ""}${stripInlineMd(s.stance)}`)
            .join(" / ");
          lines.push(`${idx + 1}. ${stripInlineMd(item.title)} — ${sidesStr}`);
          if (item.crux) lines.push(`   关键：${stripInlineMd(item.crux)}`);
        }
      });
    }
    const cons = summary.consensuses ?? [];
    if (cons.length > 0) {
      lines.push("");
      lines.push(`${labels.consensuses}：`);
      cons.slice(0, 3).forEach((c) => lines.push(`• ${stripInlineMd(c)}`));
    }
    const qs = summary.questions ?? [];
    if (qs.length > 0) {
      lines.push("");
      lines.push(`${labels.questions}：`);
      qs.slice(0, 3).forEach((q) => lines.push(`• ${stripInlineMd(q)}`));
    }
  } else {
    const succeeded = detail.messages.filter((m) => m.status === "succeeded");
    if (succeeded.length > 0) {
      lines.push("");
      lines.push("各席位要点：");
      succeeded.slice(-6).forEach((m) => {
        const meta = extractMessageReadingMetaClient(m.content);
        lines.push(`• ${m.speaker_name}：${meta.tldr || stripInlineMd(m.content).slice(0, 90)}`);
      });
    }
  }

  const finalUrl = shareUrl || resolveShareUrl(detail.active_share);
  if (finalUrl) {
    lines.push("");
    lines.push(`完整对话链接：${finalUrl}`);
  }
  return lines.join("\n").trim();
}

export function buildSessionMarkdown(detail: CouncilSessionDetail): string {
  const lines: string[] = [];
  const modeLabel = getDiscussionModeLabel(detail.discussion_mode);
  const labels = getSummarySectionLabels(detail.discussion_mode);
  const modeDisp = getSummaryModeDisplay(detail.discussion_mode);
  lines.push(`# ${detail.topic}`);
  lines.push("");
  lines.push(`- 模式：${modeLabel}`);
  lines.push(`- 轮数：${detail.max_rounds} 轮`);
  lines.push(`- 参与席位：${detail.participants.map((p) => `${p.name}（${p.lens}）`).join("、")}`);
  if (detail.context?.trim()) {
    lines.push("");
    lines.push("## 补充背景");
    lines.push(detail.context.trim());
  }
  if (detail.web_search?.sources?.length) {
    lines.push("");
    lines.push("## 联网参考来源");
    detail.web_search.sources.forEach((src) => {
      lines.push(`- [${src.title || src.url}](${src.url})`);
    });
  }
  if (detail.opening?.status === "succeeded" && detail.opening.text?.trim()) {
    lines.push("");
    lines.push("## 主持人开场");
    lines.push(detail.opening.text.trim());
  }
  const rounds = groupMessagesByRound(detail.messages);
  for (const grp of rounds) {
    lines.push("");
    lines.push(`## ${roundHeading(grp.roundNo, detail.discussion_mode)}`);
    for (const msg of grp.items) {
      const tag = msg.speaker_id === "user"
        ? `提问者（真人入座${msg.reply_to_speaker_name ? ` · @回复 ${msg.reply_to_speaker_name}` : ""}）`
        : `${msg.speaker_name}（${msg.speaker_lens}）`;
      lines.push("");
      lines.push(`### ${tag}`);
      if (msg.status !== "succeeded") {
        lines.push(`> 未生成有效发言：${msg.error_note || "模型未响应"}`);
      } else {
        lines.push(msg.display_content?.trim() || msg.content.trim());
      }
    }
  }
  const summary = detail.summary;
  if (summary?.status === "succeeded") {
    lines.push("");
    lines.push("## 主持人总结");
    if (summary.verdict?.trim()) {
      lines.push("");
      lines.push(summary.verdict.trim());
    }
    if (summary.divergences?.length) {
      lines.push("");
      lines.push(`### ${labels.divergences}`);
      summary.divergences.forEach((d, idx) => {
        if (typeof d === "string") {
          lines.push(`${idx + 1}. ${d}`);
        } else {
          lines.push(`${idx + 1}. **${d.title}**`);
          d.sides.forEach((s) => {
            lines.push(`   - ${s.speakers.join("、") || "观点"}：${s.stance}`);
          });
          if (d.crux) lines.push(`   - ${modeDisp.cruxLabel}：${d.crux}`);
        }
      });
    }
    if (summary.consensuses?.length) {
      lines.push("");
      lines.push(`### ${labels.consensuses}`);
      summary.consensuses.forEach((c) => lines.push(`- ${c}`));
    }
    if (summary.questions?.length) {
      lines.push("");
      lines.push(`### ${labels.questions}`);
      summary.questions.forEach((q) => lines.push(`- ${q}`));
    }
  }
  return lines.join("\n").trim() + "\n";
}

export function buildSessionPlainText(detail: CouncilSessionDetail): string {
  const md = buildSessionMarkdown(detail);
  return md
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/\*\*([^*\n]+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)");
}

export type CouncilTurnInteractionKind = "clash" | "echo";

export type CouncilTurnInteraction = {
  kind: CouncilTurnInteractionKind;
  targetId?: string;
  targetName: string;
  label: string;
};

export type StageConflictSide = {
  speakerIds: string[];
  speakerNames: string[];
  stance: string;
};

export type StageConflict = {
  id: string;
  index: number;
  title: string;
  left: StageConflictSide;
  right: StageConflictSide;
  crux?: string;
  source: "summary" | "legacy" | "inferred";
};

const CLASH_CUE_RE =
  /(?:不同意|反对|反驳|恰恰相反|错在|低估了|高估了|忽略了|忽视了|漏了|盲区|太天真|没说到点子上|不敢苟同|泼一盆冷水|泼冷水|不成立|站不住脚|说反了|片面|未必|误判|曲解|恰恰漏|但(?:是)?[^。！？\n]{0,18}(?:低估|高估|忽略|忽视|漏|错|未必|不成立|站不住脚|太|问题在于|相反))/;

const ECHO_CUE_RE =
  /(?:举双手赞成|非常赞同|完全同意|赞同|同意|说得太对|说得真对|说到点子上|说得真透|补得好|我认账|顺着|沿着|我也服|认同|共鸣|接住|呼应|验证了|补充一点|很有道理|说得在理)/;

function buildSpeakerAliases(name: string): string[] {
  const clean = name.trim();
  if (!clean) return [];
  const aliases = new Set<string>([clean]);
  if (clean.includes("·")) {
    for (const part of clean.split("·")) {
      const p = part.trim();
      if (p.length >= 2) aliases.add(p);
    }
  }
  return Array.from(aliases);
}

type RosterCandidate = {
  id: string;
  name: string;
  aliases: string[];
};

function buildRosterCandidates(
  participants: ReadonlyArray<CouncilParticipant>,
  includeHuman = false,
): RosterCandidate[] {
  const list: RosterCandidate[] = participants.map((p) => ({
    id: p.id,
    name: p.name,
    aliases: buildSpeakerAliases(p.name),
  }));
  if (includeHuman) {
    list.push({
      id: "user",
      name: "我",
      aliases: ["提问者", "我（真人入座）", "我"],
    });
  }
  return list;
}

function matchRosterEntryByName(
  rawName: string,
  roster: ReadonlyArray<RosterCandidate>,
): RosterCandidate | null {
  const q = rawName.trim();
  if (!q) return null;
  for (const item of roster) {
    if (item.name === q || item.aliases.includes(q)) return item;
  }
  for (const item of roster) {
    if (q.length >= 2 && (item.name.startsWith(q) || q.startsWith(item.name))) return item;
  }
  if (q.length >= 2) {
    for (const item of roster) {
      if (item.name.includes(q) || q.includes(item.name)) return item;
    }
  }
  return null;
}

function findMentionedCandidatesInProse(
  text: string,
  roster: ReadonlyArray<RosterCandidate>,
): RosterCandidate[] {
  const hits: RosterCandidate[] = [];
  const seen = new Set<string>();
  for (const item of roster) {
    if (seen.has(item.id)) continue;
    const proseAliases = item.id === "user" ? ["提问者"] : item.aliases;
    if (proseAliases.some((al) => al.length >= 2 && text.includes(al))) {
      seen.add(item.id);
      hits.push(item);
    }
  }
  return hits;
}

/**
 * Deterministically detect whether a speaker turn explicitly clashes with or echoes
 * another participant (including `reply_to_speaker_name` and named critiques/agreements).
 */
export function detectTurnInteractions(
  msg: CouncilMessage,
  participants: ReadonlyArray<CouncilParticipant>,
): CouncilTurnInteraction | null {
  if (!msg || msg.status !== "succeeded") return null;
  const rawText = stripInlineMd(msg.display_content || msg.content || "");
  if (!rawText) return null;

  const roster = buildRosterCandidates(participants, msg.speaker_id !== "user").filter(
    (item) => item.id !== msg.speaker_id && item.name !== msg.speaker_name,
  );
  if (roster.length === 0 && !msg.reply_to_speaker_name?.trim()) return null;

  const scores = new Map<string, { candidate: RosterCandidate; clash: number; echo: number; order: number }>();
  let orderCounter = 0;

  const bump = (cand: RosterCandidate, kind: CouncilTurnInteractionKind, weight: number) => {
    let row = scores.get(cand.id);
    if (!row) {
      row = { candidate: cand, clash: 0, echo: 0, order: orderCounter++ };
      scores.set(cand.id, row);
    }
    if (kind === "clash") row.clash += weight;
    else row.echo += weight;
  };

  const sentences = rawText
    .split(/(?<=[。！？!?\n；;])\s*|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (let sIdx = 0; sIdx < sentences.length; sIdx += 1) {
    const sent = sentences[sIdx];
    const recencyWeight = sIdx < 3 ? 3 : 2;
    const mentionedInSent = findMentionedCandidatesInProse(sent, roster);
    if (mentionedInSent.length <= 1) {
      if (mentionedInSent.length === 1) {
        const hasClash = CLASH_CUE_RE.test(sent);
        const hasEcho = ECHO_CUE_RE.test(sent);
        if (hasClash) bump(mentionedInSent[0], "clash", recencyWeight);
        else if (hasEcho) bump(mentionedInSent[0], "echo", recencyWeight);
      }
      continue;
    }

    const clauses = sent.split(/(?=[，,]\s*(?:但是|但|不过|然而|相反|反过来))/);
    for (const clause of clauses) {
      const mentioned = findMentionedCandidatesInProse(clause, roster);
      if (mentioned.length === 0) continue;
      const hasClash = CLASH_CUE_RE.test(clause);
      const hasEcho = ECHO_CUE_RE.test(clause);
      for (const cand of mentioned) {
        if (hasClash) bump(cand, "clash", recencyWeight);
        else if (hasEcho) bump(cand, "echo", recencyWeight);
      }
    }
  }

  const replyTargetName = (msg.reply_to_speaker_name || "").trim();
  if (replyTargetName) {
    const matchedReply =
      matchRosterEntryByName(replyTargetName, roster) ?? {
        id: `reply:${replyTargetName}`,
        name: replyTargetName,
        aliases: [replyTargetName],
      };
    const leadWindow = rawText.slice(0, 260);
    if (CLASH_CUE_RE.test(leadWindow)) {
      bump(matchedReply, "clash", 4);
    } else {
      bump(matchedReply, "echo", 3);
    }
  }

  if (scores.size === 0) return null;

  const ranked = Array.from(scores.values()).sort((a, b) => {
    const aHasClash = a.clash > 0 ? 1 : 0;
    const bHasClash = b.clash > 0 ? 1 : 0;
    if (aHasClash !== bHasClash) return bHasClash - aHasClash;
    const aBest = Math.max(a.clash, a.echo);
    const bBest = Math.max(b.clash, b.echo);
    if (aBest !== bBest) return bBest - aBest;
    return a.order - b.order;
  });

  const winner = ranked[0];
  const kind: CouncilTurnInteractionKind = winner.clash > 0 ? "clash" : "echo";
  const targetName = winner.candidate.name === "我" ? "提问者" : winner.candidate.name;
  return {
    kind,
    targetId: winner.candidate.id.startsWith("reply:") ? undefined : winner.candidate.id,
    targetName,
    label: kind === "clash" ? `⚔️ 交锋 @${targetName}` : `🤝 呼应 @${targetName}`,
  };
}

function resolveSideSpeakers(
  rawSpeakers: ReadonlyArray<string>,
  fallbackText: string,
  roster: ReadonlyArray<RosterCandidate>,
): { speakerIds: string[]; speakerNames: string[] } {
  const speakerIds: string[] = [];
  const speakerNames: string[] = [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();

  for (const raw of rawSpeakers) {
    const clean = raw.trim();
    if (!clean) continue;
    const matched = matchRosterEntryByName(clean, roster);
    if (matched) {
      if (!seenIds.has(matched.id)) {
        seenIds.add(matched.id);
        speakerIds.push(matched.id);
      }
      if (!seenNames.has(matched.name)) {
        seenNames.add(matched.name);
        speakerNames.push(matched.name);
      }
    } else if (!seenNames.has(clean)) {
      seenNames.add(clean);
      speakerNames.push(clean);
    }
  }

  if (speakerIds.length === 0 && fallbackText) {
    for (const cand of findMentionedCandidatesInProse(fallbackText, roster)) {
      if (!seenIds.has(cand.id)) {
        seenIds.add(cand.id);
        speakerIds.push(cand.id);
      }
      if (!seenNames.has(cand.name)) {
        seenNames.add(cand.name);
        speakerNames.push(cand.name);
      }
    }
  }

  return { speakerIds, speakerNames };
}

/**
 * Deterministically extract conflict pairs for the roundtable board & center clash dial.
 * Priority: structured summary divergences -> legacy string[] divergences -> R2+ turn clashes.
 */
export function extractStageConflicts(session: CouncilSessionDetail | null | undefined): StageConflict[] {
  if (!session) return [];
  const includeHuman =
    session.participation_mode === "roundtable" ||
    session.messages.some((m) => m.speaker_id === "user");
  const roster = buildRosterCandidates(session.participants ?? [], includeHuman);
  const cleanSummary = sanitizeSummaryForDisplay(session.summary);
  const conflicts: StageConflict[] = [];

  if (cleanSummary?.status === "succeeded" && Array.isArray(cleanSummary.divergences) && cleanSummary.divergences.length > 0) {
    cleanSummary.divergences.forEach((item, idx) => {
      if (isStructuredDivergence(item)) {
        if (item.sides.length >= 2) {
          const leftBound = resolveSideSpeakers(item.sides[0].speakers, item.sides[0].stance, roster);
          const rightBound = resolveSideSpeakers(item.sides[1].speakers, item.sides[1].stance, roster);
          // Avoid placing the exact same seat on both opposing ends when distinct seats exist.
          const leftIdSet = new Set(leftBound.speakerIds);
          const filteredRightIds = rightBound.speakerIds.filter((id) => !leftIdSet.has(id));
          const finalRightIds = filteredRightIds.length > 0 ? filteredRightIds : rightBound.speakerIds;

          conflicts.push({
            id: `conflict-${idx}`,
            index: idx,
            title: stripInlineMd(item.title) || `核心分歧 ${idx + 1}`,
            left: {
              speakerIds: leftBound.speakerIds,
              speakerNames: leftBound.speakerNames,
              stance: stripInlineMd(item.sides[0].stance),
            },
            right: {
              speakerIds: finalRightIds,
              speakerNames: rightBound.speakerNames,
              stance: stripInlineMd(item.sides[1].stance),
            },
            crux: item.crux ? stripInlineMd(item.crux) : undefined,
            source: "summary",
          });
        }
        return;
      }

      if (typeof item === "string" && item.trim()) {
        const cleanStr = stripInlineMd(item);
        const { title, body } = splitLegacyDivergence(cleanStr);
        const splitMatch =
          /^(.+?)(?:\s*(?:vs\.?|VS\.?|；|，\s*(?:而|但是|但|另一方|反观))\s*)(.+)$/.exec(body) ??
          /^(.+?)(?:\s*(?:与|而|但是|但|另一方|反观)\s*)(.+)$/.exec(body);
        const leftText = splitMatch ? splitMatch[1].trim() : body;
        const rightText = splitMatch ? splitMatch[2].trim() : "";
        const leftHits = findMentionedCandidatesInProse(leftText, roster);
        let rightHits = rightText ? findMentionedCandidatesInProse(rightText, roster) : [];
        if (rightHits.length === 0 && !rightText) {
          const allHits = findMentionedCandidatesInProse(cleanStr, roster);
          if (allHits.length >= 2) {
            leftHits.splice(0, leftHits.length, allHits[0]);
            rightHits = [allHits[1]];
          }
        }
        const leftIds = leftHits.map((c) => c.id);
        const rightIds = rightHits.filter((c) => !leftIds.includes(c.id)).map((c) => c.id);
        conflicts.push({
          id: `conflict-${idx}`,
          index: idx,
          title: title || truncateSentence(cleanStr, 26),
          left: {
            speakerIds: leftIds,
            speakerNames: leftHits.map((c) => c.name),
            stance: leftText,
          },
          right: {
            speakerIds: rightIds,
            speakerNames: rightHits.map((c) => c.name),
            stance: rightText || cleanStr,
          },
          source: "legacy",
        });
      }
    });
  }

  if (conflicts.length > 0) return conflicts;

  // Fallback for R2+ in-progress sessions (or summaries lacking explicit divergences).
  const succeeded = (session.messages ?? []).filter((m) => m.status === "succeeded");
  if (succeeded.length < 2) return [];
  const hasRound2OrReply = succeeded.some((m) => m.round_no >= 2 || Boolean(m.reply_to_speaker_name));
  if (!hasRound2OrReply) return [];

  const latestTldrById = new Map<string, string>();
  for (const m of succeeded) {
    if (m.round_no === 1) {
      const preview = resolveFullPreviewThesis(m);
      latestTldrById.set(m.speaker_id, preview.thesis);
    }
  }

  const seenPairs = new Set<string>();
  const orderedProbes = [
    ...succeeded.filter((m) => m.round_no >= 2),
    ...succeeded.filter((m) => m.round_no < 2 && Boolean(m.reply_to_speaker_name)),
  ];

  for (const msg of orderedProbes) {
    const preview = resolveFullPreviewThesis(msg);
    const currentTldr = preview.thesis;
    const interaction = detectTurnInteractions(msg, session.participants ?? []);
    if (!interaction || (interaction.kind !== "clash" && !msg.reply_to_speaker_name)) {
      latestTldrById.set(msg.speaker_id, currentTldr);
      continue;
    }

    const targetRoster = interaction.targetId
      ? roster.find((r) => r.id === interaction.targetId)
      : matchRosterEntryByName(interaction.targetName, roster);
    if (!targetRoster || targetRoster.id === msg.speaker_id) {
      latestTldrById.set(msg.speaker_id, currentTldr);
      continue;
    }

    const pairKey = [msg.speaker_id, targetRoster.id].sort().join("::");
    if (seenPairs.has(pairKey)) {
      latestTldrById.set(msg.speaker_id, currentTldr);
      continue;
    }
    seenPairs.add(pairKey);

    const leftName = msg.speaker_id === "user" ? "我" : msg.speaker_name;
    const rightName = targetRoster.id === "user" ? "我" : targetRoster.name;
    const rightStance = latestTldrById.get(targetRoster.id) || "坚持原有核心立意";

    conflicts.push({
      id: `conflict-${conflicts.length}`,
      index: conflicts.length,
      title: `${leftName} vs ${rightName}`,
      left: {
        speakerIds: [msg.speaker_id],
        speakerNames: [leftName],
        stance: currentTldr,
      },
      right: {
        speakerIds: [targetRoster.id],
        speakerNames: [rightName],
        stance: rightStance,
      },
      source: "inferred",
    });

    latestTldrById.set(msg.speaker_id, currentTldr);
    if (conflicts.length >= 3) break;
  }

  return conflicts;
}

export type StageConsensus = {
  id: string;
  index: number;
  title: string;
  detail: string;
  speakerIds: string[];
  speakerNames: string[];
  source: "summary" | "echo";
};

function extractConsensusTitle(detail: string): string {
  const clean = stripInlineMd(detail);
  if (!clean) return "核心共识";
  const colonIdx = clean.search(/[：:]/);
  if (colonIdx >= 3 && colonIdx <= 28 && clean.length - colonIdx - 1 >= 6) {
    return clean.slice(0, colonIdx).trim();
  }
  const clauseMatch = /^([^，,；;。！？!?—]{6,26}?)[，,；;。！？!?—]/.exec(clean);
  if (clauseMatch) {
    return clauseMatch[1].trim();
  }
  if (clean.length <= 28) return clean;
  return truncateSentence(clean, 24);
}

/**
 * Deterministically extract consensus items and seat bindings for the roundtable stage.
 * Priority: `summary.consensuses` (or optional `summary.consensus`) -> explicit `echo` interactions.
 */
export function extractStageConsensuses(session: CouncilSessionDetail | null | undefined): StageConsensus[] {
  if (!session) return [];
  const includeHuman =
    session.participation_mode === "roundtable" ||
    session.messages.some((m) => m.speaker_id === "user");
  const roster = buildRosterCandidates(session.participants ?? [], includeHuman);
  const rosterById = new Map(roster.map((r) => [r.id, r]));

  const succeeded = (session.messages ?? []).filter((m) => m.status === "succeeded");
  const activeSpeakerIds: string[] = [];
  const activeSpeakerSet = new Set<string>();
  const echoWeight = new Map<string, number>();
  const echoPartners = new Map<string, Set<string>>();
  const echoPairs: Array<{
    pairKey: string;
    fromId: string;
    fromName: string;
    toId: string;
    toName: string;
    msg: CouncilMessage;
  }> = [];
  const seenEchoPairs = new Set<string>();

  const recordEchoEdge = (aId: string, bId: string, weight: number, msg?: CouncilMessage) => {
    if (!aId || !bId || aId === bId || !rosterById.has(aId) || !rosterById.has(bId)) return;
    echoWeight.set(aId, (echoWeight.get(aId) ?? 0) + weight);
    echoWeight.set(bId, (echoWeight.get(bId) ?? 0) + weight);
    if (!echoPartners.has(aId)) echoPartners.set(aId, new Set());
    if (!echoPartners.has(bId)) echoPartners.set(bId, new Set());
    echoPartners.get(aId)!.add(bId);
    echoPartners.get(bId)!.add(aId);
    if (msg) {
      const pairKey = [aId, bId].sort().join("::");
      if (!seenEchoPairs.has(pairKey)) {
        seenEchoPairs.add(pairKey);
        const fromEntry = rosterById.get(aId)!;
        const toEntry = rosterById.get(bId)!;
        echoPairs.push({
          pairKey,
          fromId: aId,
          fromName: fromEntry.id === "user" ? "我" : fromEntry.name,
          toId: bId,
          toName: toEntry.id === "user" ? "我" : toEntry.name,
          msg,
        });
      }
    }
  };

  for (const msg of succeeded) {
    if (rosterById.has(msg.speaker_id) && !activeSpeakerSet.has(msg.speaker_id)) {
      activeSpeakerSet.add(msg.speaker_id);
      activeSpeakerIds.push(msg.speaker_id);
    }
    const inter = detectTurnInteractions(msg, session.participants ?? []);
    if (inter?.kind === "echo") {
      const targetRoster = inter.targetId
        ? roster.find((r) => r.id === inter.targetId)
        : matchRosterEntryByName(inter.targetName, roster);
      if (targetRoster && targetRoster.id !== msg.speaker_id) {
        recordEchoEdge(msg.speaker_id, targetRoster.id, 3, msg);
      }
    }
    const plain = stripInlineMd(msg.display_content || msg.content || "");
    const sentences = plain.split(/(?<=[。！？!?；;\n])\s*|\n+/).filter(Boolean);
    for (const sent of sentences) {
      if (!ECHO_CUE_RE.test(sent) || CLASH_CUE_RE.test(sent)) continue;
      const hits = findMentionedCandidatesInProse(
        sent,
        roster.filter((r) => r.id !== msg.speaker_id),
      );
      for (const hit of hits) {
        recordEchoEdge(msg.speaker_id, hit.id, 2, msg);
      }
    }
  }

  const rankedActiveIds = activeSpeakerIds.slice().sort((a, b) => {
    const wa = echoWeight.get(a) ?? 0;
    const wb = echoWeight.get(b) ?? 0;
    if (wb !== wa) return wb - wa;
    return activeSpeakerIds.indexOf(a) - activeSpeakerIds.indexOf(b);
  });

  const cleanSummary = sanitizeSummaryForDisplay(session.summary);
  const summaryConsensuses =
    cleanSummary?.status === "succeeded" ? (cleanSummary.consensuses ?? []) : [];

  if (summaryConsensuses.length > 0) {
    return summaryConsensuses.map((rawItem, idx) => {
      const detail = stripInlineMd(rawItem);
      const title = extractConsensusTitle(detail);
      const mentioned = findMentionedCandidatesInProse(detail, roster);
      const chosenIds: string[] = [];
      const pushId = (id: string) => {
        if (id && rosterById.has(id) && !chosenIds.includes(id)) {
          chosenIds.push(id);
        }
      };
      for (const m of mentioned) pushId(m.id);

      if (chosenIds.length === 1) {
        const partners = echoPartners.get(chosenIds[0]);
        if (partners) {
          for (const pid of partners) {
            pushId(pid);
            if (chosenIds.length >= 3) break;
          }
        }
        if (chosenIds.length < 2) {
          for (const aid of rankedActiveIds) {
            pushId(aid);
            if (chosenIds.length >= 2) break;
          }
        }
      } else if (chosenIds.length === 0 && rankedActiveIds.length >= 2) {
        const targetCount = Math.min(3, rankedActiveIds.length);
        for (const aid of rankedActiveIds) {
          pushId(aid);
          if (chosenIds.length >= targetCount) break;
        }
      }

      const speakerNames = chosenIds.map((id) => {
        const entry = rosterById.get(id);
        if (!entry) return id;
        return entry.id === "user" ? "我" : entry.name;
      });

      return {
        id: `consensus-${idx}`,
        index: idx,
        title,
        detail,
        speakerIds: chosenIds,
        speakerNames,
        source: "summary" as const,
      };
    });
  }

  // Fallback for in-progress / summary-less sessions using explicit echo pairs.
  return echoPairs.slice(0, 3).map((pair, idx) => {
    const preview = resolveFullPreviewThesis(pair.msg);
    return {
      id: `consensus-${idx}`,
      index: idx,
      title: `${pair.fromName} 呼应 ${pair.toName}`,
      detail: preview.thesis,
      speakerIds: [pair.fromId, pair.toId],
      speakerNames: [pair.fromName, pair.toName],
      source: "echo" as const,
    };
  });
}
