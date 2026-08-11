"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { DEFAULT_PANE_RATIO, MAX_PANE_RATIO, MIN_PANE_RATIO, clampPaneRatio } from "@/lib/pane-split";

interface PaneResizerProps {
  ratio: number;
  onChange: (ratio: number) => void;
}

export function PaneResizer({ ratio, onChange }: PaneResizerProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const ratios: Record<string, number> = {
      ArrowLeft: ratio - 2,
      ArrowRight: ratio + 2,
      Home: MIN_PANE_RATIO,
      End: MAX_PANE_RATIO,
    };
    if (!(event.key in ratios)) return;
    event.preventDefault();
    onChange(clampPaneRatio(ratios[event.key]));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const layout = event.currentTarget.parentElement;
    if (!layout) return;
    event.currentTarget.setPointerCapture(event.pointerId);

    const handlePointerMove = (moveEvent: globalThis.PointerEvent) => {
      const bounds = layout.getBoundingClientRect();
      onChange(clampPaneRatio(((moveEvent.clientX - bounds.left) / bounds.width) * 100));
    };
    const finishDragging = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishDragging);
      window.removeEventListener("pointercancel", finishDragging);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", finishDragging);
    window.addEventListener("pointercancel", finishDragging);
  };

  return (
    <div
      role="separator"
      aria-label="Resize editor and preview panes"
      aria-orientation="vertical"
      aria-valuemin={MIN_PANE_RATIO}
      aria-valuemax={MAX_PANE_RATIO}
      aria-valuenow={Math.round(ratio)}
      tabIndex={0}
      className="pane-resizer"
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onDoubleClick={() => onChange(DEFAULT_PANE_RATIO)}
    >
      <span aria-hidden="true" />
    </div>
  );
}
