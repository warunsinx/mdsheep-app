export const MIN_PANE_RATIO = 25;
export const MAX_PANE_RATIO = 75;
export const DEFAULT_PANE_RATIO = 50;
export const PANE_RATIO_STORAGE_KEY = "md-editor:pane-ratio:v1";

export function clampPaneRatio(ratio: number) {
  return Math.min(MAX_PANE_RATIO, Math.max(MIN_PANE_RATIO, ratio));
}

export function loadPaneRatio() {
  const stored = window.localStorage.getItem(PANE_RATIO_STORAGE_KEY);
  if (stored === null || stored.trim() === "") return DEFAULT_PANE_RATIO;
  const ratio = Number(stored);
  return Number.isFinite(ratio) && ratio >= MIN_PANE_RATIO && ratio <= MAX_PANE_RATIO
    ? ratio
    : DEFAULT_PANE_RATIO;
}

export function savePaneRatio(ratio: number) {
  window.localStorage.setItem(PANE_RATIO_STORAGE_KEY, String(clampPaneRatio(ratio)));
}
