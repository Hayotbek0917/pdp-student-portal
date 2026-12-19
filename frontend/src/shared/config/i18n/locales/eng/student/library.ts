// locales/en/student/library.ts
export const library = {
  page: {
    title: "Library",
    totalBooks: "Total: {{count}} books available",
  },
  search: {
    label: "Search by book or author",
    placeholder: "Book or author…",
    clear: "Clear search",
  },
  status: {
    available: "Available",
    outOfStock: "Out of stock",
  },
  empty: {
    title: "Nothing found",
    description: "No results for «{{query}}». Try another keyword.",
    clear: "Clear search",
  },
  card: {
    outOfStockAria: "out of stock",
  },
} as const;
