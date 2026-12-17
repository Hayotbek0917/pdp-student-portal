export const mock = {
  titleBefore: "Пробный",
  titleAccent: "экзамен",
  subtitle: "Пробные экзамены и список вопросов, составленные учителем.",
  addQuestion: "Добавить вопрос",
  modulesLabel: "Список модулей",
  questionsTitle: "Вопросы",
  questionsCount: "{{count}} вопросов",
  start: "Начать",
  codeLabel: "Схема / Код",
  moduleLabel: "МОДУЛЬ {{index}}",
  modules: {
    m1: {
      subtitle: "Django & REST Schema Design",
      q1: "1. Напишите serializer и оптимизацию запроса на основе следующих связей моделей User и Post:",
    },
    m2: {
      subtitle: "REST API & JWT Security",
      q1: "1. Как вы организуете ротацию access и refresh токенов в JWT-аутентификации?",
    },
    m3: {
      subtitle: "React Hooks & Virtual DOM",
      q1: "1. Как ошибки в dependency array useEffect приводят к утечкам памяти?",
    },
    m4: {
      subtitle: "PostgreSQL Indexing & Transactions",
      q1: "1. Какие индексы эффективны для следующего запроса и почему?",
    },
    m5: {
      subtitle: "Async/Await & Event Loop",
      q1: "1. Объясните последовательность event loop, microtask и macrotask:",
    },
    m6: {
      subtitle: "Git Flow & Docker Containers",
      q1: "1. Объясните разницу между Dockerfile и docker-compose.yml на примерах.",
    },
    m7: {
      subtitle: "System Design & Redis Cache",
      q1: "1. Сравните стратегии инвалидации Redis-кэша (TTL, write-through, write-behind).",
    },
  },
} as const;
