export const coins = {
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
      typingRace: {
        title: "Typing Race",
        description:
          "Boshqa o'yinchilar bilan tez yozish musobaqasida qatnashing. Eng tez va aniq g'olib bo'ladi.",
        difficulty: "medium",
      },
      bugDetective: {
        title: "Bug Detective",
        description:
          "Koddagi xatolarni boshqalardan tezroq toping va tuzating. Diqqatingizni sinab ko'ring.",
        difficulty: "easy",
      },
      comingSoon: {
        title: "Kod Jangi",
        description:
          "Frontend va Backend dasturchilar o'rtasidagi qiziqarli kodlash musobaqasi.",
        difficulty: "hard",
      },
    },
  },
} as const;
