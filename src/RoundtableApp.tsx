import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, Spinner } from "@radix-ui/themes";
import {
  ArrowDown,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  CircleHelp,
  Compass,
  Eye,
  History,
  Moon,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sun,
  Trash2,
} from "lucide-react";
import { ConfirmSheet } from "./confirm-sheet";
import { CouncilExportShareDialog } from "./CouncilExportShareDialog";
import { CouncilGuideDialog } from "./CouncilGuideDialog";
import { CouncilMaterialsBar } from "./CouncilMaterialsBar";
import { CouncilRichText } from "./CouncilRichText";
import {
  CouncilFloatingStageModal,
  CouncilFloatingStageTrigger,
  CouncilRoundtableStage,
} from "./CouncilRoundtableStage";
import { CouncilSeatPickerDialog } from "./CouncilSeatPickerDialog";
import {
  CouncilFollowupBar,
  CouncilHumanTurnBar,
  CouncilPreferencesPanel,
  CouncilSessionMetaStrip,
} from "./CouncilSessionExtras";
import { CouncilSummaryCard } from "./CouncilSummaryCard";
import { CouncilTurnCard } from "./CouncilTurnCard";
import {
  COUNCIL_BETROTHAL_SAMPLE,
  COUNCIL_DEMO_SAMPLE,
  COUNCIL_DEMO_SAMPLES,
  COUNCIL_QUICK_STARTERS,
  type CouncilDemoSampleKey,
  type CouncilQuickStarter,
} from "./council-demo-sample";
import { PersonaDistillDialog } from "./PersonaDistillDialog";
import {
  appendMentionDraft,
  applySquadPreset,
  buildDefaultSeats,
  canResumeSession,
  DEFAULT_DISCUSSION_MODE,
  DEFAULT_PERSONA_DISCLAIMER,
  DEFAULT_PARTICIPATION_MODE,
  DEFAULT_REASONING_DEPTH,
  DEFAULT_STANCE_VIBE,
  DISCUSSION_MODE_OPTIONS,
  formatLatency,
  getDiscussionModeLabel,
  getReasoningDepthLabel,
  getSessionStatusMeta,
  getSummarySectionLabels,
  groupMessagesByRound,
  hasSimulatedPersona,
  isSessionActive,
  normalizeDiscussionMode,
  normalizeReasoningDepth,
  PARTICIPATION_MODE_OPTIONS,
  REASONING_DEPTH_OPTIONS,
  reorderSeats,
  resolveActiveSessionCount,
  resolveActiveSessions,
  roundHeading,
  sanitizeSummaryForDisplay,
  STANCE_VIBE_OPTIONS,
  swapSeats,
  syncSeatsWithRoutes,
  togglePresetSeat,
  validateDraftInput,
  type CouncilConfig,
  type CouncilDiscussionMode,
  type CouncilMaterialItem,
  type CouncilParticipationMode,
  type CouncilPreset,
  type CouncilReadingMode,
  type CouncilReasoningDepth,
  type CouncilSessionDetail,
  type CouncilSessionSummary,
  type CouncilShareInfo,
  type CouncilStanceVibe,
  type DraftSeat,
} from "./ai-council-model";
import { getJson, postJson } from "./api";

function newClientRequestId(): string {
  const raw =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "")
      : `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 14)}`;
  return `creq-${raw.slice(0, 20)}`;
}

function formatShortTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  const hh = String(dt.getHours()).padStart(2, "0");
  const mi = String(dt.getMinutes()).padStart(2, "0");
  return `${mm}-${dd} ${hh}:${mi}`;
}

function readHashDemoKey(): CouncilDemoSampleKey | null {
  const raw = window.location.hash.replace(/^#/, "");
  if (raw === "demo" || raw === "demo=betrothal") return "betrothal";
  if (raw === "demo=anxiety") return "anxiety";
  return null;
}

function readHashSessionId(): string {
  const raw = window.location.hash.replace(/^#/, "");
  const match = /^s=(council-[0-9a-f]{32})$/.exec(raw);
  return match ? match[1] : "";
}

function writeHashSessionId(id: string): void {
  const nextHash = id ? `#s=${id}` : "";
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, "", nextHash || window.location.pathname + window.location.search);
  }
}

export type RoundtableAppProps = {
  theme: "light" | "dark";
  onToggleTheme: () => void;
};

