// config/i18n/locales/uz/parent/contactTeacher.ts
export const parentContactTeacherUz = {
  page: {
    title: "Ustoz bilan aloqa",
    subtitle: "Guruh mentori bilan to'g'ridan-to'g'ri yozishma",
    back: "Orqaga",
  },
  teacher: {
    role: "Guruh mentori",
    online: "Onlayn",
    offline: "Oflayn",
    phoneLabel: "Telefon",
  },
  message: {
    delivered: "Yetkazildi",
    you: "Siz",
  },
  empty: {
    title: "Hozircha xabarlar yo'q",
    hint: "Birinchi bo'lib yozing — ustoz javob beradi.",
  },
  composer: {
    placeholder: "Ustozga xabar yozing...",
    ariaLabel: "Xabar matni",
    send: "Yuborish",
    enterHint: "Enter — yuborish · Shift+Enter — yangi qator",
    charCounter: "{{count}}/{{max}}",
    maxLength: 1000,
  },
  actions: {
    scrollToBottom: "Pastga tushish",
    attach: "Fayl biriktirish",
    emoji: "Emoji",
  },
  errors: {
    sendFailed: "Xabarni yuborib bo'lmadi",
    tryAgain: "Qayta urinib ko'ring",
  },
} as const;
