"use client";

import { useCallback, useEffect, useState } from "react";

export type PomodoroPhase = "focus" | "break";
export type PomodoroStatus = "idle" | "running" | "paused";

type FocusCompletion = {
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
};

export function usePomodoroTimer({
  focusDurationMinutes = 25,
  breakDurationMinutes = 5,
  autoStart = false,
  onFocusComplete,
  onBreakComplete,
}: {
  focusDurationMinutes?: number;
  breakDurationMinutes?: number;
  autoStart?: boolean;
  onFocusComplete?: (payload: FocusCompletion) => void;
  onBreakComplete?: () => void;
}) {
  const focusSeconds = focusDurationMinutes * 60;
  const breakSeconds = breakDurationMinutes * 60;
  const [phase, setPhase] = useState<PomodoroPhase>("focus");
  const [status, setStatus] = useState<PomodoroStatus>(autoStart ? "running" : "idle");
  const [remainingSeconds, setRemainingSeconds] = useState(focusSeconds);
  const [startedAt, setStartedAt] = useState<string | null>(
    autoStart ? new Date().toISOString() : null,
  );

  const start = useCallback(() => {
    setPhase("focus");
    setRemainingSeconds(focusSeconds);
    setStartedAt(new Date().toISOString());
    setStatus("running");
  }, [focusSeconds]);

  const startBreak = useCallback(() => {
    setPhase("break");
    setRemainingSeconds(breakSeconds);
    setStartedAt(null);
    setStatus("running");
  }, [breakSeconds]);

  const pause = useCallback(() => {
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    if (phase === "focus" && !startedAt) {
      setStartedAt(new Date().toISOString());
    }
    setStatus("running");
  }, [phase, startedAt]);

  const cancel = useCallback(() => {
    setPhase("focus");
    setRemainingSeconds(focusSeconds);
    setStartedAt(null);
    setStatus("idle");
  }, [focusSeconds]);

  const finishPhase = useCallback(() => {
    if (phase === "focus") {
      const endedAt = new Date().toISOString();
      onFocusComplete?.({
        startedAt: startedAt ?? endedAt,
        endedAt,
        durationMinutes: focusDurationMinutes,
      });
      setStatus("paused");
      return;
    }

    setPhase("focus");
    setRemainingSeconds(focusSeconds);
    setStartedAt(null);
    setStatus("idle");
    onBreakComplete?.();
  }, [
    focusDurationMinutes,
    focusSeconds,
    onBreakComplete,
    onFocusComplete,
    phase,
    startedAt,
  ]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          queueMicrotask(() => {
            finishPhase();
          });
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [finishPhase, status]);

  return {
    phase,
    status,
    remainingSeconds,
    startedAt,
    start,
    startBreak,
    pause,
    resume,
    cancel,
    completeNow: finishPhase,
    restartFocus: start,
    focusDurationMinutes,
    breakDurationMinutes,
  };
}
