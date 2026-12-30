import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "../router/ProtectedRouter";
import { DashboardLayout } from "../layouts/DashboardLayout";

import AuthPage from "../../pages/auth/AuthPage";
import NotFound from "../../pages/not-found/NotFound";
import DirectorGroupsPage from "../../pages/DirectorPages/groups/DirectorGroupsPage";
import ParentSettingsPage from "../../pages/ParentsPages/settings/ParentSettingsPage";

// Student Pages
const DashboardPage = lazy(
  () => import("../../pages/StudentPages/dashboard/DashboardPage"),
);
const ChatPage = lazy(() => import("../../pages/StudentPages/chat/ChatPage"));
const CoinPage = lazy(() => import("../../pages/StudentPages/coins/CoinPage"));
const EventsPage = lazy(
  () => import("../../pages/StudentPages/events/EventsPage"),
);
const TrialExam = lazy(() => import("../../pages/StudentPages/exam/TrialExam"));
const GradesPage = lazy(
  () => import("../../pages/StudentPages/grades/GradesPage"),
);
const LessonHistory = lazy(
  () => import("../../pages/StudentPages/history/LessonHistory"),
);
const InviteFriendPage = lazy(
  () => import("../../pages/StudentPages/invite/InviteFriendPage"),
);
const LessonBron = lazy(
  () => import("../../pages/StudentPages/lesson-book/LessonBron"),
);
const LessonsPage = lazy(
  () => import("../../pages/StudentPages/lessons/LessonsPage"),
);
const LibraryPage = lazy(
  () => import("../../pages/StudentPages/library/LibraryPage"),
);
const MockPage = lazy(() => import("../../pages/StudentPages/mock/MockPage"));
const NotificationsPage = lazy(
  () => import("../../pages/StudentPages/notification/NotificationsPage"),
);
const PaymentPage = lazy(
  () => import("../../pages/StudentPages/payment/PaymentPage"),
);
const PodcastsPage = lazy(
  () => import("../../pages/StudentPages/podcasts/PodcastsPage"),
);
const ProfilePage = lazy(
  () => import("../../pages/StudentPages/profile/ProfilePage"),
);
const RatingPage = lazy(
  () => import("../../pages/StudentPages/rating/RatingPage"),
);
const SettingsPage = lazy(
  () => import("../../pages/StudentPages/settings/SettingsPage"),
);
const ShopPage = lazy(() => import("../../pages/StudentPages/shop/ShopPage"));
const TasksPage = lazy(
  () => import("../../pages/StudentPages/tasks/TasksPage"),
);
const VacancyPage = lazy(
  () => import("../../pages/StudentPages/vacany/VacancyPage"),
);
const VideosPage = lazy(
  () => import("../../pages/StudentPages/videospage/VideosPage"),
);

// Teacher Pages
const TeacherDashboardPage = lazy(
  () => import("../../pages/TeacherPages/dashboard/TeacherDashboardPage"),
);
const TeacherGroupsPage = lazy(
  () => import("../../pages/TeacherPages/groups/TeacherGroupsPage"),
);
const TeacherLessonsPage = lazy(
  () => import("../../pages/TeacherPages/lessons/TeacherLessonsPage"),
);
const TeacherSchedulePage = lazy(
  () => import("../../pages/TeacherPages/schedule/TeacherSchedulePage"),
);
const TeacherTasksPage = lazy(
  () => import("../../pages/TeacherPages/tasks/TeacherTasksPage"),
);
const TeacherAttendancePage = lazy(
  () => import("../../pages/TeacherPages/attedance/TeacherAttendancePage"),
);
const TeacherCoinsPage = lazy(
  () => import("../../pages/TeacherPages/coins/TeacherCoinsPage"),
);
const TeacherMockExamsPage = lazy(
  () => import("../../pages/TeacherPages/mock/TeacherMockExamsPage"),
);
const TypingRace = lazy(() => import("../../games/typing-race/TypingRace"));
const BugDetective = lazy(
  () => import("../../games/bug-detective/DebugDetective"),
);
const TeacherNotification = lazy(
  () => import("../../pages/TeacherPages/notification/TeacherNotification"),
);
const TeacherSettings = lazy(
  () => import("../../pages/TeacherPages/settings/TeacherSettings"),
);

