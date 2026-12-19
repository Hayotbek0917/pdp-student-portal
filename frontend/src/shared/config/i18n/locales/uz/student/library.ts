// locales/uz/student/library.ts
export const library = {
  page: {
    title: "Kutubxona",
    totalBooks: "Jami: {{count}} kitob mavjud",
  },
  search: {
    label: "Kitob yoki yozuvchi bo'yicha qidirish",
    placeholder: "Kitob yoki yozuvchi…",
    clear: "Qidiruvni tozalash",
  },
  status: {
    available: "Mavjud",
    outOfStock: "Yo'q",
  },
  empty: {
    title: "Hech narsa topilmadi",
    description:
      "«{{query}}» bo'yicha natija yo'q. Boshqa so'z bilan qidirib ko'ring.",
    clear: "Qidiruvni tozalash",
  },
  card: {
    outOfStockAria: "mavjud emas",
  },
} as const;
