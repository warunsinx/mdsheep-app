import { Check, CircleAlert, Cloud, LoaderCircle } from "lucide-react";
import type { SaveStatus } from "@/hooks/useAutosave";

const labels: Record<SaveStatus, string> = {
  saved: "Saved locally",
  saving: "Saving…",
  unsaved: "Unsaved changes",
  error: "Couldn’t save",
};

export function SaveStatusIndicator({ status }: { status: SaveStatus }) {
  const Icon = status === "saved" ? Check : status === "error" ? CircleAlert : status === "saving" ? LoaderCircle : Cloud;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs ${status === "error" ? "text-red-600 dark:text-red-400" : "text-neutral-500 dark:text-neutral-400"}`}
      role="status"
      aria-live="polite"
      title={status === "error" ? "Local storage is unavailable. Your work remains in this tab." : undefined}
    >
      <Icon className={`size-3.5 ${status === "saving" ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden="true" />
      <span className="hidden sm:inline">{labels[status]}</span>
      <span className="sr-only sm:hidden">{labels[status]}</span>
    </span>
  );
}
