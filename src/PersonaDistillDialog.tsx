import React, { useEffect, useState } from "react";
import { Button, Dialog, Spinner } from "@radix-ui/themes";
import { ChevronDown, ChevronUp, CircleAlert, ExternalLink, Globe, RotateCcw, X } from "lucide-react";
import {
  DEFAULT_PERSONA_DISCLAIMER,
  formatLatency,
  type CouncilDistillDraft,
  type CouncilDistillResponse,
  type CouncilPreset,
  type CouncilRoute,
  type CouncilWebSource,
} from "./ai-council-model";

export type PersonaDistillDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  routes: CouncilRoute[];
  ready: boolean;
  disabledReason?: string;
  searchReady?: boolean;
  searchDisabledReason?: string;
  defaultWebSearch?: boolean;
  postJson: <T>(subpath: "personas/distill" | "personas", body: Record<string, unknown>) => Promise<T>;
  onSaved: (persona: CouncilPreset) => void;
};

export function PersonaDistillDialog({
  open,
  onOpenChange,
  routes,
  ready,
  disabledReason,
  searchReady = true,
  searchDisabledReason = "",
  defaultWebSearch = true,
  postJson,
  onSaved,
}: PersonaDistillDialogProps) {
  const [nameInput, setNameInput] = useState("");
  const [contextInput, setContextInput] = useState("");
  const [routeId, setRouteId] = useState("");
  const [webSearch, setWebSearch] = useState(Boolean(defaultWebSearch && searchReady && !searchDisabledReason));

  const [distilling, setDistilling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [draft, setDraft] = useState<CouncilDistillDraft | null>(null);
  const [modelsText, setModelsText] = useState("");
  const [resultRoute, setResultRoute] = useState<CouncilRoute | null>(null);
  const [resultLatency, setResultLatency] = useState<number>(0);
  const [resultReasoning, setResultReasoning] = useState("");
  const [resultSources, setResultSources] = useState<CouncilWebSource[]>([]);
  const [searchNote, setSearchNote] = useState("");
  const [reasoningOpen, setReasoningOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setError("");
      setRouteId((prev) => (prev && routes.some((r) => r.id === prev) ? prev : routes[0]?.id || ""));
      setWebSearch(Boolean(defaultWebSearch && searchReady && !searchDisabledReason));
    } else {
      setDistilling(false);
      setSaving(false);
    }
  }, [open, routes, defaultWebSearch, searchReady, searchDisabledReason]);

  const resetAll = () => {
    setNameInput("");
    setContextInput("");
    setDraft(null);
    setModelsText("");
    setResultRoute(null);
    setResultLatency(0);
    setResultReasoning("");
    setResultSources([]);
    setSearchNote("");
    setReasoningOpen(false);
    setError("");
  };

  const handleDistill = async () => {
    if (distilling || saving) return;
    if (disabledReason) {
      setError(disabledReason);
      return;
    }
    const cleanName = nameInput.trim();
    if (!cleanName) {
      setError("请填写要蒸馏的人物名称");
      return;
    }
    if (!ready) {
      setError("讨论模型暂未就绪，暂无法蒸馏人物");
      return;
    }
    setDistilling(true);
    setError("");
    try {
      const res = await postJson<CouncilDistillResponse>("personas/distill", {
        name: cleanName,
        context: contextInput.trim(),
        route_id: routeId || undefined,
        web_search: webSearch,
      });
      setDraft(res.draft);
      setModelsText((res.draft.mental_models || []).join("\n"));
      setResultRoute(res.route);
      setResultLatency(res.latency_ms || 0);
      setResultReasoning((res.reasoning || "").trim());
      setResultSources(Array.isArray(res.sources) ? res.sources : []);
      setSearchNote(res.search_status && res.search_status !== "disabled" ? res.search_message || "" : "");
      setReasoningOpen(false);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "蒸馏失败，请稍后重试");
    } finally {
      setDistilling(false);
    }
  };

  const handleSave = async () => {
    if (!draft || saving || distilling) return;
    const cleanName = draft.name.trim();
    if (!cleanName) {
      setError("人物名称不能为空");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const mentalModels = modelsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 6);
      const saved = await postJson<CouncilPreset>("personas", {
        name: cleanName,
        lens: draft.lens.trim() || "定制视角",
        tagline: draft.tagline.trim(),
        mental_models: mentalModels,
        signature_lens: draft.signature_lens.trim(),
        voice_style: (draft.voice_style || "").trim(),
        blind_spots: draft.blind_spots.trim(),
        style_guardrails: draft.style_guardrails.trim(),
        system_prompt: "",
        source_model: resultRoute?.model || "",

      });
      onSaved(saved);
      resetAll();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "保存人物失败");
    } finally {
      setSaving(false);
    }
  };

  const busy = distilling || saving;
  const blocked = Boolean(disabledReason);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!busy) {
          onOpenChange(next);
          if (!next && !draft) setError("");
        }
      }}
    >
      <Dialog.Content maxWidth="540px" className="ai-council-distill-dialog">
        <div className="ai-council-distill-head">
          <Dialog.Title className="ai-council-distill-title">
            {draft ? "预览并微调蒸馏人物" : "角色蒸馏"}
          </Dialog.Title>
          <button
            type="button"
            className="ai-council-icon-btn"
            aria-label="关闭弹窗"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            <X size={16} />
          </button>
        </div>

        <Dialog.Description className="ai-council-distill-note">
          {DEFAULT_PERSONA_DISCLAIMER}
        </Dialog.Description>

        {!draft ? (
          <div className="ai-council-distill-body">
            <div className="ai-council-distill-scroll">
              {disabledReason && (
                <div className="ai-council-inline-warn" role="status">
                  <CircleAlert size={15} aria-hidden="true" />
                  <span>{disabledReason}</span>
                </div>
              )}

              <div className="ai-council-field">
                <label className="ai-council-label" htmlFor="persona-distill-name">
                  人物名称
                </label>
                <input
                  id="persona-distill-name"
                  type="text"
                  className="ai-council-input"
                  maxLength={40}
                  value={nameInput}
                  placeholder="如：查理·芒格、乔布斯、张小龙、福尔摩斯"
                  disabled={busy || blocked}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (error) setError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleDistill();
                    }
                  }}
                />
              </div>

              <div className="ai-council-field">
                <label className="ai-council-label" htmlFor="persona-distill-context">
                  补充聚焦维度（可选）
                </label>
                <textarea
                  id="persona-distill-context"
                  className="ai-council-textarea"
                  rows={3}
                  maxLength={500}
                  value={contextInput}
                  placeholder="如：侧重多元思维模型、反向思考与安全边际"
                  disabled={busy || blocked}
                  onChange={(e) => setContextInput(e.target.value)}
                />
              </div>

              {routes.length > 0 && (
                <div className="ai-council-field">
                  <label className="ai-council-label" htmlFor="persona-distill-route">
                    蒸馏模型
                  </label>
                  <select
                    id="persona-distill-route"
                    className="ai-council-select"
                    value={routeId}
                    disabled={busy || blocked}
                    onChange={(e) => setRouteId(e.target.value)}
                  >
                    {routes.map((route) => (
                      <option key={route.id} value={route.id}>
                        {route.label || route.model}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <label className="ai-council-check-pill">
                <input
                  type="checkbox"
                  checked={webSearch}
                  disabled={busy || blocked || !searchReady || Boolean(searchDisabledReason)}
                  onChange={(e) => setWebSearch(e.target.checked)}
                />
                <Globe size={14} aria-hidden="true" />
                <span>联网查证背景资料</span>
                {(!searchReady || searchDisabledReason) && (
                  <span className="ai-council-muted-note">（{searchDisabledReason || "当前离线模式"}）</span>
                )}
              </label>

              {error && (
                <div className="ai-council-inline-error" role="alert">
                  <CircleAlert size={15} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="ai-council-distill-actions">
              <Button
                type="button"
                variant="soft"
                color="gray"
                size="2"
                disabled={busy}
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button
                type="button"
                size="2"
                disabled={busy || blocked || !ready || !nameInput.trim()}
                onClick={() => void handleDistill()}
              >
                {distilling && <Spinner size="1" />}
                {distilling ? "正在蒸馏…" : "开始蒸馏"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="ai-council-distill-body">
            <div className="ai-council-distill-scroll">
              {resultRoute && (
                <div className="ai-council-turn-source">
                  <span className="ai-council-model-tag">{resultRoute.model}</span>

                  {formatLatency(resultLatency) && <span>{formatLatency(resultLatency)}</span>}
                </div>
              )}

              {searchNote && (
                <div className="ai-council-distill-search-note" role="status">
                  <Globe size={14} aria-hidden="true" />
                  <span>{searchNote}</span>
                </div>
              )}

              {resultSources.length > 0 && (
                <details className="ai-council-sources-fold">
                  <summary>联网参考来源（{resultSources.length} 条）</summary>
                  <ul className="ai-council-sources-list">
                    {resultSources.map((src, sIdx) => (
                      <li key={`${src.url}-${sIdx}`}>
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

              <div className="ai-council-custom-row">
                <div className="ai-council-field">
                  <label className="ai-council-label" htmlFor="persona-edit-name">
                    名称
                  </label>
                  <input
                    id="persona-edit-name"
                    type="text"
                    className="ai-council-input"
                    maxLength={24}
                    value={draft.name}
                    disabled={busy}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  />
                </div>
                <div className="ai-council-field">
                  <label className="ai-council-label" htmlFor="persona-edit-lens">
                    短标签
                  </label>
                  <input
                    id="persona-edit-lens"
                    type="text"
                    className="ai-council-input"
                    maxLength={24}
                    value={draft.lens}
                    disabled={busy}
                    onChange={(e) => setDraft({ ...draft, lens: e.target.value })}
                  />
                </div>
              </div>

              <div className="ai-council-field">
                <label className="ai-council-label" htmlFor="persona-edit-tagline">
                  一句话定位
                </label>
                <input
                  id="persona-edit-tagline"
                  type="text"
                  className="ai-council-input"
                  maxLength={120}
                  value={draft.tagline}
                  disabled={busy}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                />
              </div>

              <div className="ai-council-field">
                <label className="ai-council-label" htmlFor="persona-edit-models">
                  核心心智模型（每行一条）
                </label>
                <textarea
                  id="persona-edit-models"
                  className="ai-council-textarea"
                  rows={3}
                  value={modelsText}
                  disabled={busy}
                  onChange={(e) => setModelsText(e.target.value)}
                />
              </div>

              <div className="ai-council-field">
                <label className="ai-council-label" htmlFor="persona-edit-sig">
                  判断角度与思路
                </label>
                <textarea
                  id="persona-edit-sig"
                  className="ai-council-textarea"
                  rows={2}
                  maxLength={320}
                  value={draft.signature_lens}
                  disabled={busy}
                  onChange={(e) => setDraft({ ...draft, signature_lens: e.target.value })}
                />
              </div>

              <div className="ai-council-field">
                <label className="ai-council-label" htmlFor="persona-edit-voice">
                  说话腔调与举例风格
                </label>
                <textarea
                  id="persona-edit-voice"
                  className="ai-council-textarea"
                  rows={3}
                  maxLength={320}
                  value={draft.voice_style ?? ""}
                  placeholder="真实说话节奏、常用口吻与生活/行业比方"
                  disabled={busy}
                  onChange={(e) => setDraft({ ...draft, voice_style: e.target.value })}
                />
              </div>

              <div className="ai-council-field">
                <label className="ai-council-label" htmlFor="persona-edit-blind">
                  典型盲点与边界
                </label>
                <textarea
                  id="persona-edit-blind"
                  className="ai-council-textarea"
                  rows={2}
                  maxLength={320}
                  value={draft.blind_spots}
                  disabled={busy}
                  onChange={(e) => setDraft({ ...draft, blind_spots: e.target.value })}
                />
              </div>

              {resultReasoning && (
                <div className="ai-council-reasoning-wrap">
                  <button
                    type="button"
                    className="ai-council-reasoning-toggle"
                    aria-expanded={reasoningOpen}
                    onClick={() => setReasoningOpen((v) => !v)}
                  >
                    {reasoningOpen ? <ChevronUp size={13} aria-hidden="true" /> : <ChevronDown size={13} aria-hidden="true" />}
                    <span>{reasoningOpen ? "收起思考" : "查看思考"}</span>
                  </button>
                  {reasoningOpen && <div className="ai-council-reasoning-box">{resultReasoning}</div>}
                </div>
              )}

              {error && (
                <div className="ai-council-inline-error" role="alert">
                  <CircleAlert size={15} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="ai-council-distill-actions">
              <Button
                type="button"
                variant="soft"
                color="gray"
                size="2"
                disabled={busy}
                onClick={() => {
                  setDraft(null);
                  setError("");
                }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                重新输入
              </Button>
              <Button
                type="button"
                size="2"
                disabled={busy || !draft.name.trim()}
                onClick={() => void handleSave()}
              >
                {saving && <Spinner size="1" />}
                {saving ? "正在保存…" : "保存并加入圆桌"}
              </Button>
            </div>
          </div>
        )}
      </Dialog.Content>
    </Dialog.Root>
  );
}
