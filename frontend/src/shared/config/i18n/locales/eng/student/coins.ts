export const coins = {
  page: {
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
        duel: {
          title: "Duel",
          description:
            "Challenge your friend to a battle and test your knowledge. The winner gets coins.",
          difficulty: "medium",
        },
        quickQuiz: {
          title: "Quick Quiz",
          description:
            "Answer as many questions correctly as you can within 30 seconds.",
          difficulty: "easy",
        },
        codeBattle: {
          title: "Code Battle",
          description:
            "A fun coding competition between Frontend and Backend developers.",
          difficulty: "hard",
        },
      },
    },
  },
} as const;
