import React from "react";
import { Button, Spinner } from "@radix-ui/themes";
import {
  AtSign,
  Disc,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Link2,
  Send,
  SkipForward,
  Sparkles,
  X,
} from "lucide-react";
import { CouncilMaterialsBar } from "./CouncilMaterialsBar";
import {
  FOCUS_TAG_SUGGESTIONS,
  STANCE_VIBE_OPTIONS,
  type CouncilMaterialItem,
  type CouncilReasoningDepth,
  type CouncilReasoningDepthOption,
  type CouncilSessionDetail,
  type CouncilStanceVibe,
} from "./ai-council-model";

export function CouncilSessionMetaStrip({ detail }: { detail: CouncilSessionDetail }) {
  const webSearch = detail.web_search;
  const sources = webSearch?.sources ?? [];
  const materials = detail.materials ?? [];
  const focusTags = detail.focus_tags ?? [];
  const vibeLabel =
    detail.stance_vibe && detail.stance_vibe !== "balanced"
      ? STANCE_VIBE_OPTIONS.find((v) => v.id === detail.stance_vibe)?.label || ""
      : "";

  const showSearchStatus =
    Boolean(webSearch) &&
    webSearch!.status !== "disabled" &&
    webSearch!.status !== "succeeded" &&
    Boolean(webSearch!.message);

  if (!vibeLabel && focusTags.length === 0 && !showSearchStatus && sources.length === 0 && materials.length === 0) {
    return null;
  }

  return (
    <div className="ai-council-session-extras">
      {(vibeLabel || focusTags.length > 0) && (
        <div className="ai-council-meta-tags">
          {vibeLabel && <span className="ai-council-meta-pill">氛围：{vibeLabel}</span>}
          {focusTags.map((tag) => (
            <span key={tag} className="ai-council-meta-pill">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {showSearchStatus && (
        <div className="ai-council-search-status-note" role="status">
          <Globe size={14} aria-hidden="true" />
          <span>{webSearch!.message}</span>
        </div>
      )}

      {sources.length > 0 && (
        <details className="ai-council-sources-fold">
          <summary>
            <Globe size={14} aria-hidden="true" />
            <span>联网来源（{sources.length} 条）</span>
          </summary>
          <ul className="ai-council-sources-list">
            {sources.map((src, idx) => (
              <li key={`${src.url}-${idx}`}>
                <a href={src.url} target="_blank" rel="noopener noreferrer">
                  <span>{src.title || src.url}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                {(src.site_name || src.date) && (
                  <span className="ai-council-source-meta">
                    {[src.site_name, src.date].filter(Boolean).join(" · ")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      {materials.length > 0 && (
        <details className="ai-council-sources-fold">
          <summary>
            <FileText size={14} aria-hidden="true" />
            <span>参考素材（{materials.length} 份）</span>
          </summary>
          <div className="ai-council-session-materials-list">
            {materials.map((mat) => (
              <div key={mat.id} className="ai-council-session-material-card">
                <div className="ai-council-session-material-head">
                  {mat.kind === "image" && mat.thumb_url ? (
                    <img src={mat.thumb_url} alt={mat.title} className="ai-council-session-material-thumb" />
                  ) : (
                    <span className="ai-council-material-icon" aria-hidden="true">
                      {mat.kind === "image" ? <ImageIcon size={14} /> : mat.kind === "url" ? <Link2 size={14} /> : <FileText size={14} />}
                    </span>
                  )}
                  <div className="ai-council-session-material-meta">
                    <strong>{mat.title}</strong>
                    <span>
                      {mat.kind === "image" ? "图片识别" : mat.kind === "url" ? "网页正文" : "文件文本"} · {mat.char_count} 字
                      {mat.thumb_expired ? "（缩略图已过期清理）" : ""}
                    </span>
                  </div>
                </div>
                <p className="ai-council-session-material-summary">{mat.summary}</p>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export type CouncilHumanTurnBarProps = {
  detail: CouncilSessionDetail;
  text: string;
  onChangeText: (v: string) => void;
  replyTo: string;
  onClearReplyTo: () => void;
  materials: CouncilMaterialItem[];
  visionReady: boolean;
  onChangeMaterials: React.Dispatch<React.SetStateAction<CouncilMaterialItem[]>>;
  extractMaterial: (payload: Record<string, unknown>) => Promise<{ material: CouncilMaterialItem }>;
  maxChars: number;
  busy: boolean;
  onSpeak: () => void;
  onSkip: () => void;
  onFinish: () => void;
  onOpenFloatingStage?: () => void;
};

export function CouncilHumanTurnBar({
  detail,
  text,
  onChangeText,
  replyTo,
  onClearReplyTo,
  materials,
  onChangeMaterials,
  visionReady,
  extractMaterial,
  maxChars,
  busy,
  onSpeak,
  onSkip,
  onFinish,
  onOpenFloatingStage,
}: CouncilHumanTurnBarProps) {
  const isFinalRound = detail.current_round >= detail.max_rounds;
  return (
    <section className="ai-council-human-turn-card" aria-label="轮到你圆桌发言">
      <div className="ai-council-human-turn-head">
        <strong>轮到你发言（第 {detail.current_round}/{detail.max_rounds} 轮结束）</strong>
        <span className="ai-council-muted-note">点击上方任意席位可快速 @回复</span>
      </div>

      {replyTo && (
        <div className="ai-council-reply-pill-row">
          <span className="ai-council-reply-target">
            <AtSign size={12} aria-hidden="true" />
            <span>回复 {replyTo}</span>
            <button type="button" aria-label="取消指定回复对象" onClick={onClearReplyTo}>
              <X size={12} />
            </button>
          </span>
        </div>
      )}

      <textarea
        className="ai-council-textarea"
        rows={3}
        maxLength={maxChars}
        value={text}
        disabled={busy}
        placeholder="输入你的观点、反驳或补充条件（Ctrl/⌘ + Enter 发送）"
        onChange={(e) => onChangeText(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && text.trim() && !busy) {
            e.preventDefault();
            onSpeak();
          }
        }}
      />

      <CouncilMaterialsBar
        compact
        materials={materials}
        onChangeMaterials={onChangeMaterials}
        webSearch={false}
        onToggleWebSearch={() => {}}
        searchReady={false}
        showSearch={false}
        visionReady={visionReady}
        extractMaterial={extractMaterial}
        disabled={busy}
      />

      <div className="ai-council-human-turn-actions">
        <Button type="button" size="2" disabled={busy || !text.trim()} onClick={onSpeak}>
          {busy ? <Spinner size="1" /> : <Send size={14} aria-hidden="true" />}
          <span>{isFinalRound ? "发送并生成总结" : "发送并继续下一轮"}</span>
        </Button>
        <Button type="button" size="2" variant="soft" color="gray" disabled={busy} onClick={onSkip}>
          <SkipForward size={14} aria-hidden="true" />
          <span>这轮我先听</span>
        </Button>
        <Button type="button" size="2" variant="soft" color="gray" disabled={busy} onClick={onFinish}>
          <Sparkles size={14} aria-hidden="true" />
          <span>结束并总结</span>
        </Button>
        {onOpenFloatingStage && (
          <button
            type="button"
            className="ai-council-inline-stage-btn"
            onClick={onOpenFloatingStage}
          >
            <Disc size={14} aria-hidden="true" />
            <span>看圆桌</span>
          </button>
        )}
      </div>
    </section>
  );
}

export type CouncilFollowupBarProps = {
  detail: CouncilSessionDetail;
  text: string;
  onChangeText: (v: string) => void;
  replyTo: string;
  onClearReplyTo: () => void;
  webSearch: boolean;
  onToggleWebSearch: (next: boolean) => void;
  searchReady: boolean;
  searchDisabledReason?: string;
  materials: CouncilMaterialItem[];
  visionReady: boolean;
  onChangeMaterials: React.Dispatch<React.SetStateAction<CouncilMaterialItem[]>>;
  extractMaterial: (payload: Record<string, unknown>) => Promise<{ material: CouncilMaterialItem }>;
  maxChars: number;
  maxFollowups?: number;
  busy: boolean;
  onSubmitFollowup: () => void;
  onOpenFloatingStage?: () => void;
};

export function CouncilFollowupBar({
  detail,
  text,
  onChangeText,
  replyTo,
  onClearReplyTo,
  webSearch,
  onToggleWebSearch,
  searchReady,
  searchDisabledReason = "",
  materials,
  onChangeMaterials,
  visionReady,
  extractMaterial,
  maxChars,
  maxFollowups,
  busy,
  onSubmitFollowup,
  onOpenFloatingStage,
}: CouncilFollowupBarProps) {
  const used = detail.followup_count ?? 0;
  const reachedCap = typeof maxFollowups === "number" && used >= maxFollowups;

  return (
    <section className="ai-council-followup-card" aria-label="继续追问一轮">
      <div className="ai-council-human-turn-head">
        <strong>意犹未尽？继续追问 1 轮</strong>
        {typeof maxFollowups === "number" && (
          <span className="ai-council-muted-note">
            本场已追问 {used}/{maxFollowups} 次
          </span>
        )}
      </div>

      {replyTo && (
        <div className="ai-council-reply-pill-row">
          <span className="ai-council-reply-target">
            <AtSign size={12} aria-hidden="true" />
            <span>追问 {replyTo}</span>
            <button type="button" aria-label="取消指定回复对象" onClick={onClearReplyTo}>
              <X size={12} />
            </button>
          </span>
        </div>
      )}

      <textarea
        className="ai-council-textarea"
        rows={2}
        maxLength={maxChars}
        value={text}
        disabled={busy || reachedCap}
        placeholder={reachedCap ? "本场追问次数已用完，可基于此题再开一场新讨论" : "输入想深挖的问题或反例（再讨论 1 轮并更新总结）"}
        onChange={(e) => onChangeText(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && text.trim() && !busy && !reachedCap) {
            e.preventDefault();
            onSubmitFollowup();
          }
        }}
      />

      <CouncilMaterialsBar
        materials={materials}
        onChangeMaterials={onChangeMaterials}
        webSearch={webSearch}
        onToggleWebSearch={onToggleWebSearch}
        searchReady={searchReady}
        visionReady={visionReady}
        searchDisabledReason={searchDisabledReason}
        extractMaterial={extractMaterial}
        disabled={busy || reachedCap}
      />

      <div className="ai-council-human-turn-actions">
        <Button type="button" size="2" disabled={busy || reachedCap || !text.trim()} onClick={onSubmitFollowup}>
          {busy ? <Spinner size="1" /> : <Send size={14} aria-hidden="true" />}
          <span>{busy ? "正在追问…" : "发送追问"}</span>
        </Button>
        {onOpenFloatingStage && (
          <button
            type="button"
            className="ai-council-inline-stage-btn"
            onClick={onOpenFloatingStage}
          >
            <Disc size={14} aria-hidden="true" />
            <span>看圆桌</span>
          </button>
        )}
      </div>
    </section>
  );
}

export type CouncilPreferencesPanelProps = {
  open: boolean;
  stanceVibe: CouncilStanceVibe;
  onChangeStanceVibe: (v: CouncilStanceVibe) => void;
  focusTags: string[];
  onChangeFocusTags: React.Dispatch<React.SetStateAction<string[]>>;
  focusSuggestions?: string[];
  maxFocusTags?: number;
  maxRounds: number;
  onChangeMaxRounds: (r: number) => void;
  minRoundsLimit: number;
  maxRoundsLimit: number;
  reasoningDepth: CouncilReasoningDepth;
  onChangeReasoningDepth: (d: CouncilReasoningDepth) => void;
  depthOptions: ReadonlyArray<CouncilReasoningDepthOption>;
  openingEnabled: boolean;
  onChangeOpeningEnabled: (next: boolean) => void;
  onOpenModels?: () => void;
};

export function CouncilPreferencesPanel({
  open,
  stanceVibe,
  onChangeStanceVibe,
  focusTags,
  onChangeFocusTags,
  focusSuggestions,
  maxFocusTags = 3,
  maxRounds,
  onChangeMaxRounds,
  minRoundsLimit,
  maxRoundsLimit,
  reasoningDepth,
  onChangeReasoningDepth,
  depthOptions,
  openingEnabled,
  onChangeOpeningEnabled,
  onOpenModels,
}: CouncilPreferencesPanelProps) {
  if (!open) return null;

  const suggestions =
    focusSuggestions && focusSuggestions.length > 0 ? focusSuggestions : [...FOCUS_TAG_SUGGESTIONS];
  const roundValues = [1, 2, 3, 4].filter((n) => n >= minRoundsLimit && n <= maxRoundsLimit);
  const depthIndex = Math.max(
    0,
    depthOptions.findIndex((item) => item.id === reasoningDepth),
  );

  const toggleTag = (tag: string) => {
    onChangeFocusTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= maxFocusTags) return [...prev.slice(1), tag];
      return [...prev, tag];
    });
  };

  return (
    <div className="ai-council-prefs-popover" aria-label="讨论偏好设置">
      <div className="ai-council-prefs-row">
        <span className="ai-council-label">讨论氛围</span>
        <div className="ai-council-vibe-pills" role="radiogroup" aria-label="讨论氛围">
          {STANCE_VIBE_OPTIONS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={stanceVibe === v.id}
              className={`ai-council-squad-chip${stanceVibe === v.id ? " is-active" : ""}`}
              onClick={() => onChangeStanceVibe(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="ai-council-prefs-row">
        <span className="ai-council-label">快捷聚焦（最多 {maxFocusTags} 项）</span>
        <div className="ai-council-vibe-pills" role="group" aria-label="快捷聚焦词">
          {suggestions.map((tag) => {
            const active = focusTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                className={`ai-council-squad-chip${active ? " is-active" : ""}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div className="ai-council-prefs-grid">
        <div className="ai-council-prefs-cell">
          <span className="ai-council-label">讨论轮数</span>
          <div
            className="ai-council-round-pills"
            role="radiogroup"
            aria-label="讨论轮数"
            style={{ "--round-index": Math.max(0, roundValues.indexOf(maxRounds)) } as React.CSSProperties}
          >
            <span className="ai-council-round-thumb" aria-hidden="true" />
            {roundValues.map((num) => (
              <button
                key={num}
                type="button"
                role="radio"
                aria-checked={maxRounds === num}
                className={`ai-council-round-btn${maxRounds === num ? " is-active" : ""}`}
                onClick={() => onChangeMaxRounds(num)}
              >
                {num} 轮
              </button>
            ))}
          </div>
        </div>

        <div className="ai-council-prefs-cell">
          <span className="ai-council-label">推理深度</span>
          <div
            className="ai-council-depth-pills"
            role="radiogroup"
            aria-label="推理深度"
            style={{ "--depth-index": depthIndex } as React.CSSProperties}
          >
            <span className="ai-council-depth-thumb" aria-hidden="true" />
            {depthOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={reasoningDepth === opt.id}
                className={`ai-council-round-btn${reasoningDepth === opt.id ? " is-active" : ""}`}
                onClick={() => onChangeReasoningDepth(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="ai-council-prefs-foot">
        <button
          type="button"
          role="switch"
          aria-checked={openingEnabled}
          className={`ai-council-switch-pill${openingEnabled ? " is-on" : ""}`}
          onClick={() => onChangeOpeningEnabled(!openingEnabled)}
        >
          <span className="ai-council-switch-track" aria-hidden="true">
            <span className="ai-council-switch-thumb" />
          </span>
          <span className="ai-council-switch-label">主持人中立开场</span>
          <span className="ai-council-switch-state">{openingEnabled ? "开" : "关"}</span>
        </button>

        {onOpenModels && (
          <button type="button" className="ai-council-text-toggle" onClick={onOpenModels}>
            <span>调整席位与底层模型</span>
          </button>
        )}
      </div>
    </div>
  );
}
