"use client";

import { useEffect, useState } from "react";
import {
  createEmptyLearningState,
  loadLocalLearningState,
  type ChildLearningState,
} from "./localProgress";

/** The learner's progress: from their account when signed in, else from this browser. */
export function useLearningState() {
  const [learning, setLearning] = useState<ChildLearningState>(createEmptyLearningState);
  const [loaded, setLoaded] = useState(false);
  const [canPreviewAll, setCanPreviewAll] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/progress", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((data) => {
        if (!active) return;
        setCanPreviewAll(Boolean(data?.canPreviewAll || data?.isAdmin));
        setLearning(
          data?.authenticated && data.state
            ? { ...data.state, isAuthenticated: true }
            : loadLocalLearningState(),
        );
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return { learning, loaded, canPreviewAll };
}
