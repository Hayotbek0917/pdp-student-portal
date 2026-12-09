import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enAuth from "./locales/eng/auth";
import ruAuth from "./locales/ru/auth";
import uzAuth from "./locales/uz/auth";
import { sidebar as enSidebar } from "./locales/eng/sidebar";
import { sidebar as ruSidebar } from "./locales/ru/sidebar";
import { sidebar as uzSidebar } from "./locales/uz/sidebar";
import { settings as enSettings } from "./locales/eng/settings";
import { settings as ruSettings } from "./locales/ru/settings";
import { settings as uzSettings } from "./locales/uz/settings";
import { notifications as enNotifications } from "./locales/eng/notifications";
import { notifications as ruNotifications } from "./locales/ru/notifications";
import { notifications as uzNotifications } from "./locales/uz/notifications";
import { lessonBron as enLessonBron } from "./locales/eng/lessonBron";
import { lessonBron as ruLessonBron } from "./locales/ru/lessonBron";
import { lessonBron as uzLessonBron } from "./locales/uz/lessonBron";
import { extraLesson as enExtraLesson } from "./locales/eng/extraLesson";
import { extraLesson as ruExtraLesson } from "./locales/ru/extraLesson";
import { extraLesson as uzExtraLesson } from "./locales/uz/extraLesson";
import { dashboard as enDashboard } from "./locales/eng/dashboard";
import { dashboard as ruDashboard } from "./locales/ru/dashboard";
import { dashboard as uzDashboard } from "./locales/uz/dashboard";
import { supportModal as enSupportModal } from "./locales/eng/supportModal";
import { supportModal as ruSupportModal } from "./locales/ru/supportModal";
import { supportModal as uzSupportModal } from "./locales/uz/supportModal";
import { legal as enLegal } from "./locales/eng/legal";
import { legal as ruLegal } from "./locales/ru/legal";
import { legal as uzLegal } from "./locales/uz/legal";

i18n.use(initReactI18next).init({
  resources: {
    en: {
      auth: enAuth,
      sidebar: enSidebar,
      settings: enSettings,
      notifications: enNotifications,
      lessonBron: enLessonBron,
      extraLesson: enExtraLesson,
      dashboard: enDashboard,
      supportModal: enSupportModal,
      legal: enLegal,
    },
    ru: {
      auth: ruAuth,
      sidebar: ruSidebar,
      settings: ruSettings,
      notifications: ruNotifications,
      lessonBron: ruLessonBron,
      extraLesson: ruExtraLesson,
      dashboard: ruDashboard,
      supportModal: ruSupportModal,
      legal: ruLegal,
    },
    uz: {
      auth: uzAuth,
      sidebar: uzSidebar,
      settings: uzSettings,
      notifications: uzNotifications,
      lessonBron: uzLessonBron,
      extraLesson: uzExtraLesson,
      dashboard: uzDashboard,
      supportModal: uzSupportModal,
      legal: uzLegal,
    },
  },
  lng: localStorage.getItem("pdp_lang") || "en",
  fallbackLng: "en",
  defaultNS: "auth",
  ns: [
    "auth",
    "sidebar",
    "settings",
    "notifications",
    "lessonBron",
    "extraLesson",
    "dashboard",
    "support",
    "legal",
  ],
  interpolation: { escapeValue: false },
});

export default i18n;
