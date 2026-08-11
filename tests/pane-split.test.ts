import { describe, expect, it } from "vitest";
import {
  DEFAULT_PANE_RATIO,
  PANE_RATIO_STORAGE_KEY,
  clampPaneRatio,
  loadPaneRatio,
  savePaneRatio,
} from "@/lib/pane-split";

describe("pane split utilities", () => {
  it("clamps the editor ratio to the supported range", () => {
    expect(clampPaneRatio(10)).toBe(25);
    expect(clampPaneRatio(42)).toBe(42);
    expect(clampPaneRatio(90)).toBe(75);
  });

  it("persists and restores the ratio under a versioned key", () => {
    savePaneRatio(62);

    expect(PANE_RATIO_STORAGE_KEY).toMatch(/:v\d+$/);
    expect(localStorage.getItem(PANE_RATIO_STORAGE_KEY)).toBe("62");
    expect(loadPaneRatio()).toBe(62);
  });

  it.each([null, "", "not-a-number", "24", "76", "Infinity"])(
    "falls back to 50 for invalid stored value %s",
    (storedValue) => {
      if (storedValue !== null) localStorage.setItem(PANE_RATIO_STORAGE_KEY, storedValue);

      expect(loadPaneRatio()).toBe(DEFAULT_PANE_RATIO);
    },
  );
});
