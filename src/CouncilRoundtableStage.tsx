import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AtSign,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Disc,
  Handshake,
  MapPin,
  MessageSquareText,
  Plus,
  Sparkles,
  Swords,
  Target,
  User,
  X,
  Zap,
} from "lucide-react";
import { CouncilInlineText, CouncilRichText } from "./CouncilRichText";
import {
  detectTurnInteractions,
  extractStageConflicts,
  extractStageConsensuses,
  formatReadTime,
  getDiscussionModeLabel,
  getSummaryModeDisplay,
  isSessionActive,
  resolveFullPreviewThesis,
  resolveMessageReadingMeta,
  type CouncilMessage,
  type CouncilParticipant,
  type CouncilParticipationMode,
  type CouncilProseBlock,
  type CouncilSessionDetail,
  type DraftSeat,
  type StageConflict,
  type StageConsensus,
} from "./ai-council-model";

export type CouncilRoundtableStageProps =
  | {
      mode: "compose";
      seats: DraftSeat[];
      participationMode: CouncilParticipationMode;
      maxParticipants: number;
      minParticipants: number;
      collapsed: boolean;
      onToggleCollapsed: () => void;
      onSwapSeats: (fromIndex: number, toIndex: number) => void;
      onReorderSeats: (fromIndex: number, toIndex: number) => void;
      onRemoveSeat: (key: string) => void;
      onOpenAddSeat: () => void;
      busy?: boolean;
    }
  | {
      mode: "session";
      session: CouncilSessionDetail;
      collapsed: boolean;
      onToggleCollapsed: () => void;
      onFocusMessage: (messageId: string) => void;
      onQuickReply?: (speakerName: string) => void;
      onFocusHumanTurn?: () => void;
      inFloatingModal?: boolean;
    };

type StageFocusState =
  | { kind: "overview" }
  | { kind: "conflict"; index: number }
  | { kind: "consensus"; index: number };

type StagePreviewState =
  | null
  | { kind: "seat"; speakerId: string; msgId?: string; fullExpanded?: boolean }
  | { kind: "conflict"; index: number }
  | { kind: "consensus"; index: number };

type SeatSlotCoord = {
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  bubblePos: "above" | "below";
  edge: "left" | "center" | "right";
};

function useIsMobileStage(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(max-width: 699px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 699px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return isMobile;
}

/**
 * Calibrated polar / elliptical seat coordinates around the center tabletop.
 * Every coordinate is the exact center of the character medallion so SVG spotlight beams
 * and Bezier clash arcs connect cleanly while 2-line bubbles never touch avatars or dial.
 */
function getSeatSlots(count: number, isMobile: boolean, isCompose: boolean): SeatSlotCoord[] {
  const n = Math.max(2, Math.min(6, count));

  if (!isMobile) {
    if (isCompose) {
      switch (n) {
        case 2:
          return [
            { x: 20, y: 50, bubblePos: "below", edge: "left" },
            { x: 80, y: 50, bubblePos: "below", edge: "right" },
          ];
        case 3:
          return [
            { x: 24, y: 24, bubblePos: "above", edge: "left" },
            { x: 76, y: 24, bubblePos: "above", edge: "right" },
            { x: 50, y: 78, bubblePos: "below", edge: "center" },
          ];
        case 4:
          return [
            { x: 24, y: 24, bubblePos: "above", edge: "left" },
            { x: 76, y: 24, bubblePos: "above", edge: "right" },
            { x: 76, y: 76, bubblePos: "below", edge: "right" },
            { x: 24, y: 76, bubblePos: "below", edge: "left" },
          ];
        case 5:
          return [
            { x: 50, y: 18, bubblePos: "above", edge: "center" },
            { x: 83, y: 40, bubblePos: "below", edge: "right" },
            { x: 71, y: 78, bubblePos: "below", edge: "right" },
            { x: 29, y: 78, bubblePos: "below", edge: "left" },
            { x: 17, y: 40, bubblePos: "below", edge: "left" },
          ];
        default:
          return [
            { x: 28, y: 20, bubblePos: "above", edge: "left" },
            { x: 72, y: 20, bubblePos: "above", edge: "right" },
            { x: 85, y: 50, bubblePos: "below", edge: "right" },
            { x: 72, y: 80, bubblePos: "below", edge: "right" },
            { x: 28, y: 80, bubblePos: "below", edge: "left" },
            { x: 15, y: 50, bubblePos: "below", edge: "left" },
          ];
      }
    }

    switch (n) {
      case 2:
        return [
          { x: 20, y: 44, bubblePos: "below", edge: "left" },
          { x: 80, y: 44, bubblePos: "below", edge: "right" },
        ];
      case 3:
        return [
          { x: 24, y: 26, bubblePos: "above", edge: "left" },
          { x: 76, y: 26, bubblePos: "above", edge: "right" },
          { x: 50, y: 72, bubblePos: "below", edge: "center" },
        ];
      case 4:
        return [
          { x: 23, y: 26, bubblePos: "above", edge: "left" },
          { x: 77, y: 26, bubblePos: "above", edge: "right" },
          { x: 77, y: 72, bubblePos: "below", edge: "right" },
          { x: 23, y: 72, bubblePos: "below", edge: "left" },
        ];
      case 5:
        return [
          { x: 50, y: 21, bubblePos: "above", edge: "center" },
          { x: 88, y: 40, bubblePos: "below", edge: "right" },
          { x: 72, y: 74, bubblePos: "below", edge: "right" },
          { x: 28, y: 74, bubblePos: "below", edge: "left" },
          { x: 12, y: 40, bubblePos: "below", edge: "left" },
        ];
      default:
        return [
          { x: 26, y: 22, bubblePos: "above", edge: "left" },
          { x: 74, y: 22, bubblePos: "above", edge: "right" },
          { x: 88.5, y: 49, bubblePos: "below", edge: "right" },
          { x: 73, y: 75, bubblePos: "below", edge: "right" },
          { x: 27, y: 75, bubblePos: "below", edge: "left" },
          { x: 11.5, y: 49, bubblePos: "below", edge: "left" },
        ];
    }
  }

  // Mobile <= 699px compact vertical oval layout (zero horizontal overflow on 393px).
  if (isCompose) {
    switch (n) {
      case 2:
        return [
          { x: 50, y: 20, bubblePos: "above", edge: "center" },
          { x: 50, y: 80, bubblePos: "below", edge: "center" },
        ];
      case 3:
        return [
          { x: 25, y: 22, bubblePos: "above", edge: "left" },
          { x: 75, y: 22, bubblePos: "above", edge: "right" },
          { x: 50, y: 80, bubblePos: "below", edge: "center" },
        ];
      case 4:
        return [
          { x: 25, y: 22, bubblePos: "above", edge: "left" },
          { x: 75, y: 22, bubblePos: "above", edge: "right" },
          { x: 75, y: 78, bubblePos: "below", edge: "right" },
          { x: 25, y: 78, bubblePos: "below", edge: "left" },
        ];
      case 5:
        return [
          { x: 50, y: 15, bubblePos: "above", edge: "center" },
          { x: 78, y: 35, bubblePos: "above", edge: "right" },
          { x: 75, y: 77, bubblePos: "below", edge: "right" },
          { x: 25, y: 77, bubblePos: "below", edge: "left" },
          { x: 22, y: 35, bubblePos: "above", edge: "left" },
        ];
      default:
        return [
          { x: 50, y: 14, bubblePos: "above", edge: "center" },
          { x: 78, y: 32, bubblePos: "above", edge: "right" },
          { x: 78, y: 68, bubblePos: "below", edge: "right" },
          { x: 50, y: 86, bubblePos: "below", edge: "center" },
          { x: 22, y: 68, bubblePos: "below", edge: "left" },
          { x: 22, y: 32, bubblePos: "above", edge: "left" },
        ];
    }
  }

  switch (n) {
    case 2:
      return [
        { x: 50, y: 22, bubblePos: "above", edge: "center" },
        { x: 50, y: 73, bubblePos: "below", edge: "center" },
      ];
    case 3:
      return [
        { x: 25, y: 20, bubblePos: "above", edge: "left" },
        { x: 75, y: 20, bubblePos: "above", edge: "right" },
        { x: 50, y: 77, bubblePos: "below", edge: "center" },
      ];
    case 4:
      return [
        { x: 24, y: 19, bubblePos: "above", edge: "left" },
        { x: 76, y: 19, bubblePos: "above", edge: "right" },
        { x: 76, y: 76, bubblePos: "below", edge: "right" },
        { x: 24, y: 76, bubblePos: "below", edge: "left" },
      ];
    case 5:
      return [
        { x: 50, y: 14, bubblePos: "above", edge: "center" },
        { x: 76, y: 37, bubblePos: "above", edge: "right" },
        { x: 75, y: 73, bubblePos: "below", edge: "right" },
        { x: 25, y: 73, bubblePos: "below", edge: "left" },
        { x: 24, y: 37, bubblePos: "above", edge: "left" },
      ];
    default:
      return [
        { x: 50, y: 13, bubblePos: "above", edge: "center" },
        { x: 76, y: 33, bubblePos: "above", edge: "right" },
        { x: 76, y: 66.5, bubblePos: "below", edge: "right" },
        { x: 50, y: 86.5, bubblePos: "below", edge: "center" },
        { x: 24, y: 66.5, bubblePos: "below", edge: "left" },
        { x: 24, y: 33, bubblePos: "above", edge: "left" },
      ];
  }
}

function getArenaHeightPx(count: number, isMobile: boolean, isCompose: boolean): number {
  if (!isMobile) {
    if (isCompose) return count >= 5 ? 416 : 380;
    return count >= 5 ? 644 : 466;
  }
  if (isCompose) return count >= 5 ? 444 : 368;
  if (count <= 2) return 444;
  if (count === 3) return 556;
  if (count === 4) return 612;
  if (count === 5) return 716;
  return 804;
}

function pickLatestMessagesBySpeaker(messages: CouncilMessage[]): Map<string, { msg: CouncilMessage; tldr: string }> {
  const map = new Map<string, { msg: CouncilMessage; tldr: string }>();
  for (const m of messages) {
    if (m.status !== "succeeded") continue;
    const meta = resolveMessageReadingMeta(m);
    const tldr = (meta.tldr || meta.displayContent || m.content || "").trim();
    map.set(m.speaker_id, { msg: m, tldr });
  }
  return map;
}

function shortenText(text: string, maxLen: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).replace(/[，、；：\s]+$/, "") + "…";
}

