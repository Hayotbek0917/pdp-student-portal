export const coins = {
  page: {
    hero: {
      coinsAlt: "Tangalar",
      coinsLabel: "Tangalar",
      pointsAlt: "Ballar",
      pointsLabel: "Ballar",
      todayEarned: "Bugun +180 tanga ishladingiz",
    },
    games: {
      title: "Tanga ishlash",
      subtitle: "O'yinlarni tanlang va mukofot oling",
      hint: "Eng yaxshi o'yinchilar bilan raqobatlashing",
      play: "O'ynash",
      activity: "Faollik",
      reward: "Mukofot",
      difficulty: {
        easy: "Oson",
        medium: "O'rta",
        hard: "Qiyin",
      },
      rewardLabel: "+{{amount}} tanga",
      items: {
        duel: {
          title: "Typing Race",
          description:
            "Do'stingizni jangga chorlang va bilimingizni sinab ko'ring. G'olib tanga oladi.",
          difficulty: "medium",
        },
        quickQuiz: {
          title: "Tezkor Savol",
          description:
            "30 soniya ichida imkon qadar ko'proq savollarga to'g'ri javob bering.",
          difficulty: "easy",
        },
        codeBattle: {
          title: "Kod Jangi",
          description:
            "Frontend va Backend dasturchilar o'rtasidagi qiziqarli kodlash musobaqasi.",
          difficulty: "hard",
        },
      },
    },
  },
} as const;
