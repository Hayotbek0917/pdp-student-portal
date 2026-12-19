// locales/ru/student/itemDetailModal.ts
export const itemDetailModal = {
  title: "Оформление заказа",
  subtitle: "Подтвердите данные для получения подарка",
  close: "Закрыть",
  product: {
    chooseSize: "Выберите размер",
  },
  studentInfo: {
    label: "Данные студента",
  },
  branch: {
    label: "Филиал",
    options: {
      sergeli: "PDP Academy — филиал Сергели",
      chilonzor: "PDP Academy — филиал Чиланзар",
      yunusobod: "PDP Academy — филиал Юнусабад",
    },
  },
  phone: {
    label: "Номер телефона",
  },
  comment: {
    label: "Комментарий (необязательно)",
    placeholder: "Напишите дополнительный комментарий...",
  },
  balance: {
    your: "Ваш баланс:",
    deducted: "Списываемые монеты:",
    remaining: "Остаток баланса:",
  },
  actions: {
    cancel: "Отменить",
    confirm: "Подтвердить заказ",
  },
  successAlert: "Заказ успешно оформлен!",
} as const;
