"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { DEFAULT_DOC } from "@/lib/constants";
import { loadDocument } from "@/lib/storage";
import { useAutosave } from "@/hooks/useAutosave";
import { usePaneSplit } from "@/hooks/usePaneSplit";
import { EditorPane } from "./EditorPane";
import { PreviewPane } from "./PreviewPane";
import { Toolbar } from "./Toolbar";
import { PaneResizer } from "./PaneResizer";
import { useSettings } from "@/hooks/useSettings";

export function EditorLayout() {
  const [markdown, setMarkdown] = useState(DEFAULT_DOC);
  const [ready, setReady] = useState(false);
  const paneModeId = useId();
  const editRadioId = `${paneModeId}-edit`;
  const previewRadioId = `${paneModeId}-preview`;
  const paneModeName = `${paneModeId}-pane-mode`;
  const editRadioRef = useRef<HTMLInputElement>(null);
  const { ratio, setRatio } = usePaneSplit();
  const { settings, updateSettings, reset } = useSettings();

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
    if (editRadioRef.current) editRadioRef.current.checked = true;
  };

  return (
    <div className="flex h-dvh min-h-[420px] flex-col overflow-hidden bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      <input ref={editRadioRef} id={editRadioId} className="pane-mode-edit sr-only" type="radio" name={paneModeName} aria-label="Edit" defaultChecked />
      <input id={previewRadioId} className="pane-mode-preview sr-only" type="radio" name={paneModeName} aria-label="Preview" />
      <Toolbar markdown={markdown} saveStatus={saveStatus} editRadioId={editRadioId} previewRadioId={previewRadioId} onOpen={handleOpen} settings={settings} onSettingsChange={updateSettings} onSettingsReset={reset} />
      <main
        className="pane-layout min-h-0 flex-1"
        style={{ "--editor-share": `${ratio}%` } as CSSProperties}
      >
        <EditorPane value={markdown} onChange={setMarkdown} settings={settings} />
        <PaneResizer ratio={ratio} onChange={setRatio} />
        <PreviewPane markdown={markdown} fontSize={settings.previewFontSize} />
      </main>
    </div>
  );
}
