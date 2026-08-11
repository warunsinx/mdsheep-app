"use client";

import { useEffect, useState } from "react";
import { DEFAULT_DOC } from "@/lib/constants";
import { loadDocument } from "@/lib/storage";
import { useAutosave } from "@/hooks/useAutosave";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { EditorPane } from "./EditorPane";
import { PreviewPane } from "./PreviewPane";
import { Toolbar, type ViewMode } from "./Toolbar";

export function EditorLayout() {
  const [markdown, setMarkdown] = useState(DEFAULT_DOC);
  const [ready, setReady] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("edit");
  const isDesktop = useMediaQuery("(min-width: 768px)");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMarkdown(loadDocument(DEFAULT_DOC));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const saveStatus = useAutosave(markdown, ready);
  const handleOpen = (content: string) => {
    setMarkdown(content);
    setViewMode("edit");
  };

  return (
    <div className="flex h-dvh min-h-[420px] flex-col overflow-hidden bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      <Toolbar markdown={markdown} saveStatus={saveStatus} viewMode={viewMode} onViewModeChange={setViewMode} onOpen={handleOpen} />
      <main className="flex min-h-0 flex-1">
        <EditorPane value={markdown} onChange={setMarkdown} hidden={!isDesktop && viewMode !== "edit"} />
        <div className="hidden border-l border-neutral-200 md:block dark:border-neutral-800" aria-hidden="true" />
        <PreviewPane markdown={markdown} hidden={!isDesktop && viewMode !== "preview"} />
      </main>
    </div>
  );
}
