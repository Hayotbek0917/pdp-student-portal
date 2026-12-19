// locales/ru/student/vacancy.ts
export const vacancy = {
  page: {
    subtitle: "Рабочие места",
    title: "Вакансии",
  },
  actions: {
    open: "Открыть",
    openAria: "{{title}} — открыть на hh.ru",
    retry: "Повторить",
  },
  states: {
    loading: "Загрузка...",
    errorTitle: "Произошла ошибка",
    errorMessage: "Не удалось загрузить вакансии",
    emptyTitle: "Вакансии не найдены",
    emptyDescription: "Пока нет активных вакансий. Попробуйте позже.",
    finished: "Все — {{count}} вакансий ({{page}} / {{totalPages}} страница)",
    pageOf: "{{page}} / {{totalPages}}",
  },
} as const;
