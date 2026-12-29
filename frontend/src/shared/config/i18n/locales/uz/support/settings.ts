// config/i18n/locales/uz/support/settings.ts
export const settings = {
  eyebrow: "Hisob sozlamalari",
  title: "Sozlamalar",
  tabs: {
    profile: "Shaxsiy ma'lumotlar",
    security: "Xavfsizlik",
    label: "Bo'limni tanlash",
    navLabel: "Sozlamalar bo'limlari",
  },
  profile: {
    subtitle: "Shaxsiy hisob ma'lumotlari",
    fullName: "F.I.SH",
    role: "Lavozim",
    city: "Shahar",
  },
  contact: {
    title: "Kontakt ma'lumotlari",
    phone: "Telefon raqam",
    email: "Email",
  },
  security: {
    title: "Parolni o'zgartirish",
    currentPassword: "Joriy parol",
    newPassword: "Yangi parol (Kamida 8 ta belgi)",
    confirmPassword: "Yangi parolni tasdiqlash",
    update: "Parolni yangilash",
  },
  save: "Saqlash",
  saved: "Saqlandi",
  logout: "Chiqish",
  loggingOut: "Chiqilmoqda...",
  errors: {
    fullName: "F.I.SH noto'g'ri",
    phone: "Telefon raqami noto'g'ri",
    email: "Email noto'g'ri",
    save: "Ma'lumotlarni saqlashda xatolik yuz berdi.",
    currentPassword: "Joriy parolni kiriting.",
    newPasswordShort: "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.",
    passwordMismatch: "Yangi parollar bir xil emas.",
    passwordUpdate: "Parolni o'zgartirishda xatolik yuz berdi.",
  },
  success: {
    passwordUpdated: "Parol muvaffaqiyatli yangilandi.",
  },
} as const;
