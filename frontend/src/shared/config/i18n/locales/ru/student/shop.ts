// locales/ru/student/shop.ts
export const shop = {
  page: {
    badge: "Магазин подарков",
    title: "Магазин PDP",
    subtitle:
      "Обменивайте монеты на полезные подарки. Выберите категорию и найдите подходящий товар.",
  },
  categories: {
    all: "Все",
    clothes: "Одежда",
    accessories: "Аксессуары",
    tech: "Техника",
  },
  search: {
    placeholder: "Поиск...",
    ariaLabel: "Поиск товаров",
    clear: "Очистить поиск",
  },
  card: {
    buyAria: "{{title}} — купить",
    processing: "На Рассмотрении",
    priceAria: "{{title}}, {{price}} монет",
  },
  empty: {
    title: "Ничего не найдено",
    description:
      "По запросу «{{query}}» ничего нет. Попробуйте изменить фильтр.",
    clear: "Сбросить фильтр",
  },
} as const;
