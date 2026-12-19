// locales/ru/student/profile.ts
export const profile = {
  page: {
    title: "Профиль",
  },
  hero: {
    changeAvatarAria: "Изменить фото",
    edit: "Редактировать",
    bio: "Био",
  },
  billing: {
    title: "Баланс",
  },
  certificates: {
    title: "Сертификаты",
    lockedHint: "Откроется после завершения курса",
    view: "Смотреть",
    openAria: "{{title}}: открыть",
    lockedAria: "{{title}}: закрыто",
    close: "Закрыть",
    certificateAlt: "Сертификат",
  },
  skills: {
    title: "Навыки",
    empty: "Пока нет навыков",
    placeholder: "Добавить новый навык...",
    inputAria: "Новый навык",
    addAria: "Добавить",
    removeAria: "Удалить {{skill}}",
    editOpen: "Редактировать навыки",
    editClose: "Закрыть редактирование",
  },
  contacts: {
    title: "Контактные данные",
    labels: {
      email: "Email",
      phone: "Телефон",
      location: "Адрес",
      joined: "Дата регистрации",
    },
  },
  logout: {
    button: "Выйти",
    loading: "Выход...",
  },
} as const;