type ArcGeometry = {
  conflictIndex: number;
  title: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  apexXPct: number;
  apexYPct: number;
};

function computeClashArc(
  x1Pct: number,
  y1Pct: number,
  x2Pct: number,
  y2Pct: number,
  vbW: number,
  vbH: number,
  tableRx: number,
  tableRy: number,
  allSlots: ReadonlyArray<SeatSlotCoord>,
  prevApexes: ReadonlyArray<{ x: number; y: number }>,
  isMobile: boolean,
): Omit<ArcGeometry, "conflictIndex" | "title"> {
  const x1 = (x1Pct / 100) * vbW;
  const y1 = (y1Pct / 100) * vbH;
  const x2 = (x2Pct / 100) * vbW;
  const y2 = (y2Pct / 100) * vbH;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const tx = dx / len;
  const ty = dy / len;
  const nx = -ty;
  const ny = tx;

  const centerX = vbW / 2;
  const centerY = vbH / 2;
  const dialHalfW = isMobile ? 98 : 124;
  const dialHalfH = isMobile ? 72 : 78;
  const badgeHalfW = isMobile ? 34 : 36;
  const badgeHalfH = isMobile ? 15 : 14;
  const safeRx = Math.max(40, tableRx * (isMobile ? 1.02 : 0.92));
  const safeRy = Math.max(40, tableRy * (isMobile ? 0.94 : 0.90));
  const baseLift = isMobile ? vbW * 0.28 : vbH * 0.28;

  const seatRects = allSlots.map((s) => {
    const sx = (s.x / 100) * vbW;
    const sy = (s.y / 100) * vbH;
    const bubW = s.edge === "center" ? (isMobile ? 108 : 114) : isMobile ? 78 : 96;
    const bubShift = s.edge === "left" ? (isMobile ? -8 : 0) : s.edge === "right" ? (isMobile ? 8 : 0) : 0;
    const bubLeft = sx + bubShift - bubW;
    const bubRight = sx + bubShift + bubW;
    const bubTop = s.bubblePos === "above" ? sy - (isMobile ? 86 : 94) : sy + (isMobile ? 60 : 68);
    const bubBottom = s.bubblePos === "above" ? sy - 22 : sy + (isMobile ? 128 : 138);
    return {
      sx,
      sy,
      plateLeft: sx - (isMobile ? 62 : 66),
      plateRight: sx + (isMobile ? 62 : 66),
      plateTop: sy - 26,
      plateBottom: sy + (isMobile ? 64 : 66),
      bubLeft,
      bubRight,
      bubTop,
      bubBottom,
    };
  });

  const minBend = isMobile ? 0.25 : 0.42;
  const normalMults = [minBend, -minBend, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.55, -1.55, 1.95, -1.95, 2.35, -2.35];
  const tangentShifts = [0, -32, 32, -64, 64, -92, 92];

  let best = {
    score: -1e9,
    cx: mx,
    cy: my,
    apexX: mx,
    apexY: my,
  };

  for (const mult of normalMults) {
    for (const tang of tangentShifts) {
      const lift = mult * baseLift;
      const cx = mx + nx * lift + tx * tang;
      const cy = my + ny * lift + ty * tang;
      const apexX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
      const apexY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;

      let score = -Math.abs(lift) * 0.03 - Math.abs(tang) * 0.04;

      // 0. Keep badge safely inside board bounds so mobile edges never clip.
      const edgePadX = isMobile ? badgeHalfW + 10 : 46;
      if (apexX < edgePadX || apexX > vbW - edgePadX || apexY < 30 || apexY > vbH - 30) {
        score -= 4500;
      }

      // 1. Keep apex near/inside the tabletop perimeter so it stays clear of outer bubbles.
      const eNorm = ((apexX - centerX) / safeRx) ** 2 + ((apexY - centerY) / safeRy) ** 2;
      if (eNorm > 1) {
        score -= (eNorm - 1) * 260;
      }

      // 2. Keep badge box clear of Center Core Dial box.
      const dialOverlapX = Math.min(apexX + badgeHalfW, centerX + dialHalfW) - Math.max(apexX - badgeHalfW, centerX - dialHalfW);
      const dialOverlapY = Math.min(apexY + badgeHalfH, centerY + dialHalfH) - Math.max(apexY - badgeHalfH, centerY - dialHalfH);
      if (dialOverlapX > -4 && dialOverlapY > -4) {
        score -= 1400 + Math.max(0, dialOverlapX) * 10 + Math.max(0, dialOverlapY) * 10;
      }

      // 3. Keep badge box clear of every seat medallion, nameplate, and quote bubble rect.
      for (const sr of seatRects) {
        const ox = Math.min(apexX + badgeHalfW, sr.plateRight) - Math.max(apexX - badgeHalfW, sr.plateLeft);
        const oy = Math.min(apexY + badgeHalfH, sr.plateBottom) - Math.max(apexY - badgeHalfH, sr.plateTop);
        if (ox > -4 && oy > -4) {
          score -= 1400 + Math.max(0, ox) * 10 + Math.max(0, oy) * 10;
        }
        const bx = Math.min(apexX + badgeHalfW, sr.bubRight) - Math.max(apexX - badgeHalfW, sr.bubLeft);
        const by = Math.min(apexY + badgeHalfH, sr.bubBottom) - Math.max(apexY - badgeHalfH, sr.bubTop);
        if (bx > -4 && by > -4) {
          score -= 1400 + Math.max(0, bx) * 10 + Math.max(0, by) * 10;
        }
      }

      // 4. Separate multiple clash badges cleanly.
      for (const prev of prevApexes) {
        const dPrev = Math.hypot(apexX - prev.x, apexY - prev.y);
        if (dPrev < 52) score -= (52 - dPrev) * 10;
      }

      if (score > best.score) {
        best = { score, cx, cy, apexX, apexY };
      }
    }
  }

  return {
    x1,
    y1,
    x2,
    y2,
    cx: best.cx,
    cy: best.cy,
    apexXPct: (best.apexX / vbW) * 100,
    apexYPct: (best.apexY / vbH) * 100,
  };
}

function renderPreviewBlocks(blocks: CouncilProseBlock[]) {
  return blocks.map((block, idx) => {
    if (block.kind === "ul") {
      return (
        <ul key={idx} className="ai-council-prose-list">
          {block.items.map((item, i) => (
            <li key={i}>
              <CouncilInlineText text={item} />
            </li>
          ))}
        </ul>
      );
    }
    if (block.kind === "ol") {
      return (
        <ol key={idx} className="ai-council-prose-list is-ordered">
          {block.items.map((item, i) => (
            <li key={i}>
              <CouncilInlineText text={item} />
            </li>
          ))}
        </ol>
      );
    }
    return (
      <p key={idx}>
        <CouncilInlineText text={block.text} />
      </p>
    );
  });
}

