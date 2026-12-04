import React, { useMemo, useState } from "react";
import { Button, Dialog } from "@radix-ui/themes";
import { ChevronDown, ChevronUp, CircleAlert, Plus, SlidersHorizontal, Trash2, X } from "lucide-react";
import {
  applySquadPreset,
  hasSimulatedPersona,
  matchesSquad,
  PERSONA_GROUP_OPTIONS,
  togglePresetSeat,
  type CouncilLimits,
  type CouncilPersonaGroup,
  type CouncilPersonaGroupId,
  type CouncilPreset,
  type CouncilRoute,
  type CouncilSquad,
  type DraftSeat,
} from "./ai-council-model";

export type CouncilSeatPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seats: DraftSeat[];
  onChangeSeats: React.Dispatch<React.SetStateAction<DraftSeat[]>>;
  routes: CouncilRoute[];
  presets: CouncilPreset[];
  customPersonas: CouncilPreset[];
  seatRoutes?: Record<string, string>;
  personaGroups?: CouncilPersonaGroup[];
  squads: CouncilSquad[];
  limits: CouncilLimits;
  moderatorRouteId: string;
  onChangeModeratorRouteId: (routeId: string) => void;
  disclaimerText: string;
  onOpenDistill: () => void;
  onDeleteCustomPersona: (preset: CouncilPreset) => void;
};

