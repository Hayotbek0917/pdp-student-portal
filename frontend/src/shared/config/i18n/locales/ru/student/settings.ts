// locales/ru/student/settings.ts
export const settings = {
  page: {
    title: "Настройки",
  },
  tabs: {
    profile: "Личные данные",
    security: "Безопасность",
  },
  profile: {
    fullName: "Ф.И.О",
    birthDate: "Дата рождения",
    city: "Город",
    contactTitle: "Контактные данные",
    phone: "Телефон",
    backupEmail: "Резервный Email",
    telegram: "Telegram",
    save: "Сохранить",
    saved: "Сохранено",
    subtitle: "Данные личного аккаунта",
    errors: {
      nameInvalid: "Некорректное Ф.И.О.",
      dateInvalid: "Некорректная дата (YYYY-MM-DD).",
      phoneInvalid: "Некорректный номер телефона.",
      emailInvalid: "Некорректный email адрес.",
      telegramInvalid: "Некорректный Telegram username.",
    },
  },
  security: {
    changePassword: "Смена пароля",
    currentPassword: "Текущий пароль",
    newPassword: "Новый пароль",
    newPasswordPlaceholder: "Минимум 8 символов",
    confirmPassword: "Подтверждение пароля",
    submit: "Обновить пароль",
    submitting: "Обновление...",
    activeSessions: "Активные сеансы",
    current: "Текущий",
    now: "Сейчас",
    logout: "Выйти",
    errors: {
      currentRequired: "Введите текущий пароль.",
      minLength: "Новый пароль должен содержать минимум 8 символов.",
      mismatch: "Пароли не совпадают.",
      failed: "Ошибка при обновлении пароля.",
    },
    success: "Пароль успешно обновлён.",
  },
} as const;
