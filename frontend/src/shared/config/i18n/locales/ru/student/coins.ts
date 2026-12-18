export const coins = {
  page: {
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
        duel: {
          title: "Дуэль",
          description:
            "Вызовите друга на бой и проверьте свои знания. Победитель получает монеты.",
          difficulty: "medium",
        },
        quickQuiz: {
          title: "Быстрый вопрос",
          description:
            "Ответьте правильно на как можно больше вопросов за 30 секунд.",
          difficulty: "easy",
        },
        codeBattle: {
          title: "Кодовая битва",
          description:
            "Увлекательное соревнование по программированию между Frontend и Backend разработчиками.",
          difficulty: "hard",
        },
      },
    },
  },
} as const;

