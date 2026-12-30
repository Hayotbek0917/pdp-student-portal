export const coins = {
  hero: {
    coinsAlt: "Монеты",
    coinsLabel: "Монеты",
    pointsAlt: "Баллы",
    pointsLabel: "Баллы",
    todayEarned: "Сегодня вы заработали +180 монет",
  },
  games: {
    title: "Заработать монеты",
    subtitle: "Выберите игру и получите награду",
    hint: "Соревнуйтесь с лучшими игроками",
    play: "Играть",
    activity: "Активность",
    reward: "Награда",
    difficulty: {
      easy: "Легко",
      medium: "Средне",
      hard: "Сложно",
    },
    rewardLabel: "+{{amount}} монет",
    items: {
      typingRace: {
        title: "Typing Race",
        description:
          "Соревнуйтесь в скорости печати с другими игроками. Побеждает самый быстрый и точный.",
        difficulty: "medium",
      },
      bugDetective: {
        title: "Bug Detective",
        description:
          "Найдите и исправьте ошибки в коде быстрее всех. Проверьте свою внимательность.",
        difficulty: "easy",
      },
      comingSoon: {
        title: "Code Battle",
        description:
          "Увлекательное соревнование по программированию между Frontend и Backend разработчиками.",
        difficulty: "hard",
      },
    },
  },
} as const;
