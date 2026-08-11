"use client";

import { useId, useRef, useState } from "react";
import { FolderOpen } from "lucide-react";

const ACCEPTED_MARKDOWN = ".md,.markdown,text/markdown,text/plain";

export function OpenButton({ onOpen }: { onOpen: (markdown: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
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
        id={inputId}
        ref={inputRef}
        type="file"
        accept={ACCEPTED_MARKDOWN}
        aria-label="Choose a Markdown file"
        className="sr-only"
        onChange={handleChange}
      />
      <label
        htmlFor={inputId}
        role="button"
        tabIndex={0}
        className="button-secondary"
        aria-label="Open Markdown file"
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <FolderOpen className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Open</span>
      </label>
      {error ? <span className="sr-only" role="alert">{error}</span> : null}
    </>
  );
}
