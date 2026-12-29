// config/i18n/locales/ru/parent/notification.ts
export const parentNotificationRu = {
  page: {
    title: "Уведомления",
    subtitle: "Новые сообщения и напоминания о вашем ребёнке",
    back: "Назад",
  },
  filters: {
    all: "Все",
    unread: "Непрочитанные",
    unreadCount: "{{count}} непрочитанных",
  },
  actions: {
    markAllRead: "Отметить все как прочитанные",
    clearAll: "Очистить все",
    delete: "Удалить",
    deleteAria: "Удалить уведомление",
    open: "Подробнее",
    markUnread: "Отметить как непрочитанное",
  },
  item: {
    unreadAria: "Непрочитанное",
    time: "Время",
    new: "Новое",
  },
  empty: {
    allTitle: "Уведомлений нет",
    allHint: "Новые уведомления появятся здесь.",
    unreadTitle: "Непрочитанных уведомлений нет",
    unreadHint: "Все сообщения прочитаны.",
  },
  detail: {
    title: "Уведомление",
    back: "Назад",
    markUnread: "Отметить как непрочитанное",
    delete: "Удалить",
    replyTo: "Ответить",
  },
  errors: {
    loadFailed: "Не удалось загрузить уведомления",
    tryAgain: "Попробуйте ещё раз",
  },
} as const;