export function CouncilSeatPickerDialog({
  open,
  onOpenChange,
  seats,
  onChangeSeats,
  routes,
  presets,
  customPersonas,
  seatRoutes,
  personaGroups,
  squads,
  limits,
  moderatorRouteId,
  onChangeModeratorRouteId,
  disclaimerText,
  onOpenDistill,
  onDeleteCustomPersona,
}: CouncilSeatPickerDialogProps) {
  const [activeGroup, setActiveGroup] = useState<CouncilPersonaGroupId>("philosophy");
  const [modelsOpen, setModelsOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customLens, setCustomLens] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [customError, setCustomError] = useState("");

  const groups = useMemo(
    () => (personaGroups && personaGroups.length > 0 ? personaGroups : PERSONA_GROUP_OPTIONS),
    [personaGroups],
  );
  const allPresets = useMemo(() => [...presets, ...customPersonas], [presets, customPersonas]);
  const selectedPresetIds = useMemo(
    () => new Set(seats.map((s) => s.preset_id).filter((id): id is string => Boolean(id))),
    [seats],
  );
  const visiblePresets = useMemo(
    () =>
      activeGroup === "custom"
        ? customPersonas
        : presets.filter((p) => (p.group ?? "philosophy") === activeGroup),
    [activeGroup, presets, customPersonas],
  );
  const hasSimulated = useMemo(() => hasSimulatedPersona(seats), [seats]);

  const handleApplySquad = (squad: CouncilSquad) => {
    const next = applySquadPreset(squad, allPresets, routes, limits.max_participants, seatRoutes);
    if (next.length >= limits.min_participants) {
      onChangeSeats(next);
      if (squad.id === "philosophy") setActiveGroup("philosophy");
      else if (squad.id === "tech-arch" || squad.id === "product-decision") setActiveGroup("tech");
      else if (squad.id === "reality-check") setActiveGroup("reality");
    }
  };

  const handleAddCustomSeat = () => {
    const name = customName.trim();
    const lens = customLens.trim() || "自定义";
    const prompt = customPrompt.trim();
    if (!name) {
      setCustomError("请填写角色名称");
      return;
    }
    if (!prompt) {
      setCustomError("请填写角色立场提示词");
      return;
    }
    if (seats.length >= limits.max_participants) {
      setCustomError(`最多选择 ${limits.max_participants} 位讨论角色`);
      return;
    }
    if (seats.some((s) => s.name.trim() === name)) {
      setCustomError(`已有同名角色：${name}`);
      return;
    }
    const routeId = routes[0]?.id ?? "";
    onChangeSeats((prev) => [
      ...prev,
      {
        key: `custom:${Date.now().toString(36)}`,
        preset_id: null,
        name,
        lens,
        prompt,
        route_id: routeId,
      },
    ]);
    setCustomName("");
    setCustomLens("");
    setCustomPrompt("");
    setCustomError("");
    setCustomOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        aria-describedby={undefined}
        className="ai-council-distill-dialog ai-council-picker-dialog"
        maxWidth={modelsOpen && routes.length > 0 ? "900px" : "640px"}
      >
        <div className="ai-council-distill-head">
          <Dialog.Title size="4" mb="0">
            选择圆桌席位（{seats.length}/{limits.max_participants}）
          </Dialog.Title>
          <Dialog.Close>
            <button type="button" className="ai-council-icon-btn" aria-label="关闭选席位弹窗">
              <X size={16} />
            </button>
          </Dialog.Close>
        </div>

        <div className={`ai-council-picker-scroll${modelsOpen && routes.length > 0 ? " with-models" : ""}`}>
          {squads.length > 0 && (
            <div className="ai-council-squad-bar" role="group" aria-label="一键预设组合">
              {squads.map((squad) => {
                const matched = matchesSquad(seats, squad);
                return (
                  <button
                    key={squad.id}
                    type="button"
                    className={`ai-council-squad-chip${matched ? " is-active" : ""}`}
                    aria-pressed={matched}
                    onClick={() => handleApplySquad(squad)}
                  >
                    {squad.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="ai-council-group-tabs" role="tablist" aria-label="席位分组">
            {groups.map((grp) => {
              const active = activeGroup === grp.id;
              const count = grp.id === "custom"
                ? customPersonas.length
                : presets.filter((preset) => (preset.group ?? "philosophy") === grp.id).length;
              return (
                <button
                  key={grp.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`ai-council-group-tab${active ? " is-active" : ""}`}
                  onClick={() => setActiveGroup(grp.id)}
                >
                  <span>{grp.label}</span>
                  {count > 0 && (
                    <span className="ai-council-group-count">{count}</span>
                  )}
                </button>
              );
            })}
          </div>

          {activeGroup === "custom" ? (
            <div className="ai-council-preset-grid" role="group" aria-label="我的蒸馏人物">
              {visiblePresets.map((preset) => {
                const active = selectedPresetIds.has(preset.id);
                const disabled = !active && seats.length >= limits.max_participants;
                return (
                  <div
                    key={preset.id}
                    className={`ai-council-custom-pill-wrap${active ? " is-active" : ""}`}
                  >
                    <button
                      type="button"
                      className={`ai-council-preset-pill${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      disabled={disabled}
                      title={preset.tagline || preset.summary}
                      onClick={() =>
                        onChangeSeats((prev) => togglePresetSeat(prev, preset, routes, limits.max_participants, seatRoutes))
                      }
                    >
                      <span className="ai-council-pill-dot" aria-hidden="true" />
                      <span>{preset.name}</span>
                      <span className="ai-council-preset-lens">{preset.lens}</span>
                    </button>
                    <button
                      type="button"
                      className="ai-council-pill-del"
                      aria-label={`删除 ${preset.name}`}
                      onClick={() => onDeleteCustomPersona(preset)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
              <button
                type="button"
                className="ai-council-distill-trigger"
                onClick={() => {
                  onOpenChange(false);
                  onOpenDistill();
                }}
              >
                <Plus size={14} aria-hidden="true" />
                <span>{visiblePresets.length === 0 ? "蒸馏一个角色" : "蒸馏新人物"}</span>
              </button>
            </div>
          ) : (
            <div className="ai-council-preset-grid" role="group" aria-label="席位池">
              {visiblePresets.map((preset) => {
                const active = selectedPresetIds.has(preset.id);
                const disabled = !active && seats.length >= limits.max_participants;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`ai-council-preset-pill${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    disabled={disabled}
                    title={preset.tagline || preset.summary}
                    onClick={() =>
                      onChangeSeats((prev) => togglePresetSeat(prev, preset, routes, limits.max_participants, seatRoutes))
                    }
                  >
                    <span className="ai-council-pill-dot" aria-hidden="true" />
                    <span>{preset.name}</span>
                    <span className="ai-council-preset-lens">{preset.lens}</span>
                  </button>
                );
              })}
            </div>
          )}

          {hasSimulated && <p className="ai-council-disclaimer">{disclaimerText}</p>}

          <div className="ai-council-picker-extra-row">
            <button
              type="button"
              className="ai-council-text-toggle"
              onClick={() => {
                onOpenChange(false);
                onOpenDistill();
              }}
            >
              <Plus size={13} aria-hidden="true" />
              <span>角色蒸馏</span>
            </button>
            <button
              type="button"
              className="ai-council-text-toggle"
              onClick={() => {
                setCustomOpen((v) => !v);
                setCustomError("");
              }}
            >
              <Plus size={13} aria-hidden="true" />
              <span>临时自定义视角</span>
            </button>
            {routes.length > 0 && (
              <button
                type="button"
                className="ai-council-text-toggle"
                aria-expanded={modelsOpen}
                onClick={() => setModelsOpen((v) => !v)}
              >
                <SlidersHorizontal size={13} aria-hidden="true" />
                <span>调整底层模型</span>
                {modelsOpen ? <ChevronUp size={13} aria-hidden="true" /> : <ChevronDown size={13} aria-hidden="true" />}
              </button>
            )}
          </div>

          {customOpen && (
            <div className="ai-council-custom-box">
              <div className="ai-council-custom-row">
                <input
                  type="text"
                  className="ai-council-input"
                  maxLength={24}
                  value={customName}
                  placeholder="角色名称（如：斯多葛派）"
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    if (customError) setCustomError("");
                  }}
                />
                <input
                  type="text"
                  className="ai-council-input"
                  maxLength={24}
                  value={customLens}
                  placeholder="短标签（如：控制二分）"
                  onChange={(e) => setCustomLens(e.target.value)}
                />
              </div>
              <textarea
                className="ai-council-textarea"
                rows={2}
                maxLength={limits.max_prompt_chars ?? 1800}
                value={customPrompt}
                placeholder="立场与推理方式"
                onChange={(e) => {
                  setCustomPrompt(e.target.value);
                  if (customError) setCustomError("");
                }}
              />
              {customError && (
                <div className="ai-council-inline-error" role="alert">
                  <CircleAlert size={14} aria-hidden="true" />
                  <span>{customError}</span>
                </div>
              )}
              <div className="ai-council-session-actions">
                <Button type="button" size="2" onClick={handleAddCustomSeat}>
                  加入圆桌
                </Button>
                <Button type="button" size="2" variant="soft" color="gray" onClick={() => setCustomOpen(false)}>
                  取消
                </Button>
              </div>
            </div>
          )}

          {modelsOpen && routes.length > 0 && (
            <div className="ai-council-tuning-panel" role="group" aria-label="席位与模型">
              {seats.map((seat, idx) => (
                <div key={seat.key} className="ai-council-seat-row">
                  <div className="ai-council-seat-title">
                    <span className="ai-council-seat-order">{idx + 1}</span>
                    <strong>{seat.name}</strong>
                  </div>
                  <select
                    className="ai-council-select"
                    aria-label={`${seat.name} 模型`}
                    value={seat.route_id}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      onChangeSeats((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, route_id: nextId } : item)),
                      );
                    }}
                  >
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label || r.model}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              <div className="ai-council-mod-row">
                <label className="ai-council-label" htmlFor="picker-mod-route">
                  主持人模型
                </label>
                <select
                  id="picker-mod-route"
                  className="ai-council-select"
                  value={moderatorRouteId}
                  onChange={(e) => onChangeModeratorRouteId(e.target.value)}
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label || r.model}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="ai-council-distill-actions">
          <Dialog.Close>
            <Button type="button" size="2">
              完成（已选 {seats.length} 位）
            </Button>
          </Dialog.Close>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
