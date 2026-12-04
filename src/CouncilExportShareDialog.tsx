import React, { useState } from "react";
import { Button, Dialog, Spinner } from "@radix-ui/themes";
import { Check, CircleAlert, Copy, Download, ExternalLink, Link2, Trash2, X } from "lucide-react";
import {
  buildSessionMarkdown,
  buildSessionPlainText,
  buildEssenceText,
  resolveShareUrl,
  type CouncilSessionDetail,
  type CouncilShareInfo,
} from "./ai-council-model";

export type CouncilExportShareDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: CouncilSessionDetail;
  onCreateShare?: (sessionId: string) => Promise<CouncilShareInfo>;
  onRevokeShare?: (sessionId: string) => Promise<void>;
};

function triggerTextDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CouncilExportShareDialog({
  open,
  onOpenChange,
  session,
  onCreateShare,
  onRevokeShare,
}: CouncilExportShareDialogProps) {
  const [busy, setBusy] = useState(false);
  const [copiedKind, setCopiedKind] = useState<"" | "essence" | "link" | "md">("");
  const [error, setError] = useState("");
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  const share = session.active_share || null;
  const shareUrl = resolveShareUrl(share);

  const copyText = async (text: string, kind: "essence" | "link" | "md") => {
    setError("");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKind(kind);
      window.setTimeout(() => setCopiedKind(""), 2200);
    } catch {
      setError("浏览器未授予剪贴板权限，请手动全选复制");
    }
  };

  const handleGenerateShare = async () => {
    if (busy || !onCreateShare) return;
    setBusy(true);
    setError("");
    try {
      const created = await onCreateShare(session.id);
      const url = resolveShareUrl(created);
      if (url) {
        await copyText(url, "link");
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "生成分享链接失败");
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async () => {
    if (busy || !onRevokeShare) return;
    setBusy(true);
    setError("");
    try {
      await onRevokeShare(session.id);
      setConfirmRevoke(false);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "撤销分享链接失败");
    } finally {
      setBusy(false);
    }
  };

  const safeSlug = session.topic.replace(/[^\u4e00-\u9fa5A-Za-z0-9_-]+/g, "-").slice(0, 24) || "council";

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!busy) {
          onOpenChange(next);
          if (!next) {
            setConfirmRevoke(false);
            setError("");
          }
        }
      }}
    >
      <Dialog.Content aria-describedby={undefined} className="ai-council-export-dialog" maxWidth="500px">
        <div className="ai-council-distill-head">
          <Dialog.Title size="4" mb="0">
            {onCreateShare ? "导出与只读分享" : "复制演示内容"}
          </Dialog.Title>
          <Dialog.Close>
            <button type="button" className="ai-council-icon-btn" aria-label="关闭分享弹窗" disabled={busy}>
              <X size={16} />
            </button>
          </Dialog.Close>
        </div>

        <div className="ai-council-export-body">
          <div className="ai-council-export-primary-card">
            <Button
              type="button"
              size="3"
              className="ai-council-export-essence-btn"
              onClick={() => void copyText(buildEssenceText(session, shareUrl), "essence")}
            >
              {copiedKind === "essence" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span>{copiedKind === "essence" ? "已复制精华总结" : "复制精华总结"}</span>
            </Button>
          </div>

          {onCreateShare && <section className="ai-council-share-snapshot-box" aria-label="单场只读分享链接">
            <div className="ai-council-share-snapshot-head">
              <strong>只读快照链接</strong>
              {share && (
                <span className="ai-council-muted-note">已访问 {share.view_count} 次</span>
              )}
            </div>
            {share && shareUrl ? (
              <>
                <div className="ai-council-share-url-row">
                  <input type="text" readOnly value={shareUrl} className="ai-council-input" aria-label="只读分享链接" />
                  <Button type="button" size="2" variant="soft" onClick={() => void copyText(shareUrl, "link")}>
                    {copiedKind === "link" ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedKind === "link" ? "已复制" : "复制"}</span>
                  </Button>
                </div>
                <div className="ai-council-share-snapshot-actions">
                  <a href={shareUrl} target="_blank" rel="noopener noreferrer" className="ai-council-link-btn">
                    <ExternalLink size={13} aria-hidden="true" />
                    <span>新窗口打开预览</span>
                  </a>
                  {!confirmRevoke ? (
                    <button
                      type="button"
                      className="ai-council-text-danger-btn"
                      disabled={busy}
                      onClick={() => setConfirmRevoke(true)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>撤销此分享链接</span>
                    </button>
                  ) : (
                    <div className="ai-council-inline-confirm">
                      <span>撤销后链接立即失效（404）</span>
                      <button type="button" className="ai-council-text-danger-btn" disabled={busy} onClick={() => void handleRevoke()}>
                        确认撤销
                      </button>
                      <button type="button" className="ai-council-text-cancel-btn" disabled={busy} onClick={() => setConfirmRevoke(false)}>
                        取消
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Button type="button" variant="soft" size="2" disabled={busy} onClick={() => void handleGenerateShare()}>
                {busy ? <Spinner size="1" /> : <Link2 size={14} aria-hidden="true" />}
                <span>{busy ? "正在生成快照…" : "生成只读分享链接"}</span>
              </Button>
            )}
            <p className="ai-council-muted-note">
              仅冻结观点与结论，自动剥离模型名称、服务商与耗时信息；无需登录即可查看。
            </p>
          </section>}

          <div className="ai-council-export-secondary" aria-label="其他格式导出">
            <Button
              type="button"
              variant="soft"
              color="gray"
              size="2"
              onClick={() => void copyText(buildSessionMarkdown(session), "md")}
            >
              {copiedKind === "md" ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedKind === "md" ? "已复制 Markdown" : "复制 Markdown"}</span>
            </Button>
            <Button
              type="button"
              variant="soft"
              color="gray"
              size="2"
              onClick={() => triggerTextDownload(`${safeSlug}.md`, buildSessionMarkdown(session), "text/markdown")}
            >
              <Download size={14} aria-hidden="true" />
              <span>下载 .md</span>
            </Button>
            <Button
              type="button"
              variant="soft"
              color="gray"
              size="2"
              onClick={() => triggerTextDownload(`${safeSlug}.txt`, buildSessionPlainText(session), "text/plain")}
            >
              <Download size={14} aria-hidden="true" />
              <span>下载 .txt</span>
            </Button>
          </div>

          {error && (
            <div className="ai-council-inline-error" role="alert">
              <CircleAlert size={14} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
