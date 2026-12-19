export const events = {
  page: {
    title: "Мероприятия",
    subtitle: "Выберите интересное мероприятие и зарегистрируйтесь.",
  },
  ticket: {
    speaker: "Спикер: {{name}}",
    attendees: "{{count}} человек",
    register: "Зарегистрироваться",
    confirmed: "Подтверждено",
    free: "БЕСПЛАТНО",
    typeBadge: "{{type}}",
    attendeesSuffix: "участников",  
  },
  months: {
    oct: "окт",
    nov: "ноя",
    dec: "дек",
  },

  items: {
    e1: {
      title: "Новые тренды во Frontend-разработке",
      type: "Мастер-класс",
      date: "28 октября, 2026",
      time: "15:00 - 17:00",
      location: "PDP Academy, филиал Чиланзар",
      speaker: "Сардор Мирзаев",
    },
    e2: {
      title: "Основы AI и Machine Learning",
      type: "Конференция",
      date: "05 ноября, 2026",
      time: "10:00 - 13:00",
      location: "Онлайн (Zoom)",
      speaker: "Мадина Турсунова",
    },
    e3: {
      title: "Карьера и рост в IT",
      type: "Нетворкинг",
      date: "12 ноября, 2026",
      time: "18:00 - 20:00",
      location: "PDP Academy, филиал Юнусабад",
      speaker: "Жавохир Алиев",
    },
  },
} as const;
