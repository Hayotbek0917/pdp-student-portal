// config/i18n/locales/ru/parent/attedancehistory.ts
export const parentAttendanceHistoryRu = {
  page: {
    title: "История посещаемости",
    subtitle: "Посещение занятий вашим ребёнком",
    back: "Назад",
  },
  month: {
    label: "Месяц",
    selectAria: "Выбрать месяц",
    year: "{{month}}, {{year}}",
  },
  stats: {
    monthlyRate: "Показатель за месяц",
    present: "Присутствовал",
    excused: "По уважительной",
    absent: "Отсутствовал",
    countSuffix: " шт.",
    percentSuffix: "%",
  },
  table: {
    date: "Дата",
    topic: "Тема занятия",
    arrivedAt: "Время прихода",
    status: "Статус",
  },
  status: {
    present: "Присутствовал",
    excused: "По уважительной",
    absent: "Отсутствовал",
  },
  empty: {
    title: "В этом месяце записей нет",
    hint: "Попробуйте выбрать другой месяц.",
  },
  actions: {
    retry: "Повторить",
  }, // parentAttendanceHistoryRu
  months: {
    january: "Январь",
    february: "Февраль",
    march: "Март",
    april: "Апрель",
    may: "Май",
    june: "Июнь",
    july: "Июль",
    august: "Август",
    september: "Сентябрь",
    october: "Октябрь",
    november: "Ноябрь",
    december: "Декабрь",
  },
} as const;