export function CouncilRoundtableStage(props: CouncilRoundtableStageProps) {
  const uid = useId().replace(/:/g, "");
  const isMobile = useIsMobileStage();
  const [selectedSwapIdx, setSelectedSwapIdx] = useState<number | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const isCompose = props.mode === "compose";
  const sessionProp = props.mode === "session" ? props.session : null;

  const sessionLatestBySpeaker = useMemo(() => {
    if (!sessionProp) return new Map<string, { msg: CouncilMessage; tldr: string }>();
    return pickLatestMessagesBySpeaker(sessionProp.messages);
  }, [sessionProp]);

  const messagesBySpeaker = useMemo(() => {
    const map = new Map<string, CouncilMessage[]>();
    if (!sessionProp) return map;
    const sorted = (sessionProp.messages ?? [])
      .filter((m) => m.status === "succeeded")
      .slice()
      .sort((a, b) => (a.round_no !== b.round_no ? a.round_no - b.round_no : a.seq - b.seq));
    for (const m of sorted) {
      const list = map.get(m.speaker_id);
      if (list) list.push(m);
      else map.set(m.speaker_id, [m]);
    }
    return map;
  }, [sessionProp]);

  const conflicts = useMemo(() => {
    if (!sessionProp) return [] as StageConflict[];
    return extractStageConflicts(sessionProp);
  }, [sessionProp]);

  const consensuses = useMemo(() => {
    if (!sessionProp) return [] as StageConsensus[];
    return extractStageConsensuses(sessionProp);
  }, [sessionProp]);

  const [focus, setFocus] = useState<StageFocusState>({ kind: "overview" });
  const [preview, setPreview] = useState<StagePreviewState>(null);
  const lastAutoFocusKeyRef = useRef<string>("");
  const lastPreviewSessionRef = useRef<string>("");

  useEffect(() => {
    if (!sessionProp) {
      setFocus({ kind: "overview" });
      setPreview(null);
      lastAutoFocusKeyRef.current = "";
      lastPreviewSessionRef.current = "";
      return;
    }
    if (lastPreviewSessionRef.current !== sessionProp.id) {
      lastPreviewSessionRef.current = sessionProp.id;
      setPreview(null);
    }
    const active = isSessionActive(sessionProp.status);
    const waitingUser = sessionProp.status === "waiting_user";
    const key = `${sessionProp.id}:${active || waitingUser ? "live" : "done"}:${conflicts.length}:${consensuses.length}`;
    if (lastAutoFocusKeyRef.current !== key) {
      lastAutoFocusKeyRef.current = key;
      if (!active && !waitingUser) {
        if (conflicts.length > 0) setFocus({ kind: "conflict", index: 0 });
        else if (consensuses.length > 0) setFocus({ kind: "consensus", index: 0 });
        else setFocus({ kind: "overview" });
      } else {
        setFocus({ kind: "overview" });
      }
      return;
    }
    setFocus((prev) => {
      if (prev.kind === "conflict" && prev.index >= conflicts.length) {
        return conflicts.length > 0 ? { kind: "conflict", index: 0 } : { kind: "overview" };
      }
      if (prev.kind === "consensus" && prev.index >= consensuses.length) {
        return consensuses.length > 0 ? { kind: "consensus", index: 0 } : { kind: "overview" };
      }
      return prev;
    });
  }, [sessionProp, conflicts.length, consensuses.length]);

  const openSeatPreview = (speakerId: string, msgId?: string) => {
    setPreview({ kind: "seat", speakerId, msgId, fullExpanded: false });
  };

  const openConflictPreview = (idx: number) => {
    if (conflicts.length === 0) return;
    const safeIdx = ((idx % conflicts.length) + conflicts.length) % conflicts.length;
    setFocus({ kind: "conflict", index: safeIdx });
    setPreview({ kind: "conflict", index: safeIdx });
  };

  const openConsensusPreview = (idx: number) => {
    if (consensuses.length === 0) return;
    const safeIdx = ((idx % consensuses.length) + consensuses.length) % consensuses.length;
    setFocus({ kind: "consensus", index: safeIdx });
    setPreview({ kind: "consensus", index: safeIdx });
  };

  if (props.mode === "compose") {
    const {
      seats,
      participationMode,
      maxParticipants,
      minParticipants,
      collapsed,
      onToggleCollapsed,
      onSwapSeats,
      onReorderSeats,
      onRemoveSeat,
      onOpenAddSeat,
      busy = false,
    } = props;

    const seatNodes: Array<{ kind: "ai"; seat: DraftSeat; idx: number } | { kind: "human" }> = seats.map(
      (seat, idx) => ({ kind: "ai", seat, idx }),
    );
    if (participationMode === "roundtable") {
      seatNodes.push({ kind: "human" });
    }

    const slots = getSeatSlots(seatNodes.length, isMobile, true);
    const arenaHeight = getArenaHeightPx(seatNodes.length, isMobile, true);
    const vbW = isMobile ? 350 : 680;
    const vbH = arenaHeight;
    const tableCx = vbW / 2;
    const tableCy = vbH / 2;
    const tableRx = isMobile ? 110 : 210;
    const tableRy = isMobile ? Math.min(132, arenaHeight * 0.31) : 132;
    const progressPct = Math.round((seats.length / Math.max(1, maxParticipants)) * 100);

    return (
      <section className="ai-council-stage-card" aria-label="可视化圆桌舞台">
        <div className="ai-council-stage-head">
          <div className="ai-council-stage-title-row">
            <span className="ai-council-stage-badge">圆桌席位（{seats.length}/{maxParticipants}）</span>
            <span className="ai-council-stage-hint">
              {selectedSwapIdx !== null
                ? `已选第 ${selectedSwapIdx + 1} 位，点击目标席位互换`
                : "点击两席互换发言顺序"}
            </span>
          </div>
          <div className="ai-council-stage-head-actions">
            {seats.length < maxParticipants && (
              <button
                type="button"
                className="ai-council-stage-mini-btn"
                disabled={busy}
                onClick={onOpenAddSeat}
              >
                <Plus size={14} aria-hidden="true" />
                <span>选席位</span>
              </button>
            )}
            <button
              type="button"
              className="ai-council-stage-mini-btn"
              aria-expanded={!collapsed}
              onClick={onToggleCollapsed}
            >
              {collapsed ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronUp size={14} aria-hidden="true" />}
              <span>{collapsed ? "展开圆桌" : "收起圆桌"}</span>
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="ai-council-board" style={{ height: `${arenaHeight}px` }}>
            <svg
              className="ai-council-board-svg"
              viewBox={`0 0 ${vbW} ${vbH}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id={`${uid}-table-fill`} cx="45%" cy="38%" r="72%">
                  <stop offset="0%" stopColor="var(--council-table-top)" />
                  <stop offset="68%" stopColor="var(--council-table-mid)" />
                  <stop offset="100%" stopColor="var(--council-table-edge)" />
                </radialGradient>
                <filter id={`${uid}-table-shadow`} x="-15%" y="-20%" width="130%" height="150%">
                  <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="var(--council-table-shadow)" />
                </filter>
              </defs>

              <ellipse
                cx={tableCx}
                cy={tableCy + 4}
                rx={tableRx + 10}
                ry={tableRy + 10}
                fill="var(--council-table-rim)"
                opacity="0.55"
                filter={`url(#${uid}-table-shadow)`}
              />
              <ellipse
                cx={tableCx}
                cy={tableCy}
                rx={tableRx}
                ry={tableRy}
                fill={`url(#${uid}-table-fill)`}
                stroke="var(--council-table-stroke)"
                strokeWidth="1.5"
              />
              <ellipse
                cx={tableCx}
                cy={tableCy}
                rx={tableRx - 14}
                ry={tableRy - 14}
                fill="none"
                stroke="var(--council-table-inner-track)"
                strokeWidth="1"
                strokeDasharray="3 6"
              />

              {slots.slice(0, seatNodes.length).map((slot, sIdx) => (
                <circle
                  key={`pad-${sIdx}`}
                  cx={(slot.x / 100) * vbW}
                  cy={(slot.y / 100) * vbH}
                  r={isMobile ? 25 : 27}
                  fill="var(--council-seat-socket)"
                  stroke="var(--council-table-stroke)"
                  strokeWidth="1"
                  opacity="0.85"
                />
              ))}
            </svg>

            {/* Center Core Dial */}
            <div className="ai-council-core-dial is-compose">
              <svg
                className="ai-council-core-ring"
                viewBox="0 0 220 112"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="2"
                  width="216"
                  height="108"
                  rx="22"
                  fill="none"
                  stroke="var(--council-dial-track)"
                  strokeWidth="2.4"
                  vectorEffect="non-scaling-stroke"
                />
                <rect
                  x="2"
                  y="2"
                  width="216"
                  height="108"
                  rx="22"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset={100 - progressPct}
                />
              </svg>
              <div className="ai-council-core-inner">
                <span className="ai-council-core-eyebrow">
                  <Sparkles size={11} aria-hidden="true" />
                  <span>{participationMode === "roundtable" ? "同桌共聊" : "旁观多轮"}</span>
                </span>
                <strong className="ai-council-core-title">{seats.length} 席已就位</strong>
                <span className="ai-council-core-sub">
                  {selectedSwapIdx !== null ? `再点一位与 #${selectedSwapIdx + 1} 互换` : "点立牌换序 · 拖拽排序"}
                </span>
              </div>
            </div>

            {/* Polar Seat Standees */}
            {seatNodes.map((node, idx) => {
              const slot = slots[idx] || slots[0];
              if (node.kind === "human") {
                return (
                  <div
                    key="compose-human"
                    className={`ai-council-seat-anchor is-human is-bubble-${slot.bubblePos} is-edge-${slot.edge}`}
                    style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                    aria-label="真人入座席位"
                  >
                    <div className="ai-council-medallion is-human">
                      <span className="ai-council-medallion-glyph" aria-hidden="true">
                        <User size={18} />
                      </span>
                      <span className="ai-council-stage-order is-human">我</span>
                    </div>
                    <div className="ai-council-nameplate is-human">
                      <span className="ai-council-stage-name">我（真人）</span>
                      <span className="ai-council-stage-lens">每轮可插话</span>
                    </div>
                  </div>
                );
              }

              const { seat, idx: aiIdx } = node;
              const isSelected = selectedSwapIdx === aiIdx;
              const canRemove = seats.length > minParticipants && !busy;
              const paletteIdx = aiIdx % 6;

              return (
                <div
                  key={seat.key}
                  role="button"
                  tabIndex={0}
                  draggable={!busy}
                  aria-pressed={isSelected}
                  aria-label={`第 ${aiIdx + 1} 席位 ${seat.name}，点击可选中并与其他席位互换顺序`}
                  className={`ai-council-seat-anchor is-compose is-seat-${paletteIdx} is-bubble-${slot.bubblePos} is-edge-${slot.edge}${isSelected ? " is-swap-selected" : ""}${dragIdx === aiIdx ? " is-dragging" : ""}`}
                  style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                  onClick={() => {
                    if (busy) return;
                    if (selectedSwapIdx === null) setSelectedSwapIdx(aiIdx);
                    else if (selectedSwapIdx === aiIdx) setSelectedSwapIdx(null);
                    else {
                      onSwapSeats(selectedSwapIdx, aiIdx);
                      setSelectedSwapIdx(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (busy) return;
                      if (selectedSwapIdx === null) setSelectedSwapIdx(aiIdx);
                      else if (selectedSwapIdx === aiIdx) setSelectedSwapIdx(null);
                      else {
                        onSwapSeats(selectedSwapIdx, aiIdx);
                        setSelectedSwapIdx(null);
                      }
                    } else if (e.key === "Escape" && isSelected) {
                      setSelectedSwapIdx(null);
                    }
                  }}
                  onDragStart={() => {
                    if (!busy) setDragIdx(aiIdx);
                  }}
                  onDragOver={(e) => {
                    if (dragIdx !== null) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIdx !== null && dragIdx !== aiIdx && !busy) {
                      onReorderSeats(dragIdx, aiIdx);
                      setSelectedSwapIdx(null);
                    }
                    setDragIdx(null);
                  }}
                  onDragEnd={() => setDragIdx(null)}
                >
                  <div className={`ai-council-medallion is-seat-${paletteIdx}`}>
                    <span className="ai-council-medallion-glyph" aria-hidden="true">
                      {seat.name.slice(0, 1)}
                    </span>
                    <span className="ai-council-stage-order">{aiIdx + 1}</span>
                    {canRemove && (
                      <button
                        type="button"
                        className="ai-council-stage-remove"
                        aria-label={`移出 ${seat.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSwapIdx(null);
                          onRemoveSeat(seat.key);
                        }}
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>
                  <div className="ai-council-nameplate">
                    <span className="ai-council-stage-name">{seat.name}</span>
                    <span className="ai-council-stage-lens">{seat.lens}</span>
                  </div>
                </div>
              );
            })}

            {seats.length < maxParticipants && (
              <button
                type="button"
                className="ai-council-board-add-corner"
                disabled={busy}
                onClick={onOpenAddSeat}
                aria-label="新增讨论席位"
              >
                <Plus size={14} aria-hidden="true" />
                <span>加席</span>
              </button>
            )}
          </div>
        )}
      </section>
    );
  }

  // Live / Completed Session Mode
  const {
    session,
    collapsed,
    onToggleCollapsed,
    onFocusMessage,
    onQuickReply,
    onFocusHumanTurn,
    inFloatingModal = false,
  } = props;
  const active = isSessionActive(session.status);
  const waitingUser = session.status === "waiting_user";
  const showHuman =
    session.participation_mode === "roundtable" ||
    session.messages.some((m) => m.speaker_id === "user");
  const canQuickReply = Boolean(onQuickReply && (waitingUser || session.status === "completed"));

  const sessionNodes = useMemo<
    Array<{ kind: "ai"; seat: CouncilParticipant; id: string } | { kind: "human"; id: string }>
  >(() => {
    const list: Array<{ kind: "ai"; seat: CouncilParticipant; id: string } | { kind: "human"; id: string }> =
      session.participants.map((seat) => ({ kind: "ai", seat, id: seat.id }));
    if (showHuman) {
      list.push({ kind: "human", id: "user" });
    }
    return list;
  }, [session.participants, showHuman]);

  const slots = getSeatSlots(sessionNodes.length, isMobile, false);
  const arenaHeight = getArenaHeightPx(sessionNodes.length, isMobile, false);
  const vbW = isMobile ? 350 : 680;
  const vbH = arenaHeight;
  const tableCx = vbW / 2;
  const tableCy = vbH / 2;
  const tableRx = isMobile ? 124 : 206;
  const tableRy = isMobile ? Math.min(206, arenaHeight * 0.295) : Math.min(176, arenaHeight * 0.28);

  const slotBySpeakerId = useMemo(() => {
    const map = new Map<string, { slot: SeatSlotCoord; index: number }>();
    sessionNodes.forEach((node, idx) => {
      const slot = slots[idx] || slots[0];
      map.set(node.id, { slot, index: idx });
    });
    return map;
  }, [sessionNodes, slots]);

  // Identify current thinking / active spotlight target.
  const activeSpeakerId = active
    ? session.current_speaker_id || null
    : waitingUser
      ? "user"
      : null;
  const activeSeatLoc = activeSpeakerId ? slotBySpeakerId.get(activeSpeakerId) : undefined;

  // Focused conflict / consensus state.
  const focusedConflict =
    focus.kind === "conflict" && conflicts[focus.index] ? conflicts[focus.index] : null;
  const focusedConsensus =
    focus.kind === "consensus" && consensuses[focus.index] ? consensuses[focus.index] : null;

  const centerDisplayConflict =
    focusedConflict ??
    (focus.kind === "overview" && !active && !waitingUser ? (conflicts[0] ?? null) : null);
  const centerDisplayConsensus =
    focusedConsensus ??
    (focus.kind === "overview" && !active && !waitingUser && !centerDisplayConflict
      ? (consensuses[0] ?? null)
      : null);

  const focusedLeftIds = useMemo(
    () => new Set(focusedConflict ? focusedConflict.left.speakerIds : []),
    [focusedConflict],
  );
  const focusedRightIds = useMemo(
    () => new Set(focusedConflict ? focusedConflict.right.speakerIds : []),
    [focusedConflict],
  );
  const focusedConsensusIds = useMemo(
    () => new Set(focusedConsensus ? focusedConsensus.speakerIds : []),
    [focusedConsensus],
  );
  const hasConflictSpotlight = Boolean(focusedConflict);
  const hasConsensusSpotlight = Boolean(focusedConsensus);
  const hasSpotlightFocus = hasConflictSpotlight || hasConsensusSpotlight;

  const clashArcs = useMemo(() => {
    if (hasConsensusSpotlight) return [] as ArcGeometry[];
    const arcs: ArcGeometry[] = [];
    const usedApexes: Array<{ x: number; y: number }> = [];
    const activeSlots = slots.slice(0, sessionNodes.length);
    conflicts.forEach((conf, cIdx) => {
      if (focusedConflict && cIdx !== focusedConflict.index) return;
      const leftId = conf.left.speakerIds.find((id) => slotBySpeakerId.has(id));
      const rightId = conf.right.speakerIds.find((id) => slotBySpeakerId.has(id) && id !== leftId);
      if (!leftId || !rightId) return;
      const p1 = slotBySpeakerId.get(leftId)!.slot;
      const p2 = slotBySpeakerId.get(rightId)!.slot;
      const geom = computeClashArc(
        p1.x,
        p1.y,
        p2.x,
        p2.y,
        vbW,
        vbH,
        tableRx,
        tableRy,
        activeSlots,
        usedApexes,
        isMobile,
      );
      usedApexes.push({ x: (geom.apexXPct / 100) * vbW, y: (geom.apexYPct / 100) * vbH });
      arcs.push({
        conflictIndex: cIdx,
        title: conf.title,
        ...geom,
      });
    });
    return arcs;
  }, [
    hasConsensusSpotlight,
    conflicts,
    focusedConflict,
    slotBySpeakerId,
    slots,
    sessionNodes.length,
    vbW,
    vbH,
    tableRx,
    tableRy,
    isMobile,
  ]);

  const consensusArcs = useMemo(() => {
    if (!focusedConsensus) return [] as ArcGeometry[];
    const validIds = focusedConsensus.speakerIds.filter((id) => slotBySpeakerId.has(id));
    if (validIds.length < 2) return [] as ArcGeometry[];
    const arcs: ArcGeometry[] = [];
    const usedApexes: Array<{ x: number; y: number }> = [];
    const activeSlots = slots.slice(0, sessionNodes.length);
    const maxPairs = Math.min(3, validIds.length - 1);
    for (let i = 0; i < maxPairs; i += 1) {
      const aId = validIds[i];
      const bId = validIds[i + 1];
      const p1 = slotBySpeakerId.get(aId)!.slot;
      const p2 = slotBySpeakerId.get(bId)!.slot;
      const geom = computeClashArc(
        p1.x,
        p1.y,
        p2.x,
        p2.y,
        vbW,
        vbH,
        tableRx,
        tableRy,
        activeSlots,
        usedApexes,
        isMobile,
      );
      usedApexes.push({ x: (geom.apexXPct / 100) * vbW, y: (geom.apexYPct / 100) * vbH });
      arcs.push({
        conflictIndex: focusedConsensus.index,
        title: focusedConsensus.title,
        ...geom,
      });
    }
    return arcs;
  }, [focusedConsensus, slotBySpeakerId, slots, sessionNodes.length, vbW, vbH, tableRx, tableRy, isMobile]);

  const currentRoundVal = Math.max(
    session.status === "completed" ? session.max_rounds : 0,
    Math.min(session.max_rounds, session.current_round || 0),
  );
  const roundProgressPct = session.status === "completed"
    ? 100
    : Math.max(8, Math.round((currentRoundVal / Math.max(1, session.max_rounds)) * 100));

  const modeLabel = getDiscussionModeLabel(session.discussion_mode);
  const modeDisp = getSummaryModeDisplay(session.discussion_mode);

  const headerStatusText = active
    ? session.current_speaker_name
      ? `${session.current_speaker_name} 思考中…`
      : "圆桌讨论进行中"
    : waitingUser
      ? "轮到你发言 · 点席位可预览或 @回复"
      : `第 ${session.current_round || session.max_rounds}/${session.max_rounds} 轮${conflicts.length > 0 ? ` · ${conflicts.length} ${modeDisp.countUnit}` : ""}${consensuses.length > 0 ? ` · ${consensuses.length} 共识` : ""}`;

  // Build radial compass tick marks for tabletop inner rim.
  const compassTicks = useMemo(() => {
    const items: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const tickCount = 32;
    for (let i = 0; i < tickCount; i += 1) {
      const ang = (i / tickCount) * Math.PI * 2;
      const major = i % 4 === 0;
      const rIn = major ? 0.91 : 0.945;
      const rOut = 0.975;
      items.push({
        x1: tableCx + Math.cos(ang) * tableRx * rIn,
        y1: tableCy + Math.sin(ang) * tableRy * rIn,
        x2: tableCx + Math.cos(ang) * tableRx * rOut,
        y2: tableCy + Math.sin(ang) * tableRy * rOut,
      });
    }
    return items;
  }, [tableCx, tableCy, tableRx, tableRy]);

  const openSeatByIdOrName = (idOrName: string) => {
    const clean = (idOrName || "").trim();
    if (!clean) return;
    if (clean === "user" || clean === "我" || clean === "提问者" || clean === "我（真人）") {
      if (slotBySpeakerId.has("user")) openSeatPreview("user");
      return;
    }
    const byId = sessionNodes.find((n) => n.id === clean);
    if (byId) {
      openSeatPreview(byId.id);
      return;
    }
    const byName = sessionNodes.find((n) => n.kind === "ai" && n.seat.name === clean);
    if (byName) openSeatPreview(byName.id);
  };

  const findRepresentativeMsgId = (speakerIds: ReadonlyArray<string>): string | null => {
    const idSet = new Set(speakerIds);
    const msgs = (session.messages ?? []).filter((m) => m.status === "succeeded");
    for (let i = msgs.length - 1; i >= 0; i -= 1) {
      if (idSet.has(msgs[i].speaker_id)) return msgs[i].id;
    }
    return null;
  };

  const renderPreviewCard = () => {
    if (!preview) return null;

    if (preview.kind === "seat") {
      const node = sessionNodes.find((n) => n.id === preview.speakerId);
      if (!node) return null;
      const isHuman = node.kind === "human";
      const seatLoc = slotBySpeakerId.get(node.id);
      const seatIdx = seatLoc?.index ?? 0;
      const paletteClass = isHuman ? "is-user" : `is-seat-${seatIdx % 6}`;
      const speakerName = isHuman ? "我（真人）" : node.seat.name;
      const speakerLens = isHuman ? (waitingUser ? "轮到你发言" : "真人入座") : node.seat.lens;
      const speakerMessages = messagesBySpeaker.get(node.id) ?? [];
      const activeMsg =
        (preview.msgId ? speakerMessages.find((m) => m.id === preview.msgId) : undefined) ??
        speakerMessages[speakerMessages.length - 1] ??
        null;
      const fullPreview = activeMsg ? resolveFullPreviewThesis(activeMsg) : null;
      const interaction = activeMsg ? detectTurnInteractions(activeMsg, session.participants) : null;
      const thesisNorm = fullPreview ? fullPreview.thesis.replace(/[\s。！？!?，、；：“”「」"']/g, "") : "";
      const filteredHighlights = fullPreview
        ? fullPreview.highlights.filter(
            (hl) => hl.replace(/[\s。！？!?，、；：“”「」"']/g, "") !== thesisNorm,
          )
        : [];

      const proseBlocks = (() => {
        if (!fullPreview) return [] as CouncilProseBlock[];
        if (fullPreview.blocks.length === 0) return [] as CouncilProseBlock[];
        const first = fullPreview.blocks[0];
        if (first.kind === "p") {
          const firstNorm = first.text
            .replace(/\*\*([^*\n]+?)\*\*/g, "$1")
            .replace(/[\s。！？!?，、；：“”「」"']/g, "");
          if (thesisNorm && firstNorm === thesisNorm) {
            return fullPreview.blocks.slice(1);
          }
        }
        return fullPreview.blocks;
      })();

      const hasMoreProse = proseBlocks.length > 2;
      const visibleBlocks = hasMoreProse && !preview.fullExpanded ? proseBlocks.slice(0, 2) : proseBlocks;
      const seenRoundCounts = new Map<number, number>();
      const roundLabelFor = (m: CouncilMessage) => {
        const count = (seenRoundCounts.get(m.round_no) ?? 0) + 1;
        seenRoundCounts.set(m.round_no, count);
        return count > 1 ? `第 ${m.round_no} 轮·追问` : `第 ${m.round_no} 轮`;
      };

      return (
        <section
          className="ai-council-stage-preview-card is-seat"
          aria-label={`${speakerName} 完整观点速览`}
        >
          <header className="ai-council-preview-head">
            <div className="ai-council-preview-identity">
              <span className={`ai-council-avatar ${paletteClass}`} aria-hidden="true">
                {isHuman ? <User size={13} /> : node.seat.name.slice(0, 1)}
              </span>
              <div className="ai-council-preview-who">
                <div className="ai-council-preview-who-row">
                  <strong>{speakerName}</strong>
                  <span className="ai-council-seat-lens">{speakerLens}</span>
                  {interaction && (
                    <span className={`ai-council-interaction-pill is-${interaction.kind}`}>
                      {interaction.label}
                    </span>
                  )}
                </div>
                {activeMsg && !isHuman && (
                  <span className="ai-council-preview-meta">
                    {activeMsg.model}
                    {formatReadTime(fullPreview?.readSeconds) ? ` · ${formatReadTime(fullPreview?.readSeconds)}` : ""}
                  </span>
                )}
              </div>
            </div>
            <div className="ai-council-preview-head-right">
              {speakerMessages.length > 0 && (
                <div className="ai-council-preview-rounds" role="tablist" aria-label="发言轮次切换">
                  {speakerMessages.map((m) => {
                    const isCurrent = activeMsg?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        className={`ai-council-preview-round-pill${isCurrent ? " is-active" : ""}`}
                        onClick={() =>
                          setPreview({
                            kind: "seat",
                            speakerId: node.id,
                            msgId: m.id,
                            fullExpanded: false,
                          })
                        }
                      >
                        {roundLabelFor(m)}
                      </button>
                    );
                  })}
                </div>
              )}
              <button
                type="button"
                className="ai-council-preview-close"
                aria-label="关闭速览"
                onClick={() => setPreview(null)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </header>

          {activeMsg && fullPreview ? (
            <div className="ai-council-preview-body">
              <div className="ai-council-preview-thesis">
                <span className="ai-council-tldr-badge">{isHuman ? "我的观点" : "核心观点"}</span>
                <p className="ai-council-preview-thesis-text">
                  <CouncilInlineText text={fullPreview.thesis} />
                </p>
              </div>

              {filteredHighlights.length > 0 && (
                <div className="ai-council-preview-highlights" aria-label="关键金句">
                  {filteredHighlights.map((hl, hIdx) => (
                    <span key={hIdx} className="ai-council-highlight-chip">
                      “{hl}”
                    </span>
                  ))}
                </div>
              )}

              {visibleBlocks.length > 0 && (
                <div className="ai-council-preview-prose">
                  {preview.fullExpanded ? (
                    <CouncilRichText text={fullPreview.displayContent} className="ai-council-turn-body" />
                  ) : (
                    <div className="ai-council-turn-body">{renderPreviewBlocks(visibleBlocks)}</div>
                  )}
                  {hasMoreProse && (
                    <button
                      type="button"
                      className="ai-council-preview-more-btn"
                      aria-expanded={Boolean(preview.fullExpanded)}
                      onClick={() =>
                        setPreview((prev) =>
                          prev && prev.kind === "seat"
                            ? { ...prev, fullExpanded: !prev.fullExpanded }
                            : prev,
                        )
                      }
                    >
                      {preview.fullExpanded ? (
                        <>
                          <span>收起原文</span>
                          <ChevronUp size={13} aria-hidden="true" />
                        </>
                      ) : (
                        <>
                          <span>展开本轮完整原文（约 {fullPreview.charCount} 字）</span>
                          <ChevronDown size={13} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="ai-council-preview-empty">
              {isHuman && waitingUser
                ? "当前轮到你发表看法，可先看看各席位立场，或直接前往下方输入框发言。"
                : active && session.current_speaker_id === node.id
                  ? "该席位正在思考本轮发言，稍候片刻即可查看完整观点。"
                  : "该席位暂未生成可浏览的发言记录。"}
            </div>
          )}

          <footer className="ai-council-preview-actions">
            {activeMsg ? (
              <button
                type="button"
                className="ai-council-preview-action-primary"
                onClick={() => onFocusMessage(activeMsg.id)}
              >
                <MapPin size={13} aria-hidden="true" />
                <span>跳转到该条发言</span>
              </button>
            ) : isHuman && waitingUser && onFocusHumanTurn ? (
              <button
                type="button"
                className="ai-council-preview-action-primary"
                onClick={onFocusHumanTurn}
              >
                <MapPin size={13} aria-hidden="true" />
                <span>前往发言输入框</span>
              </button>
            ) : null}
            {!isHuman && canQuickReply && onQuickReply && (
              <button
                type="button"
                className="ai-council-preview-action-secondary"
                aria-label={`@ 回复 ${node.seat.name}`}
                onClick={() => onQuickReply(node.seat.name)}
              >
                <span>@ 回复 TA</span>
              </button>
            )}
          </footer>
        </section>
      );
    }

    if (preview.kind === "conflict") {
      const conf = conflicts[preview.index];
      if (!conf) return null;
      const repMsgId = findRepresentativeMsgId([
        ...conf.left.speakerIds,
        ...conf.right.speakerIds,
      ]);

      return (
        <section
          className="ai-council-stage-preview-card is-conflict"
          aria-label={`核心分歧速览：${conf.title}`}
        >
          <header className="ai-council-preview-head">
            <div className="ai-council-preview-identity">
              <span className="ai-council-index-pill is-clash">
                <Zap size={11} aria-hidden="true" />
                <span>
                  分歧 {String(conf.index + 1).padStart(2, "0")}/
                  {String(conflicts.length).padStart(2, "0")}
                </span>
              </span>
              <h4 className="ai-council-preview-title">
                <CouncilInlineText text={conf.title} />
              </h4>
            </div>
            <div className="ai-council-preview-head-right">
              {conflicts.length > 1 && (
                <div className="ai-council-preview-pager">
                  <button
                    type="button"
                    className="ai-council-preview-page-btn"
                    aria-label="上一组分歧"
                    onClick={() => openConflictPreview(conf.index - 1)}
                  >
                    <ChevronLeft size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ai-council-preview-page-btn"
                    aria-label="下一组分歧"
                    onClick={() => openConflictPreview(conf.index + 1)}
                  >
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              )}
              <button
                type="button"
                className="ai-council-preview-close"
                aria-label="关闭速览"
                onClick={() => setPreview(null)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="ai-council-preview-vs-grid">
            <div className="ai-council-preview-side is-camp-left">
              <div className="ai-council-preview-side-speakers">
                {(conf.left.speakerNames.length > 0 ? conf.left.speakerNames : ["甲方"]).map((sp, spIdx) => {
                  const targetId = conf.left.speakerIds[spIdx] ?? sp;
                  return (
                    <button
                      key={`${sp}-${spIdx}`}
                      type="button"
                      className="ai-council-preview-seat-chip is-camp-left"
                      onClick={() => openSeatByIdOrName(targetId)}
                    >
                      <span className="ai-council-vs-monogram" aria-hidden="true">
                        {sp.slice(0, 1)}
                      </span>
                      <span>{sp}</span>
                    </button>
                  );
                })}
              </div>
              <p className="ai-council-preview-stance">
                <CouncilInlineText text={conf.left.stance} />
              </p>
            </div>

            <div className="ai-council-preview-vs-divider" aria-hidden="true">
              <Zap size={12} />
              <span>{modeDisp.badge}</span>
            </div>

            <div className="ai-council-preview-side is-camp-right">
              <div className="ai-council-preview-side-speakers">
                {(conf.right.speakerNames.length > 0 ? conf.right.speakerNames : ["乙方"]).map((sp, spIdx) => {
                  const targetId = conf.right.speakerIds[spIdx] ?? sp;
                  return (
                    <button
                      key={`${sp}-${spIdx}`}
                      type="button"
                      className="ai-council-preview-seat-chip is-camp-right"
                      onClick={() => openSeatByIdOrName(targetId)}
                    >
                      <span className="ai-council-vs-monogram" aria-hidden="true">
                        {sp.slice(0, 1)}
                      </span>
                      <span>{sp}</span>
                    </button>
                  );
                })}
              </div>
              <p className="ai-council-preview-stance">
                <CouncilInlineText text={conf.right.stance} />
              </p>
            </div>
          </div>

          {conf.crux && (
            <div className="ai-council-preview-crux">
              <span className="ai-council-preview-crux-label">
                <Target size={12} aria-hidden="true" />
                <span>{modeDisp.cruxLabel}</span>
              </span>
              <span className="ai-council-preview-crux-text">
                <CouncilInlineText text={conf.crux} />
              </span>
            </div>
          )}

          <footer className="ai-council-preview-actions">
            {repMsgId && (
              <button
                type="button"
                className="ai-council-preview-action-primary"
                onClick={() => onFocusMessage(repMsgId)}
              >
                <MapPin size={13} aria-hidden="true" />
                <span>跳到相关发言</span>
              </button>
            )}
            <span className="ai-council-preview-tip">点上方角色胶囊可先看各自完整发言</span>
          </footer>
        </section>
      );
    }

    if (preview.kind === "consensus") {
      const cons = consensuses[preview.index];
      if (!cons) return null;
      const repMsgId = findRepresentativeMsgId(cons.speakerIds);

      return (
        <section
          className="ai-council-stage-preview-card is-consensus"
          aria-label={`共识焦点速览：${cons.title}`}
        >
          <header className="ai-council-preview-head">
            <div className="ai-council-preview-identity">
              <span className="ai-council-index-pill is-consensus">
                <Handshake size={12} aria-hidden="true" />
                <span>
                  共识 {String(cons.index + 1).padStart(2, "0")}/
                  {String(consensuses.length).padStart(2, "0")}
                </span>
              </span>
              <h4 className="ai-council-preview-title">
                <CouncilInlineText text={cons.title} />
              </h4>
            </div>
            <div className="ai-council-preview-head-right">
              {consensuses.length > 1 && (
                <div className="ai-council-preview-pager">
                  <button
                    type="button"
                    className="ai-council-preview-page-btn"
                    aria-label="上一条共识"
                    onClick={() => openConsensusPreview(cons.index - 1)}
                  >
                    <ChevronLeft size={14} aria-hidden="true" />
                    <span>上一条</span>
                  </button>
                  <button
                    type="button"
                    className="ai-council-preview-page-btn"
                    aria-label="下一条共识"
                    onClick={() => openConsensusPreview(cons.index + 1)}
                  >
                    <span>下一条</span>
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              )}
              <button
                type="button"
                className="ai-council-preview-close"
                aria-label="关闭速览"
                onClick={() => setPreview(null)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </header>

          <p className="ai-council-preview-consensus-detail">
            <CouncilInlineText text={cons.detail} />
          </p>

          {cons.speakerNames.length > 0 && (
            <div className="ai-council-preview-seats-row">
              <span className="ai-council-preview-seats-label">达成共识席位</span>
              <div className="ai-council-preview-seats-chips">
                {cons.speakerNames.map((sp, spIdx) => {
                  const targetId = cons.speakerIds[spIdx] ?? sp;
                  return (
                    <button
                      key={`${sp}-${spIdx}`}
                      type="button"
                      className="ai-council-preview-seat-chip is-consensus"
                      onClick={() => openSeatByIdOrName(targetId)}
                    >
                      <span className="ai-council-vs-monogram" aria-hidden="true">
                        {sp.slice(0, 1)}
                      </span>
                      <span>{sp}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {repMsgId && (
            <footer className="ai-council-preview-actions">
              <button
                type="button"
                className="ai-council-preview-action-primary is-consensus"
                onClick={() => onFocusMessage(repMsgId)}
              >
                <MapPin size={13} aria-hidden="true" />
                <span>跳到相关发言</span>
              </button>
              <span className="ai-council-preview-tip">点上方席位可切换查看 TA 的发言速览</span>
            </footer>
          )}
        </section>
      );
    }

    return null;
  };

  const isExpandedInStage = inFloatingModal || !collapsed;

  return (
    <section
      className={`ai-council-stage-card is-session${inFloatingModal ? " is-in-modal" : ""}`}
      aria-label="圆桌舞台与即时交锋"
    >
      <div className="ai-council-stage-head">
        <div className="ai-council-stage-title-row">
          <span className="ai-council-stage-badge">圆桌舞台</span>
          <span className="ai-council-stage-hint">{headerStatusText}</span>
        </div>
        {!inFloatingModal && (
          <button
            type="button"
            className="ai-council-stage-mini-btn"
            aria-expanded={!collapsed}
            onClick={onToggleCollapsed}
          >
            {collapsed ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronUp size={14} aria-hidden="true" />}
            <span>{collapsed ? "展开圆桌" : "收起圆桌"}</span>
          </button>
        )}
      </div>

      {isExpandedInStage && (
        <>
          {(conflicts.length > 0 || consensuses.length > 0) && (
            <div className="ai-council-conflict-bar" role="tablist" aria-label="圆桌分歧与共识焦点切换">
              <button
                type="button"
                role="tab"
                aria-selected={focus.kind === "overview"}
                className={`ai-council-conflict-pill${focus.kind === "overview" ? " is-active" : ""}`}
                onClick={() => {
                  setFocus({ kind: "overview" });
                  setPreview((prev) => (prev && prev.kind !== "seat" ? null : prev));
                }}
              >
                总览全桌
              </button>
              {conflicts.map((conf, idx) => {
                const isActive = focus.kind === "conflict" && focus.index === idx;
                return (
                  <button
                    key={conf.id}
                    type="button"
                    role="tab"
                    aria-label={`分歧 ${String(idx + 1).padStart(2, "0")}：${conf.title}`}
                    aria-selected={isActive}
                    className={`ai-council-conflict-pill is-conflict${isActive ? " is-active" : ""}`}
                    onClick={() => {
                      if (isActive && preview?.kind === "conflict" && preview.index === idx) {
                        setFocus({ kind: "overview" });
                        setPreview(null);
                      } else {
                        openConflictPreview(idx);
                      }
                    }}
                  >
                    <Zap size={12} aria-hidden="true" />
                    <span>
                      分歧 {String(idx + 1).padStart(2, "0")}
                      <span className="ai-council-conflict-pill-topic">：{conf.title}</span>
                    </span>
                  </button>
                );
              })}
              {consensuses.length > 0 && (() => {
                const isConsActive = focus.kind === "consensus";
                const consIdx = isConsActive ? focus.index : 0;
                const consLabel =
                  consensuses.length === 1
                    ? `共识：${consensuses[0].title}`
                    : isConsActive
                      ? `共识 ${String(consIdx + 1).padStart(2, "0")}/${consensuses.length}`
                      : `共识 (${consensuses.length})`;
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isConsActive}
                    className={`ai-council-conflict-pill is-consensus${isConsActive ? " is-active" : ""}`}
                    onClick={() => {
                      if (isConsActive && preview?.kind === "consensus") {
                        setFocus({ kind: "overview" });
                        setPreview(null);
                      } else {
                        openConsensusPreview(consIdx);
                      }
                    }}
                  >
                    <Handshake size={12} aria-hidden="true" />
                    <span>{consLabel}</span>
                  </button>
                );
              })()}
            </div>
          )}

          <div className="ai-council-board is-session" style={{ height: `${arenaHeight}px` }}>
            <svg
              className="ai-council-board-svg"
              viewBox={`0 0 ${vbW} ${vbH}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id={`${uid}-table-fill`} cx="45%" cy="38%" r="72%">
                  <stop offset="0%" stopColor="var(--council-table-top)" />
                  <stop offset="68%" stopColor="var(--council-table-mid)" />
                  <stop offset="100%" stopColor="var(--council-table-edge)" />
                </radialGradient>
                <filter id={`${uid}-table-shadow`} x="-15%" y="-20%" width="130%" height="150%">
                  <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="var(--council-table-shadow)" />
                </filter>
                <linearGradient id={`${uid}-beam-grad`} x1="50%" y1="50%" x2="50%" y2="0%">
                  <stop offset="0%" stopColor="var(--council-beam-start)" />
                  <stop offset="100%" stopColor="var(--council-beam-end)" />
                </linearGradient>
                {clashArcs.map((arc) => (
                  <linearGradient
                    key={`grad-${arc.conflictIndex}`}
                    id={`${uid}-clash-${arc.conflictIndex}`}
                    gradientUnits="userSpaceOnUse"
                    x1={arc.x1}
                    y1={arc.y1}
                    x2={arc.x2}
                    y2={arc.y2}
                  >
                    <stop offset="0%" stopColor="var(--council-camp-left)" />
                    <stop offset="50%" stopColor="var(--council-camp-mid)" />
                    <stop offset="100%" stopColor="var(--council-camp-right)" />
                  </linearGradient>
                ))}
                {consensusArcs.map((arc, idx) => (
                  <linearGradient
                    key={`cons-grad-${idx}`}
                    id={`${uid}-consensus-${idx}`}
                    gradientUnits="userSpaceOnUse"
                    x1={arc.x1}
                    y1={arc.y1}
                    x2={arc.x2}
                    y2={arc.y2}
                  >
                    <stop offset="0%" stopColor="var(--council-consensus-ink)" />
                    <stop offset="50%" stopColor="var(--council-consensus-mid)" />
                    <stop offset="100%" stopColor="var(--council-consensus-ink)" />
                  </linearGradient>
                ))}
              </defs>

              {/* Soft outer table bezel & shadow */}
              <ellipse
                cx={tableCx}
                cy={tableCy + 5}
                rx={tableRx + 12}
                ry={tableRy + 12}
                fill="var(--council-table-rim)"
                opacity="0.58"
                filter={`url(#${uid}-table-shadow)`}
              />
              <ellipse
                cx={tableCx}
                cy={tableCy}
                rx={tableRx}
                ry={tableRy}
                fill={`url(#${uid}-table-fill)`}
                stroke="var(--council-table-stroke)"
                strokeWidth="1.6"
              />
              <ellipse
                cx={tableCx}
                cy={tableCy}
                rx={tableRx - 14}
                ry={tableRy - 14}
                fill="none"
                stroke="var(--council-table-inner-track)"
                strokeWidth="1"
              />
              <ellipse
                cx={tableCx}
                cy={tableCy}
                rx={tableRx * 0.62}
                ry={tableRy * 0.62}
                fill="none"
                stroke="var(--council-table-inner-track)"
                strokeWidth="0.9"
                strokeDasharray="3 6"
                opacity="0.7"
              />

              {/* Radial compass tick marks */}
              {compassTicks.map((t, i) => (
                <line
                  key={i}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke="var(--council-table-ticks)"
                  strokeWidth={i % 4 === 0 ? "1.3" : "0.8"}
                />
              ))}

              {/* Seat sockets */}
              {slots.slice(0, sessionNodes.length).map((slot, sIdx) => (
                <circle
                  key={`sock-${sIdx}`}
                  cx={(slot.x / 100) * vbW}
                  cy={(slot.y / 100) * vbH}
                  r={isMobile ? 24 : 26}
                  fill="var(--council-seat-socket)"
                  stroke="var(--council-table-stroke)"
                  strokeWidth="1"
                  opacity="0.88"
                />
              ))}

              {/* Active Speaker Spotlight Beam */}
              {activeSeatLoc && (() => {
                const tx = (activeSeatLoc.slot.x / 100) * vbW;
                const ty = (activeSeatLoc.slot.y / 100) * vbH;
                const dx = tx - tableCx;
                const dy = ty - tableCy;
                const len = Math.max(1, Math.hypot(dx, dy));
                const nx = -dy / len;
                const ny = dx / len;
                const spreadNear = isMobile ? 16 : 22;
                const spreadFar = isMobile ? 30 : 38;
                const pts = [
                  `${tableCx + nx * spreadNear},${tableCy + ny * spreadNear}`,
                  `${tx + nx * spreadFar},${ty + ny * spreadFar}`,
                  `${tx - nx * spreadFar},${ty - ny * spreadFar}`,
                  `${tableCx - nx * spreadNear},${tableCy - ny * spreadNear}`,
                ].join(" ");
                return (
                  <g className="ai-council-spotlight-beam">
                    <polygon points={pts} fill={`url(#${uid}-beam-grad)`} opacity="0.85" />
                    <line
                      x1={tableCx}
                      y1={tableCy}
                      x2={tx}
                      y2={ty}
                      stroke="var(--accent)"
                      strokeWidth="1.6"
                      strokeDasharray="4 4"
                      opacity="0.55"
                    />
                  </g>
                );
              })()}

              {/* SVG Clash Arcs between opposing seats */}
              {clashArcs.map((arc) => {
                const isFocused = focusedConflict?.index === arc.conflictIndex;
                const d = `M ${arc.x1} ${arc.y1} Q ${arc.cx} ${arc.cy} ${arc.x2} ${arc.y2}`;
                return (
                  <g
                    key={`arc-${arc.conflictIndex}`}
                    className={`ai-council-clash-arc-group${isFocused ? " is-focused" : " is-overview"}`}
                  >
                    {isFocused && (
                      <path
                        d={d}
                        fill="none"
                        stroke={`url(#${uid}-clash-${arc.conflictIndex})`}
                        strokeWidth="8"
                        strokeLinecap="round"
                        opacity="0.16"
                      />
                    )}
                    <path
                      d={d}
                      fill="none"
                      stroke={`url(#${uid}-clash-${arc.conflictIndex})`}
                      strokeWidth={isFocused ? "2.6" : "1.8"}
                      strokeLinecap="round"
                      strokeDasharray={isFocused ? "8 5" : "5 5"}
                      opacity={isFocused ? "0.92" : "0.45"}
                      className={isFocused ? "ai-council-clash-arc-flow" : undefined}
                    />
                    <circle
                      cx={arc.x1}
                      cy={arc.y1}
                      r={isFocused ? 4.5 : 3.2}
                      fill="var(--council-camp-left)"
                      opacity={isFocused ? "0.95" : "0.6"}
                    />
                    <circle
                      cx={arc.x2}
                      cy={arc.y2}
                      r={isFocused ? 4.5 : 3.2}
                      fill="var(--council-camp-right)"
                      opacity={isFocused ? "0.95" : "0.6"}
                    />
                  </g>
                );
              })}

              {/* SVG Consensus Arcs between agreeing seats */}
              {consensusArcs.map((arc, idx) => {
                const d = `M ${arc.x1} ${arc.y1} Q ${arc.cx} ${arc.cy} ${arc.x2} ${arc.y2}`;
                return (
                  <g key={`cons-arc-${idx}`} className="ai-council-consensus-arc-group is-focused">
                    <path
                      d={d}
                      fill="none"
                      stroke={`url(#${uid}-consensus-${idx})`}
                      strokeWidth="8"
                      strokeLinecap="round"
                      opacity="0.14"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={`url(#${uid}-consensus-${idx})`}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="7 5"
                      opacity="0.92"
                      className="ai-council-clash-arc-flow"
                    />
                    <circle cx={arc.x1} cy={arc.y1} r={4.4} fill="var(--council-consensus-ink)" opacity="0.95" />
                    <circle cx={arc.x2} cy={arc.y2} r={4.4} fill="var(--council-consensus-mid)" opacity="0.95" />
                  </g>
                );
              })}
            </svg>

            {/* Clickable Clash Midpoint Badges */}
            {clashArcs.map((arc) => {
              const isFocused = focusedConflict?.index === arc.conflictIndex;
              return (
                <button
                  key={`arc-btn-${arc.conflictIndex}`}
                  type="button"
                  className={`ai-council-arc-badge${isFocused ? " is-focused" : ""}`}
                  style={{ left: `${arc.apexXPct}%`, top: `${arc.apexYPct}%` }}
                  aria-label={`预览分歧：${arc.title}`}
                  onClick={() => openConflictPreview(arc.conflictIndex)}
                >
                  <Swords size={11} aria-hidden="true" />
                  <span>分歧{conflicts.length > 1 ? ` ${arc.conflictIndex + 1}` : ""}</span>
                </button>
              );
            })}

            {/* Clickable Consensus Midpoint Badge */}
            {focusedConsensus && consensusArcs[0] && (
              <button
                type="button"
                className="ai-council-arc-badge is-consensus is-focused"
                style={{ left: `${consensusArcs[0].apexXPct}%`, top: `${consensusArcs[0].apexYPct}%` }}
                aria-label={`预览共识：${focusedConsensus.title}`}
                onClick={() => openConsensusPreview(focusedConsensus.index)}
              >
                <Handshake size={11} aria-hidden="true" />
                <span>
                  共识
                  {consensuses.length > 1 ? ` ${focusedConsensus.index + 1}` : ""}
                </span>
              </button>
            )}

            {/* Center Core Dial */}
            {focusedConsensus || (centerDisplayConsensus && !centerDisplayConflict) ? (
              (() => {
                const cons = focusedConsensus ?? centerDisplayConsensus!;
                return (
                  <button
                    type="button"
                    className={`ai-council-core-dial is-consensus-card${focusedConsensus ? " is-spotlight" : ""}`}
                    onClick={() => {
                      if (
                        preview?.kind === "consensus" &&
                        preview.index === cons.index &&
                        consensuses.length > 1
                      ) {
                        openConsensusPreview((cons.index + 1) % consensuses.length);
                      } else {
                        openConsensusPreview(cons.index);
                      }
                    }}
                    aria-label={`共识焦点：${cons.title}，点击预览或切换`}
                  >
                    <svg
                      className="ai-council-core-ring"
                      viewBox="0 0 236 144"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <rect
                        x="2"
                        y="2"
                        width="232"
                        height="140"
                        rx="22"
                        fill="none"
                        stroke="var(--council-dial-track)"
                        strokeWidth="2.4"
                        vectorEffect="non-scaling-stroke"
                      />
                      <rect
                        x="2"
                        y="2"
                        width="232"
                        height="140"
                        rx="22"
                        fill="none"
                        stroke="var(--council-consensus-ink)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        pathLength={100}
                        strokeDasharray="100"
                        strokeDashoffset={100 - roundProgressPct}
                      />
                    </svg>
                    <div className="ai-council-core-inner">
                      <div className="ai-council-core-top-row">
                        <span className="ai-council-core-eyebrow is-consensus">
                          <Handshake size={11} aria-hidden="true" />
                          <span>
                            共识焦点 {String(cons.index + 1).padStart(2, "0")}/
                            {String(consensuses.length).padStart(2, "0")}
                          </span>
                        </span>
                        {consensuses.length > 1 && <span className="ai-council-core-switch">点切换</span>}
                      </div>
                      <strong className="ai-council-core-title is-conflict">
                        {shortenText(cons.title, isMobile ? 20 : 26)}
                      </strong>
                      <span className="ai-council-core-sub is-consensus-summary">
                        {shortenText(
                          cons.detail.startsWith(`${cons.title}：`) || cons.detail.startsWith(`${cons.title}:`)
                            ? cons.detail.slice(cons.title.length + 1).trim()
                            : cons.detail,
                          isMobile ? 28 : 38,
                        )}
                      </span>
                    </div>
                  </button>
                );
              })()
            ) : centerDisplayConflict ? (
              <button
                type="button"
                className={`ai-council-core-dial is-conflict-card${focusedConflict ? " is-spotlight" : ""}`}
                onClick={() => {
                  if (
                    preview?.kind === "conflict" &&
                    preview.index === centerDisplayConflict.index &&
                    conflicts.length > 1
                  ) {
                    openConflictPreview((centerDisplayConflict.index + 1) % conflicts.length);
                  } else {
                    openConflictPreview(centerDisplayConflict.index);
                  }
                }}
                aria-label={`核心分歧焦点：${centerDisplayConflict.title}，点击预览或切换`}
              >
                <svg
                  className="ai-council-core-ring"
                  viewBox="0 0 236 144"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect
                    x="2"
                    y="2"
                    width="232"
                    height="140"
                    rx="22"
                    fill="none"
                    stroke="var(--council-dial-track)"
                    strokeWidth="2.4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <rect
                    x="2"
                    y="2"
                    width="232"
                    height="140"
                    rx="22"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    pathLength={100}
                    strokeDasharray="100"
                    strokeDashoffset={100 - roundProgressPct}
                  />
                </svg>
                <div className="ai-council-core-inner">
                  <div className="ai-council-core-top-row">
                    <span className="ai-council-core-eyebrow is-clash">
                      <Zap size={11} aria-hidden="true" />
                      <span>
                        核心分歧 {String(centerDisplayConflict.index + 1).padStart(2, "0")}/
                        {String(conflicts.length).padStart(2, "0")}
                      </span>
                    </span>
                    {conflicts.length > 1 && <span className="ai-council-core-switch">点切换</span>}
                  </div>
                  <strong className="ai-council-core-title is-conflict">
                    {shortenText(centerDisplayConflict.title, isMobile ? 20 : 26)}
                  </strong>
                  <div className="ai-council-core-vs-row">
                    <span className="ai-council-core-side is-left">
                      <span className="ai-council-core-side-who">
                        <span className="ai-council-camp-dot is-left" aria-hidden="true" />
                        <span>{shortenText(centerDisplayConflict.left.speakerNames[0] || "甲方", 6)}</span>
                      </span>
                      <span className="ai-council-core-side-stance">
                        {shortenText(centerDisplayConflict.left.stance, isMobile ? 12 : 15)}
                      </span>
                    </span>
                    <span className="ai-council-core-vs-token">VS</span>
                    <span className="ai-council-core-side is-right">
                      <span className="ai-council-core-side-who">
                        <span className="ai-council-camp-dot is-right" aria-hidden="true" />
                        <span>{shortenText(centerDisplayConflict.right.speakerNames[0] || "乙方", 6)}</span>
                      </span>
                      <span className="ai-council-core-side-stance">
                        {shortenText(centerDisplayConflict.right.stance, isMobile ? 12 : 15)}
                      </span>
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <div
                className={`ai-council-core-dial${active ? " is-live" : ""}${waitingUser ? " is-waiting-user" : ""}`}
                role={waitingUser ? "button" : undefined}
                tabIndex={waitingUser ? 0 : undefined}
                onClick={waitingUser ? () => openSeatPreview("user") : undefined}
                onKeyDown={
                  waitingUser
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openSeatPreview("user");
                        }
                      }
                    : undefined
                }
              >
                <svg
                  className="ai-council-core-ring"
                  viewBox="0 0 220 112"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect
                    x="2"
                    y="2"
                    width="216"
                    height="108"
                    rx="22"
                    fill="none"
                    stroke="var(--council-dial-track)"
                    strokeWidth="2.4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <rect
                    x="2"
                    y="2"
                    width="216"
                    height="108"
                    rx="22"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    pathLength={100}
                    strokeDasharray="100"
                    strokeDashoffset={100 - roundProgressPct}
                  />
                  {active && (
                    <rect
                      x="2"
                      y="2"
                      width="216"
                      height="108"
                      rx="22"
                      fill="none"
                      stroke="var(--council-dial-glow)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                      pathLength={100}
                      strokeDasharray="22 78"
                      className="ai-council-core-ring-orbit"
                    />
                  )}
                </svg>
                <div className="ai-council-core-inner">
                  <span className="ai-council-core-eyebrow">
                    <Sparkles size={11} aria-hidden="true" />
                    <span>
                      {modeLabel} · 第 {Math.max(1, session.current_round || 1)}/{session.max_rounds} 轮
                    </span>
                  </span>
                  <strong className="ai-council-core-title">
                    {active
                      ? session.current_speaker_name
                        ? `${session.current_speaker_name} 思考中…`
                        : "讨论进行中…"
                      : waitingUser
                        ? "轮到你发言"
                        : "圆桌议事完成"}
                  </strong>
                  <span className="ai-council-core-sub">
                    {waitingUser
                      ? "点任一席位先看完整观点，或下方直接回复"
                      : conflicts.length > 0
                        ? `已提炼 ${conflicts.length} 组交锋`
                        : `${session.messages.length} 条有效发言`}
                  </span>
                </div>
              </div>
            )}

            {/* Session Seat Standees + Quote Bubbles */}
            {sessionNodes.map((node, idx) => {
              const slot = slots[idx] || slots[0];
              const isHuman = node.kind === "human";
              const speakerId = node.id;
              const isThinking = !isHuman && active && session.current_speaker_id === speakerId;
              const isHumanTurn = isHuman && waitingUser;
              const isActiveSeat = isThinking || isHumanTurn;

              const inLeft = focusedLeftIds.has(speakerId);
              const inRight = focusedRightIds.has(speakerId);
              const inCons = focusedConsensusIds.has(speakerId);
              const isPreviewSelected = preview?.kind === "seat" && preview.speakerId === speakerId;
              const isBystander =
                hasSpotlightFocus &&
                (hasConsensusSpotlight ? !inCons : !inLeft && !inRight);
              const campClass = hasConsensusSpotlight
                ? inCons
                  ? " is-consensus"
                  : ""
                : inLeft
                  ? " is-camp-left"
                  : inRight
                    ? " is-camp-right"
                    : "";
              const latest = sessionLatestBySpeaker.get(speakerId);

              const displayName = isHuman ? "我（真人）" : node.seat.name;
              const displayLens = isHuman
                ? waitingUser
                  ? "轮到你发言"
                  : "同桌参与"
                : isThinking
                  ? "正在思考…"
                  : node.seat.lens;
              const paletteClass = isHuman ? "is-human" : `is-seat-${idx % 6}`;

              return (
                <div
                  key={speakerId}
                  className={`ai-council-seat-anchor is-session ${paletteClass} is-bubble-${slot.bubblePos} is-edge-${slot.edge}${isActiveSeat ? " is-speaking" : ""}${campClass}${isBystander ? " is-bystander" : ""}${isPreviewSelected ? " is-preview-active" : ""}`}
                  style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                >
                  {latest?.tldr && (
                    <div className="ai-council-stage-bubble-wrap">
                      <button
                        type="button"
                        className={`ai-council-stage-bubble${campClass}${isPreviewSelected ? " is-preview-active" : ""}`}
                        onClick={() => openSeatPreview(speakerId, latest.msg.id)}
                        title={isHuman ? "速览我的发言观点" : `速览 ${displayName} 完整观点`}
                      >
                        {isHuman && <MessageSquareText size={11} aria-hidden="true" />}
                        <span>{latest.tldr}</span>
                      </button>
                    </div>
                  )}

                  <div
                    role="button"
                    tabIndex={0}
                    className={`ai-council-medallion ${paletteClass}${isActiveSeat ? " is-speaking" : ""}${campClass}${isPreviewSelected ? " is-preview-active" : ""}`}
                    aria-pressed={isPreviewSelected}
                    aria-label={
                      isHumanTurn
                        ? "我（真人），点击查看发言或前往输入框"
                        : `${displayName}，点击就地速览完整观点`
                    }
                    onClick={() => openSeatPreview(speakerId, latest?.msg.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openSeatPreview(speakerId, latest?.msg.id);
                      }
                    }}
                  >
                    <span className="ai-council-medallion-glyph" aria-hidden="true">
                      {isHuman ? <User size={18} /> : node.seat.name.slice(0, 1)}
                    </span>
                    <span className={`ai-council-stage-order${isHuman ? " is-human" : ""}`}>
                      {isHuman ? "我" : idx + 1}
                    </span>
                    {!isHuman && canQuickReply && (
                      <button
                        type="button"
                        className="ai-council-stage-reply-chip"
                        title={`@回复 ${node.seat.name}`}
                        aria-label={`@回复 ${node.seat.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickReply?.(node.seat.name);
                        }}
                      >
                        <AtSign size={11} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className={`ai-council-nameplate${isHuman ? " is-human" : ""}${campClass}`}>
                    <span className="ai-council-stage-name">{displayName}</span>
                    <span className="ai-council-stage-lens">
                      {hasConsensusSpotlight && inCons ? (
                        <span className="ai-council-camp-tag is-consensus">共识</span>
                      ) : (inLeft || inRight) ? (
                        <span className={`ai-council-camp-tag ${inLeft ? "is-left" : "is-right"}`}>
                          {inLeft ? "甲方" : "乙方"}
                        </span>
                      ) : null}
                      <span>{displayLens}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {renderPreviewCard()}
        </>
      )}
    </section>
  );
}

export type CouncilFloatingStageTriggerProps = {
  session: CouncilSessionDetail;
  onOpen: () => void;
  open?: boolean;
};

export function CouncilFloatingStageTrigger({
  session,
  onOpen,
  open = false,
}: CouncilFloatingStageTriggerProps) {
  const active = isSessionActive(session.status);
  const waitingUser = session.status === "waiting_user";
  const conflictsCount = useMemo(() => extractStageConflicts(session).length, [session]);
  const consensusesCount = useMemo(() => extractStageConsensuses(session).length, [session]);

  const metaText = active
    ? `第 ${Math.max(1, session.current_round)}/${session.max_rounds} 轮`
    : waitingUser
      ? "轮到你"
      : conflictsCount > 0 || consensusesCount > 0
        ? `${conflictsCount}分歧 · ${consensusesCount}共识`
        : `${session.participants.length} 席`;

  return (
    <button
      type="button"
      className={`ai-council-float-trigger${active ? " is-live" : ""}`}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label="打开悬浮立体圆桌"
      onClick={onOpen}
    >
      <span
        className={`ai-council-dot ${active || waitingUser ? "is-iris" : "is-green"}`}
        aria-hidden="true"
      />
      <Disc size={15} aria-hidden="true" />
      <span className="ai-council-float-trigger-label">圆桌</span>
      <span className="ai-council-float-trigger-meta">{metaText}</span>
    </button>
  );
}

export type CouncilFloatingStageModalProps = {
  open: boolean;
  onClose: () => void;
  session: CouncilSessionDetail;
  onFocusMessage: (messageId: string) => void;
  onQuickReply?: (speakerName: string) => void;
  onFocusHumanTurn?: () => void;
};

export function CouncilFloatingStageModal({
  open,
  onClose,
  session,
  onFocusMessage,
  onQuickReply,
  onFocusHumanTurn,
}: CouncilFloatingStageModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const suppressRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    suppressRestoreFocusRef.current = false;
    const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panelRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (!suppressRestoreFocusRef.current && prevFocused && prevFocused.isConnected) {
        prevFocused.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const portalRoot = document.querySelector(".radix-themes") ?? document.body;

  const handleJumpMessage = (messageId: string) => {
    suppressRestoreFocusRef.current = true;
    onClose();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        onFocusMessage(messageId);
      });
    });
  };

  const handleReply = (speakerName: string) => {
    suppressRestoreFocusRef.current = true;
    onClose();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        onQuickReply?.(speakerName);
      });
    });
  };

  const handleFocusHuman = () => {
    suppressRestoreFocusRef.current = true;
    onClose();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        onFocusHumanTurn?.();
      });
    });
  };

  return createPortal(
    <div
      className="ai-council-float-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="立体圆桌"
        tabIndex={-1}
        className="ai-council-float-dialog"
      >
        <div className="ai-council-float-grabber" aria-hidden="true" />
        <header className="ai-council-float-head">
          <div className="ai-council-float-title-wrap">
            <span className="ai-council-float-badge">
              <Disc size={14} aria-hidden="true" />
              <span>立体圆桌</span>
            </span>
            <span className="ai-council-float-topic">{session.topic}</span>
          </div>
          <div className="ai-council-float-head-actions">
            <kbd className="ai-council-float-esc" aria-hidden="true">
              Esc
            </kbd>
            <button
              type="button"
              className="ai-council-icon-btn"
              aria-label="关闭悬浮圆桌"
              onClick={onClose}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="ai-council-float-body">
          <CouncilRoundtableStage
            mode="session"
            session={session}
            collapsed={false}
            onToggleCollapsed={onClose}
            onFocusMessage={handleJumpMessage}
            onQuickReply={onQuickReply ? handleReply : undefined}
            onFocusHumanTurn={onFocusHumanTurn ? handleFocusHuman : undefined}
            inFloatingModal
          />
        </div>
      </div>
    </div>,
    portalRoot,
  );
}
