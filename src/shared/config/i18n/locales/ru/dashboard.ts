export const dashboard = {
  page: {
    errorTitle: "Не удалось загрузить данные",
    retry: "Повторить",
  },
  weeklyActivity: {
    title: "Недельная активность",
    subtitle: "Общее время учёбы",
    hours: "{{h}} ч {{m}} мин",
    hoursOnly: "{{h}} ч",
    minutesOnly: "{{m}} мин",
    ariaLabel: "Недельная активность: всего {{total}}.",
    ariaBest: "Самый активный день — {{day}} ({{hours}}).",
    days: {
      dushanba: "Пн",
      seshanba: "Вт",
      chorshanba: "Ср",
      payshanba: "Чт",
      juma: "Пт",
      shanba: "Сб",
      yakshanba: "Вс",
    },
  },
  services: {
    title: "Услуги",
    prev: "Предыдущий",
    next: "Следующий",
  },
  mock: {
    studentName: "Шахоб",
    studentRole: "Senior Software Engineer · 24+ года опыта",
    stats2: {
      deadline: "Осталось 1 день 4 часа",
      lessonDate: "28 октября · 16:00",
      coinLevel: "Junior — 4-й уровень",
      coinDescription: "Создание реальных проектов с API.",
    },
    miniGames: {
      g1: "Игра: ответь на вопрос",
      g2: "Игра: ответь на вопрос",
      g3: "Игра: ответь на вопрос",
    },
    weeklyDays: {
      du: "Пн",
      se: "Вт",
      ch: "Ср",
      pa: "Чт",
      ju: "Пт",
      sh: "Сб",
      ya: "Вс",
    },
    library: {
      podcasts: { title: "Подкасты", meta: "Слушайте мир IT" },
      videos: { title: "Видео", meta: "Уроки программирования" },
      books: { title: "Книги", meta: "Python - React - SQL" },
    },
    services: {
      interview: {
        title: "Пробное собеседование",
        description: "Готовьтесь к карьере",
      },
      shop: {
        title: "Магазин PDP",
        description: "Обменяйте монеты на подарки",
      },
      cv: { title: "CV и портфолио", description: "Профиль, готовый к работе" },
      cert: {
        title: "Сертификационный экзамен",
        description: "Подтвердите свои знания",
      },
      friend: { title: "Пригласите друга", description: "Учитесь вместе" },
    },
  },
  welcome: {
    avatarAlt: "Аватар {{name}}",
    verified: "Верифицирован",
  },
  stats2: {
    coinsAlt: "Монеты",
    coinsLabel: "Монеты",
    pointsAlt: "Баллы",
    pointsLabel: "Баллы",
    branchRating: "Рейтинг филиала",
    placesUp: "+{{delta}} позиции",
  },
  library2: {
    title: "Библиотека",
    count: "{{count}} материала",
    podcast: "Подкаст",
    video: "Видео",
    book: "Книга",
  },
  homework: {
    badge: "МОЁ ЗАДАНИЕ",
    progressAria: "Выполнение: {{progress}}%",
    continue: "Продолжить",
  },
  upcoming: {
    badge: "ПОДТВЕРЖДЕНО",
    teacherAlt: "Преподаватель: {{name}}",
    bookLesson: "Записаться на занятие",
  },
  miniGames2: {
    comingSoon: "Игра скоро появится",
  },
  groupLeaders: {
    title: "Лидеры группы",
    count: "{{count}} чел.",
    rowAria: "{{place}}-е место: {{name}} — {{points}} баллов",
  },
} as const;
