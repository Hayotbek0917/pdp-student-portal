export default {
  back: "Orqaga",
  backToLogin: "Kirishga qaytish",
  login: "Kirish",
  logout: "Chiqish",
  password: "Parol",
  showPassword: "Parolni ko'rsatish",
  hidePassword: "Parolni yashirish",
  loading: "Yuklanmoqda…",
  submitting: "Yuborilmoqda…",
  logoAlt: "PDP Ecosystem — logotip",

  portal: "Portal",
  footerCopyright: "© {{year}} PDP Education Ecosystem",
  legal: {
    close: "Yopish",
    closeCta: "Yopish",
    accept: "Shartlarni qabul qilaman",
    tabs: {
      terms: "Shartlar",
      privacy: "Maxfiylik",
    },
    terms: {
      title: "Foydalanish shartlari",
      sections: {
        general: {
          h: "Umumiy qoidalar",
          p: "PDP Ecosystem platformasi o'quv materiallari, dars jadvali, progress tizimi va jamoaviy loyihalarga kirish imkonini beradi. Ro'yxatdan o'tish orqali siz ushbu shartlar bilan tanishganingizni va ularni qabul qilganingizni tasdiqlaysiz.",
        },
        account: {
          h: "Akkaunt",
          p: "Siz ro'yxatdan o'tishda kiritilgan ma'lumotlarning to'g'riligi va akkauntingizga kirish xavfsizligi uchun javobgarsiz. Parolni uchinchi shaxslarga bermang.",
        },
        rules: {
          h: "Foydalanish qoidalari",
          p: "Platforma ishini buzish, kirish cheklovlarini chetlab o'tish, boshqalarning huquqlarini yoki qonunchilikni buzuvchi materiallarni joylashtirish taqiqlanadi.",
        },
        materials: {
          h: "O'quv materiallari",
          p: "Kurs materiallari mualliflik huquqi bilan himoyalangan va shaxsiy o'rganish uchun mo'ljallangan. Huquq egasining roziligisiz nusxalash va tarqatishga yo'l qo'yilmaydi.",
        },
        changes: {
          h: "Shartlarga o'zgartirishlar",
          p: "Shartlar yangilanishi mumkin. Muhim o'zgarishlar haqida shaxsiy kabinetda xabar beramiz.",
        },
      },
    },
    privacy: {
      title: "Maxfiylik siyosati",
      sections: {
        collect: {
          h: "Qanday ma'lumotlarni yig'amiz",
          p: "Ism, telefon raqami, o'quv jarayoni haqidagi ma'lumotlar (dars jadvali, progress, ballar) va platformadan foydalanish bo'yicha texnik ma'lumotlar.",
        },
        why: {
          h: "Bu ma'lumotlar nima uchun kerak",
          p: "Platformaga kirishni ta'minlash, ta'limni shaxsiylashtirish, SMS-bildirishnomalar yuborish va xizmatni yaxshilash uchun.",
        },
        thirdParties: {
          h: "Uchinchi shaxslarga uzatish",
          p: "Biz shaxsiy ma'lumotlarni sotmaymiz. Uzatish faqat platforma ishi uchun zarur bo'lgan xizmat hamkorlariga va qonun talabiga binoan amalga oshirilishi mumkin.",
        },
        storage: {
          h: "Saqlash va himoya",
          p: "Ma'lumotlar o'qish muddati davomida va undan keyingi oqilona davr mobaynida saqlanadi. Biz tashkiliy va texnik himoya choralarini qo'llaymiz.",
        },
        rights: {
          h: "Sizning huquqlaringiz",
          p: "Shaxsiy kabinetdagi qo'llab-quvvatlash orqali o'z ma'lumotlaringizga kirish, ularni tuzatish yoki o'chirishni so'rashingiz mumkin.",
        },
      },
    },
  }, // ── LoginStep ──
  loginTitle: "Xush kelibsiz",
  loginSubtitle: "O'qishni davom ettirish uchun hisobingizga kiring",
  phonePlaceholder: "90 123 45 67",
  phonePrefix: "+998",
  passwordPlaceholder: "Parol",
  forgotPassword: "Parolni unutdingizmi?",
  loginCta: "Kirish",
  loginLoading: "Kirilmoqda…",
  errors: {
    phoneInvalid: "9 xonali telefon raqamini kiriting",
    passwordShort: "Parol kamida 8 belgidan iborat bo'lishi kerak",
  },

  // ── ForgotPasswordStep ──
  forgotTitle: "Parolni unutdingizmi?",
  forgotSubtitle:
    "Parolni tiklash kodi yuboriladigan telefon raqamini ko'rsating.",
  sendCode: "Kod yuborish",
  sendingCode: "Yuborilmoqda…",
  forgotNote: "Kod 15 daqiqa amal qiladi. SMS kelmasa — qayta so'rang.",
  forgotSendingA11y: "Ko'rsatilgan telefon raqamiga kod yuborilmoqda",

  // ── VerifyCodeStep ──
  verifyTitle: "SMSni tekshiring",
  verifySubtitleWithPhone: "Biz 6 xonali kodni {{phone}} raqamiga yubordik.",
  verifySubtitle: "SMSdagi 6 xonali kodni kiriting.",
  verifyCta: "Kodni tasdiqlash",
  verifyLoading: "Tekshirilmoqda…",
  resendIn: "Qayta yuborish {{seconds}} s dan keyin",
  resend: "Kodni qayta yuborish",
  codeGroupLabel: "Tasdiqlash kodi, 6 raqam",
  digitLabel: "{{current}}-raqam, {{total}} tadan",
  errorsVerify: {
    incomplete: "SMSdagi 6 xonali kodni kiriting",
  },
  mailHintTitle: "SMS kelmadimi?",
  mailHint: "30 soniyadan so'ng yangi kod so'rang.",
  srVerifying: "Kod tekshirilmoqda",
  srResent:
    "Kod qayta yuborildi, {{seconds}} soniyadan keyin qayta urinib koʻring",

  // ── VerifyInviteStep ──
  inviteTitle: "Taklifnomani tasdiqlang",
  inviteSubtitle: "Akademiya administratori bergan taklif kodini kiriting.",
  inviteCta: "Kodni tasdiqlash",
  inviteLoading: "Tekshirilmoqda…",
  inviteGroupLabel: "Taklif kodi, 6 belgi",
  inviteCharLabel: "{{current}}-belgi, {{total}} tadan",
  errorsInvite: {
    incomplete: "6 belgili taklif kodini kiriting",
  },
  inviteHint:
    "Hujjatlar bilan tasdiqlamoqchimisiz? Muassasa administratoridan professor profilingizni tekshirishni so'rang — biz havolali SMS yuboramiz.",
  srInviteVerifying: "Taklif kodi tekshirilmoqda",

  // ── ChooseRoleStep ──
  roleTitle: "Rolni tanlang",
  roleSubtitle: "Davom etish uchun akkaunt turini tanlang",
  roles: {
    student: {
      title: "Talaba",
      desc: "Kurslar, topshiriqlar va jadval",
    },
    teacher: {
      title: "O'qituvchi",
      desc: "Guruhlar, darslar va ishlarni tekshirish",
    },
    admin: {
      title: "Administrator",
      desc: "O'quv jarayonini boshqarish",
    },
  },
  roleAriaTemplate: "{{title}}. {{desc}}",
  haveAccount: "Hisobingiz bormi?",

  // ── SetNewPasswordStep ──
  newPassTitle: "Yangi parol",
  newPassSubtitle: "Yangi parol o'ylab toping — kamida 8 belgi.",
  newPassPlaceholder: "Yangi parol",
  confirmPassPlaceholder: "Parolni takrorlang",
  updatePassword: "Parolni yangilash",
  updatingPassword: "Yangilanmoqda…",
  passwordsMatch: "Parollar mos keladi",
  passwordsMismatch: "Parollar mos kelmaydi",
  passwordStrength: {
    weak: "Zaif",
    medium: "O'rtacha",
    strong: "Ishonchli",
  },
  errorsNewPass: {
    tooShort: "Parol kamida 8 belgidan iborat bo'lishi kerak",
    confirmRequired: "Parolni takrorlang",
    mismatch: "Parollar mos kelmaydi",
  },
  newPassSessionsNote:
    "Parol yangilangandan keyin barcha faol sessiyalar amal qiladi.",

  // ── PasswordUpdatedStep ──
  passUpdatedTitle: "Parol yangilandi",
  passUpdatedSubtitle:
    "Parolingiz muvaffaqiyatli o'zgartirildi. Endi yangi ma'lumotlar bilan kirishingiz mumkin.",
  backToLoginCta: "Kirishga qaytish",

  // ── WorkspaceLoadingStep ──
  workspaceLabel: "Ish maydoni yuklanmoqda",
  workspaceDescription:
    "Kurslaringiz, vazifalaringiz va jarayoningiz tayyorlanmoqda…",
  workspaceSrHint: "Iltimos, kuting, maʼlumotlar yuklanmoqda.",

  // ── WelcomeStep ──
  welcome: {
    title1: "Xushkelib siz",
    title2: "PDP",
    title3: "Academy",
    subtitle: "O'qish, o'sish va natijaga erishish uchun yagona raqamli muhit.",
    features: {
      schedule: {
        title: "Kabinet va jadval",
        detail:
          "Darslar, topshiriqlar va jadval bir joyda — hech narsani o'tkazib yubormaysiz.",
      },
      progress: {
        title: "Jarayon va yutuqlar",
        detail: "Har bir qadam kuzatiladi: ballar, darajalar va sertifikatlar.",
      },
      projects: {
        title: "Loyihalar va mentorlar",
        detail: "Haqiqiy loyihalar ustida ishlang va mentorlardan fikr oling.",
      },
    },
    proof: {
      students: "Talabalar",
      courses: "Kurslar",
      satisfied: "Mamnun",
    },
    getStarted: "Boshlash",
    haveAccount: "Hisobingiz bormi?",
    login: "Kirish",
    termsAccepted: "Shartlar qabul qilindi",
    termsAcceptedDesc: "Endi o'qishni boshlashingiz mumkin.",
  },

  // ── AuthLeftBanner ──
  banner: {
    segments: {
      academy: {
        label: "Akademiya",
        desc: "Amaliy IT-kurslar mentorlar bilan: birinchi kod satrlaridan to sanoatdagi birinchi ishgacha.",
        stats: {
          students: "Talabalar",
          courses: "Kurslar",
          satisfied: "Mamnun",
        },
      },
      university: {
        label: "Universitet",
        desc: "Raqamli universitet muhiti: dasturlar, jadval va o'zlashtirish bir oynada.",
        stats: {
          students: "Talabalar",
          programs: "Dasturlar",
          satisfied: "Mamnun",
        },
      },
      school: {
        label: "Maktab",
        desc: "Maktab IT-yo'nalishi: to'garaklar, loyihalar va o'quvchilar hamda ota-onalar uchun tushunarli jarayon.",
        stats: {
          students: "O'quvchilar",
          clubs: "To'garaklar",
          satisfied: "Mamnun",
        },
      },
    },
    segmentAriaLabel: "Platforma yoʻnalishi",
    goalTitle: "Hafta maqsadi",
    goalProgress: "7 tadan 5 tasi",
    goalProgressSuffix: "o'tildi",
    topWeek: "Hafta yetakchilari",
    copyright: "© {{year}} PDP Education Ecosystem",
    tashkent: "Toshkent",
  },
};
