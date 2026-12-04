import React, { useEffect, useState } from "react";
import { AlertDialog, Button, Spinner } from "@radix-ui/themes";

export type ConfirmSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  target?: string;
  impact: string;
  reversible?: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  reasonRequired?: boolean;
  initialReason?: string;
  busy?: boolean;
  error?: string;
  onConfirm: (reason: string) => void | Promise<void>;
};

export function ConfirmSheet({
  open,
  onOpenChange,
  title,
  target,
  impact,
  reversible,
  confirmLabel,
  cancelLabel = "取消",
  destructive = false,
  reasonLabel,
  reasonPlaceholder,
  reasonRequired = false,
  initialReason = "",
  busy = false,
  error,
  onConfirm,
}: ConfirmSheetProps) {
  const [reason, setReason] = useState(initialReason);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (open) {
      setReason(initialReason);
      setLocalError("");
      setSubmitting(false);
    }
  }, [open, initialReason]);

  const activeBusy = busy || submitting;
  const shownError = error || localError;
  const missingReason = Boolean(reasonLabel && reasonRequired && !reason.trim());
  // When a native <dialog>.showModal() is open, portal inside the top-most dialog so the top layer never marks this AlertDialog inert.
  const portalContainer =
    open && typeof document !== "undefined"
      ? Array.from(document.querySelectorAll<HTMLDialogElement>("dialog[open]")).at(-1) ?? undefined
      : undefined;

  async function handleConfirm() {
    if (activeBusy) return;
    if (missingReason) {
      setLocalError(`请填写${reasonLabel}`);
      return;
    }
    setLocalError("");
    setSubmitting(true);
    try {
      await onConfirm(reason.trim());
    } catch (err) {
      setLocalError(err instanceof Error && err.message ? err.message : "操作失败，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={next => { if (!activeBusy) onOpenChange(next); }}>
      <AlertDialog.Content container={portalContainer} maxWidth="460px" className="confirm-sheet-dialog">
        <AlertDialog.Title>{title}</AlertDialog.Title>
        <AlertDialog.Description size="2" className="confirm-sheet-desc">
          {impact}
        </AlertDialog.Description>
        {(target || reversible) && (
          <dl className="confirm-sheet-facts">
            {target && (
              <div>
                <dt>对象</dt>
                <dd>{target}</dd>
              </div>
            )}
            {reversible && (
              <div>
                <dt>能否撤回</dt>
                <dd>{reversible}</dd>
              </div>
            )}
          </dl>
        )}
        {reasonLabel && (
          <label className="confirm-sheet-reason">
            <span>{reasonLabel}</span>
            <textarea
              rows={3}
              value={reason}
              disabled={activeBusy}
              placeholder={reasonPlaceholder}
              onChange={event => {
                setReason(event.target.value);
                if (localError) setLocalError("");
              }}
            />
          </label>
        )}
        {shownError && (
          <p className="confirm-sheet-error" role="alert">
            {shownError}
          </p>
        )}
        <div className="confirm-sheet-actions">
          <AlertDialog.Cancel>
            <Button type="button" variant="soft" color="gray" disabled={activeBusy}>
              {cancelLabel}
            </Button>
          </AlertDialog.Cancel>
          <Button
            type="button"
            color={destructive ? "red" : undefined}
            disabled={activeBusy || missingReason}
            onClick={() => void handleConfirm()}
          >
            {activeBusy && <Spinner size="1" />}
            {confirmLabel}
          </Button>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
