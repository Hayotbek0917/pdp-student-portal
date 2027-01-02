export const grades = {
  page: {
    title: "Посещаемость",
  },
  group: {
    name: "Frontend N32",
  },
  stats: {
    averageGrade: "Средняя посещаемость",
    highestResult: "Лучший результат",
    lowestResult: "Худший результат",
  },
  students: {
    title: "Студенты",
  },
  attendance: {
    title: "Посещаемость сегодня",
    statuses: {
      present: "Присутствует",
      excused: "По уважительной",
      absent: "Отсутствует",
    },
  },
  calendar: {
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
    weekdays: {
      mon: "Пн",
      tue: "Вт",
      wed: "Ср",
      thu: "Чт",
      fri: "Пт",
      sat: "Сб",
      sun: "Вс",
    },
    prevYear: "Предыдущий год",
    nextYear: "Следующий год",
  },
} as const;
