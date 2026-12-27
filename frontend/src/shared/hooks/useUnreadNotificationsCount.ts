import { useMemo } from "react";
import { useStudentNotificationsQuery } from "../api/queries/student.queries";

export function useUnreadNotificationsCount() {
  const { data: notifications = [] } = useStudentNotificationsQuery();
  return useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );
}
