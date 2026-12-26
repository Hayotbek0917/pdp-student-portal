import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { studentApi } from "../api/student.api";
import { useAuthStore } from "../store/auth/useAuthStore";
import type { DashboardData } from "../../features/student-dashboard/types/dashboard.types";

const HEARTBEAT_INTERVAL_MS = 60_000;
const IDLE_THRESHOLD_MS = 120_000;

/**
 * Tracks real active study minutes while a student actively uses the portal.
 * Sends a lightweight heartbeat every 60s (only when the tab is visible and
 * recent user interaction occurred) and updates the dashboard Weekly Activity cache live.
 */
export function useStudyActivityTracker() {
  const role = useAuthStore((s) => s.role);
  const qc = useQueryClient();
  const lastActiveRef = useRef<number>(0);

  useEffect(() => {
    if (role !== "student") return;

    lastActiveRef.current = Date.now();
    const markActive = () => {
      lastActiveRef.current = Date.now();
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    events.forEach((evt) =>
      window.addEventListener(evt, markActive, { passive: true }),
    );
    document.addEventListener("visibilitychange", markActive);

    const timer = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActiveRef.current > IDLE_THRESHOLD_MS) return;

      try {
        const res = await studentApi.sendActivityHeartbeat();
        if (!res.logged) return;
        qc.setQueriesData<DashboardData>(
          { queryKey: ["student", "dashboard"] },
          (prev) => {
            if (!prev?.weeklyActivity) return prev;
            return {
              ...prev,
              weeklyActivity: prev.weeklyActivity.map((item) =>
                item.isToday
                  ? { ...item, minutes: res.minutes, hours: res.hours }
                  : item,
              ),
            };
          },
        );
      } catch {
        // Silent — heartbeat failures must never interrupt the student UI.
      }
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      events.forEach((evt) => window.removeEventListener(evt, markActive));
      document.removeEventListener("visibilitychange", markActive);
    };
  }, [role, qc]);
}
