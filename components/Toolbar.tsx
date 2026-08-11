"use client";

import { Braces } from "lucide-react";
import type { SaveStatus } from "@/hooks/useAutosave";
import { ExportButton } from "./ExportButton";
import { OpenButton } from "./OpenButton";
import { SaveStatusIndicator } from "./SaveStatusIndicator";
import { ThemeToggle } from "./ThemeToggle";

export type ViewMode = "edit" | "preview";

interface ToolbarProps {
  markdown: string;
  saveStatus: SaveStatus;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpen: (markdown: string) => void;
}

export function Toolbar({ markdown, saveStatus, viewMode, onViewModeChange, onOpen }: ToolbarProps) {
  const handleTabKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = viewMode === "edit" ? "preview" : "edit";
    onViewModeChange(next);
    requestAnimationFrame(() => document.getElementById(`${next}-tab`)?.focus());
  };

  return (
    <header className="z-10 shrink-0 border-b border-neutral-200 bg-white/95 dark:border-neutral-800 dark:bg-neutral-950/95">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-md bg-neutral-950 text-white dark:bg-white dark:text-neutral-950">
            <Braces className="size-4" aria-hidden="true" />
          </span>
          <span className="truncate text-sm font-semibold tracking-tight">Markflow</span>
        </div>
        <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-800" aria-hidden="true" />
        <SaveStatusIndicator status={saveStatus} />
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <OpenButton onOpen={onOpen} />
          <ExportButton markdown={markdown} />
        </div>
      </div>
      <div className="border-t border-neutral-100 px-4 py-2 md:hidden dark:border-neutral-900">
        <div className="grid grid-cols-2 rounded-md bg-neutral-100 p-0.5 dark:bg-neutral-900" role="tablist" aria-label="Editor view">
          {(["edit", "preview"] as const).map((mode) => (
            <button
              key={mode}
              id={`${mode}-tab`}
              type="button"
              role="tab"
              aria-selected={viewMode === mode}
              aria-controls={`${mode}-panel`}
              tabIndex={viewMode === mode ? 0 : -1}
              onKeyDown={handleTabKey}
              onTouchStart={() => {
                if (viewMode !== mode) onViewModeChange(mode);
              }}
              onPointerDown={(event) => {
                if (event.button === 0 && viewMode !== mode) onViewModeChange(mode);
              }}
              onClick={() => onViewModeChange(mode)}
              className={`rounded-sm px-3 py-2 text-sm font-medium capitalize transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${viewMode === mode ? "bg-white text-neutral-950 dark:bg-neutral-800 dark:text-white" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"}`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
