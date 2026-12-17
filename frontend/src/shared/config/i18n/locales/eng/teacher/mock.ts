export const mock = {
  titleBefore: "Mock",
  titleAccent: "exam",
  subtitle: "Mock exams and question list created by the teacher.",
  addQuestion: "Add question",
  modulesLabel: "Modules list",
  questionsTitle: "Questions",
  questionsCount: "{{count}} questions",
  start: "Start",
  codeLabel: "Schema / Code",
  moduleLabel: "MODULE {{index}}",
  modules: {
    m1: {
      subtitle: "Django & REST Schema Design",
      q1: "1. Write serializer and query optimization based on the following User and Post model relations:",
    },
    m2: {
      subtitle: "REST API & JWT Security",
      q1: "1. How do you organize access and refresh token rotation in JWT authentication?",
    },
    m3: {
      subtitle: "React Hooks & Virtual DOM",
      q1: "1. How do useEffect dependency array mistakes lead to memory leaks?",
    },
    m4: {
      subtitle: "PostgreSQL Indexing & Transactions",
      q1: "1. Which indexes are effective for the following query and why?",
    },
    m5: {
      subtitle: "Async/Await & Event Loop",
      q1: "1. Explain the event loop, microtask and macrotask sequence:",
    },
    m6: {
      subtitle: "Git Flow & Docker Containers",
      q1: "1. Explain the difference between Dockerfile and docker-compose.yml with examples.",
    },
    m7: {
      subtitle: "System Design & Redis Cache",
      q1: "1. Compare Redis cache invalidation strategies (TTL, write-through, write-behind).",
    },
  },
} as const;
