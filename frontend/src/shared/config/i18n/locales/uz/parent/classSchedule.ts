// config/i18n/locales/uz/parent/classSchedule.ts
export const parentClassScheduleUz = {
  page: {
    title: "Dars jadvali",
    subtitle: "Farzandingizning yaqinlashib kelayotgan darslari",
  },
  meta: {
    daysPerWeek: "Haftada {{count}} kun",
    timeRange: "{{start}} – {{end}}",
    separator: "•",
  },
  status: {
    next: "Keyingi dars",
    planned: "Rejalashtirilgan",
  },
  card: {
    day: "Kun",
    date: "Sana",
    group: "Guruh",
    topic: "Mavzu",
    time: "Vaqt",
    room: "Xona",
    mentor: "Ustoz",
    roomMentor: "{{room}} • {{mentor}}",
  },
  info: {
    title: "Darsga kelish tartibi",
    text: "O'quvchilar mashg'ulot boshlanishidan 10 daqiqa oldin ({{time}} da) {{room}} da bo'lishlari tavsiya etiladi.",
    cta: "Davomatni ko'rish",
  },
  empty: {
    title: "Hozircha darslar yo'q",
    hint: "Yangi jadval e'lon qilinganda shu yerda ko'rinadi.",
  },
  actions: {
    back: "Orqaga",
  },
} as const;
