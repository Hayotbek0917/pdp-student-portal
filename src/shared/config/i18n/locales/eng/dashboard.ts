export const dashboard = {
  page: {
    errorTitle: "Failed to load data",
    retry: "Retry",
  },
  weeklyActivity: {
    title: "Weekly activity",
    subtitle: "Total study time",
    hours: "{{h}} h {{m}} min",
    hoursOnly: "{{h}} h",
    minutesOnly: "{{m}} min",
    ariaLabel: "Weekly activity: total {{total}}.",
    ariaBest: "Most active day — {{day}} ({{hours}}).",
    days: {
      monday: "Mo",
      tuesday: "Tu",
      wednesday: "We",
      thursday: "Th",
      friday: "Fr",
      saturday: "Sa",
      sunday: "Su",
    },
  },
  services: {
    title: "Services",
    prev: "Previous",
    next: "Next",
  },
  mock: {
    studentName: "Shaxob",
    studentRole: "Senior Software Engineer · 24+ years exp.",
    stats: {
      deadline: "1 day 4 hours left",
      lessonDate: "October 28 · 16:00",
      coinLevel: "Junior — level 4",
      coinDescription: "Building real projects with API.",
    },
    miniGames: {
      g1: "Game: answer the question",
      g2: "Game: answer the question",
      g3: "Game: answer the question",
    },
    weeklyDays: {
      du: "Mo",
      se: "Tu",
      ch: "We",
      pa: "Th",
      ju: "Fr",
      sh: "Sa",
      ya: "Su",
    },
    library: {
      podcasts: { title: "Podcasts", meta: "Listen to the IT world" },
      videos: { title: "Videos", meta: "Programming lessons" },
      books: { title: "Books", meta: "Python - React - SQL" },
    },
    services: {
      interview: {
        title: "Mock interview",
        description: "Prepare for your career",
      },
      shop: { title: "PDP store", description: "Exchange coins for gifts" },
      cv: { title: "CV & portfolio", description: "A job-ready profile" },
      cert: {
        title: "Certificate exam",
        description: "Confirm your knowledge",
      },
      friend: { title: "Invite a friend", description: "Study together" },
    },
  },
  welcome: {
    avatarAlt: "Avatar of {{name}}",
    verified: "Verified",
  },
  stats2: {
    coinsAlt: "Coins",
    coinsLabel: "Coins",
    pointsAlt: "Points",
    pointsLabel: "Points",
    branchRating: "Branch rating",
    placesUp: "+{{delta}} places",
  },
  library2: {
    title: "Library",
    count: "{{count}} items",
    podcast: "Podcast",
    video: "Video",
    book: "Book",
  },
  homework: {
    badge: "MY HOMEWORK",
    progressAria: "Progress: {{progress}}%",
    continue: "Continue",
  },
  upcoming: {
    badge: "CONFIRMED",
    teacherAlt: "Teacher: {{name}}",
    bookLesson: "Book a lesson",
  },
  miniGames2: {
    comingSoon: "Game coming soon",
  },
  groupLeaders: {
    title: "Group leaders",
    count: "{{count}}",
    rowAria: "Place {{place}}: {{name}} — {{points}} points",
  },
} as const;
