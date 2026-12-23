// locales/uz/student/shop.ts
export const shop = {
  page: {
    badge: "Sovg'alar do'koni",
    title: "PDP Do'koni",
    subtitle:
      "Tangalaringizni foydali sovg'alarga almashtiring. Kategoriya tanlang va o'zingizga mos mahsulotni toping.",
  },
  categories: {
    all: "Barchasi",
    clothes: "Kiyimlar",
    accessories: "Aksessuarlar",
    tech: "Texnika",
  },
  search: {
    placeholder: "Qidirish...",
    ariaLabel: "Mahsulot qidirish",
    clear: "Qidiruvni tozalash",
  },
  card: {
    buyAria: "{{title}} — sotib olish",
    processing: "Ko'rib chiqilmoqda",
    priceAria: "{{title}}, {{price}} tanga",
  },
  empty: {
    title: "Hech narsa topilmadi",
    description:
      "«{{query}}» bo'yicha natija yo'q. Filtrni o'zgartirib ko'ring.",
    clear: "Filtrni tozalash",
  },
} as const;
