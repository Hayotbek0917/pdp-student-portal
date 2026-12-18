export const lessons = {
  page: { errorTitle: "Не удалось загрузить данные", retry: "Повторить" },
  header: { eyebrow: "Ваш путь обучения", title: "Уроки" },
  student: {
    name: "Азизбек Каримов",
    role: "Frontend · Junior",
    progress: "Модуль 8 / 12 · 32 урока завершено",
    percent: "66%",
  },
  progress: { label: "Общий прогресс" },
  statuses: {
    done: "Завершено",
    continue: "Продолжить",
    start: "Начать",
    locked: "Закрыто",
  },
  badges: { current: "Текущий" },
  lessons: {
    l1: { title: "8.1 Git basics", sub: "Теория · Код · Практика" },
    l2: { title: "8.2 Git & GitHub", sub: "Теория · Код · Практика" },
    l3: { title: "8.3 REST API", sub: "26 октября, 2026 · 45 минут" },
    l4: { title: "8.4 Async / Await", sub: "Теория · Код · Практика" },
    l5: { title: "8.5 Unit test", sub: "Теория · Код · Практика" },
    l6: {
      title: "8.6 Mini project · Weather app",
      sub: "Завершите предыдущие уроки",
    },
    l7: {
      title: "8.7 Final project · DevHub",
      sub: "Завершите предыдущие уроки",
    },
  },
  videoModal: {
    eyebrow: "Видеоурок",
    close: "Закрыть",
    noVideo: "Видео недоступно",
    openAria: "Открыть видео для",
  },
} as const;
