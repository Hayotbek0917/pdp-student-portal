export const tasks = {
  page: {
    title: "Tasks",
  },
  sections: {
    homework: "Homework",
    problems: "Problems",
  },
  homework: {
    h1: {
      title: "1. Create REST API auth endpoints",
      description:
        "JWT authentication and user roles (Admin, Student, Teacher)",
      deadline: "December 15, 23:59",
    },
    h2: {
      title: "2. Add and test PostgreSQL indexes",
      description: "Analyze queries with EXPLAIN ANALYZE and tune indexes",
      deadline: "December 15, 23:59",
      score: "95/100 points",
    },
    h3: {
      title: "3. Run the project with Docker compose",
      description:
        "Connect Django, PostgreSQL and Redis containers on one network",
      deadline: "December 18",
    },
  },
  problems: {
    p1: { title: "Two Sum & Hash Map optimization" },
    p2: { title: "Arrays and Binary Search" },
    p3: { title: "Reverse Linked List" },
    p4: { title: "Greatest Common Divisor (GCD)" },
  },
} as const;
