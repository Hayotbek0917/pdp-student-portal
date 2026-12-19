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
    phone: "Telefon raqam",
    backupEmail: "Zaxira Email",
    telegram: "Telegram",
    save: "Saqlash",
    subtitle: "Shaxsiy hisob ma'lumotlari",
  },
  security: {
    changePassword: "Parolni o'zgartirish",
    currentPassword: "Joriy parol",
    newPassword: "Yangi parol",
    newPasswordPlaceholder: "Kamida 8 ta belgi",
    confirmPassword: "Yangi parolni tasdiqlash",
    submit: "Parolni yangilash",
    submitting: "Yangilanmoqda...",
    activeSessions: "Faol seanslar",
    current: "Joriy",
    now: "Hozir",
    logout: "Chiqish",
    errors: {
      currentRequired: "Joriy parolni kiriting.",
      minLength: "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.",
      mismatch: "Yangi parol va tasdiqlash paroli mos kelmadi.",
      failed: "Parolni yangilashda xatolik yuz berdi.",
    },
    success: "Parol muvaffaqiyatli yangilandi.",
  },
} as const;
