// config/i18n/locales/eng/parent/notification.ts
export const parentNotificationEn = {
  page: {
    title: "Notifications",
    subtitle: "New messages and reminders about your child",
    back: "Back",
  },
  filters: {
    all: "All",
    unread: "Unread",
    unreadCount: "{{count}} unread",
  },
  actions: {
    markAllRead: "Mark all as read",
    clearAll: "Clear all",
    delete: "Delete",
    deleteAria: "Delete notification",
    open: "Read more",
    markUnread: "Mark as unread",
  },
  item: {
    unreadAria: "Unread",
    time: "Time",
    new: "New",
  },
  empty: {
    allTitle: "No notifications",
    allHint: "New notifications will appear here.",
    unreadTitle: "No unread notifications",
    unreadHint: "All messages have been read.",
  },
  detail: {
    title: "Notification",
    back: "Back",
    markUnread: "Mark as unread",
    delete: "Delete",
    replyTo: "Reply",
  },
  errors: {
    loadFailed: "Failed to load notifications",
    tryAgain: "Please try again",
  },
} as const;
