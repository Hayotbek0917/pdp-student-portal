// config/i18n/i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import * as enAuthMod from "./locales/eng/global/auth";
import * as ruAuthMod from "./locales/ru/global/auth";
import * as uzAuthMod from "./locales/uz/global/auth";

import * as enSupportModalMod from "./locales/eng/global/supportModal";
import * as ruSupportModalMod from "./locales/ru/global/supportModal";
import * as uzSupportModalMod from "./locales/uz/global/supportModal";

import * as enLegalMod from "./locales/eng/global/legal";
import * as ruLegalMod from "./locales/ru/global/legal";
import * as uzLegalMod from "./locales/uz/global/legal";

import * as enNotfoundMod from "./locales/eng/global/notfound";
import * as ruNotfoundMod from "./locales/ru/global/notfound";
import * as uzNotfoundMod from "./locales/uz/global/notfound";

const pick = (mod: Record<string, unknown>) =>
  (mod.default ?? Object.values(mod)[0]) as Record<string, unknown>;

const enAuth = pick(enAuthMod);
const ruAuth = pick(ruAuthMod);
const uzAuth = pick(uzAuthMod);

const enSupportModal = pick(enSupportModalMod);
const ruSupportModal = pick(ruSupportModalMod);
const uzSupportModal = pick(uzSupportModalMod);

const enLegal = pick(enLegalMod);
const ruLegal = pick(ruLegalMod);
const uzLegal = pick(uzLegalMod);

const enNotfound = pick(enNotfoundMod);
const ruNotfound = pick(ruNotfoundMod);
const uzNotfound = pick(uzNotfoundMod);

export const normalizeLang = (lng: string) => lng.split("-")[0].toLowerCase();

const localeModules = import.meta.glob<Record<string, unknown>>([
  "./locales/*/*/*.ts",
  "!./locales/*/global/*.ts",
]);

type LoaderMap = Record<string, () => Promise<Record<string, unknown>>>;
const loaders: LoaderMap = {};

for (const [path, loader] of Object.entries(localeModules)) {
  const match = path.match(/^\.\/locales\/(\w+)\/(\w+)\/(\w+)\.ts$/);
  if (!match) continue;
  const [, folder, role, file] = match;
  const lang = folder === "eng" ? "en" : folder;
  loaders[`${lang}/${role}/${file}`] = loader as () => Promise<
    Record<string, unknown>
  >;
}

// ─── NS → (role, file) ───
const NS_MAP: Record<string, { role: string; file: string }> = {
  sidebar: { role: "student", file: "sidebar" },
  studentSidebar: { role: "student", file: "sidebar" },
  dashboard: { role: "student", file: "dashboard" },
  studentSettings: { role: "student", file: "settings" },
  notifications: { role: "student", file: "notifications" },
  lessonBron: { role: "student", file: "lessonBron" },
  studentLessons: { role: "student", file: "lessons" },
  studentTasks: { role: "student", file: "tasks" },
  studentGrades: { role: "student", file: "grades" },
  studentCoins: { role: "student", file: "coins" },
  studentEvents: { role: "student", file: "events" },
  studentRating: { role: "student", file: "rating" },
  studentShop: { role: "student", file: "shop" },
  studentChat: { role: "student", file: "chat" },
  studentProfile: { role: "student", file: "profile" },
  studentVideos: { role: "student", file: "videos" },
  studentItemDetailModal: { role: "student", file: "itemDetailModal" },
  studentPayment: { role: "student", file: "payment" },
  studentPodcasts: { role: "student", file: "podcasts" },
  studentTrialExam: { role: "student", file: "trialexam" },
  studentLibrary: { role: "student", file: "library" },
  studentVacancy: { role: "student", file: "vacancy" },
  studentMock: { role: "student", file: "mock" },
  teacherSidebar: { role: "teacher", file: "sidebar" },
  teacherDashboard: { role: "teacher", file: "dashboard" },
  teacherLessons: { role: "teacher", file: "lesson" },
  teacherMessages: { role: "teacher", file: "messages" },
  teacherMock: { role: "teacher", file: "mock" },
  teacherSchedule: { role: "teacher", file: "schedule" },
  teacherSettings: { role: "teacher", file: "settings" },
  // support
  supportDashboard: { role: "support", file: "dashboard" },
  supportSidebar: { role: "support", file: "sidebar" }, // ← есть?
  supportSettings: { role: "support", file: "settings" },
  supportReserved: { role: "support", file: "reserved" },
  supportWorkTime: { role: "support", file: "workTime" },
  supportWorkTimeAdd: { role: "support", file: "addworkTime" },
  supportStudents: { role: "support", file: "students" },
  supportChat: { role: "support", file: "chat" },
  supportScheduledForToday: { role: "support", file: "scheduledfortoday" },
  supportSupportChat: { role: "support", file: "supportchat" },
  supportStats: { role: "support", file: "supportstatsandgrids" },
  supportWelcome: { role: "support", file: "supportwelcomeheader" },
  parentDashboard: { role: "parent", file: "dashboard" },
  parentContactTeacher: { role: "parent", file: "contactTeacher" },
  parentNotification: { role: "parent", file: "notification" },
  parentNotificationChild: { role: "parent", file: "NotificationChild" },
  parentAttendanceHistory: { role: "parent", file: "attedancehistory" },
  parentClassSchedule: { role: "parent", file: "classSchedule" },
  parentCourseProgress: { role: "parent", file: "parentcourseprogress" },
  parentHelp: { role: "parent", file: "parenthelp" },
  parentStatsAndGrids: { role: "parent", file: "parentstatsandgrids" },
  parentTeacherNote: { role: "parent", file: "parentteachernote" },
  parentHeader: { role: "parent", file: "header" },
  parentWelcome: { role: "parent", file: "parentwelcome" },
  parentSidebar: { role: "parent", file: "sidebar" },
};

