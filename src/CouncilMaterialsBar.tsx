import React, { useRef, useState } from "react";
import { Spinner } from "@radix-ui/themes";
import { CircleAlert, FileText, Globe, ImagePlus, Link2, Paperclip, X } from "lucide-react";
import type { CouncilMaterialItem } from "./ai-council-model";

const MAX_IMAGES = 3;
const MAX_TOTAL_MATERIALS = 6;
const MAX_FILE_BYTES = 512 * 1024;
const ALLOWED_FILE_EXTS = new Set([".txt", ".md", ".json", ".csv", ".tsv"]);

export type CouncilMaterialsBarProps = {
  materials: CouncilMaterialItem[];
  onChangeMaterials: React.Dispatch<React.SetStateAction<CouncilMaterialItem[]>>;
  webSearch: boolean;
  onToggleWebSearch: (next: boolean) => void;
  searchReady: boolean;
  visionReady: boolean;
  showSearch?: boolean;
  searchDisabledReason?: string;
  extractMaterial: (payload: Record<string, unknown>) => Promise<{ material: CouncilMaterialItem }>;
  disabled?: boolean;
  compact?: boolean;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error("读取文件失败"));
    reader.readAsDataURL(file);
  });
}

async function compressImageDataUrl(file: File): Promise<string> {
  const rawUrl = await readFileAsDataUrl(file);
  if (file.size <= 220 * 1024 || typeof document === "undefined") {
    return rawUrl;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxEdge = 1600;
        const scale = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.85);
        resolve(compressed.length > 0 && compressed.length < rawUrl.length ? compressed : rawUrl);
      } catch {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export function CouncilMaterialsBar({
  materials,
  onChangeMaterials,
  webSearch,
  onToggleWebSearch,
  searchReady,
  visionReady,
  showSearch = true,
  searchDisabledReason = "",
  extractMaterial,
  disabled = false,
  compact = false,
}: CouncilMaterialsBarProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [urlOpen, setUrlOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [busyLabel, setBusyLabel] = useState("");
  const [localError, setLocalError] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);

  const imageCount = materials.filter((m) => m.kind === "image").length;
  const totalCount = materials.length;
  const isExtracting = Boolean(busyLabel);
  const previewItem = materials.find((m) => m.id === previewId) || null;

  const handleImagesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0 || disabled || isExtracting) return;
    setLocalError("");
    const remainingSlots = Math.max(0, Math.min(MAX_IMAGES - imageCount, MAX_TOTAL_MATERIALS - totalCount));
    if (remainingSlots <= 0) {
      setLocalError("每场最多附带 3 张参考图片");
      return;
    }
    const queue = Array.from(files).slice(0, remainingSlots);
    setBusyLabel(`正在识别图片（${queue.length} 张）…`);
    try {
      for (const file of queue) {
        const dataUrl = await compressImageDataUrl(file);
        const res = await extractMaterial({
          kind: "image",
          filename: file.name || "参考图.png",
          data_url: dataUrl,
        });
        if (res.material) {
          onChangeMaterials((prev) => [...prev, res.material]);
        }
      }
    } catch (err) {
      setLocalError(err instanceof Error && err.message ? err.message : "图片识别失败");
    } finally {
      setBusyLabel("");
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleFileSelected = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || disabled || isExtracting) return;
    setLocalError("");
    if (totalCount >= MAX_TOTAL_MATERIALS) {
      setLocalError("每场最多附带 6 份参考素材");
      return;
    }
    const dot = file.name.lastIndexOf(".");
    const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
    if (!ALLOWED_FILE_EXTS.has(ext)) {
      setLocalError("仅支持 .txt、.md、.json、.csv 或 .tsv 文件");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setLocalError("单个文件不能超过 512 KiB");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setBusyLabel(`正在读取 ${file.name}…`);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await extractMaterial({
        kind: "file",
        filename: file.name,
        content_base64: dataUrl,
      });
      const item = res.material;
      if (item) {
        if (item.status === "warning" && !item.summary.trim()) {
          setLocalError(item.notice || "暂无可提取文字，建议截图上传");
        } else {
          onChangeMaterials((prev) => [...prev, item]);
          if (item.notice) setLocalError(item.notice);
        }
      }
    } catch (err) {
      setLocalError(err instanceof Error && err.message ? err.message : "文件读取失败");
    } finally {
      setBusyLabel("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFetchUrl = async () => {
    const clean = urlDraft.trim();
    if (!clean || disabled || isExtracting) return;
    if (totalCount >= MAX_TOTAL_MATERIALS) {
      setLocalError("每场最多附带 6 份参考素材");
      return;
    }
    setLocalError("");
    setBusyLabel("正在读取网页正文…");
    try {
      const res = await extractMaterial({
        kind: "url",
        url: clean,
      });
      if (res.material) {
        onChangeMaterials((prev) => [...prev, res.material]);
        setUrlDraft("");
        setUrlOpen(false);
        if (res.material.notice) setLocalError(res.material.notice);
      }
    } catch (err) {
      setLocalError(err instanceof Error && err.message ? err.message : "网页读取失败");
    } finally {
      setBusyLabel("");
    }
  };

  return (
    <div className={`ai-council-materials-wrap${compact ? " is-compact" : ""}`}>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => void handleImagesSelected(e.target.files)}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.json,.csv,.tsv"
        hidden
        onChange={(e) => void handleFileSelected(e.target.files)}
      />

      {materials.length > 0 && (
        <div className="ai-council-material-chips" aria-label="已附带参考素材">
          {materials.map((item) => (
            <div key={item.id} className="ai-council-material-chip">
              {item.kind === "image" && item.thumb_url ? (
                <img src={item.thumb_url} alt={item.title} className="ai-council-material-thumb" />
              ) : (
                <span className="ai-council-material-icon" aria-hidden="true">
                  {item.kind === "url" ? <Link2 size={13} /> : item.kind === "image" ? <ImagePlus size={13} /> : <FileText size={13} />}
                </span>
              )}
              <button
                type="button"
                className="ai-council-material-chip-body"
                onClick={() => setPreviewId((prev) => (prev === item.id ? null : item.id))}
                title="点击查看已提炼文本预览"
              >
                <span className="ai-council-material-title">{item.title}</span>
                <span className="ai-council-material-chars">{item.char_count} 字</span>
              </button>
              <button
                type="button"
                className="ai-council-material-remove"
                aria-label={`移除 ${item.title}`}
                disabled={disabled || isExtracting}
                onClick={() => {
                  onChangeMaterials((prev) => prev.filter((m) => m.id !== item.id));
                  if (previewId === item.id) setPreviewId(null);
                }}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {previewItem && (
        <div className="ai-council-material-preview">
          <div className="ai-council-material-preview-head">
            <strong>{previewItem.title} · 已提炼内容</strong>
            <button type="button" className="ai-council-icon-btn" aria-label="关闭素材预览" onClick={() => setPreviewId(null)}>
              <X size={13} />
            </button>
          </div>
          <p>{previewItem.summary}</p>
        </div>
      )}

      {urlOpen && (
        <div className="ai-council-url-bar">
          <input
            type="url"
            className="ai-council-input"
            placeholder="粘贴公开文章、书评或文档链接（https://...）"
            value={urlDraft}
            disabled={disabled || isExtracting}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void handleFetchUrl();
              } else if (e.key === "Escape") {
                setUrlOpen(false);
              }
            }}
          />
          <button
            type="button"
            className="ai-council-tool-btn is-primary"
            disabled={disabled || isExtracting || !urlDraft.trim()}
            onClick={() => void handleFetchUrl()}
          >
            抓取正文
          </button>
          <button
            type="button"
            className="ai-council-icon-btn"
            aria-label="收起链接输入"
            disabled={isExtracting}
            onClick={() => setUrlOpen(false)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="ai-council-composer-bar">
        <div className="ai-council-composer-tools">
          <button
            type="button"
            className="ai-council-tool-btn"
            disabled={disabled || isExtracting || imageCount >= MAX_IMAGES}
            onClick={() => {
              if (visionReady) imageInputRef.current?.click();
              else setLocalError("识图模型未配置，请参阅 README 启用图片识别。");
            }}
            title={visionReady ? "上传 JPEG、PNG 或 WebP 并提炼图片信息" : "识图模型未配置"}
          >
            <ImagePlus size={14} aria-hidden="true" />
            <span>传图{imageCount > 0 ? ` ${imageCount}/3` : ""}</span>
          </button>
          {!compact && (
            <>
              <button
                type="button"
                className="ai-council-tool-btn"
                disabled={disabled || isExtracting || totalCount >= MAX_TOTAL_MATERIALS}
                onClick={() => fileInputRef.current?.click()}
                title="支持 .txt / .md / .json / .csv / .tsv（≤512 KiB）"
              >
                <Paperclip size={14} aria-hidden="true" />
                <span>文件</span>
              </button>
              <button
                type="button"
                className={`ai-council-tool-btn${urlOpen ? " is-active" : ""}`}
                disabled={disabled || isExtracting || totalCount >= MAX_TOTAL_MATERIALS}
                onClick={() => setUrlOpen((v) => !v)}
                title="抓取公开网页正文作为参考资料"
              >
                <Link2 size={14} aria-hidden="true" />
                <span>链接</span>
              </button>
            </>
          )}
          {showSearch && <button
            type="button"
            role="switch"
            aria-checked={webSearch}
            className={`ai-council-tool-btn is-web-toggle${webSearch ? " is-active" : ""}`}
            disabled={disabled || isExtracting}
            onClick={() => {
              if (searchReady) {
                setLocalError("");
                onToggleWebSearch(!webSearch);
              } else {
                setLocalError(searchDisabledReason || "联网检索未配置。");
              }
            }}
            title={
              !searchReady || searchDisabledReason
                ? searchDisabledReason || "联网检索未配置。"
                : "开局自动提炼检索词查证公开事实与书籍剧情"
            }
          >
            <Globe size={14} aria-hidden="true" />
            <span>联网查证</span>
          </button>}
        </div>

        {isExtracting && (
          <span className="ai-council-extract-status">
            <Spinner size="1" />
            <span>{busyLabel}</span>
          </span>
        )}
      </div>

      {localError && (
        <div className="ai-council-inline-note" role="status">
          <CircleAlert size={13} aria-hidden="true" />
          <span>{localError}</span>
        </div>
      )}
    </div>
  );
}
