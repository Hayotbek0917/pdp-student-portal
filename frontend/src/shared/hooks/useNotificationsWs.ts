import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { NotificationItem } from "../api/student.api";
import { queryKeys } from "../api/queryKeys";
import { useAuthStore } from "../store/auth/useAuthStore";
import { buildWsUrl } from "../api/ws";

export function useNotificationsWs() {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");

  useEffect(() => {
    const wsUrl = buildWsUrl("/ws/notifications/");
    const ws = wsUrl ? new WebSocket(wsUrl) : null;

    if (ws) {
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === "notification.new" && payload.notification) {
            const n = payload.notification as NotificationItem;
            qc.setQueryData<NotificationItem[]>(
              queryKeys.student.notifications(userKey),
              (prev) => [n, ...(prev ?? []).filter((item) => item.id !== n.id)],
            );
          }
        } catch {
          /* ignore */
        }
      };
    }

    return () => ws?.close();
  }, [qc, userKey]);
}
