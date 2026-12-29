// config/i18n/locales/ru/support/settings.ts
export const settings = {
  eyebrow: "Настройки аккаунта",
  title: "Настройки",
  tabs: {
    profile: "Личные данные",
    security: "Безопасность",
    label: "Выбрать раздел",
    navLabel: "Разделы настроек",
  },
  profile: {
    subtitle: "Данные личного аккаунта",
    fullName: "Ф.И.О.",
    role: "Должность",
    city: "Город",
  },
  contact: {
    title: "Контактные данные",
    phone: "Телефон",
    email: "Email",
  },
  security: {
    title: "Изменить пароль",
    currentPassword: "Текущий пароль",
    newPassword: "Новый пароль (минимум 8 символов)",
    confirmPassword: "Подтвердите новый пароль",
    update: "Обновить пароль",
  },
  save: "Сохранить",
  saved: "Сохранено",
  logout: "Выйти",
  loggingOut: "Выходим...",
  errors: {
    fullName: "Ф.И.О. указано неверно",
    phone: "Неверный номер телефона",
    email: "Неверный email",
    save: "Ошибка при сохранении данных.",
    currentPassword: "Введите текущий пароль.",
    newPasswordShort: "Новый пароль должен быть не менее 8 символов.",
    passwordMismatch: "Новые пароли не совпадают.",
    passwordUpdate: "Ошибка при изменении пароля.",
  },
  success: {
    passwordUpdated: "Пароль успешно обновлён.",
  },
} as const;
