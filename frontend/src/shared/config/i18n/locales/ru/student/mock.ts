// locales/ru/student/mock.ts
export const mock = {
  page: {
    title: "Mock-экзамен",
    subtitle:
      "Пробные экзамены и список вопросов, составленные преподавателем.",
    footer: "Пробные экзамены и список вопросов, составленные преподавателем.",
  },
  exam: {
    start: "Начать",
  },
  questions: {
    heading: "Вопросы",
    question: "Вопрос",
  },
  locked: {
    title: "Вопросы заблокированы",
  },
  finish: {
    modalTitle: "Завершить экзамен?",
    modalDescription:
      "Все ваши ответы будут удалены, а результат не сохранится. Продолжить?",
    cancel: "Отмена",
    confirm: "Да, завершить",
    close: "Закрыть",
  },
  finished: {
    title: "Экзамен завершён",
    description:
      "Вы просмотрели все вопросы. Нажмите кнопку ниже, чтобы начать заново.",
    restart: "Начать заново",
  },
  nav: {
    prev: "Назад",
    next: "Следующий вопрос",
    finish: "Завершить",
  },
} as const;
