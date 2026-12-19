// locales/ru/student/payment.ts
export const payment = {
  page: {
    subtitle: "Финансовый отдел",
    title: "Платежи",
    description: "Управляйте балансом и просматривайте историю платежей.",
  },
  balance: {
    label: "Ваш текущий баланс",
    currency: "сум",
    trend: "За последние 30 дней +1 650 000 сум",
    topUp: "Пополнить",
  },
  methods: {
    click: "Click",
    payme: "Payme",
    uzum: "Uzum",
  },
  history: {
    title: "История платежей",
    incoming: "{{count}} поступлений",
    outgoing: "{{count}} списаний",
  },
} as const;
