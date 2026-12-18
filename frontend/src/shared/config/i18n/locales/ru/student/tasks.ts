export const tasks = {
  page: {
    title: "Задачи",
  },
  sections: {
    homework: "Домашние задания",
    problems: "Задачи",
  },
  homework: {
    h1: {
      title: "1. Создать auth-эндпоинты REST API",
      description:
        "JWT-аутентификация и роли пользователей (Admin, Student, Teacher)",
      deadline: "15 декабря, 23:59",
    },
    h2: {
      title: "2. Добавить и проверить индексы PostgreSQL",
      description: "Анализ запросов через EXPLAIN ANALYZE и настройка индексов",
      deadline: "15 декабря, 23:59",
      score: "95/100 баллов",
    },
    h3: {
      title: "3. Запустить проект через Docker compose",
      description:
        "Объединить контейнеры Django, PostgreSQL и Redis в одной сети",
      deadline: "18 декабря",
    },
  },
  problems: {
    p1: { title: "Two Sum и оптимизация Hash Map" },
    p2: { title: "Массивы и бинарный поиск (Binary Search)" },
    p3: { title: "Reverse Linked List" },
    p4: { title: "Наибольший общий делитель (GCD)" },
  },
} as const;
