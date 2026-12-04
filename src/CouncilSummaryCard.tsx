import React from "react";
import { ChevronDown, ChevronUp, CircleAlert, Scale, Target, Zap } from "lucide-react";
import { CouncilInlineText, CouncilRichText } from "./CouncilRichText";
import {
  formatLatency,
  getSummaryModeDisplay,
  isStructuredDivergence,
  splitLegacyDivergence,
  splitVerdictLead,
  type CouncilDiscussionMode,
  type CouncilDivergenceItem,
  type CouncilSummary,
  type CouncilSummaryLabels,
} from "./ai-council-model";

export type CouncilSummaryCardProps = {
  summary: CouncilSummary;
  labels: CouncilSummaryLabels;
  discussionMode?: CouncilDiscussionMode | string;
  reasoningOpen: boolean;
  onToggleReasoning: () => void;
  cardRef?: React.RefObject<HTMLElement | null>;
};

function formatIndex(idx: number): string {
  return String(idx + 1).padStart(2, "0");
}

function DivergenceCard({
  item,
  index,
  badgeText,
  cruxLabel,
}: {
  item: CouncilDivergenceItem;
  index: number;
  badgeText: string;
  cruxLabel: string;
}) {
  if (isStructuredDivergence(item)) {
    const isTwoSides = item.sides.length === 2;
    return (
      <article className="ai-council-vs-card">
        <div className="ai-council-vs-head">
          <span className="ai-council-index-pill is-clash">
            <Zap size={11} aria-hidden="true" />
            <span>{formatIndex(index)}</span>
          </span>
          <h5 className="ai-council-vs-title">
            <CouncilInlineText text={item.title} />
          </h5>
        </div>

        {item.sides.length > 0 && (
          <div className={`ai-council-vs-grid${isTwoSides ? " is-pair" : " is-multi"}`}>
            {item.sides.map((side, sIdx) => {
              const campClass = sIdx === 0 ? " is-camp-left" : sIdx === 1 ? " is-camp-right" : "";
              return (
                <React.Fragment key={sIdx}>
                  {isTwoSides && sIdx === 1 && (
                    <div className="ai-council-vs-badge" aria-hidden="true">
                      <Zap size={11} aria-hidden="true" />
                      <span>{badgeText}</span>
                    </div>
                  )}
                  <div className={`ai-council-vs-side${campClass}`}>
                    {side.speakers.length > 0 && (
                      <div className="ai-council-vs-speakers">
                        {side.speakers.map((sp, spIdx) => (
                          <span key={spIdx} className={`ai-council-vs-speaker-chip${campClass}`}>
                            <span className="ai-council-vs-monogram" aria-hidden="true">
                              {sp.slice(0, 1)}
                            </span>
                            <span>{sp}</span>
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="ai-council-vs-stance">
                      <CouncilInlineText text={side.stance} />
                    </p>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        )}

        {item.crux && (
          <div className="ai-council-vs-crux">
            <span className="ai-council-vs-crux-label">
              <Target size={12} aria-hidden="true" />
              <span>{cruxLabel}</span>
            </span>
            <span className="ai-council-vs-crux-text">
              <CouncilInlineText text={item.crux} />
            </span>
          </div>
        )}
      </article>
    );
  }

  // Backward-compatible full-width editorial rendering for legacy string divergences.
  const { title, body } = splitLegacyDivergence(item);
  return (
    <article className="ai-council-vs-card is-legacy">
      <div className="ai-council-vs-head">
        <span className="ai-council-index-pill is-clash">
          <Zap size={11} aria-hidden="true" />
          <span>{formatIndex(index)}</span>
        </span>
        {title ? (
          <h5 className="ai-council-vs-title">
            <CouncilInlineText text={title} />
          </h5>
        ) : null}
      </div>
      <p className="ai-council-legacy-body">
        <CouncilInlineText text={body} />
      </p>
    </article>
  );
}

/**
 * Shared magazine-grade moderator synthesis card (zero private app imports).
 * Renders full-width verdict hero, VS confrontation cards (plus graceful legacy string support),
 * and scannable short-card grids for consensuses & follow-up questions.
 */
export function CouncilSummaryCard({
  summary,
  labels,
  discussionMode,
  reasoningOpen,
  onToggleReasoning,
  cardRef,
}: CouncilSummaryCardProps) {
  const verdictParts = splitVerdictLead(summary.verdict);
  const divergences = summary.divergences ?? [];
  const consensuses = summary.consensuses ?? [];
  const questions = summary.questions ?? [];
  const reasoningText = (summary.reasoning ?? "").trim();
  const modeDisp = getSummaryModeDisplay(discussionMode);
  const countUnit = labels.count_unit || modeDisp.countUnit;
  const badgeText = labels.badge || modeDisp.badge;
  const cruxLabel = labels.crux || modeDisp.cruxLabel;

  return (
    <section ref={cardRef} className="ai-council-summary-card" aria-label="主持人收敛总结">
      <header className="ai-council-summary-head">
        <span className="ai-council-summary-title">
          <span className="ai-council-summary-icon" aria-hidden="true">
            <Scale size={17} />
          </span>
          主持人收敛总结
        </span>
        {summary.route && (
          <div className="ai-council-turn-source">
            <span className="ai-council-model-tag">{summary.route.model}</span>
            {formatLatency(summary.latency_ms) && <span>{formatLatency(summary.latency_ms)}</span>}
          </div>
        )}
      </header>

      {summary.status !== "succeeded" ? (
        <div className="ai-council-turn-error" role="status">
          <CircleAlert size={16} aria-hidden="true" />
          <span>总结未生成：{summary.error || "主持人模型调用失败"}</span>
        </div>
      ) : (
        <div className="ai-council-summary-sections">
          {verdictParts.lead && (
            <div className="ai-council-verdict-hero">
              <p className="ai-council-verdict-lead">
                <CouncilInlineText text={verdictParts.lead} />
              </p>
              {verdictParts.rest && (
                <CouncilRichText text={verdictParts.rest} className="ai-council-verdict-detail" />
              )}
            </div>
          )}

          {divergences.length > 0 && (
            <div className="ai-council-summary-section is-divergences-arena">
              <div className="ai-council-summary-section-head">
                <h4>
                  <Zap size={14} aria-hidden="true" />
                  <span>{labels.divergences}</span>
                </h4>
                <span className="ai-council-summary-count is-arena">
                  {divergences.length} {countUnit}
                </span>
              </div>
              <div className="ai-council-vs-list">
                {divergences.map((item, idx) => (
                  <DivergenceCard
                    key={idx}
                    item={item}
                    index={idx}
                    badgeText={badgeText}
                    cruxLabel={cruxLabel}
                  />
                ))}
              </div>
            </div>
          )}

          {consensuses.length > 0 && (
            <div className="ai-council-summary-section is-quiet">
              <div className="ai-council-summary-section-head">
                <h4>{labels.consensuses}</h4>
              </div>
              <div className="ai-council-short-grid">
                {consensuses.map((item, idx) => (
                  <div key={idx} className="ai-council-short-card">
                    <span className="ai-council-index-pill is-neutral">{formatIndex(idx)}</span>
                    <p className="ai-council-short-text">
                      <CouncilInlineText text={item} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {questions.length > 0 && (
            <div className="ai-council-summary-section is-quiet">
              <div className="ai-council-summary-section-head">
                <h4>{labels.questions}</h4>
              </div>
              <div className="ai-council-short-grid">
                {questions.map((item, idx) => (
                  <div key={idx} className="ai-council-short-card is-question">
                    <span className="ai-council-index-pill">{formatIndex(idx)}</span>
                    <p className="ai-council-short-text">
                      <CouncilInlineText text={item} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {Boolean(reasoningText) && (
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
    </section>
  );
}
