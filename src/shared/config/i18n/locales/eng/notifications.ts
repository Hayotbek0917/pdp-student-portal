export const notifications = {
  title: "Notifications",
  back: "Back",
  markAllRead: "Clear all",
  empty: "No notifications yet",
  items: {
    lessonConfirmed: {
      title: "Lesson confirmed",
      description: "Your lesson with Sardor on October 28, 16:00.",
      time: "5 minutes ago",
    },
    homeworkReminder: {
      title: "Don't forget your homework",
      description: "REST API · Due tomorrow.",
      time: "Today · 14:20",
    },
    newGrade: {
      title: "New grade: 96%",
      description: "Git & GitHub · Great result!",
      time: "Today · 14:20",
    },
    duelInvite: {
      title: "Duel invitation",
      description: "Javohir invited you to a Duel.",
      time: "Today · 14:20",
    },
    streak: {
      title: "7-day streak",
      description: "+20 coins added to your account.",
      time: "Today · 14:20",
    },
  },
} as const;
