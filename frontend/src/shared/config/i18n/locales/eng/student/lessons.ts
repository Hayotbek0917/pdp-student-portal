export const lessons = {
  page: { errorTitle: "Failed to load data", retry: "Retry" },
  header: { eyebrow: "Your learning path", title: "Lessons" },
  student: {
    name: "Azizbek Karimov",
    role: "Frontend · Junior",
    progress: "Module 8 / 12 · 32 lessons completed",
    percent: "66%",
  },
  progress: { label: "Overall progress" },
  statuses: {
    done: "Completed",
    continue: "Continue",
    start: "Start",
    locked: "Locked",
  },
  badges: { current: "Current" },
  lessons: {
    l1: { title: "8.1 Git basics", sub: "Theory · Code · Practice" },
    l2: { title: "8.2 Git & GitHub", sub: "Theory · Code · Practice" },
    l3: { title: "8.3 REST API", sub: "October 26, 2026 · 45 minutes" },
    l4: { title: "8.4 Async / Await", sub: "Theory · Code · Practice" },
    l5: { title: "8.5 Unit test", sub: "Theory · Code · Practice" },
    l6: {
      title: "8.6 Mini project · Weather app",
      sub: "Complete previous lessons",
    },
    l7: {
      title: "8.7 Final project · DevHub",
      sub: "Complete previous lessons",
    },
  },
  videoModal: {
    eyebrow: "Video lesson",
    close: "Close",
    noVideo: "Video unavailable",
    openAria: "Open video for",
  },
} as const;
