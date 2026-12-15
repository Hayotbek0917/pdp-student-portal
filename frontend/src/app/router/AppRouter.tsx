import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "../../pages/auth/AuthPage";
import { DashboardLayout } from "../layouts/DashboardLayout";
import NotFound from "../../pages/not-found/NotFound";
import LessonBron from "../../pages/lesson-book/LessonBron";
import SettingsPage from "../../pages/settings/SettingsPage";
import ExtraLesson from "../../pages/extra-lesson/ExtraLesson";
import NotificationsPage from "../../pages/notification/NotificationsPage";
import LessonsPage from "../../pages/lessons/LessonsPage";
import RatingPage from "../../pages/rating/RatingPage";
import LibraryPage from "../../pages/library/LibraryPage";
import ProfilePage from "../../pages/profile/ProfilePage";
import EventsPage from "../../pages/events/EventsPage";
import CoinPage from "../../pages/coins/CoinPage";
import GradesPage from "../../pages/grades/GradesPage";
import VacancyPage from "../../pages/vacany/VacancyPage";
import ChatPage from "../../pages/chat/ChatPage";
import ShopPage from "../../pages/shop/ShopPage";
import PaymentPage from "../../pages/payment/PaymentPage";
import InviteFriendPage from "../../pages/invite/InviteFriendPage";
import TasksPage from "../../pages/tasks/TasksPage";
import LessonHistory from "../../pages/history/LessonHistory";
import PodcastsPage from "../../pages/podcasts/PodcastsPage";
import VideosPage from "../../pages/videospage/VideosPage";
import MockPage from "../../pages/mock/MockPage";
import TrialExam from "../../pages/exam/TrialExam";
import TypingRace from "../../games/typingrace/TypingRace";

function lazyPage(factory: () => Promise<Record<string, any>>, named: string) {
  return lazy(() =>
    factory().then((m) => {
      const comp = (m as any).default ?? (m as any)[named];
      if (!comp) {
        throw new Error(
          `[lazy] Module does not export "${named}" nor a default component. ` +
            `Check the path and the export in the source file.`,
        );
      }
      return { default: comp };
    }),
  );
}

const DashboardPage = lazyPage(
  () => import("../../pages/dashboard/DashboardPage"),
  "DashboardPage",
);

export function AppRouter() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-[var(--background)]">
          <div className="h-8 w-8 rounded-full border-2 border-[#00B533] border-t-transparent animate-spin" />
        </div>
      }
    >
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/grades" element={<GradesPage />} />
          <Route path="/extra-lessons" element={<ExtraLesson />} />
          <Route path="/coins" element={<CoinPage />} />
          <Route path="/rating" element={<RatingPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/trialexam" element={<TrialExam />} />
          <Route path="/lesson-bron" element={<LessonBron />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/podcasts" element={<PodcastsPage />} />
          <Route path="/videos" element={<VideosPage />} />
          <Route path="/typingrace" element={<TypingRace />} />
          <Route path="/mock" element={<MockPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/lessonhistory" element={<LessonHistory />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/invite-friend" element={<InviteFriendPage />} />
          <Route path="/certificate" element={<NotFound />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/vacany" element={<VacancyPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </Suspense>
  );
}
