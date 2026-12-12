export const notifications = {
  title: "Bildirishnomalar",
  back: "Orqaga qaytish",
  markAllRead: "Tozalab tashlash",
  empty: "Hozircha bildirishnomalar yo'q",
  items: {
    lessonConfirmed: {
      title: "Dars tasdiqlandi",
      description: "Sardor bilan darsingiz 28-oktyabr, 16:00 da.",
      time: "5 daqiqa oldin",
    },
    homeworkReminder: {
      title: "Uy vazifasini unutmang",
      description: "REST API · Muddati ertaga tugaydi.",
      time: "Bugun · 14:20",
    },
    newGrade: {
      title: "Yangi baho: 96%",
      description: "Git & GitHub · Ajoyib natija!",
      time: "Bugun · 14:20",
    },
    duelInvite: {
      title: "Jangga taklif",
      description: "Javohir sizni Duel ga taklif qildi.",
      time: "Bugun · 14:20",
    },
    streak: {
      title: "7 kunlik seriyal",
      description: "Sizga +20 tanga qo'shildi.",
      time: "Bugun · 14:20",
    },
  },
} as const;
