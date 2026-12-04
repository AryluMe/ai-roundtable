import React, { useMemo } from "react";
import { AtSign, ChevronDown, ChevronUp, CircleAlert, RotateCcw, User } from "lucide-react";
import { CouncilInlineText, CouncilRichText } from "./CouncilRichText";
import {
  detectTurnInteractions,
  formatLatency,
  formatReadTime,
  resolveMessageReadingMeta,
  type CouncilMessage,
  type CouncilParticipant,
  type CouncilProseBlock,
  type CouncilReadingMode,
} from "./ai-council-model";

export type CouncilTurnCardProps = {
  msg: CouncilMessage;
  participants?: ReadonlyArray<CouncilParticipant>;
  readingMode: CouncilReadingMode;
  expanded: boolean;
  onToggleExpand: () => void;
  reasoningOpen: boolean;
  onToggleReasoning: () => void;
  cardDomId?: string;
  showReplyButton?: boolean;
  onReplyToSpeaker?: (speakerName: string) => void;
  canRetryFailed?: boolean;
  retrying?: boolean;
  retryError?: string;
  onRetryFailed?: () => void;
};

function renderBlocks(blocks: CouncilProseBlock[]) {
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

/**
 * Shared speaker turn card with zero-extra-LLM TL;DR strip, optional quote pills,
 * and smooth 2-paragraph progressive collapse for long speeches.
 */
export function CouncilTurnCard({
  msg,
  participants = [],
  readingMode,
  expanded,
  onToggleExpand,
  reasoningOpen,
  onToggleReasoning,
  cardDomId,
  showReplyButton = false,
  onReplyToSpeaker,
  canRetryFailed = false,
  retrying = false,
  retryError = "",
  onRetryFailed,
}: CouncilTurnCardProps) {
  const isUser = msg.speaker_id === "user";
  const streaming = msg.status === "streaming";
  const failed = msg.status === "failed" || msg.status === "partial";
  const hasBody = Boolean(msg.content.trim());
  const latency = formatLatency(msg.latency_ms);
  const reasoningText = (msg.reasoning ?? "").trim();
  const hasReasoning = Boolean(reasoningText);
  const reading = !streaming && !failed ? resolveMessageReadingMeta(msg) : null;
  const readTimeText = !isUser && reading ? formatReadTime(reading.readSeconds) : "";
  const isCollapsed = Boolean(!isUser && reading && readingMode === "compact" && reading.isCollapsible && !expanded);
  const showCollapseToggle = Boolean(!isUser && reading && readingMode === "compact" && reading.isCollapsible);
  const previewBlocks = reading && isCollapsed ? reading.blocks.slice(0, 2) : [];
  const interaction = useMemo(
    () => (failed ? null : detectTurnInteractions(msg, participants)),
    [failed, msg, participants],
  );
  const seatIdx = useMemo(() => {
    if (isUser || participants.length === 0) return -1;
    return participants.findIndex((p) => p.id === msg.speaker_id || p.name === msg.speaker_name);
  }, [isUser, msg.speaker_id, msg.speaker_name, participants]);

  return (
    <article
      id={cardDomId}
      className={`ai-council-turn-card${failed ? " is-failed" : ""}${isUser ? " is-user" : ""}`}
    >
      <header className="ai-council-turn-head">
        <div className="ai-council-turn-speaker">
          <span
            className={`ai-council-avatar${isUser ? " is-user" : ""}${seatIdx >= 0 ? ` is-seat-${seatIdx % 6}` : ""}`}
            aria-hidden="true"
          >
            {isUser ? <User size={13} /> : msg.speaker_name.slice(0, 1)}
          </span>
          <strong>{isUser ? "我" : msg.speaker_name}</strong>
          <span className="ai-council-seat-lens">{msg.speaker_lens || (isUser ? "真人入座" : "")}</span>
          {interaction ? (
            <span className={`ai-council-interaction-pill is-${interaction.kind}`}>{interaction.label}</span>
          ) : msg.reply_to_speaker_name ? (
            <span className="ai-council-reply-target">@回复 {msg.reply_to_speaker_name}</span>
          ) : null}
        </div>
        <div className="ai-council-turn-source">
          {!isUser ? (
            <>
              <span className="ai-council-model-tag">{msg.model}</span>
              {readTimeText && <span>{readTimeText}</span>}
              {latency && <span>{latency}</span>}
              {showReplyButton && !failed && onReplyToSpeaker && (
                <button
                  type="button"
                  className="ai-council-inline-reply-btn"
                  onClick={() => onReplyToSpeaker(msg.speaker_name)}
                >
                  <AtSign size={12} aria-hidden="true" />
                  <span>回复</span>
                </button>
              )}
            </>
          ) : (
            <span className="ai-council-tier-tag is-user">真人发言</span>
          )}
        </div>
      </header>

      {(streaming || failed) ? (
        <>
        <div className="ai-council-turn-error" role="status">
          <CircleAlert size={16} aria-hidden="true" />
          <div className="ai-council-turn-error-text">
            <span>{streaming ? "正在接收发言…" : hasBody ? "连接中断，已保留以下片段。" : (msg.error_note || "模型未响应")}</span>
            {retryError && <span className="ai-council-turn-retry-err">{retryError}</span>}
          </div>
          {failed && canRetryFailed && onRetryFailed && (
            <button
              type="button"
              className="ai-council-retry-turn-btn"
              onClick={onRetryFailed}
              disabled={retrying}
            >
              <RotateCcw size={13} className={retrying ? "is-spinning" : ""} aria-hidden="true" />
              <span>{retrying ? "重试中..." : "重试发言"}</span>
            </button>
          )}
        </div>
        {hasBody && <CouncilRichText text={msg.content} className="ai-council-turn-body" />}
        </>
      ) : reading ? (
        <>
          {!isUser && reading.tldr && (
            <div className="ai-council-tldr-strip">
              <span className="ai-council-tldr-badge">核心观点</span>
              <span className="ai-council-tldr-text">{reading.tldr}</span>
            </div>
          )}

          {isCollapsed ? (
            <div className="ai-council-turn-preview">
              <div className="ai-council-turn-body">{renderBlocks(previewBlocks)}</div>
              <div className="ai-council-turn-fade" aria-hidden="true" />
            </div>
          ) : (
            <CouncilRichText text={reading.displayContent} className="ai-council-turn-body" />
          )}

          {showCollapseToggle && (
            <div className="ai-council-expand-row">
              <button
                type="button"
                className="ai-council-expand-btn"
                aria-expanded={!isCollapsed}
                onClick={onToggleExpand}
              >
                {isCollapsed ? (
                  <>
                    <span>展开全文（约 {reading.charCount} 字）</span>
                    <ChevronDown size={14} aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <span>收起长文</span>
                    <ChevronUp size={14} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          )}
        </>
      ) : null}

      {hasReasoning && (
        <div className="ai-council-reasoning-wrap">
          <button
            type="button"
            className="ai-council-reasoning-toggle"
            aria-expanded={reasoningOpen}
            onClick={onToggleReasoning}
          >
            {reasoningOpen ? <ChevronUp size={13} aria-hidden="true" /> : <ChevronDown size={13} aria-hidden="true" />}
            <span>{reasoningOpen ? "收起思考" : "查看思考"}</span>
          </button>
          {reasoningOpen && <div className="ai-council-reasoning-box">{reasoningText}</div>}
        </div>
      )}
    </article>
  );
}
