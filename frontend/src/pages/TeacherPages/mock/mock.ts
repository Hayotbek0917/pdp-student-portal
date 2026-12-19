export const mock = {
  titleBefore: "Mock",
  titleAccent: "imtihoni",
  subtitle: "Ustoz tomonidan tuzilgan sinov imtihonlari va savollar ro'yxati.",
  addQuestion: "Savol qo'shish",
  modulesLabel: "Modullar ro'yxati",
  questionsTitle: "Savollar",
  questionsCount: "{{count}} ta savol",
  start: "Boshlash",
  codeLabel: "Schema / Kod",
  moduleLabel: "MODULE {{index}}",
  modules: {
    m1: {
      subtitle: "Django & REST Schema Design",
      q1: "1. Quyidagi User va Post modeli munosabatlari asosida serializer va query optimizatsiyasini yozing:",
      code: `email
role (ADMIN, AUTHOR, READER)

📝 Post
title
content
author (FK → User)
category (FK → Category)
tags (ManyToMany → Tag)
is_published
views_count
created_at`,
    },
    m2: {
      subtitle: "REST API & JWT Security",
      q1: "1. JWT autentifikatsiyasida access va refresh token rotatsiyasini qanday tashkil qilasiz?",
      code: `// JWT rotation flow
POST /api/token/          -> access + refresh
POST /api/token/refresh/  -> new access token
POST /api/token/blacklist/ -> invalidate old refresh`,
    },
    m3: {
      subtitle: "React Hooks & Virtual DOM",
      q1: "1. useEffect dependency array xatolari qanday qilib memory leak'ga olib keladi?",
      code: `useEffect(() => {
  const timer = setInterval(fetchData, 1000);
  // cleanup missing -> memory leak
}, []);`,
    },
    m4: {
      subtitle: "PostgreSQL Indexing & Transactions",
      q1: "1. Quyidagi so'rov uchun qaysi indekslar samarali va nima uchun?",
      code: `SELECT * FROM posts
WHERE is_published = true
  AND created_at > NOW() - INTERVAL '7 days'
ORDER BY views_count DESC
LIMIT 20;`,
    },
    m5: {
      subtitle: "Async/Await & Event Loop",
      q1: "1. Event loop, microtask va macrotask ketma-ketligini tushuntiring:",
      code: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');`,
    },
    m6: {
      subtitle: "Git Flow & Docker Containers",
      q1: "1. Dockerfile va docker-compose.yml farqini misollar bilan tushuntiring.",
      code: `# Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
CMD ["npm", "start"]`,
    },
    m7: {
      subtitle: "System Design & Redis Cache",
      q1: "1. Redis cache invalidation strategiyalarini (TTL, write-through, write-behind) solishtiring.",
      code: `SET user:42 "{...}" EX 3600
# TTL = 1 hour
# write-through: DB + cache sync
# write-behind: cache first, async DB`,
    },
  },
} as const;
