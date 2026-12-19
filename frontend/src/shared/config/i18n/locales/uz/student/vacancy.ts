// locales/uz/student/vacancy.ts
export const vacancy = {
  page: {
    subtitle: "Ish o'rinlari",
    title: "Vakansiyalar",
  },
  actions: {
    open: "Ochish",
    openAria: "{{title}} — hh.ru'da ochish",
    retry: "Qayta",
  },
  states: {
    loading: "Yuklanmoqda...",
    errorTitle: "Xatolik yuz berdi",
    errorMessage: "Vakansiyalarni yuklab bo'lmadi",
    emptyTitle: "Vakansiyalar topilmadi",
    emptyDescription:
      "Hozircha faol vakansiyalar yo'q. Keyinroq qayta urinib ko'ring.",
    finished:
      "Hammasi tugadi — {{count}} ta vakansiya ({{page}} / {{totalPages}} sahifa)",
    pageOf: "{{page}} / {{totalPages}}",
  },
} as const;
