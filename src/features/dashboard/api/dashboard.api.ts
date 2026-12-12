import i18n from "../../../shared/config/i18n/i18n";
import { DashboardData } from "../types/dashboard.types";

export const dashboardApi = {
  getDashboardData: async (lang?: string): Promise<DashboardData> => {
    await new Promise((r) => setTimeout(r, 50));

    const t = (key: string) =>
      i18n.t(key, { ns: "dashboard", lng: lang ?? i18n.language });

    return {
      name: t("mock.studentName"),
      role: t("mock.studentRole"),
      student: {
        id: "1",
        name: t("mock.studentName"),
        role: t("mock.studentRole"),
      },
      stats: { coins: 2450, points: 12840, ratingPlace: 12, ratingDelta: 3 },
      homework: {
        id: "1",
        subject: "REST API",
        title: "8.3 — REST API",
        progress: 68,
        deadlineText: t("mock.stats.deadline"),
      },
      upcomingLesson: {
        id: "1",
        title: "React · State management",
        teacherName: t("mock.studentName"),
        dateText: t("mock.stats.lessonDate"),
      },
      groupLeaders: [
        { id: "1", name: "Madina", points: 14280 },
        { id: "2", name: "Javohir", points: 13650 },
        { id: "3", name: "Azizek", points: 12840 },
      ],
      coinProgress: {
        weeklyEarned: 120,
        level: t("mock.stats.coinLevel"),
        description: t("mock.stats.coinDescription"),
      },
      miniGames: [
        { id: "1", title: t("mock.miniGames.g1") },
        { id: "2", title: t("mock.miniGames.g2") },
        { id: "3", title: t("mock.miniGames.g3") },
      ],
      weeklyActivity: [
        { day: t("mock.weeklyDays.du"), hours: 2 },
        { day: t("mock.weeklyDays.se"), hours: 4 },
        { day: t("mock.weeklyDays.ch"), hours: 3 },
        { day: t("mock.weeklyDays.pa"), hours: 5 },
        { day: t("mock.weeklyDays.ju"), hours: 4.5 },
        { day: t("mock.weeklyDays.sh"), hours: 8, isToday: true },
        { day: t("mock.weeklyDays.ya"), hours: 3 },
      ],
      library: [
        {
          id: "1",
          title: t("mock.library.podcasts.title"),
          type: "podcast",
          meta: t("mock.library.podcasts.meta"),
        },
        {
          id: "2",
          title: t("mock.library.videos.title"),
          type: "video",
          meta: t("mock.library.videos.meta"),
        },
        {
          id: "3",
          title: t("mock.library.books.title"),
          type: "book",
          meta: t("mock.library.books.meta"),
        },
      ],
      services: [
        {
          id: "1",
          title: t("mock.services.interview.title"),
          description: t("mock.services.interview.description"),
          icon: "MessageSquare",
          link: "/interview",
        },
        {
          id: "2",
          title: t("mock.services.shop.title"),
          description: t("mock.services.shop.description"),
          icon: "ShoppingBag",
          link: "/shop",
        },
        {
          id: "4",
          title: t("mock.services.cert.title"),
          description: t("mock.services.cert.description"),
          icon: "Award",
          link: "/certificates",
        },
        {
          id: "5",
          title: t("mock.services.eventsasd.title"),
          description: t("mock.services.eventsasd.description"),
          icon: "Award",
          link: "/events",
        },
        {
          id: "6",
          title: t("mock.services.friend.title"),
          description: t("mock.services.friend.description"),
          icon: "Users",
          link: "/invite-friend",
        },
      ],
    };
  },
};