const pending = new Map<string, Promise<void>>();

/** Проверка: бандл существует И непустой */
export function hasBundle(lang: string, ns: string): boolean {
  const bundle = i18n.getResourceBundle(lang, ns);
  return !!bundle && Object.keys(bundle).length > 0;
}

export function loadNamespace(lng: string, ns: string): Promise<void> {
  const lang = normalizeLang(lng);
  if (hasBundle(lang, ns)) return Promise.resolve();

  const key = `${lang}/${ns}`;
  const existing = pending.get(key);
  if (existing) return existing;

  const mapping = NS_MAP[ns];
  if (!mapping) {
    console.warn(`[i18n] Unknown namespace: ${ns}`);
    return Promise.resolve();
  }

  const loaderKey = `${lang}/${mapping.role}/${mapping.file}`;
  const loader = loaders[loaderKey];
  if (!loader) {
    console.warn(`[i18n] Missing locale file: ${loaderKey}`);
    return Promise.resolve();
  }

  const promise = loader()
    .then((mod) => {
      const data = (mod.default ?? Object.values(mod)[0]) as Record<
        string,
        unknown
      >;
      i18n.addResourceBundle(lang, ns, data, true, true);
    })
    .catch((err) => {
      console.error(`[i18n] Failed to load ${loaderKey}:`, err);
    })
    .finally(() => {
      pending.delete(key);
    });

  pending.set(key, promise);
  return promise;
}

export type AppRole = "student" | "teacher" | "director" | "support";

export function loadRoleNamespaces(lng: string, role: AppRole) {
  const nsList = Object.entries(NS_MAP)
    .filter(([, v]) => v.role === role)
    .map(([k]) => k);
  return Promise.all(nsList.map((ns) => loadNamespace(lng, ns)));
}

function readStoredLang(): string {
  try {
    return normalizeLang(localStorage.getItem("pdp_lang") || "en");
  } catch {
    return "en";
  }
}

i18n.use(initReactI18next).init({
  resources: {
    en: {
      auth: enAuth,
      supportModal: enSupportModal,
      support: enSupportModal,
      legal: enLegal,
      notfound: enNotfound,
    },
    ru: {
      auth: ruAuth,
      supportModal: ruSupportModal,
      support: ruSupportModal,
      legal: ruLegal,
      notfound: ruNotfound,
    },
    uz: {
      auth: uzAuth,
      supportModal: uzSupportModal,
      support: uzSupportModal,
      legal: uzLegal,
      notfound: uzNotfound,
    },
  },
  lng: readStoredLang(),
  fallbackLng: "en",
  defaultNS: "auth",
  ns: [
    "auth",
    "supportModal",
    "support",
    "legal",
    "notfound",
    "sidebar",
    "studentSidebar",
    "dashboard",
    "studentSettings",
    "notifications",
    "lessonBron",
    "studentLessons",
    "studentTasks",
    "studentGrades",
    "studentCoins",
    "studentEvents",
    "studentRating",
    "studentShop",
    "studentProfile",
    "studentVideos",
    "studentItemDetailModal",
    "studentPayment",
    "studentPodcasts",
    "studentTrialExam",
    "studentLibrary",
    "studentVacancy",
    "studentMock",
    "studentChat",
    "teacherSidebar",
    "teacherDashboard",
    "teacherLessons",
    "teacherMessages",
    "teacherMock",
    "teacherSchedule",
    "teacherSettings",
    // support
    "supportDashboard",
    "supportSidebar",
    "supportReserved",
    "supportWorkTime",
    "supportWorkTimeAdd",
    "supportSettings",
    "supportStudents",
    "supportChat",
    "supportScheduledForToday",
    "supportSupportChat",
    "supportStats",
    "supportWelcome",
    // parent
    "parentDashboard",
    "parentContactTeacher",
    "parentNotification",
    "parentNotificationChild",
    "parentAttendanceHistory",
    "parentClassSchedule",
    "parentSidebar",
    "parentCourseProgress",
    "parentHelp",
    "parentStatsAndGrids",
    "parentHeader",
    "parentTeacherNote",
    "parentWelcome",
  ],
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export async function changeLanguage(lng: string): Promise<void> {
  const lang = normalizeLang(lng);
  const nsList = Object.keys(NS_MAP);
  await Promise.all(nsList.map((ns) => loadNamespace(lang, ns)));
  await i18n.changeLanguage(lang);
  try {
    localStorage.setItem("pdp_lang", lang);
  } catch {
    /* ignore */
  }
}

export default i18n;
