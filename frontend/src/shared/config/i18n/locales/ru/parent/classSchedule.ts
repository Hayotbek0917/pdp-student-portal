// config/i18n/locales/ru/parent/classSchedule.ts
export const parentClassScheduleRu = {
  page: {
    title: "Расписание занятий",
    subtitle: "Ближайшие занятия вашего ребёнка",
  },
  meta: {
    daysPerWeek: "{{count}} дня в неделю",
    timeRange: "{{start}} – {{end}}",
    separator: "•",
  },
  status: {
    next: "Следующее занятие",
    planned: "Запланировано",
  },
  card: {
    day: "День",
    date: "Дата",
    group: "Группа",
    topic: "Тема",
    time: "Время",
    room: "Кабинет",
    mentor: "Ментор",
    roomMentor: "{{room}} • {{mentor}}",
  },
  info: {
    title: "Порядок посещения",
    text: "Ученикам рекомендуется приходить в {{room}} за 10 минут до начала занятия (в {{time}}).",
    cta: "Смотреть посещаемость",
  },
  empty: {
    title: "Занятий пока нет",
    hint: "Когда появится новое расписание, оно отобразится здесь.",
  },
  actions: {
    back: "Назад",
  },
} as const;
