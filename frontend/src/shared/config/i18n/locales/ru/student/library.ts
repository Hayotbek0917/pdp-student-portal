// locales/ru/student/library.ts
export const library = {
  page: {
    title: "Библиотека",
    totalBooks: "Всего: {{count}} книг доступно",
  },
  search: {
    label: "Поиск по книге или автору",
    placeholder: "Книга или автор…",
    clear: "Очистить поиск",
  },
  status: {
    available: "В наличии",
    outOfStock: "Нет",
  },
  empty: {
    title: "Ничего не найдено",
    description: "По запросу «{{query}}» ничего нет. Попробуйте другое слово.",
    clear: "Очистить поиск",
  },
  card: {
    outOfStockAria: "нет в наличии",
  },
} as const;
