export const lessons = {
  page: { errorTitle: "Ma'lumotlarni yuklab bo'lmadi", retry: "Qayta urinish" },
  header: { eyebrow: "Ta'lim yo'lingiz", title: "Darslar" },
  student: {
    name: "Azizbek Karimov",
    role: "Frontend · Junior",
    progress: "8-modul / 12 · 32 dars tugallandi",
    percent: "66%",
  },
  progress: { label: "Umumiy progress" },
  statuses: {
    done: "Tugallandi",
    continue: "Davom etish",
    start: "Boshlash",
    locked: "Yopiq",
  },
  badges: { current: "Joriy" },
  lessons: {
    l1: { title: "8.1 Git basics", sub: "Nazariya · Kod · Amaliyot" },
    l2: { title: "8.2 Git & GitHub", sub: "Nazariya · Kod · Amaliyot" },
    l3: { title: "8.3 REST API", sub: "26-oktyabr, 2026 · 45 daqiqa" },
    l4: { title: "8.4 Async / Await", sub: "Nazariya · Kod · Amaliyot" },
    l5: { title: "8.5 Unit test", sub: "Nazariya · Kod · Amaliyot" },
    l6: {
      title: "8.6 Mini project · Weather app",
      sub: "Avvalgi darslarni yakunlang",
    },
    l7: {
      title: "8.7 Final project · DevHub",
      sub: "Avvalgi darslarni yakunlang",
    },
  },
  videoModal: {
    eyebrow: "Video dars",
    close: "Yopish",
    noVideo: "Video mavjud emas",
    openAria: "videosini ochish",
  },
} as const;
