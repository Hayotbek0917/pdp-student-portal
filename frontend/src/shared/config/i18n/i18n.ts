import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enAuth from "./locales/eng/global/auth";
import ruAuth from "./locales/ru/global/auth";
import uzAuth from "./locales/uz/global/auth";
import { supportModal as enSupportModal } from "./locales/eng/global/supportModal";
import { supportModal as ruSupportModal } from "./locales/ru/global/supportModal";
import { supportModal as uzSupportModal } from "./locales/uz/global/supportModal";
import { legal as enLegal } from "./locales/eng/global/legal";
import { legal as ruLegal } from "./locales/ru/global/legal";
import { legal as uzLegal } from "./locales/uz/global/legal";
import { notfound as enNotfound } from "./locales/eng/global/notfound";
import { notfound as ruNotfound } from "./locales/ru/global/notfound";
import { notfound as uzNotfound } from "./locales/uz/global/notfound";
import { sidebar as enStudentSidebar } from "./locales/eng/student/sidebar";
import { sidebar as ruStudentSidebar } from "./locales/ru/student/sidebar";
import { sidebar as uzStudentSidebar } from "./locales/uz/student/sidebar";
import { settings as enStudentSettings } from "./locales/eng/student/settings";
import { settings as ruStudentSettings } from "./locales/ru/student/settings";
import { settings as uzStudentSettings } from "./locales/uz/student/settings";
import { notifications as enStudentNotifications } from "./locales/eng/student/notifications";
import { notifications as ruStudentNotifications } from "./locales/ru/student/notifications";
import { notifications as uzStudentNotifications } from "./locales/uz/student/notifications";
import { lessonBron as enStudentLessonBron } from "./locales/eng/student/lessonBron";
import { lessonBron as ruStudentLessonBron } from "./locales/ru/student/lessonBron";
import { lessonBron as uzStudentLessonBron } from "./locales/uz/student/lessonBron";
import { dashboard as enStudentDashboard } from "./locales/eng/student/dashboard";
import { dashboard as ruStudentDashboard } from "./locales/ru/student/dashboard";
import { dashboard as uzStudentDashboard } from "./locales/uz/student/dashboard";

// TEACHER
import { sidebar as enTeacherSidebar } from "./locales/eng/teacher/sidebar";
import { sidebar as ruTeacherSidebar } from "./locales/ru/teacher/sidebar";
import { sidebar as uzTeacherSidebar } from "./locales/uz/teacher/sidebar";

import { mock as enTeacherMock } from "./locales/eng/teacher/mock";
import { mock as ruTeacherMock } from "./locales/ru/teacher/mock";
import { mock as uzTeacherMock } from "./locales/uz/teacher/mock";

import { dashboard as enTeacherDashboard } from "./locales/eng/teacher/dashboard";
import { dashboard as ruTeacherDashboard } from "./locales/ru/teacher/dashboard";
import { dashboard as uzTeacherDashboard } from "./locales/uz/teacher/dashboard";

import { lessons as enTeacherLessons } from "./locales/eng/teacher/lesson";
import { lessons as ruTeacherLessons } from "./locales/ru/teacher/lesson";
import { lessons as uzTeacherLessons } from "./locales/uz/teacher/lesson";

import { messages as enTeacherMessages } from "./locales/eng/teacher/messages";
import { messages as ruTeacherMessages } from "./locales/ru/teacher/messages";
import { messages as uzTeacherMessages } from "./locales/uz/teacher/messages";

import { schedule as enTeacherSchedule } from "./locales/eng/teacher/schedule";
import { schedule as ruTeacherSchedule } from "./locales/ru/teacher/schedule";
import { schedule as uzTeacherSchedule } from "./locales/uz/teacher/schedule";

import { settings as enTeacherSettings } from "./locales/eng/teacher/settings";
import { settings as ruTeacherSettings } from "./locales/ru/teacher/settings";
import { settings as uzTeacherSettings } from "./locales/uz/teacher/settings";

export const resources = {
  en: {
    auth: enAuth,
    supportModal: enSupportModal,
    support: enSupportModal,
    legal: enLegal,
    notfound: enNotfound,
    sidebar: enStudentSidebar,
    settings: enStudentSettings,
    notifications: enStudentNotifications,
    lessonBron: enStudentLessonBron,
    dashboard: enStudentDashboard,
    teacherSidebar: enTeacherSidebar,
    teacherMock: enTeacherMock,
    teacherDashboard: enTeacherDashboard,
    teacherLessons: enTeacherLessons,
    teacherMessages: enTeacherMessages,
    teacherSchedule: enTeacherSchedule,
    teacherSettings: enTeacherSettings,
  },
  ru: {
    auth: ruAuth,
    supportModal: ruSupportModal,
    support: ruSupportModal,
    legal: ruLegal,
    notfound: ruNotfound,
    sidebar: ruStudentSidebar,
    settings: ruStudentSettings,
    notifications: ruStudentNotifications,
    lessonBron: ruStudentLessonBron,
    dashboard: ruStudentDashboard,
    teacherSidebar: ruTeacherSidebar,
    teacherMock: ruTeacherMock,
    teacherDashboard: ruTeacherDashboard,
    teacherLessons: ruTeacherLessons,
    teacherMessages: ruTeacherMessages,
    teacherSchedule: ruTeacherSchedule,
    teacherSettings: ruTeacherSettings,
  },
  uz: {
    auth: uzAuth,
    supportModal: uzSupportModal,
    support: uzSupportModal,
    legal: uzLegal,
    notfound: uzNotfound,
    sidebar: uzStudentSidebar,
    settings: uzStudentSettings,
    notifications: uzStudentNotifications,
    lessonBron: uzStudentLessonBron,
    dashboard: uzStudentDashboard,
    teacherSidebar: uzTeacherSidebar,
    teacherMock: uzTeacherMock,
    teacherDashboard: uzTeacherDashboard,
    teacherLessons: uzTeacherLessons,
    teacherMessages: uzTeacherMessages,
    teacherSchedule: uzTeacherSchedule,
    teacherSettings: uzTeacherSettings,
  },
} as const;

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem("pdp_lang") || "en",
  fallbackLng: "en",
  defaultNS: "auth",
  ns: [
    "auth",
    "supportModal",
    "support",
    "legal",
    "notfound",
    "sidebar",
    "settings",
    "notifications",
    "lessonBron",
    "dashboard",
    "teacherSidebar",
    "teacherMock",
    "teacherDashboard",
    "teacherLessons",
    "teacherMessages",
    "teacherSchedule",
    "teacherSettings",
  ],
  interpolation: { escapeValue: false },
});

export default i18n;
