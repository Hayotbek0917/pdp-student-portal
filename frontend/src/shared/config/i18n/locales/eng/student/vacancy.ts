// locales/en/student/vacancy.ts
export const vacancy = {
  page: {
    subtitle: "Job openings",
    title: "Vacancies",
  },
  actions: {
    open: "Open",
    openAria: "{{title}} — open on hh.ru",
    retry: "Retry",
  },
  states: {
    loading: "Loading...",
    errorTitle: "An error occurred",
    errorMessage: "Failed to load vacancies",
    emptyTitle: "No vacancies found",
    emptyDescription:
      "There are no active vacancies yet. Please try again later.",
    finished:
      "All done — {{count}} vacancies ({{page}} / {{totalPages}} pages)",
    pageOf: "{{page}} / {{totalPages}}",
  },
} as const;
