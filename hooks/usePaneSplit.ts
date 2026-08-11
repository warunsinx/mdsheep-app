"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PANE_RATIO, clampPaneRatio, loadPaneRatio, savePaneRatio } from "@/lib/pane-split";

export function usePaneSplit() {
  const [ratio, setRatioState] = useState(DEFAULT_PANE_RATIO);

  useEffect(() => {
    const timer = window.setTimeout(() => setRatioState(loadPaneRatio()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setRatio = useCallback((nextRatio: number) => {
    const clampedRatio = clampPaneRatio(nextRatio);
    setRatioState(clampedRatio);
    savePaneRatio(clampedRatio);
  }, []);

  return { ratio, setRatio };
}
