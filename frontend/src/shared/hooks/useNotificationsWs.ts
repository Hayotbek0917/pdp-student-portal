import { useEffect } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { NotificationItem } from "../api/student.api";
import { queryKeys } from "../api/queryKeys";
import { useAuthStore } from "../store/auth/useAuthStore";
import { openAuthenticatedWs } from "../api/ws";

import { api } from "../api/axiosInstance";

const MAX_RECONNECT_DELAY_MS = 15_000;
const MAX_RECONNECT_ATTEMPTS = 5;

function invalidateRelatedQueries(qc: QueryClient, actionUrl: string) {
  const url = (actionUrl || "").toLowerCase();
  if (url.startsWith("/lessons")) {
    qc.invalidateQueries({ queryKey: ["student", "lessons"] });
    qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
  } else if (url.startsWith("/tasks")) {
    qc.invalidateQueries({ queryKey: ["student", "tasks"] });
    qc.invalidateQueries({ queryKey: ["student", "grades"] });
    qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
  } else if (url.startsWith("/grades")) {
    qc.invalidateQueries({ queryKey: ["student", "grades"] });
    qc.invalidateQueries({ queryKey: ["student", "coins"] });
    qc.invalidateQueries({ queryKey: ["student", "rating"] });
    qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
  } else if (url.startsWith("/coins")) {
    qc.invalidateQueries({ queryKey: ["student", "coins"] });
    qc.invalidateQueries({ queryKey: ["student", "rating"] });
    qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
  } else if (url.startsWith("/lesson-book") || url.startsWith("/lessonhistory")) {
    qc.invalidateQueries({ queryKey: ["student", "bookings"] });
    qc.invalidateQueries({ queryKey: ["student", "booking-availability"] });
    qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
  } else if (url.startsWith("/mock")) {
    qc.invalidateQueries({ queryKey: ["student", "mock-modules"] });
    qc.invalidateQueries({ queryKey: ["student", "mock-questions"] });
  } else if (url.startsWith("/chat")) {
    qc.invalidateQueries({ queryKey: ["chat", "rooms"] });
  } else if (url.startsWith("/teacher/tasks")) {
    qc.invalidateQueries({ queryKey: ["teacher", "homeworks"] });
    qc.invalidateQueries({ queryKey: ["teacher", "homework-submissions"] });
    qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
  } else if (url.startsWith("/teacher/schedule")) {
    qc.invalidateQueries({ queryKey: ["teacher", "bookings"] });
    qc.invalidateQueries({ queryKey: ["teacher", "schedule"] });
    qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
  } else if (url.startsWith("/teacher/mock-exams")) {
    qc.invalidateQueries({ queryKey: ["teacher", "mock-modules"] });
    qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
  } else if (url.startsWith("/teacher/notifications")) {
    qc.invalidateQueries({ queryKey: ["chat", "rooms"] });
    qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
  }
}

export function useNotificationsWs() {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  const role = useAuthStore((s) => s.role);

  useEffect(() => {
    if (role !== "student" && role !== "teacher") return;

    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let attempt = 0;
    let disposed = false;

    const connect = () => {
      if (disposed) return;
      ws = openAuthenticatedWs("/ws/notifications/");
      if (!ws) return;

      ws.onopen = () => {
        attempt = 0;
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === "notification.new" && payload.notification) {
            const n = payload.notification as NotificationItem;
            qc.setQueryData<NotificationItem[]>(
              queryKeys.student.notifications(userKey),
              (prev) => [n, ...(prev ?? []).filter((item) => item.id !== n.id)],
            );
            if (typeof n.action_url === "string" && n.action_url) {
              invalidateRelatedQueries(qc, n.action_url);
            }
          } else if (payload.type === "notification.unread_count") {
            qc.invalidateQueries({
              queryKey: queryKeys.student.notifications(userKey),
            });
          }
        } catch {
          /* ignore malformed frame */
        }
      };

      ws.onclose = (ev) => {
        if (disposed) return;
        // Do not retry on auth rejection (4001), origin forbidden (4003), or excessive failures.
        if (
          ev.code === 4001 ||
          ev.code === 4003 ||
          attempt >= MAX_RECONNECT_ATTEMPTS
        ) {
          return;
        }
        const delay = Math.min(1000 * 2 ** attempt, MAX_RECONNECT_DELAY_MS);
        attempt += 1;
        reconnectTimer = window.setTimeout(async () => {
          if (disposed) return;
          // Refresh an expired JWT via Axios interceptor before re-opening the WS handshake.
          if (ev.code === 1006) {
            try {
              await api.get("/notifications/unread-count/");
            } catch {
              return;
            }
          }
          connect();
        }, delay);
      };

      ws.onerror = () => {
        /* onclose handles backoff & cleanup */
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      ws?.close();
    };
  }, [qc, userKey, role]);
}
