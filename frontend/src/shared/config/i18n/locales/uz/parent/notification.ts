// config/i18n/locales/uz/parent/notification.ts
export const parentNotificationUz = {
  page: {
    title: "Bildirishnomalar",
    subtitle: "Farzandingiz bo'yicha yangi xabarlar va eslatmalar",
    back: "Orqaga",
  },
  filters: {
    all: "Barchasi",
    unread: "O'qilmagan",
    unreadCount: "{{count}} ta o'qilmagan",
  },
  actions: {
    markAllRead: "Barchasini o'qilgan deb belgilash",
    delete: "O'chirish",
    deleteAria: "Bildirishnomani o'chirish",
    open: "Batafsil",
    markUnread: "O'qilmagan deb belgilash",
  },
  item: {
    unreadAria: "O'qilmagan",
    time: "Vaqt",
    new: "Yangi",
  },
  empty: {
    allTitle: "Bildirishnomalar yo'q",
    allHint: "Yangi bildirishnomalar shu yerda ko'rinadi.",
    unreadTitle: "O'qilmagan bildirishnomalar yo'q",
    unreadHint: "Barcha xabarlar o'qilgan.",
  },
  detail: {
    title: "Bildirishnoma",
    back: "Orqaga",
    markUnread: "O'qilmagan deb belgilash",
    delete: "O'chirish",
    replyTo: "Javob yozish",
  },
  errors: {
    loadFailed: "Bildirishnomalarni yuklab bo'lmadi",
    tryAgain: "Qayta urinib ko'ring",
  },
} as const;
