export const coins = {
  hero: {
    coinsAlt: "Coins",
    coinsLabel: "Coins",
    pointsAlt: "Points",
    pointsLabel: "Points",
    todayEarned: "You earned +180 coins today",
  },
  games: {
    title: "Earn coins",
    subtitle: "Choose a game and get a reward",
    hint: "Compete with the best players",
    play: "Play",
    activity: "Activity",
    reward: "Reward",
    difficulty: {
      easy: "Easy",
      medium: "Medium",
      hard: "Hard",
    },
    rewardLabel: "+{{amount}} coins",
    items: {
      typingRace: {
        title: "Typing Race",
        description:
          "Compete in typing speed with other players. The fastest and most accurate wins.",
        difficulty: "medium",
      },
      bugDetective: {
        title: "Bug Detective",
        description:
          "Find and fix code bugs faster than everyone else. Test your attention to detail.",
        difficulty: "easy",
      },
      comingSoon: {
        title: "Code Battle",
        description:
          "A fun coding competition between Frontend and Backend developers.",
        difficulty: "hard",
      },
    },
  },
} as const;
