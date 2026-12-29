// config/i18n/locales/ru/parent/contactTeacher.ts
export const parentContactTeacherRu = {
  page: {
    title: "Связь с учителем",
    subtitle: "Прямая переписка с ментором группы",
    back: "Назад",
  },
  teacher: {
    role: "Ментор группы",
    online: "Онлайн",
    offline: "Офлайн",
    phoneLabel: "Телефон",
  },
  message: {
    delivered: "Доставлено",
    you: "Вы",
  },
  empty: {
    title: "Сообщений пока нет",
    hint: "Напишите первым — учитель ответит.",
  },
  composer: {
    placeholder: "Напишите сообщение учителю...",
    ariaLabel: "Текст сообщения",
    send: "Отправить",
    enterHint: "Enter — отправить · Shift+Enter — новая строка",
    charCounter: "{{count}}/{{max}}",
    maxLength: 1000,
  },
  actions: {
    scrollToBottom: "Вниз",
    attach: "Прикрепить файл",
    emoji: "Эмодзи",
  },
  errors: {
    sendFailed: "Не удалось отправить сообщение",
    tryAgain: "Попробуйте ещё раз",
  },
} as const;
