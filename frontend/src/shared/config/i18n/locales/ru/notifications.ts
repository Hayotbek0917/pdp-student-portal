export const notifications = {
  title: "Уведомления",
  back: "Назад",
  markAllRead: "Очистить прочитанные",
  empty: "Пока нет уведомлений",
  items: {
    lessonConfirmed: {
      title: "Занятие подтверждено",
      description: "Ваше занятие с Сардором 28 октября в 16:00.",
      time: "5 минут назад",
    },
    homeworkReminder: {
      title: "Не забудьте домашнее задание",
      description: "REST API · Срок истекает завтра.",
      time: "Сегодня · 14:20",
    },
    newGrade: {
      title: "Новая оценка: 96%",
      description: "Git & GitHub · Отличный результат!",
      time: "Сегодня · 14:20",
    },
    duelInvite: {
      title: "Приглашение на дуэль",
      description: "Жавохир пригласил вас на дуэль.",
      time: "Сегодня · 14:20",
    },
    streak: {
      title: "Серия 7 дней",
      description: "Вам начислено +20 монет.",
      time: "Сегодня · 14:20",
    },
  },
} as const;
