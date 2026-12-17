export const mock = {
  titleBefore: "Sinov",
  titleAccent: "imtihoni",
  subtitle: "Ustoz tomonidan tuzilgan sinov imtihonlari va savollar ro'yxati.",
  addQuestion: "Savol qo'shish",
  modulesLabel: "Modullar ro'yxati",
  questionsTitle: "Savollar",
  questionsCount: "{{count}} ta savol",
  start: "Boshlash",
  codeLabel: "Schema / Code",
  moduleLabel: "MODUL {{index}}",
  modules: {
    m1: {
      subtitle: "Django & REST Schema Design",
      q1: "1. Quyidagi User va Post modeli munosabatlari asosida serializer va query optimizatsiyasini yozing:",
    },
    m2: {
      subtitle: "REST API & JWT Security",
      q1: "1. JWT autentifikatsiyada access va refresh token aylanishini qanday tashkil qilasiz?",
    },
    m3: {
      subtitle: "React Hooks & Virtual DOM",
      q1: "1. useEffect dependency array xatoliklari qanday memory leak'ga olib keladi?",
    },
    m4: {
      subtitle: "PostgreSQL Indexing & Transactions",
      q1: "1. Quyidagi so'rov uchun qaysi indekslar samarali bo'ladi va nima uchun?",
    },
    m5: {
      subtitle: "Async/Await & Event Loop",
      q1: "1. Event loop, microtask va macrotask ketma-ketligini tushuntiring:",
    },
    m6: {
      subtitle: "Git Flow & Docker Containers",
      q1: "1. Dockerfile va docker-compose.yml farqini misollar bilan tushuntiring.",
    },
    m7: {
      subtitle: "System Design & Redis Cache",
      q1: "1. Redis cache invalidation strategiyalarini (TTL, write-through, write-behind) taqqoslang.",
    },
  },
} as const;
