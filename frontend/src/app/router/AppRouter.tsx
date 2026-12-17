import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "../router/ProtectedRouter";
import { DashboardLayout } from "../layouts/DashboardLayout";

// Auth & Not Found
import AuthPage from "../../pages/auth/AuthPage";
import NotFound from "../../pages/not-found/NotFound";

// Student Pages
import DashboardPage from "../../pages/StudentPages/dashboard/DashboardPage";
import ChatPage from "../../pages/StudentPages/chat/ChatPage";
import CoinPage from "../../pages/StudentPages/coins/CoinPage";
import EventsPage from "../../pages/StudentPages/events/EventsPage";
import TrialExam from "../../pages/StudentPages/exam/TrialExam";
import GradesPage from "../../pages/StudentPages/grades/GradesPage";
import LessonHistory from "../../pages/StudentPages/history/LessonHistory";
import InviteFriendPage from "../../pages/StudentPages/invite/InviteFriendPage";
import LessonBron from "../../pages/StudentPages/lesson-book/LessonBron";
import LessonsPage from "../../pages/StudentPages/lessons/LessonsPage";
import LibraryPage from "../../pages/StudentPages/library/LibraryPage";
import MockPage from "../../pages/StudentPages/mock/MockPage";
import NotificationsPage from "../../pages/StudentPages/notification/NotificationsPage";
import PaymentPage from "../../pages/StudentPages/payment/PaymentPage";
import PodcastsPage from "../../pages/StudentPages/podcasts/PodcastsPage";
import ProfilePage from "../../pages/StudentPages/profile/ProfilePage";
import RatingPage from "../../pages/StudentPages/rating/RatingPage";
import SettingsPage from "../../pages/StudentPages/settings/SettingsPage";
import ShopPage from "../../pages/StudentPages/shop/ShopPage";
import TasksPage from "../../pages/StudentPages/tasks/TasksPage";
import VacancyPage from "../../pages/StudentPages/vacany/VacancyPage";
import VideosPage from "../../pages/StudentPages/videospage/VideosPage";

// Teacher Pages
import TeacherDashboardPage from "../../pages/TeacherPages/dashboard/TeacherDashboardPage";
import TeacherGroupsPage from "../../pages/TeacherPages/groups/TeacherGroupsPage";
import TeacherLessonsPage from "../../pages/TeacherPages/lessons/TeacherLessonsPage";
import TeacherSchedulePage from "../../pages/TeacherPages/schedule/TeacherSchedulePage";
import TeacherTasksPage from "../../pages/TeacherPages/tasks/TeacherTasksPage";
import TeacherAttendancePage from "../../pages/TeacherPages/attedance/TeacherAttendancePage";
import TeacherMockExamsPage from "../../pages/TeacherPages/mock/TeacherMockExamsPage";
import TypingRace from "../../games/typingrace/TypingRace";
import TeacherNotification from "../../pages/TeacherPages/notification/TeacherNotification";
import TeacherSettings from "../../pages/TeacherPages/settings/TeacherSettings";

export function AppRouter() {
  return (
    <Routes>
      {/* Публичные роуты авторизации (AuthPage сам использует AuthLayout внутри) */}
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/login" element={<Navigate to="/auth" replace />} />

      {/* Ветка СТУДЕНТА */}
      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/coins" element={<CoinPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/exam" element={<TrialExam />} />
          <Route path="/grades" element={<GradesPage />} />
          <Route path="/lessonhistory" element={<LessonHistory />} />
          <Route path="/invite-friend" element={<InviteFriendPage />} />
          <Route path="/lesson-book" element={<LessonBron />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/mock" element={<MockPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/typingrace" element={<TypingRace />} />
          <Route path="/podcasts" element={<PodcastsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/rating" element={<RatingPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/vacancy" element={<VacancyPage />} />
          <Route path="/videos" element={<VideosPage />} />
        </Route>
      </Route>

      {/* Ветка УЧИТЕЛЯ */}
      <Route path="/teacher" element={<ProtectedRoute allowedRole="teacher" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<TeacherDashboardPage />} />
          <Route path="groups" element={<TeacherGroupsPage />} />
          <Route path="lessons" element={<TeacherLessonsPage />} />
          <Route path="schedule" element={<TeacherSchedulePage />} />
          <Route path="tasks" element={<TeacherTasksPage />} />
          <Route path="settings" element={<TeacherSettings />} />
          <Route path="notifications" element={<TeacherNotification />} />
          <Route path="attendance" element={<TeacherAttendancePage />} />
          <Route path="mock-exams" element={<TeacherMockExamsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
