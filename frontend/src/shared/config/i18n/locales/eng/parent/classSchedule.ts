// config/i18n/locales/eng/parent/classSchedule.ts
export const parentClassScheduleEn = {
  page: {
    title: "Class schedule",
    subtitle: "Your child's upcoming lessons",
  },
  meta: {
    daysPerWeek: "{{count}} days a week",
    timeRange: "{{start}} – {{end}}",
    separator: "•",
  },
  status: {
    next: "Next lesson",
    planned: "Planned",
  },
  card: {
    day: "Day",
    date: "Date",
    group: "Group",
    topic: "Topic",
    time: "Time",
    room: "Room",
    mentor: "Mentor",
    roomMentor: "{{room}} • {{mentor}}",
  },
  info: {
    title: "Arrival policy",
    text: "Students are advised to arrive at {{room}} 10 minutes before the lesson starts (at {{time}}).",
    cta: "View attendance",
  },
  empty: {
    title: "No lessons yet",
    hint: "Once a new schedule is published, it will appear here.",
  },
  actions: {
    back: "Back",
  },
} as const;