// Director Pages
const DirectorDashboardPage = lazy(
  () => import("../../pages/DirectorPages/dashboard/DirectorPage"),
);
const DirectorStudentsPage = lazy(
  () => import("../../pages/DirectorPages/students/DirectorStudentsPage"),
);
const DirectorGroupsPageDetail = lazy(
  () => import("../../pages/DirectorPages/groups/DirectorGroupsPageDetail"),
);
const DirectorTeachersPage = lazy(
  () => import("../../pages/DirectorPages/teachers/DirectorTeachersPage"),
);
const DirectorStaffPage = lazy(
  () => import("../../pages/DirectorPages/staff/DirectorStaffPage"),
);
const DirectorNotifciation = lazy(
  () => import("../../pages/DirectorPages/notification/DirectorNotifciation"),
);
const DirectorFinancePage = lazy(
  () => import("../../pages/DirectorPages/finance/DirectorFinancePage"),
);
const DirectorProfilePage = lazy(
  () => import("../../pages/DirectorPages/profile/DirectorProfilePage"),
);
const DirectorBranchesPage = lazy(
  () => import("../../pages/DirectorPages/branches/DirectorBranchesPage"),
);
const DirectorBranchesPageDetail = lazy(
  () =>
    import("../../pages/DirectorPages/branches/ui/DirectorBranchesPageDetail"),
);
const DirectorSettingsPage = lazy(
  () => import("../../pages/DirectorPages/settings/DirectorSettingsPage"),
);

// Parent Pages

const ParentDashboard = lazy(
  () => import("../../pages/ParentsPages/dashboard/ParentDashboard"),
);
const AttendanceHistoryPage = lazy(
  () =>
    import("../../pages/ParentsPages/attendanceHistory/AttendanceHistoryPage"),
);
const ClassSchedulePage = lazy(
  () => import("../../pages/ParentsPages/classSchedule/ClassSchedulePage"),
);
const ContactTeacherPage = lazy(
  () => import("../../pages/ParentsPages/contactTeacher/ContactTeacherPage"),
);
const NotificationPage = lazy(
  () => import("../../pages/ParentsPages/notification/NotificationPage"),
);
// Support Teacher Pages

const SupportDashboard = lazy(
  () => import("../../pages/SupportPages/dashboard/Dashboard"),
);
const Reserved = lazy(
  () => import("../../pages/SupportPages/reserved/Reserved"),
);
const Chat = lazy(() => import("../../pages/SupportPages/chat/Chat"));

const Students = lazy(
  () => import("../../pages/SupportPages/students/Students"),
);
const WorkTime = lazy(
  () => import("../../pages/SupportPages/workTime/WorkTime"),
);
const SupportSettings = lazy(
  () => import("../../pages/SupportPages/settings/SupportSettings"),
);

function PageFallback() {
  return (
    <div className="flex h-[60vh] w-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[#00b533]" />
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/login" element={<Navigate to="/auth" replace />} />

        {/* STUDENT */}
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
            <Route path="/bugdetective" element={<BugDetective />} />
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

        {/* TEACHER */}
        <Route
          path="/teacher"
          element={<ProtectedRoute allowedRole="teacher" />}
        >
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
            <Route path="coins" element={<TeacherCoinsPage />} />
            <Route path="mock-exams" element={<TeacherMockExamsPage />} />
          </Route>
        </Route>

        {/* Director */}
        {/* Director */}
        <Route
          path="/director"
          element={<ProtectedRoute allowedRole="director" />}
        >
          <Route element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DirectorDashboardPage />} />
            <Route path="students" element={<DirectorStudentsPage />} />
            <Route path="groups" element={<DirectorGroupsPageDetail />} />
            <Route path="groups/:groupSlug" element={<DirectorGroupsPage />} />
            <Route path="teachers" element={<DirectorTeachersPage />} />
            <Route path="notification" element={<DirectorNotifciation />} />
            <Route path="staff" element={<DirectorStaffPage />} />
            <Route path="finance" element={<DirectorFinancePage />} />
            <Route path="profile" element={<DirectorProfilePage />} />
            <Route path="branches" element={<DirectorBranchesPage />} />
            <Route
              path="branches/:branchSlug"
              element={<DirectorBranchesPageDetail />}
            />
            <Route path="settings" element={<DirectorSettingsPage />} />
          </Route>
        </Route>
        {/* Parent */}
        <Route path="/parent" element={<ProtectedRoute allowedRole="parent" />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ParentDashboard />} />
            <Route path="attendance" element={<AttendanceHistoryPage />} />
            <Route path="schedule" element={<ClassSchedulePage />} />
            <Route path="contact-teacher" element={<ContactTeacherPage />} />
            <Route path="notifications" element={<NotificationPage />} />
            <Route path="settings" element={<ParentSettingsPage />} />
          </Route>
        </Route>
        {/* Support Teacher */}
        <Route
          path="/support"
          element={<ProtectedRoute allowedRole="support" />}
        >
          <Route element={<DashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<SupportDashboard />} />
            <Route path="reserved" element={<Reserved />} />
            <Route path="chat" element={<Chat />} />
            <Route path="work-time" element={<WorkTime />} />
            <Route path="settings" element={<SupportSettings />} />
            <Route path="students" element={<Students />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
