// locales/uz/student/mock.ts
export const mock = {
  page: {
    title: "Mock imtihoni",
    subtitle:
      "Ustoz tomonidan tuzilgan sinov imtihonlari va savollar ro'yxati.",
    footer: "Ustoz tomonidan tuzilgan sinov imtihonlari va savollar ro'yxati.",
  },
  exam: {
    start: "Boshlash",
  },
  questions: {
    heading: "Savollar",
    question: "Savol",
  },
  locked: {
    title: "Savollar qulflangan",
  },
  finish: {
    modalTitle: "Imtihonni tugatish?",
    modalDescription:
      "Barcha javoblaringiz o'chiriladi va natija saqlanmaydi. Davom etasizmi?",
    cancel: "Bekor qilish",
    confirm: "Ha, tugatish",
    close: "Yopish",
  },
  finished: {
    title: "Imtihon yakunlandi",
    description:
      "Barcha savollarni ko'rib chiqdingiz. Qaytadan boshlash uchun quyidagi tugmani bosing.",
    restart: "Qaytadan boshlash",
  },
  nav: {
    prev: "Orqaga",
    next: "Keyingi savol",
    finish: "Tugatish",
  },
} as const;
