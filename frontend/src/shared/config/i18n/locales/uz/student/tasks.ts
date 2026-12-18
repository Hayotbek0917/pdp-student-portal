export const tasks = {
  page: {
    title: "Vazifalar",
  },
  sections: {
    homework: "Uyga vazifalar",
    problems: "Masalalar",
  },
  homework: {
    h1: {
      title: "1. REST API auth endpointlar yaratish",
      description:
        "JWT authentication va foydalanuvchi rollari (Admin, Student, Teacher)",
      deadline: "15-dekabr, 23:59",
    },
    h2: {
      title: "2. PostgreSQL indeks qo'shish va tekshirish",
      description:
        "EXPLAIN ANALYZE yordamida so'rovlarni tahlil qilish va indekslarni sozlash",
      deadline: "15-dekabr, 23:59",
      score: "95/100 ball",
    },
    h3: {
      title: "3. Docker compose bilan loyihani ishga tushirish",
      description:
        "Django, PostgreSQL va Redis containerlarini bitta tarmoqda ulash",
      deadline: "18-dekabr",
    },
  },
  problems: {
    p1: { title: "Two Sum & Hash Map optimizatsiyasi" },
    p2: { title: "Massivlar va ikkilik qidiruv (Binary Search)" },
    p3: { title: "Reverse Linked List" },
    p4: { title: "Eng katta umumiy bo'luvchi (GCD)" },
  },
} as const;
