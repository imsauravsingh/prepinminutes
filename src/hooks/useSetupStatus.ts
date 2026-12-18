"use client";

import { useEffect, useState } from "react";
import { SETUP_REQUIRED } from "@/lib/features";
import { backendApi } from "@/lib/api-client";

export type SetupStatus = "checking" | "done" | "needed";

const DONE_KEY = "prep_onboarding_completed"; // same shortcut flag the dashboard uses

function readDoneFlag() {
  try {
    return localStorage.getItem(DONE_KEY) === "true";
  } catch {
    return false;
  }
}

/**
 * Has the candidate finished the first-time setup? The saved profile decides
 * (an active plan or isOnboardingDone); the browser flag is only a shortcut so
 * set-up candidates never wait. If the check fails we don't block the page.
 */
export function useSetupStatus(enabled = true): SetupStatus {
  const [status, setStatus] = useState<SetupStatus>("checking");
  enabled = enabled && SETUP_REQUIRED; // MVP 1: setup is optional, nobody is blocked

  useEffect(() => {
    if (!enabled) return;
    if (readDoneFlag()) {
      queueMicrotask(() => setStatus("done")); // not requestAnimationFrame: it pauses in background tabs
      return;
    }
    let alive = true;
    backendApi
      .getProfile()
      .then((res) => {
        if (!alive) return;
        const done = Boolean(res.activePlan) || Boolean(res.profile?.isOnboardingDone);
        if (done) {
          try {
            localStorage.setItem(DONE_KEY, "true");
          } catch {}
        }
        setStatus(done ? "done" : "needed");
      })
      .catch(() => alive && setStatus("done"));
    return () => {
      alive = false;
    };
  }, [enabled]);

  return enabled ? status : "done";
}