export function RoundtableApp({ theme, onToggleTheme }: RoundtableAppProps) {
  const [selectedId, setSelectedIdState] = useState<string>(() => readHashSessionId());
  const setSelectedId = useCallback((id: string) => {
    setSelectedIdState(id);
    writeHashSessionId(id);
  }, []);

  const [config, setConfig] = useState<CouncilConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [configError, setConfigError] = useState("");

  const [history, setHistory] = useState<CouncilSessionSummary[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const [session, setSession] = useState<CouncilSessionDetail | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionError, setSessionError] = useState("");

  const [topic, setTopic] = useState("");
  const [context, setContext] = useState("");
  const [contextOpen, setContextOpen] = useState(false);
  const [stageCollapsed, setStageCollapsed] = useState(false);
  const [seatPickerOpen, setSeatPickerOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [maxRounds, setMaxRounds] = useState(2);
  const [reasoningDepth, setReasoningDepth] = useState<CouncilReasoningDepth>(DEFAULT_REASONING_DEPTH);
  const [discussionMode, setDiscussionMode] = useState<CouncilDiscussionMode>(DEFAULT_DISCUSSION_MODE);
  const [participationMode, setParticipationMode] = useState<CouncilParticipationMode>(DEFAULT_PARTICIPATION_MODE);
  const [stanceVibe, setStanceVibe] = useState<CouncilStanceVibe>(DEFAULT_STANCE_VIBE);
  const [focusTags, setFocusTags] = useState<string[]>([]);
  const [webSearch, setWebSearch] = useState(false);
  const [materials, setMaterials] = useState<CouncilMaterialItem[]>([]);
  const [openingEnabled, setOpeningEnabled] = useState(true);
  const [customPersonas, setCustomPersonas] = useState<CouncilPreset[]>([]);
  const [seats, setSeats] = useState<DraftSeat[]>([]);
  const [moderatorRouteId, setModeratorRouteId] = useState("");

  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({});
  const [readingMode, setReadingMode] = useState<CouncilReadingMode>("compact");
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>({});
  const [viewingDemo, setViewingDemo] = useState(() => readHashDemoKey() !== null);
  const [demoSampleKey, setDemoSampleKey] = useState<CouncilDemoSampleKey>(() => readHashDemoKey() ?? "betrothal");
  const [demoSummary, setDemoSummary] = useState(false);
  const [demoDraft, setDemoDraft] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const [distillOpen, setDistillOpen] = useState(false);
  const [exportShareOpen, setExportShareOpen] = useState(false);
  const [floatingStageOpen, setFloatingStageOpen] = useState(false);
  const [deletePersonaTarget, setDeletePersonaTarget] = useState<CouncilPreset | null>(null);

  const [humanTurnText, setHumanTurnText] = useState("");
  const [humanTurnReplyTo, setHumanTurnReplyTo] = useState("");
  const [humanTurnMaterials, setHumanTurnMaterials] = useState<CouncilMaterialItem[]>([]);
  const [humanTurnBusy, setHumanTurnBusy] = useState(false);

  const [followupText, setFollowupText] = useState("");
  const [followupReplyTo, setFollowupReplyTo] = useState("");
  const [followupWebSearch, setFollowupWebSearch] = useState(false);
  const [followupMaterials, setFollowupMaterials] = useState<CouncilMaterialItem[]>([]);
  const [followupBusy, setFollowupBusy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [pausing, setPausing] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [actionError, setActionError] = useState("");
  const [retryingMessageIds, setRetryingMessageIds] = useState<Record<string, boolean>>({});
  const [retryErrors, setRetryErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; topic: string } | null>(null);

  const seatsInitializedRef = useRef(false);
  const summaryRef = useRef<HTMLElement | null>(null);

  const loadConfig = useCallback(async (fresh = false, silent = false) => {
    if (!silent) {
      setConfigLoading(true);
      setConfigError("");
    }
    try {
      const data = await getJson<CouncilConfig>(fresh ? "config?fresh=1" : "config");
      setConfig(data);
      setCustomPersonas(data.custom_personas ?? data.presets.filter((item) => item.group === "custom"));
      setMaxRounds((prev) => Math.min(data.limits.max_rounds, Math.max(data.limits.min_rounds, prev)));
      setSeats((prev) => {
        if (!seatsInitializedRef.current && prev.length === 0) {
          seatsInitializedRef.current = true;
          return buildDefaultSeats(data.presets, data.routes, data.seat_routes);
        }
        return syncSeatsWithRoutes(prev, data.routes, data.seat_routes);
      });
      setModeratorRouteId((prev) => {
        if (prev && data.routes.some((r) => r.id === prev)) return prev;
        return data.default_moderator_route_id || data.routes[0]?.id || "";
      });
    } catch (err) {
      if (!silent) setConfigError(err instanceof Error ? err.message : "读取讨论室配置失败");
    } finally {
      if (!silent) setConfigLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async (silent = false) => {
    if (!silent) setHistoryLoading(true);
    try {
      const data = await getJson<{ items: CouncilSessionSummary[] }>("sessions");
      setHistory(Array.isArray(data.items) ? data.items : []);
    } catch {
      /* Config error banner handles backend unavailability. */
    } finally {
      if (!silent) setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConfig(false);
    void loadHistory();
  }, [loadConfig, loadHistory]);

  useEffect(() => {
    setExpandedReasoning({});
    setExpandedTurns({});
    setHumanTurnText("");
    setHumanTurnReplyTo("");
    setHumanTurnMaterials([]);
    setFollowupText("");
    setFollowupReplyTo("");
    setFollowupMaterials([]);
    setFollowupWebSearch(false);
    setFloatingStageOpen(false);
    setRetryingMessageIds({});
    setRetryErrors({});
    if (!selectedId) {
      setSession(null);
      setSessionError("");
      setActionError("");
      setSessionLoading(false);
      return;
    }
    setViewingDemo(false);
    setSession((current) => current?.id === selectedId ? current : null);
    setSessionLoading(true);
    setActionError("");
    const abort = new AbortController();
    getJson<CouncilSessionDetail>(`sessions/${encodeURIComponent(selectedId)}`, abort.signal)
      .then(setSession)
      .catch((err) => {
        if (!abort.signal.aborted) setSessionError(err instanceof Error ? err.message : "读取讨论记录失败");
      })
      .finally(() => {
        if (!abort.signal.aborted) setSessionLoading(false);
      });
    return () => abort.abort();
  }, [selectedId]);

  const activeSession = isSessionActive(session?.status);
  const activeSessions = useMemo(() => resolveActiveSessions(config), [config]);
  const activeSessionCount = useMemo(() => resolveActiveSessionCount(config), [config]);
  const hasAnyBackgroundActive =
    activeSessionCount > 0 || activeSessions.length > 0 || history.some((item) => isSessionActive(item.status));

  useEffect(() => {
    if (!hasAnyBackgroundActive) return;
    let alive = true;
    const pollGlobal = async () => {
      if (!alive || document.visibilityState !== "visible") return;
      await Promise.all([loadConfig(true, true), loadHistory(true)]);
    };
    const timer = window.setInterval(() => {
      void pollGlobal();
    }, 2000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void pollGlobal();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [hasAnyBackgroundActive, loadConfig, loadHistory]);

  useEffect(() => {
    if (!selectedId || !activeSession) return;
    const path = `sessions/${encodeURIComponent(selectedId)}`;
    const abort = new AbortController();
    let polling = false;
    const apply = (next: CouncilSessionDetail) => {
      if (abort.signal.aborted) return;
      setSession((current) => {
        if (current?.id !== next.id || current.updated_at > next.updated_at) return current;
        return next;
      });
      if (!isSessionActive(next.status)) {
        void loadHistory(true);
        void loadConfig(false, true);
      }
    };
    const events = new EventSource(`/api/${path}/events`);
    events.addEventListener("update", (event: MessageEvent<string>) => apply(JSON.parse(event.data)));
    const poll = async () => {
      if (polling || events.readyState === EventSource.OPEN || document.visibilityState !== "visible") return;
      polling = true;
      try {
        apply(await getJson<CouncilSessionDetail>(path, abort.signal));
      } catch {
        // The stream and polling both recover after temporary network loss.
      } finally {
        polling = false;
      }
    };
    const timer = window.setInterval(() => void poll(), 1500);
    return () => {
      abort.abort();
      events.close();
      window.clearInterval(timer);
    };
  }, [selectedId, activeSession, loadHistory, loadConfig]);

  const routes = config?.routes ?? [];
  const presets = useMemo(() => config?.presets.filter((item) => item.group !== "custom") ?? [], [config?.presets]);
  const allPresets = useMemo(() => [...presets, ...customPersonas], [presets, customPersonas]);
  const squads = useMemo(() => config?.squads ?? [], [config?.squads]);
  const modeOptions = useMemo(
    () => (config?.discussion_modes && config.discussion_modes.length === 4 ? config.discussion_modes : DISCUSSION_MODE_OPTIONS),
    [config?.discussion_modes],
  );
  const modeIndex = Math.max(
    0,
    modeOptions.findIndex((item) => item.id === discussionMode),
  );
  const limits = config?.limits ?? {
    min_participants: 2,
    max_participants: 6,
    min_rounds: 1,
    max_rounds: 4,
    default_rounds: 2,
    max_topic_chars: 1500,
    max_context_chars: 4000,
    max_user_turn_chars: 4000,
    max_followup_question_chars: 1500,
    max_focus_tags: 3,
    max_prompt_chars: 1800,
    max_speaker_tokens: 8192,
    max_active_sessions: 2,
    per_call_timeout_seconds: 150,
  };
  const depthOptions = useMemo(
    () => (config?.reasoning_depths && config.reasoning_depths.length === 3 ? config.reasoning_depths : REASONING_DEPTH_OPTIONS),
    [config?.reasoning_depths],
  );
  const ready = (config?.routes.length ?? 0) > 0;
  const maxConcurrentLimit = limits.max_active_sessions;
  const atConcurrencyCap = activeSessionCount >= maxConcurrentLimit;
  const searchReady = Boolean(config?.capabilities?.web_search);
  const visionReady = Boolean(config?.capabilities?.vision);
  const searchDisabledReason = searchReady ? "" : "联网检索未配置，请参阅 README 配置检索服务。";
  const disclaimerText = config?.disclaimer || DEFAULT_PERSONA_DISCLAIMER;

  const extractMaterial = useCallback(
    (payload: Record<string, unknown>) =>
      postJson<{ material: CouncilMaterialItem }>("materials/extract", payload),
    [],
  );

  const toggleReasoning = useCallback((key: string) => {
    setExpandedReasoning((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);
  const toggleTurnExpanded = useCallback((msgId: string) => {
    setExpandedTurns((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  }, []);
  const handleReadingModeChange = useCallback((mode: CouncilReadingMode) => {
    setReadingMode(mode);
    setExpandedTurns({});
  }, []);

  const validationError = useMemo(
    () =>
      validateDraftInput({
        topic,
        context,
        maxRounds,
        seats,
        limits,
        ready: ready,
      }),
    [topic, context, maxRounds, seats, limits, ready],
  );

  const handleStartDiscussion = async () => {
    if (submitting) return;
    if (validationError) {
      setSubmitError(validationError);
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const created = await postJson<CouncilSessionDetail>("sessions", {
        client_request_id: newClientRequestId(),
        topic: topic.trim(),
        context: context.trim(),
        max_rounds: maxRounds,
        reasoning_depth: reasoningDepth,
        discussion_mode: discussionMode,
        participation_mode: participationMode,
        stance_vibe: stanceVibe,
        focus_tags: focusTags,
        web_search: webSearch,
        materials,
        opening_enabled: openingEnabled,
        moderator_route_id: moderatorRouteId || undefined,
        participants: seats.map((s) => ({
          ...(s.preset_id ? { preset_id: s.preset_id } : {}),
          name: s.name.trim(),
          lens: s.lens.trim() || "自定义",
          prompt: s.prompt.trim(),
          route_id: s.route_id || undefined,
        })),
      });
      setTopic("");
      setContext("");
      setContextOpen(false);
      setMaterials([]);
      setPrefsOpen(false);
      setSession(created);
      setSelectedId(created.id);
      setMobileHistoryOpen(false);
      void loadHistory();
      void loadConfig(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "启动讨论失败");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePauseDiscussion = async () => {
    if (!session || pausing) return;
    setPausing(true);
    setActionError("");
    try {
      const next = await postJson<CouncilSessionDetail>(`sessions/${encodeURIComponent(session.id)}/pause`, {});
      setSession(next);
      void loadHistory();
      void loadConfig(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "暂停讨论失败，请重试");
    } finally {
      setPausing(false);
    }
  };

  const handleResumeDiscussion = async () => {
    if (!session || resuming) return;
    setResuming(true);
    setActionError("");
    try {
      const next = await postJson<CouncilSessionDetail>(`sessions/${encodeURIComponent(session.id)}/resume`, {});
      setSession(next);
      void loadHistory(true);
      void loadConfig(false, true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "继续讨论失败，请重试");
    } finally {
      setResuming(false);
    }
  };

  const handleRetryFailedMessage = async (msgId: string) => {
    if (!session || retryingMessageIds[msgId]) return;
    setRetryingMessageIds((prev) => ({ ...prev, [msgId]: true }));
    setRetryErrors((prev) => {
      if (!prev[msgId]) return prev;
      const copy = { ...prev };
      delete copy[msgId];
      return copy;
    });
    try {
      const next = await postJson<CouncilSessionDetail>(
        `sessions/${encodeURIComponent(session.id)}/messages/${encodeURIComponent(msgId)}/retry`,
        {},
      );
      setSession(next);
      const updatedMsg = next.messages.find((m) => m.id === msgId);
      if (updatedMsg && updatedMsg.status === "failed") {
        setRetryErrors((prev) => ({
          ...prev,
          [msgId]: updatedMsg.error_note || "重试未能生成发言，请稍后再试",
        }));
      }
      void loadHistory(true);
      void loadConfig(false, true);
    } catch (err) {
      setRetryErrors((prev) => ({
        ...prev,
        [msgId]: err instanceof Error ? err.message : "重试发言失败",
      }));
    } finally {
      setRetryingMessageIds((prev) => {
        const copy = { ...prev };
        delete copy[msgId];
        return copy;
      });
    }
  };

  const handleHumanTurnAction = async (action: "speak" | "skip") => {
    if (!session || humanTurnBusy) return;
    if (action === "speak" && !humanTurnText.trim()) return;
    setHumanTurnBusy(true);
    setActionError("");
    try {
      const next = await postJson<CouncilSessionDetail>(
        `sessions/${encodeURIComponent(session.id)}/user-turn`,
        action === "speak"
          ? {
              action: "speak",
              content: humanTurnText.trim(),
              reply_to_speaker_name: humanTurnReplyTo || undefined,
              materials: humanTurnMaterials,
            }
          : { action: "skip" },
      );
      setHumanTurnText("");
      setHumanTurnReplyTo("");
      setHumanTurnMaterials([]);
      setSession(next);
      void loadHistory();
      void loadConfig(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "发送发言失败");
    } finally {
      setHumanTurnBusy(false);
    }
  };

  const handleFinishRoundtable = async () => {
    if (!session || humanTurnBusy) return;
    setHumanTurnBusy(true);
    setActionError("");
    try {
      const next = await postJson<CouncilSessionDetail>(
        `sessions/${encodeURIComponent(session.id)}/finish`,
        {},
      );
      setSession(next);
      void loadHistory();
      void loadConfig(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "触发总结失败");
    } finally {
      setHumanTurnBusy(false);
    }
  };

  const handleSubmitFollowup = async () => {
    if (!session || followupBusy || !followupText.trim()) return;
    setFollowupBusy(true);
    setActionError("");
    try {
      const next = await postJson<CouncilSessionDetail>(
        `sessions/${encodeURIComponent(session.id)}/followup`,
        {
          question: followupText.trim(),
          reply_to_speaker_name: followupReplyTo || undefined,
          web_search: followupWebSearch,
          materials: followupMaterials,
        },
      );
      setFollowupText("");
      setFollowupReplyTo("");
      setFollowupMaterials([]);
      setFollowupWebSearch(false);
      setSession(next);
      void loadHistory();
      void loadConfig(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "追问失败，请重试");
    } finally {
      setFollowupBusy(false);
    }
  };

  const handleCreateSessionShare = async (sessionId: string): Promise<CouncilShareInfo> => {
    const res = await postJson<{ share: CouncilShareInfo }>(
      `sessions/${encodeURIComponent(sessionId)}/share`,
      {},
    );
    setSession((prev) => (prev && prev.id === sessionId ? { ...prev, active_share: res.share } : prev));
    return res.share;
  };

  const handleRevokeSessionShare = async (sessionId: string): Promise<void> => {
    await postJson(`sessions/${encodeURIComponent(sessionId)}/share/revoke`, {});
    setSession((prev) => (prev && prev.id === sessionId ? { ...prev, active_share: null } : prev));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const oldIdx = history.findIndex((item) => item.id === targetId);
    const remaining = history.filter((item) => item.id !== targetId);
    await postJson<{ deleted: boolean }>(`sessions/${encodeURIComponent(targetId)}/delete`, {});
    setDeleteTarget(null);
    setHistory(remaining);
    if (selectedId === targetId) {
      const nextItem = oldIdx >= 0 && remaining.length > 0 ? remaining[Math.min(oldIdx, remaining.length - 1)] : null;
      if (nextItem) setSelectedId(nextItem.id);
      else {
        setSession(null);
        setSelectedId("");
      }
    }
    void loadHistory();
  };

  const handleDistillSaved = (persona: CouncilPreset) => {
    setCustomPersonas((prev) => [persona, ...prev.filter((p) => p.id !== persona.id)]);
    setSeats((prev) => {
      if (prev.some((s) => s.preset_id === persona.id) || prev.length >= limits.max_participants) {
        return prev;
      }
      return togglePresetSeat(prev, persona, routes, limits.max_participants, config?.seat_routes);
    });
    if (submitError) setSubmitError("");
    void loadConfig(false);
  };

  const handleDeletePersonaConfirm = async () => {
    if (!deletePersonaTarget) return;
    const targetId = deletePersonaTarget.id;
    await postJson<{ deleted: boolean }>("personas/delete", { id: targetId });
    setDeletePersonaTarget(null);
    setCustomPersonas((prev) => prev.filter((p) => p.id !== targetId));
    setSeats((prev) => prev.filter((s) => s.preset_id !== targetId));
  };

  const handleApplyQuickStarter = (starter: CouncilQuickStarter) => {
    setTopic(starter.topic);
    setContext(starter.context);
    setContextOpen(Boolean(starter.context));
    setDiscussionMode(starter.mode);
    setMaxRounds(Math.min(limits.max_rounds, Math.max(limits.min_rounds, starter.rounds)));
    if (allPresets.length > 0) {
      const nextSeats = applySquadPreset(
        { id: starter.id, label: starter.modeLabel, preset_ids: starter.presetIds },
        allPresets,
        routes,
        limits.max_participants,
        config?.seat_routes,
      );
      if (nextSeats.length >= limits.min_participants) setSeats(nextSeats);
    }
    if (submitError) setSubmitError("");
  };

  const handleOpenDemoSample = (key: CouncilDemoSampleKey = demoSampleKey) => {
    setViewingDemo(true);
    setDemoSampleKey(key);
    setDemoSummary(false);
    setStageCollapsed(false);
    setSelectedId("");
    window.history.replaceState(null, "", key === "anxiety" ? "#demo=anxiety" : "#demo");
    window.scrollTo(0, 0);
    setExpandedTurns({});
    setExpandedReasoning({});
    setDemoDraft("");
    setFloatingStageOpen(false);
    setMobileHistoryOpen(false);
  };

  const handleReuseTopic = (item: CouncilSessionDetail) => {
    setViewingDemo(false);
    writeHashSessionId("");
    setTopic(item.topic);
    setContext(item.context || "");
    setContextOpen(Boolean(item.context));
    setMaxRounds(Math.min(limits.max_rounds, Math.max(limits.min_rounds, item.max_rounds)));
    setReasoningDepth(normalizeReasoningDepth(item.reasoning_depth));
    setDiscussionMode(normalizeDiscussionMode(item.discussion_mode));
    setParticipationMode(item.participation_mode === "roundtable" ? "roundtable" : "observer");
    setStanceVibe(
      item.stance_vibe === "challenge" || item.stance_vibe === "inspire" ? item.stance_vibe : "balanced",
    );
    setFocusTags(Array.isArray(item.focus_tags) ? item.focus_tags.slice(0, 3) : []);
    setOpeningEnabled(item.opening_enabled !== false);
    if (item.participants.length >= limits.min_participants) {
      const byPresetId = new Map(allPresets.map((preset) => [preset.id, preset]));
      setSeats(
        syncSeatsWithRoutes(
          item.participants.slice(0, limits.max_participants).map((p, idx) => {
            const matchedPreset = p.preset_id ? byPresetId.get(p.preset_id) : undefined;
            return {
              key: matchedPreset ? `preset:${matchedPreset.id}` : p.preset_id ? `preset:${p.preset_id}` : `reuse:${idx}:${p.name}`,
              preset_id: matchedPreset ? matchedPreset.id : p.preset_id,
              name: matchedPreset ? matchedPreset.name : p.name,
              lens: matchedPreset ? matchedPreset.lens : p.lens,
              group: matchedPreset ? matchedPreset.group : p.group,
              prompt: matchedPreset ? matchedPreset.prompt : p.prompt,
              route_id: p.route_id,
            };
          }),
          routes,
          config?.seat_routes,
        ),
      );
    }
    setSelectedId("");
  };

  const handleComposerKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void handleStartDiscussion();
    }
  };

  const focusMessageById = useCallback((msgId: string) => {
    const el = document.getElementById(`turn-${msgId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("is-bubble-focus");
    window.setTimeout(() => el.classList.remove("is-bubble-focus"), 1800);
  }, []);

  const focusHumanTurnInput = useCallback(() => {
    const card = document.querySelector(".ai-council-human-turn-card");
    if (!card) return;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    const textarea = card.querySelector("textarea");
    if (textarea instanceof HTMLTextAreaElement) {
      window.setTimeout(() => textarea.focus(), 220);
    }
  }, []);

  const isDemoView = !selectedId && viewingDemo;
  const activeDemoDetail =
    demoSampleKey === "anxiety" ? COUNCIL_DEMO_SAMPLE : COUNCIL_BETROTHAL_SAMPLE;
  const activeDetail = isDemoView ? activeDemoDetail : session;

  useEffect(() => {
    if (!activeDetail) setFloatingStageOpen(false);
  }, [activeDetail]);

  const handleReplyToSpeaker = useCallback(
    (speakerName: string) => {
      if (!activeDetail) return;
      if (isDemoView) {
        setDemoSummary(false);
        setFloatingStageOpen(false);
        setDemoDraft((draft) => appendMentionDraft(draft, speakerName));
        window.requestAnimationFrame(() => document.getElementById("demo-reply")?.focus());
        return;
      }
      const status = activeDetail.status;
      if (status !== "waiting_user" && status !== "completed") return;
      if (status === "waiting_user") {
        setHumanTurnReplyTo(speakerName);
        setHumanTurnText((prev) => appendMentionDraft(prev, speakerName));
      } else {
        setFollowupReplyTo(speakerName);
        setFollowupText((prev) => appendMentionDraft(prev, speakerName));
      }
      const cardSelector =
        status === "waiting_user" ? ".ai-council-human-turn-card" : ".ai-council-followup-card";
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const textarea = document.querySelector(`${cardSelector} textarea`);
          if (textarea instanceof HTMLTextAreaElement) {
            const rect = textarea.getBoundingClientRect();
            if (rect.top < 64 || rect.bottom > window.innerHeight - 20) {
              textarea.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            textarea.focus({ preventScroll: true });
            const len = textarea.value.length;
            textarea.setSelectionRange(len, len);
          }
        });
      });
    },
    [activeDetail, isDemoView],
  );
  const activeDetailRunning = !isDemoView && activeSession;
  const roundGroups = useMemo(() => groupMessagesByRound(activeDetail?.messages ?? []), [activeDetail?.messages]);
  const sessionStatus = activeDetail ? getSessionStatusMeta(activeDetail.status) : null;
  const displaySummary = useMemo(() => sanitizeSummaryForDisplay(activeDetail?.summary), [activeDetail?.summary]);
  const canResume = useMemo(
    () => (!isDemoView ? canResumeSession(session ? { ...session, summary: displaySummary } : null) : false),
    [isDemoView, session, displaySummary],
  );
  const summaryLabels = useMemo(() => getSummarySectionLabels(activeDetail?.discussion_mode), [activeDetail?.discussion_mode]);
  const sessionHasSimulatedPersona = useMemo(() => (activeDetail ? hasSimulatedPersona(activeDetail.participants) : false), [activeDetail]);

  const prefsSummaryParts: string[] = [];
  if (stanceVibe !== "balanced") {
    prefsSummaryParts.push(STANCE_VIBE_OPTIONS.find((v) => v.id === stanceVibe)?.label || "");
  }
  if (focusTags.length > 0) prefsSummaryParts.push(`${focusTags.length} 聚焦`);
  prefsSummaryParts.push(`${maxRounds}轮`, getReasoningDepthLabel(reasoningDepth));
  const prefsSummaryText = prefsSummaryParts.filter(Boolean).join(" · ");

  const postDistillJson = useCallback(
    <T,>(subpath: "personas/distill" | "personas", body: Record<string, unknown>) =>
      postJson<T>(subpath, body),
    [],
  );

  return (
    <div className="app-shell" data-demo={isDemoView ? (demoSummary ? "summary" : "stage") : undefined}>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <div className="app-brand-mark" aria-hidden="true"><Compass size={20} strokeWidth={1.6} /></div>
            <h1 className="app-brand-title">AI 圆桌讨论室</h1>
          </div>
          <div className="app-header-actions">
            {!isDemoView && (
              <button type="button" className="app-demo-button" data-testid="demo-open" onClick={() => handleOpenDemoSample()}>
                <Eye size={15} aria-hidden="true" />
                <span>精选演示样片</span>
              </button>
            )}
            <button
              type="button"
              className="app-guide-btn"
              aria-label="玩法说明"
              title="玩法说明"
              onClick={() => setGuideOpen(true)}
            >
              <CircleHelp size={15} aria-hidden="true" />
              <span>玩法</span>
            </button>
            <button
              type="button"
              className="app-theme-btn"
              data-testid="theme-toggle"
              aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
              title={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
              onClick={onToggleTheme}
            >
              {theme === "dark" ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="ai-council-page">
          <div className="ai-council-mobile-bar">
            <Button
              type="button"
              variant={selectedId || isDemoView ? "soft" : "solid"}
              size="2"
              onClick={() => {
                setViewingDemo(false);
                setSelectedId("");
                setMobileHistoryOpen(false);
              }}
            >
              <Plus size={15} aria-hidden="true" />
              新讨论
            </Button>
            <Button
              type="button"
              variant="soft"
              color="gray"
              size="2"
              aria-expanded={mobileHistoryOpen}
              onClick={() => setMobileHistoryOpen((open) => !open)}
            >
              <History size={15} aria-hidden="true" />
              我的记录 ({history.length})
              {mobileHistoryOpen ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
            </Button>
          </div>

          <aside className={`ai-council-sidebar${mobileHistoryOpen ? " is-mobile-open" : ""}`} aria-label="我的讨论记录">
            <div className="ai-council-sidebar-head">
              <span className="ai-council-sidebar-title">我的记录 · {history.length}</span>
              <Button
                type="button"
                variant="soft"
                size="1"
                onClick={() => {
                  setViewingDemo(false);
                  setSelectedId("");
                  setMobileHistoryOpen(false);
                }}
              >
                <Plus size={14} aria-hidden="true" />
                新讨论
              </Button>
            </div>

            {historyLoading && history.length === 0 ? (
              <div className="ai-council-share-loading">
                <Spinner size="2" />
              </div>
            ) : history.length === 0 ? (
              <div className="ai-council-empty-note">本地尚无讨论记录</div>
            ) : (
              <div className="ai-council-history-list">
                {history.map((item) => {
                  const meta = getSessionStatusMeta(item.status);
                  const isSelected = item.id === selectedId;
                  const activeItem = isSessionActive(item.status);
                  return (
                    <div key={item.id} className={`ai-council-history-item${isSelected ? " is-selected" : ""}`}>
                      <button
                        type="button"
                        className="ai-council-history-main"
                        aria-current={isSelected ? "page" : undefined}
                        onClick={() => {
                          setSelectedId(item.id);
                          setMobileHistoryOpen(false);
                        }}
                      >
                        <span className="ai-council-history-topic">{item.topic}</span>
                        <span className="ai-council-history-meta">
                          <span className="ai-council-history-status">
                            <span className={`ai-council-dot is-${meta.color}`} aria-hidden="true" />
                            <span>
                              {activeItem
                                ? `${meta.label} · 第 ${Math.max(1, item.current_round)}/${item.max_rounds} 轮 · ${item.participant_count} 位`
                                : `${meta.label} · ${item.participant_count} 位`}
                            </span>
                          </span>
                          <time>{formatShortTime(item.created_at)}</time>
                        </span>
                      </button>
                      <button
                        type="button"
                        className="ai-council-history-del"
                        disabled={activeItem}
                        aria-label={`删除讨论「${item.topic}」`}
                        title={activeItem ? "请先暂停后再删除" : "删除记录"}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!activeItem) setDeleteTarget({ id: item.id, topic: item.topic });
                        }}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>

          <div className="ai-council-stage">
            {configError && (
              <div className="ai-council-inline-error" role="alert">
                <CircleAlert size={15} aria-hidden="true" />
                <span>{configError}</span>
              </div>
            )}

            {activeSessions.length > 0 && (
              <div className="ai-council-active-rooms-strip" role="region" aria-label="运行中会议室">
                <span className="ai-council-active-rooms-badge">
                  <span className="ai-council-dot is-iris" aria-hidden="true" />
                  <span>
                    并行中 {activeSessionCount}/{maxConcurrentLimit}
                  </span>
                </span>
                <div className="ai-council-active-rooms-list">
                  {activeSessions.map((item) => {
                    const isCurrent = item.id === selectedId && !isDemoView;
                    const roundTag = `第 ${Math.max(1, item.current_round)}/${item.max_rounds} 轮`;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`ai-council-active-room-chip${isCurrent ? " is-current" : ""}`}
                        onClick={() => {
                          setViewingDemo(false);
                          setSelectedId(item.id);
                        }}
                      >
                        <span className="ai-council-active-room-topic">{item.topic || "进行中的讨论"}</span>
                        <span className="ai-council-active-room-round">{roundTag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!selectedId && !isDemoView ? (
              <div className="ai-council-compose-minimal">
                {configLoading && !config ? (
                  <div className="ai-council-share-loading">
                    <Spinner size="2" />
                  </div>
                ) : config && !ready ? (
                  <div className="ai-council-inline-warn" role="status">
                    <CircleAlert size={15} aria-hidden="true" />
                    <span>模型待配置。将 <code>.env.example</code> 复制为 <code>.env</code>，按模板填写模型后重启服务。现在可以免费打开精选演示样片。</span>
                  </div>
                ) : null}

                {atConcurrencyCap && (
                  <div className="ai-council-inline-warn" role="status">
                    <CircleAlert size={15} aria-hidden="true" />
                    <span>
                      当前已有 {activeSessionCount} 场讨论并行运行中，已达上限（{maxConcurrentLimit} 场），请稍候或先暂停一场。
                    </span>
                  </div>
                )}

                {/* Block 1: Visual Roundtable Stage */}
                <CouncilRoundtableStage
                  mode="compose"
                  seats={seats}
                  participationMode={participationMode}
                  maxParticipants={limits.max_participants}
                  minParticipants={limits.min_participants}
                  collapsed={stageCollapsed}
                  onToggleCollapsed={() => setStageCollapsed((v) => !v)}
                  onSwapSeats={(a, b) => setSeats((prev) => swapSeats(prev, a, b))}
                  onReorderSeats={(from, to) => setSeats((prev) => reorderSeats(prev, from, to))}
                  onRemoveSeat={(key) => setSeats((prev) => prev.filter((s) => s.key !== key))}
                  onOpenAddSeat={() => setSeatPickerOpen(true)}
                              busy={submitting}
                />

                {/* Block 2: Core Topic Composer + Materials Bar */}
                <section className="ai-council-composer-box" aria-label="核心提问输入">
                  <div className="ai-council-field-head">
                    <label className="ai-council-label" htmlFor="app-council-topic">
                      抛给圆桌的问题
                    </label>
                    <div className="ai-council-field-tools">
                      <button type="button" className="ai-council-text-toggle" onClick={() => handleOpenDemoSample()}>
                        <Eye size={13} aria-hidden="true" />
                        <span>示例</span>
                      </button>
                      <button
                        type="button"
                        className="ai-council-text-toggle"
                        aria-expanded={contextOpen}
                        onClick={() => setContextOpen((o) => !o)}
                      >
                        <span>{contextOpen ? "收起背景" : context.trim() ? "编辑背景" : "补充背景"}</span>
                      </button>
                      {topic.length > 0 && (
                        <span className="ai-council-counter">
                          {topic.length}/{limits.max_topic_chars}
                        </span>
                      )}
                    </div>
                  </div>

                  <textarea
                    id="app-council-topic"
                    className="ai-council-textarea ai-council-topic-area"
                    rows={3}
                    maxLength={limits.max_topic_chars}
                    value={topic}
                    placeholder="输入你真正纠结的问题、书籍/剧情细节、方案权衡或想找茬的想法…"
                    onChange={(e) => {
                      setTopic(e.target.value);
                      if (submitError) setSubmitError("");
                    }}
                    onKeyDown={handleComposerKeyDown}
                  />

                  {contextOpen && (
                    <textarea
                      className="ai-council-textarea"
                      rows={2}
                      maxLength={limits.max_context_chars}
                      value={context}
                      placeholder="补充个人处境、现实约束或关键前提"
                      onChange={(e) => setContext(e.target.value)}
                      onKeyDown={handleComposerKeyDown}
                    />
                  )}

                  {!topic.trim() && (
                    <div className="ai-council-starter-pills" aria-label="快速填入示例话题">
                      {COUNCIL_QUICK_STARTERS.map((starter) => (
                        <button
                          key={starter.id}
                          type="button"
                          className="ai-council-starter-pill"
                          onClick={() => handleApplyQuickStarter(starter)}
                        >
                          <span className="ai-council-starter-mode">{starter.modeLabel}</span>
                          <span>{starter.shortTitle}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <CouncilMaterialsBar
                    materials={materials}
                    onChangeMaterials={setMaterials}
                    webSearch={webSearch}
                    onToggleWebSearch={setWebSearch}
                    searchReady={searchReady}
                    visionReady={visionReady}
                    searchDisabledReason={searchDisabledReason}
                    extractMaterial={extractMaterial}
                    disabled={submitting}
                  />
                </section>

                {/* Block 3: Mode + Participation + Preferences + Submit */}
                <section className="ai-council-card ai-council-block3" aria-label="模式与启动">
                  <div className="ai-council-block3-top">
                    <div
                      className="ai-council-mode-pills"
                      role="radiogroup"
                      aria-label="讨论模式"
                      style={{ "--mode-index": modeIndex } as React.CSSProperties}
                    >
                      <span className="ai-council-mode-thumb" aria-hidden="true" />
                      {modeOptions.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={discussionMode === opt.id}
                          className={`ai-council-round-btn${discussionMode === opt.id ? " is-active" : ""}`}
                          onClick={() => setDiscussionMode(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="ai-council-participation-pills" role="radiogroup" aria-label="参与方式">
                      {PARTICIPATION_MODE_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={participationMode === opt.id}
                          className={`ai-council-part-btn${participationMode === opt.id ? " is-active" : ""}`}
                          onClick={() => setParticipationMode(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className={`ai-council-prefs-trigger${prefsOpen ? " is-open" : ""}`}
                      aria-expanded={prefsOpen}
                      onClick={() => setPrefsOpen((v) => !v)}
                    >
                      <SlidersHorizontal size={14} aria-hidden="true" />
                      <span>偏好设置</span>
                      <span className="ai-council-prefs-summary">{prefsSummaryText}</span>
                    </button>
                  </div>

                  <CouncilPreferencesPanel
                    open={prefsOpen}
                    stanceVibe={stanceVibe}
                    onChangeStanceVibe={setStanceVibe}
                    focusTags={focusTags}
                    onChangeFocusTags={setFocusTags}
                    focusSuggestions={config?.focus_tag_suggestions}
                    maxFocusTags={limits.max_focus_tags ?? 3}
                    maxRounds={maxRounds}
                    onChangeMaxRounds={setMaxRounds}
                    minRoundsLimit={limits.min_rounds}
                    maxRoundsLimit={limits.max_rounds}
                    reasoningDepth={reasoningDepth}
                    onChangeReasoningDepth={setReasoningDepth}
                    depthOptions={depthOptions}
                    openingEnabled={openingEnabled}
                    onChangeOpeningEnabled={setOpeningEnabled}
                    onOpenModels={() => setSeatPickerOpen(true)}
                  />

                  <div className="ai-council-footer-bar">
                    {ready ? (
                      <span className="ai-council-route-foot">
                        <span className="ai-council-dot is-green" aria-hidden="true" />
                        <span>模型已配置</span>
                        <button
                          type="button"
                          className="ai-council-icon-btn"
                          title="刷新状态"
                          aria-label="刷新状态"
                          onClick={() => void loadConfig(true)}
                        >
                          <RefreshCw size={14} />
                        </button>
                      </span>
                    ) : (
                      <span />
                    )}

                    <div className="ai-council-submit-wrap">
                      <Button
                        type="button"
                        size="3"
                        disabled={submitting || !ready || atConcurrencyCap}
                        title={
                          atConcurrencyCap
                            ? `当前已有 ${activeSessionCount} 场讨论并行运行中，已达上限`
                            : "开始讨论（Ctrl/⌘ + Enter）"
                        }
                        onClick={() => void handleStartDiscussion()}
                      >
                        {submitting ? <Spinner size="1" /> : <Play size={15} aria-hidden="true" />}
                        {submitting ? "正在启动" : "开始讨论"}
                      </Button>
                    </div>
                  </div>

                  {submitError && (
                    <div className="ai-council-inline-error" role="alert">
                      <CircleAlert size={15} aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}
                </section>
              </div>
            ) : !isDemoView && sessionLoading && !session ? (
              <div className="ai-council-share-loading">
                <Spinner size="2" />
              </div>
            ) : !isDemoView && sessionError && !session ? (
              <div className="ai-council-inline-error" role="alert">
                <CircleAlert size={15} aria-hidden="true" />
                <span>{sessionError}</span>
              </div>
            ) : activeDetail && sessionStatus ? (
              <>
                {isDemoView && (
                  <div className="ai-council-demo-banner">
                    <span className="ai-council-demo-banner-copy">
                      <Eye size={15} aria-hidden="true" />
                      <strong>精选演示样片</strong>
                      <span className="app-demo-label">免 Key 可玩</span>
                    </span>
                    <div className="ai-council-demo-banner-actions" role="group" aria-label="切换样片话题">
                      {COUNCIL_DEMO_SAMPLES.map((sample) => (
                        <Button
                          key={sample.key}
                          type="button"
                          size="2"
                          variant={demoSampleKey === sample.key ? "solid" : "soft"}
                          color={demoSampleKey === sample.key ? "iris" : "gray"}
                          aria-pressed={demoSampleKey === sample.key}
                          data-testid={`demo-topic-${sample.key}`}
                          onClick={() => handleOpenDemoSample(sample.key)}
                        >
                          {sample.shortLabel}
                        </Button>
                      ))}
                      <Button type="button" size="2" variant={demoSummary ? "solid" : "soft"} aria-pressed={demoSummary}
                        data-testid="demo-summary" onClick={() => setDemoSummary((v) => !v)}>
                        {demoSummary ? "返回圆桌" : "只看总结"}
                      </Button>
                      <Button type="button" size="2" variant="ghost" color="gray" onClick={() => { setViewingDemo(false); writeHashSessionId(""); }}>
                        <ArrowLeft size={13} aria-hidden="true" />
                        退出
                      </Button>
                    </div>
                  </div>
                )}

                <section className="ai-council-card ai-council-session-head" aria-label={isDemoView ? "精选示例讨论" : "当前讨论"}>
                  <div className="ai-council-session-top">
                    <div className="ai-council-session-title-wrap">
                      <h2 className="ai-council-session-topic">{activeDetail.topic}</h2>
                      <div className="ai-council-session-meta">
                        {!isDemoView && <Badge color={sessionStatus.color}>{sessionStatus.label}</Badge>}
                        <span>
                          {getDiscussionModeLabel(activeDetail.discussion_mode)}
                          {activeDetail.participation_mode === "roundtable" ? " · 圆桌共聊" : ""} ·{" "}
                          {activeDetail.current_speaker_id === "opening" && activeDetail.current_round === 0
                            ? "主持人开场"
                            : `第 ${Math.max(1, activeDetail.current_round)}/${activeDetail.max_rounds} 轮`}{" "}
                          · {getReasoningDepthLabel(activeDetail.reasoning_depth)}
                        </span>
                        <span>{activeDetail.messages.length} 条发言</span>
                        {!isDemoView && <time>{formatShortTime(activeDetail.created_at)}</time>}
                      </div>
                    </div>

                    <div className="ai-council-session-actions">
                      {activeDetailRunning ? (
                        <Button
                          type="button"
                          color="amber"
                          variant="soft"
                          size="2"
                          disabled={pausing || activeDetail.status === "pausing" || activeDetail.status === "stopping"}
                          onClick={() => void handlePauseDiscussion()}
                        >
                          {pausing || activeDetail.status === "pausing" ? <Spinner size="1" /> : <Pause size={14} aria-hidden="true" />}
                          {activeDetail.status === "pausing" ? "暂停中" : "暂停"}
                        </Button>
                      ) : (
                        <>
                          {canResume && (
                            <Button
                              type="button"
                              variant="solid"
                              size="2"
                              disabled={resuming || atConcurrencyCap}
                              onClick={() => void handleResumeDiscussion()}
                            >
                              {resuming ? <Spinner size="1" /> : <Play size={14} aria-hidden="true" />}
                              {resuming ? "正在继续" : "继续讨论"}
                            </Button>
                          )}
                          {!isDemoView && displaySummary?.status === "succeeded" && (
                            <Button
                              type="button"
                              variant="soft"
                              color="gray"
                              size="2"
                              onClick={() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                            >
                              <ArrowDown size={14} aria-hidden="true" />
                              直达总结
                            </Button>
                          )}
                          {(activeDetail.status === "completed" || activeDetail.messages.some((m) => m.status === "succeeded")) && (
                            <Button type="button" variant="soft" size="2" onClick={() => setExportShareOpen(true)}>
                              <Share2 size={14} aria-hidden="true" />
                              {isDemoView ? "复制导出" : "分享导出"}
                            </Button>
                          )}
                          {!isDemoView && (
                            <>
                              <Button type="button" variant="soft" color="gray" size="2" onClick={() => handleReuseTopic(activeDetail)}>
                                <RotateCcw size={14} aria-hidden="true" />
                                再开一场
                              </Button>
                              <Button
                                type="button"
                                variant="soft"
                                color="red"
                                size="2"
                                onClick={() => setDeleteTarget({ id: activeDetail.id, topic: activeDetail.topic })}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                                删除
                              </Button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {activeDetail.context && <div className="ai-council-session-context">{activeDetail.context}</div>}

                  <CouncilSessionMetaStrip detail={activeDetail} />



                  {!isDemoView && sessionHasSimulatedPersona && <p className="ai-council-disclaimer">{disclaimerText}</p>}

                  {canResume ? (
                    <div className="ai-council-resume-bar" role="status">
                      <div className="ai-council-resume-copy">
                        <span className={`ai-council-dot is-${sessionStatus.color}`} aria-hidden="true" />
                        <span>
                          {sessionStatus.label} · 进度 {Math.max(1, activeDetail.current_round)}/{activeDetail.max_rounds} 轮
                          {activeDetail.current_speaker_name && activeDetail.current_speaker_id !== "moderator"
                            ? `（下一位：${activeDetail.current_speaker_name}）`
                            : ""}
                        </span>
                      </div>
                      <Button
                        type="button"
                        size="2"
                        variant="solid"
                        disabled={resuming || atConcurrencyCap}
                        onClick={() => void handleResumeDiscussion()}
                      >
                        {resuming ? <Spinner size="1" /> : <Play size={13} aria-hidden="true" />}
                        继续讨论
                      </Button>
                    </div>
                  ) : !isDemoView && activeDetail.error_note ? (
                    <div className={`ai-council-inline-${activeDetail.status === "failed" ? "error" : "warn"}`} role="status">
                      <CircleAlert size={15} aria-hidden="true" />
                      <span>{activeDetail.error_note}</span>
                    </div>
                  ) : null}
                  {!isDemoView && actionError && (
                    <div className="ai-council-inline-error" role="alert">
                      <CircleAlert size={15} aria-hidden="true" />
                      <span>{actionError}</span>
                    </div>
                  )}
                </section>

                {isDemoView && demoSummary && displaySummary ? (
                  <CouncilSummaryCard
                    summary={displaySummary}
                    labels={summaryLabels}
                    discussionMode={activeDetail.discussion_mode}
                    reasoningOpen={Boolean(expandedReasoning.summary)}
                    onToggleReasoning={() => toggleReasoning("summary")}
                    cardRef={summaryRef}
                  />
                ) : (
                <CouncilRoundtableStage
                  mode="session"
                  session={activeDetail}
                  collapsed={stageCollapsed}
                  onToggleCollapsed={() => setStageCollapsed((v) => !v)}
                  onFocusMessage={focusMessageById}
                  onFocusHumanTurn={!isDemoView && activeDetail.status === "waiting_user" ? focusHumanTurnInput : undefined}
                  onQuickReply={
                    (activeDetail.status === "waiting_user" || activeDetail.status === "completed")
                      ? handleReplyToSpeaker
                      : undefined
                  }
                          />
                )}

                <div className="ai-council-timeline" aria-label="逐轮讨论时间线" hidden={isDemoView && demoSummary}>
                  {activeDetail.messages.length > 0 && (
                    <div className="ai-council-reading-bar">
                      <span className="ai-council-reading-label">阅读视图</span>
                      <div
                        className="ai-council-reading-toggle"
                        role="radiogroup"
                        aria-label="发言阅读视图"
                        style={{ "--reading-index": readingMode === "expanded" ? 1 : 0 } as React.CSSProperties}
                      >
                        <span className="ai-council-reading-thumb" aria-hidden="true" />
                        <button
                          type="button"
                          role="radio"
                          aria-checked={readingMode === "compact"}
                          className={`ai-council-reading-btn${readingMode === "compact" ? " is-active" : ""}`}
                          onClick={() => handleReadingModeChange("compact")}
                        >
                          精简速览
                        </button>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={readingMode === "expanded"}
                          className={`ai-council-reading-btn${readingMode === "expanded" ? " is-active" : ""}`}
                          onClick={() => handleReadingModeChange("expanded")}
                        >
                          全部展开
                        </button>
                      </div>
                    </div>
                  )}
                  {activeDetail.opening && (activeDetail.opening.text || activeDetail.opening.status === "failed") && (
                    <section className="ai-council-opening-card" aria-label="主持人开场 · 开放切口">
                      <header className="ai-council-opening-head">
                        <span className="ai-council-opening-title">
                          <span className="ai-council-opening-icon" aria-hidden="true">
                            <Compass size={15} />
                          </span>
                          主持人开场 · 开放切口
                        </span>
                        {activeDetail.opening.route && (
                          <div className="ai-council-turn-source">
                            <span className="ai-council-model-tag">{activeDetail.opening.route.model}</span>

                            {formatLatency(activeDetail.opening.latency_ms) && (
                              <span>{formatLatency(activeDetail.opening.latency_ms)}</span>
                            )}
                          </div>
                        )}
                      </header>
                      {activeDetail.opening.status === "succeeded" && activeDetail.opening.text ? (
                        <CouncilRichText text={activeDetail.opening.text} className="ai-council-opening-body" />
                      ) : (
                        <div className="ai-council-turn-error" role="status">
                          <CircleAlert size={15} aria-hidden="true" />
                          <span>{activeDetail.opening.error || "开场白未生成"}</span>
                        </div>
                      )}
                    </section>
                  )}

                  {roundGroups.map(({ roundNo, items }) => (
                    <section key={roundNo} className="ai-council-round-section" aria-label={roundHeading(roundNo, activeDetail.discussion_mode)}>
                      <div className="ai-council-round-header">{roundHeading(roundNo, activeDetail.discussion_mode)}</div>
                      {items.map((msg) => (
                        <CouncilTurnCard
                          key={msg.id}
                          cardDomId={`turn-${msg.id}`}
                          msg={msg}
                          participants={activeDetail.participants}
                          readingMode={readingMode}
                          expanded={Boolean(expandedTurns[msg.id])}
                          onToggleExpand={() => toggleTurnExpanded(msg.id)}
                          reasoningOpen={Boolean(expandedReasoning[msg.id])}
                          onToggleReasoning={() => toggleReasoning(msg.id)}
                          showReplyButton={(activeDetail.status === "waiting_user" || activeDetail.status === "completed")}
                          onReplyToSpeaker={handleReplyToSpeaker}
                          canRetryFailed={
                            !isDemoView &&
                            !activeDetailRunning &&
                            ready &&
                            msg.speaker_id !== "user" &&
                            !atConcurrencyCap
                          }
                          retrying={Boolean(retryingMessageIds[msg.id])}
                          retryError={retryErrors[msg.id] || ""}
                          onRetryFailed={() => void handleRetryFailedMessage(msg.id)}
                        />
                      ))}
                    </section>
                  ))}

                  {isDemoView && demoDraft && (
                    <section className="ai-council-card app-demo-draft">
                      <label htmlFor="demo-reply">回复草稿</label>
                      <textarea id="demo-reply" className="ai-council-textarea" rows={2} value={demoDraft}
                        onChange={(event) => setDemoDraft(event.target.value)} />
                      <small>可在样片中试写回复，内容只保留在当前页面。</small>
                    </section>
                  )}
                  {!isDemoView && activeDetail.status === "waiting_user" && (
                    <CouncilHumanTurnBar
                      detail={activeDetail}
                      text={humanTurnText}
                      onChangeText={setHumanTurnText}
                      replyTo={humanTurnReplyTo}
                      onClearReplyTo={() => setHumanTurnReplyTo("")}
                      materials={humanTurnMaterials}
                      onChangeMaterials={setHumanTurnMaterials}
                      visionReady={visionReady}
                      extractMaterial={extractMaterial}
                      maxChars={limits.max_user_turn_chars ?? 4000}
                      busy={humanTurnBusy}
                      onSpeak={() => void handleHumanTurnAction("speak")}
                      onSkip={() => void handleHumanTurnAction("skip")}
                      onFinish={() => void handleFinishRoundtable()}
                      onOpenFloatingStage={() => setFloatingStageOpen(true)}
                    />
                  )}

                  {activeDetailRunning && (
                    <div className="ai-council-progress-card" role="status" aria-live="polite">
                      <div className="ai-council-progress-copy">
                        <Spinner size="2" />
                        <span>
                          {activeDetail.status === "pausing"
                            ? "正在暂停，已完成内容已保留…"
                            : activeDetail.status === "stopping"
                              ? "正在中止当前调用，已完成发言已保留…"
                              : activeDetail.current_speaker_id === "search"
                                ? "正在联网查证公开资料…"
                                : activeDetail.current_speaker_id === "opening"
                                  ? "主持人正在铺开中立开放切口…"
                                  : activeDetail.current_speaker_id === "moderator"
                                    ? "主持人正在收敛总结核心分歧与共识…"
                                    : `第 ${Math.max(1, activeDetail.current_round)}/${activeDetail.max_rounds} 轮 · 等待 ${activeDetail.current_speaker_name || "下一席位"} 发言…`}
                        </span>
                      </div>
                      <Button
                        type="button"
                        color="amber"
                        variant="soft"
                        size="2"
                        disabled={pausing || activeDetail.status === "pausing" || activeDetail.status === "stopping"}
                        onClick={() => void handlePauseDiscussion()}
                      >
                        <Pause size={14} aria-hidden="true" />
                        {activeDetail.status === "pausing" ? "暂停中" : "暂停"}
                      </Button>
                    </div>
                  )}

                  {displaySummary && !(isDemoView && demoSummary) && (
                    <CouncilSummaryCard
                      summary={displaySummary}
                      labels={summaryLabels}
                      discussionMode={activeDetail.discussion_mode}
                      reasoningOpen={Boolean(expandedReasoning.summary)}
                      onToggleReasoning={() => toggleReasoning("summary")}
                      cardRef={summaryRef}
                                    />
                  )}

                  {!isDemoView && activeDetail.status === "completed" && (
                    <CouncilFollowupBar
                      detail={activeDetail}
                      text={followupText}
                      onChangeText={setFollowupText}
                      replyTo={followupReplyTo}
                      onClearReplyTo={() => setFollowupReplyTo("")}
                      webSearch={followupWebSearch}
                      onToggleWebSearch={setFollowupWebSearch}
                      searchReady={searchReady}
                      visionReady={visionReady}
                      searchDisabledReason={searchDisabledReason}
                      materials={followupMaterials}
                      onChangeMaterials={setFollowupMaterials}
                      extractMaterial={extractMaterial}
                      maxChars={limits.max_followup_question_chars ?? 1500}
                      maxFollowups={limits.max_followups_per_session ?? 2}
                      busy={followupBusy}
                      onSubmitFollowup={() => void handleSubmitFollowup()}
                      onOpenFloatingStage={() => setFloatingStageOpen(true)}
                    />
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </main>

      {activeDetail && sessionStatus && (
        <>
          <CouncilFloatingStageTrigger
            session={activeDetail}
            open={floatingStageOpen}
            onOpen={() => setFloatingStageOpen(true)}
                />
          <CouncilFloatingStageModal
            open={floatingStageOpen}
            onClose={() => setFloatingStageOpen(false)}
            session={activeDetail}
            onFocusMessage={focusMessageById}
            onFocusHumanTurn={!isDemoView && activeDetail.status === "waiting_user" ? focusHumanTurnInput : undefined}
            onQuickReply={
              (activeDetail.status === "waiting_user" || activeDetail.status === "completed")
                ? handleReplyToSpeaker
                : undefined
            }
                />
        </>
      )}

      <footer className="app-footer">
        <span>{DEFAULT_PERSONA_DISCLAIMER}</span>
      </footer>

      <CouncilSeatPickerDialog
        open={seatPickerOpen}
        onOpenChange={setSeatPickerOpen}
        seats={seats}
        onChangeSeats={setSeats}
        routes={routes}
        presets={presets}
        customPersonas={customPersonas}
        seatRoutes={config?.seat_routes}
        personaGroups={config?.persona_groups}
        squads={squads}
        limits={limits}
        moderatorRouteId={moderatorRouteId}
        onChangeModeratorRouteId={setModeratorRouteId}
        disclaimerText={disclaimerText}
        onOpenDistill={() => setDistillOpen(true)}
        onDeleteCustomPersona={(p) => setDeletePersonaTarget(p)}
        />

      <CouncilGuideDialog open={guideOpen} onOpenChange={setGuideOpen} onOpenDemoSample={() => handleOpenDemoSample()} />

      <PersonaDistillDialog
        open={distillOpen}
        onOpenChange={setDistillOpen}
        routes={routes}
        ready={ready}
        searchReady={searchReady}
        searchDisabledReason={searchDisabledReason}
        defaultWebSearch={false}
        postJson={postDistillJson}
        onSaved={handleDistillSaved}
      />

      {activeDetail && (
        <CouncilExportShareDialog
          open={exportShareOpen}
          onOpenChange={setExportShareOpen}
          session={activeDetail}
          onCreateShare={isDemoView ? undefined : handleCreateSessionShare}
          onRevokeShare={isDemoView ? undefined : handleRevokeSessionShare}
        />
      )}

      <ConfirmSheet
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="删除讨论记录"
        target={deleteTarget?.topic}
        impact="这场讨论、发言与总结都将被删除。"
        reversible="不可撤回"
        confirmLabel="删除记录"
        destructive
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmSheet
        open={Boolean(deletePersonaTarget)}
        onOpenChange={(open) => {
          if (!open) setDeletePersonaTarget(null);
        }}
        title="删除自定义蒸馏人物"
        target={deletePersonaTarget?.name}
        impact="将从「我的蒸馏」移除该自定义人物视角；历史讨论记录不受影响。"
        reversible="不可撤回"
        confirmLabel="删除人物"
        destructive
        onConfirm={handleDeletePersonaConfirm}
      />
    </div>
  );
}
