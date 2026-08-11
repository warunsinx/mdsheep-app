"use client";

import { Braces } from "lucide-react";
import type { SaveStatus } from "@/hooks/useAutosave";
import { ExportButton } from "./ExportButton";
import { OpenButton } from "./OpenButton";
import { SaveStatusIndicator } from "./SaveStatusIndicator";
import { ThemeToggle } from "./ThemeToggle";
import { SettingsDialog } from "./SettingsDialog";
import type { EditorSettings } from "@/lib/settings";

interface ToolbarProps {
  markdown: string;
  saveStatus: SaveStatus;
  editRadioId: string;
  previewRadioId: string;
  onOpen: (markdown: string) => void;
  settings: EditorSettings;
  onSettingsChange: (patch: Partial<EditorSettings>) => void;
  onSettingsReset: () => void;
}

export function Toolbar({ markdown, saveStatus, editRadioId, previewRadioId, onOpen, settings, onSettingsChange, onSettingsReset }: ToolbarProps) {
  return (
    <header className="editor-toolbar z-10 shrink-0 border-b border-neutral-200 bg-white/95 dark:border-neutral-800 dark:bg-neutral-950/95">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-5">
        <div className="toolbar-brand flex min-w-0 items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-md bg-neutral-950 text-white dark:bg-white dark:text-neutral-950">
            <Braces className="size-4" aria-hidden="true" />
          </span>
          <span className="truncate text-sm font-semibold tracking-tight">Markflow</span>
        </div>
        <span className="toolbar-divider h-4 w-px bg-neutral-200 dark:bg-neutral-800" aria-hidden="true" />
        <SaveStatusIndicator status={saveStatus} />
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <SettingsDialog settings={settings} onChange={onSettingsChange} onReset={onSettingsReset} />
          <OpenButton onOpen={onOpen} />
          <ExportButton markdown={markdown} />
        </div>
      </div>
      <div className="border-t border-neutral-100 px-4 py-2 md:hidden dark:border-neutral-900">
        <div className="grid grid-cols-2 rounded-md bg-neutral-100 p-0.5 dark:bg-neutral-900" aria-label="Editor view">
          <label htmlFor={editRadioId} className="pane-label-edit pane-mode-label">Edit</label>
          <label htmlFor={previewRadioId} className="pane-label-preview pane-mode-label">Preview</label>
        </div>
      </div>
    </header>
  );
}
