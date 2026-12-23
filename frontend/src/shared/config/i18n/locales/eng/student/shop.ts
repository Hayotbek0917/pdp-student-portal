// locales/en/student/shop.ts
export const shop = {
  page: {
    badge: "Gift shop",
    title: "PDP Shop",
    subtitle:
      "Exchange your coins for useful gifts. Choose a category and find the item that fits you.",
  },
  categories: {
    all: "All",
    clothes: "Clothes",
    accessories: "Accessories",
    tech: "Tech",
  },
  search: {
    placeholder: "Search...",
    ariaLabel: "Search products",
    clear: "Clear search",
  },
  card: {
    buyAria: "{{title}} — buy",
    processing: "In Progress",
    priceAria: "{{title}}, {{price}} coins",
  },
  empty: {
    title: "Nothing found",
    description: "No results for «{{query}}». Try changing the filter.",
    clear: "Clear filter",
  },
} as const;
