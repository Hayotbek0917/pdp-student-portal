// locales/uz/student/settings.ts
export const settings = {
  page: {
    title: "Sozlamalar",
  },
  tabs: {
    profile: "Shaxsiy ma'lumotlar",
    security: "Xavfsizlik",
  },
  profile: {
    fullName: "F.I.SH",
    birthDate: "Tug'ilgan sana",
    city: "Shahar",
    contactTitle: "Kontakt ma'lumotlari",
    phone: "Telefon raqami",
    backupEmail: "Zaxira Email",
    telegram: "Telegram",
    save: "Saqlash",
    subtitle: "Shaxsiy hisob ma'lumotlari",
    saved: "Saqlandi",
    errors: {
      nameInvalid: "F.I.SH noto'g'ri kiritilgan.",
      dateInvalid: "Sana noto'g'ri kiritilgan (YYYY-MM-DD).",
      phoneInvalid: "Telefon raqami noto'g'ri kiritilgan.",
      emailInvalid: "Email noto'g'ri kiritilgan.",
      telegramInvalid: "Telegram username noto'g'ri kiritilgan.",
    },
  },
  security: {
    changePassword: "Parolni o'zgartirish",
    currentPassword: "Joriy parol",
    newPassword: "Yangi parol",
    newPasswordPlaceholder: "Kamida 8 ta belgi",
    confirmPassword: "Yangi parolni tasdiqlash",
    submit: "Parolni yangilash",
    submitting: "Yangilanmoqda...",
    activeSessions: "Faol sessiyalar",
    current: "Joriy",
    now: "Hozir",
    logout: "Chiqish",
    errors: {
      currentRequired: "Joriy parolni kiriting.",
      minLength: "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.",
      mismatch: "Parollar bir xil emas.",
      failed: "Parolni o'zgartirishda xatolik yuz berdi.",
    },
    success: "Parol muvaffaqiyatli yangilandi.",
  },
} as const;
