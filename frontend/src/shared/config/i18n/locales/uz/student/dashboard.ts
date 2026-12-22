export const dashboard = {
  page: {
    errorTitle: "Ma'lumot yuklanmadi",
    retry: "Qayta urinish",
  },
  weeklyActivity: {
    title: "Haftalik faollik",
    subtitle: "Jami o'qish vaqti",
    hours: "{{h}} soat {{m}} daqiqa",
    hoursOnly: "{{h}} soat",
    minutesOnly: "{{m}} daqiqa",
    ariaLabel: "Haftalik faollik: jami {{total}}.",
    ariaBest: "Eng faol kun — {{day}} ({{hours}}).",
    days: {
      dushanba: "Du",
      seshanba: "Se",
      chorshanba: "Cho",
      payshanba: "Pay",
      juma: "Ju",
      shanba: "Sha",
      yakshanba: "Yak",
    },
  },
  services: {
    title: "Xizmatlar",
    prev: "Oldingi",
    next: "Keyingi",
  },
  mock: {
    studentName: "Shaxob",
    studentRole: "Senior Software Engineer · 24+ yillik tajriba",
    stats: {
      deadline: "1 kun 04 soat qoldi",
      lessonDate: "28-oktabr · 16:00",
      coinLevel: "Junior — 4-daraja",
      coinDescription: "API bilan haqiqiy loyihalar yaratish.",
    },
    miniGames: {
      g1: "O'yin: savolga javob",
      g2: "O'yin: savolga javob",
      g3: "O'yin: savolga javob",
    },
    weeklyDays: {
      du: "Du",
      se: "Se",
      ch: "Ch",
      pa: "Pa",
      ju: "Ju",
      sh: "Sh",
      ya: "Ya",
    },
    library: {
      podcasts: { title: "Podkastlar", meta: "IT dunyosini tinglang" },
      videos: { title: "Videolar", meta: "Dasturlash darslari" },
      books: { title: "Kitoblar", meta: "Python - React - SQL" },
    },
    services: {
      interview: {
        title: "Sinov suhbati",
        description: "Karyerangizga tayyorlaning",
      },
      shop: {
        title: "PDP do'koni",
        description: "Tangalami sovg'aga almashtiring",
      },
      eventsasd: {
        title: "Tadbirlar",
        description: "Tangalami sovg'aga almashtiring",
      },
      cv: { title: "CV va portfolio", description: "Ishga tayyor profilingiz" },
      cert: {
        title: "Imthon (Modul)",
        description: "Bilimingizni tasdiqlang",
      },
      friend: { title: "Do'stingizni qiling", description: "Birga o'qing" },
    },
  },
  welcome: {
    greeting: "Xush kelibsiz, Azizbek Karimov!",
    subtitle: "PDP Academy barcha filiallari bo'yicha umumiy holat",
  },
  stats2: {
    coinsAlt: "Tangalar",
    coinsLabel: "Tangalar",
    pointsAlt: "Ballar",
    pointsLabel: "Ballar",
    branchRating: "Filial reytingi",
    placesUp: "+{{delta}} pog'ona",
  },
  library2: {
    title: "Kutubxona",
    count: "{{count}} ta material",
    podcast: "Podkast",
    video: "Video",
    book: "Kitob",
  },
  homework: {
    badge: "UY VAZIFAM",
    progressAria: "Bajarilish: {{progress}}%",
    continue: "Davom etish",
  },
  upcoming: {
    badge: "TASDIQLANDI",
    teacherAlt: "O'qituvchi: {{name}}",
    bookLesson: "Darsga yozilish",
  },
  miniGames2: {
    comingSoon: "O'yin tez orada",
  },
  groupLeaders: {
    title: "Guruh yetakchilari",
    count: "{{count}} ta",
    rowAria: "{{place}}-o'rin: {{name}} — {{points}} ball",
  },
} as const;
