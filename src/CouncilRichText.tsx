import React from "react";
import { parseInlineSegments, parseProseBlocks } from "./ai-council-model";

function renderInline(text: string): React.ReactNode {
  const segments = parseInlineSegments(text);
  if (segments.length === 1 && !segments[0].bold) {
    return segments[0].text;
  }
  return segments.map((seg, idx) =>
    seg.bold ? <strong key={idx}>{seg.text}</strong> : <React.Fragment key={idx}>{seg.text}</React.Fragment>,
  );
}

export type CouncilRichTextProps = {
  text: string | null | undefined;
  className?: string;
};

/** Safe pure-React prose renderer using native JSX nodes only. */
export function CouncilRichText({ text, className }: CouncilRichTextProps) {
  const blocks = parseProseBlocks(text);
  if (blocks.length === 0) return null;
  return (
    <div className={className}>
      {blocks.map((block, idx) => {
        if (block.kind === "ul") {
          return (
            <ul key={idx} className="ai-council-prose-list">
              {block.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }
        if (block.kind === "ol") {
          return (
            <ol key={idx} className="ai-council-prose-list is-ordered">
              {block.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ol>
          );
        }
        return <p key={idx}>{renderInline(block.text)}</p>;
      })}
    </div>
  );
}

export function CouncilInlineText({ text }: { text: string }) {
  return <>{renderInline(text)}</>;
}
