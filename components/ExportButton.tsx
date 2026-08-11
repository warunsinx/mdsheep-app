"use client";

import { Download } from "lucide-react";

function dateStamp(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function exportMarkdown(markdown: string, date = new Date()) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `document-${dateStamp(date)}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function ExportButton({ markdown }: { markdown: string }) {
  return (
    <button type="button" onClick={() => exportMarkdown(markdown)} className="button-secondary" aria-label="Export current Markdown">
      <Download className="size-4" aria-hidden="true" />
      <span className="hidden sm:inline">Export</span>
    </button>
  );
}
