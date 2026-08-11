"use client";

import { useRef, useState } from "react";
import { FolderOpen } from "lucide-react";

const ACCEPTED_MARKDOWN = ".md,.markdown,text/markdown,text/plain";

export function OpenButton({ onOpen }: { onOpen: (markdown: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setError("");
    try {
      onOpen(await file.text());
    } catch {
      setError(`Couldn’t open ${file.name}. Please try another file.`);
    } finally {
      input.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_MARKDOWN}
        aria-label="Choose a Markdown file"
        className="sr-only"
        onChange={handleChange}
      />
      <button
        type="button"
        className="button-secondary"
        aria-label="Open Markdown file"
        onClick={() => inputRef.current?.click()}
      >
        <FolderOpen className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Open</span>
      </button>
      {error ? <span className="sr-only" role="alert">{error}</span> : null}
    </>
  );
}
