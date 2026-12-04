import React from "react";
import { Button, Dialog } from "@radix-ui/themes";
import { Eye, X } from "lucide-react";
import { COUNCIL_GUIDE_STEPS, COUNCIL_MODE_GUIDE } from "./council-demo-sample";

export type CouncilGuideDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenDemoSample: () => void;
};

export function CouncilGuideDialog({ open, onOpenChange, onOpenDemoSample }: CouncilGuideDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content aria-describedby={undefined} className="ai-council-guide-dialog" maxWidth="540px">
        <div className="ai-council-distill-head">
          <Dialog.Title size="4" mb="0">
            玩法说明
          </Dialog.Title>
          <Dialog.Close>
            <button type="button" className="ai-council-icon-btn" aria-label="关闭玩法说明">
              <X size={16} />
            </button>
          </Dialog.Close>
        </div>

        <div className="ai-council-guide-body">
          <div className="ai-council-guide-steps" aria-label="三步上手">
            {COUNCIL_GUIDE_STEPS.map((item) => (
              <div key={item.step} className="ai-council-guide-step">
                <span className="ai-council-seat-order">{item.step}</span>
                <div className="ai-council-guide-step-copy">
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="ai-council-guide-modes" aria-label="四种讨论模式">
            <span className="ai-council-label">4 种讨论模式</span>
            <div className="ai-council-guide-mode-grid">
              {COUNCIL_MODE_GUIDE.map((m) => (
                <div key={m.id} className="ai-council-guide-mode-item">
                  <strong>{m.label}</strong>
                  <span>{m.summary}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="ai-council-guide-foot">
          <Button
            type="button"
            variant="soft"
            size="2"
            onClick={() => {
              onOpenChange(false);
              onOpenDemoSample();
            }}
          >
            <Eye size={14} aria-hidden="true" />
            先看一场精彩示例
          </Button>
          <Dialog.Close>
            <Button type="button" variant="solid" size="2">
              知道了
            </Button>
          </Dialog.Close>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
