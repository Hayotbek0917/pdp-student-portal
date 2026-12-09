import { useState, useEffect } from "react";
import {
  Bell,
  Volume2,
  Lock,
  RefreshCw,
  FileText,
  MapPin,
  ChevronRight,
  Settings,
  Palette,
  Globe,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── Skeleton komponenti ───
const SettingsSkeleton = () => (
  <div className="max-w-5xl mx-auto">
    <Skeleton
      height={40}
      width={200}
      borderRadius={12}
      className="mb-8"
      baseColor="var(--settings-card)"
      highlightColor="var(--settings-border)"
    />

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="bg-[var(--settings-card)] rounded-2xl p-6 border border-[var(--settings-border)]"
        >
          <Skeleton
            height={24}
            width={140}
            borderRadius={8}
            className="mb-2"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <Skeleton
            height={16}
            width={220}
            borderRadius={6}
            className="mb-6"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <div className="flex gap-2 mb-5">
            <Skeleton
              height={44}
              containerClassName="flex-1"
              borderRadius={12}
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
            <Skeleton
              height={44}
              containerClassName="flex-1"
              borderRadius={12}
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
            <Skeleton
              height={44}
              containerClassName="flex-1"
              borderRadius={12}
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
          </div>
          <Skeleton
            height={68}
            borderRadius={12}
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
        </div>
      ))}
    </div>

    <div className="bg-[var(--settings-card)] rounded-2xl border border-[var(--settings-border)] p-4 space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex justify-between items-center border-b border-[var(--settings-border)] pb-4 last:border-0"
        >
          <div className="flex items-center gap-3">
            <Skeleton
              circle
              height={24}
              width={24}
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
            <Skeleton
              height={18}
              width={160}
              borderRadius={6}
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
          </div>
          <Skeleton
            height={18}
            width={80}
            borderRadius={6}
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
        </div>
      ))}
    </div>
  </div>
);

export default function SettingsPage() {
  const { t, i18n } = useTranslation("settings");
  const [theme, setTheme] = useState<"light" | "dark" | "auto">("dark");
  const [notifications, setNotifications] = useState(true);
  const [sounds, setSounds] = useState(true);
  const [language, setLanguage] = useState(i18n.language || "uz");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <SettingsSkeleton />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="max-w-5xl mx-auto"
          >
            {/* Sarlavha */}
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2.5 rounded-xl bg-[#00b533]/10 text-[#00b533]">
                <Settings className="size-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t("title")}
              </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              {/* Tashqi ko'rinish */}
              <div className="bg-[var(--settings-card)] rounded-2xl p-6 border border-[var(--settings-border)] transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Palette className="size-5 text-[#00b533]" />
                  <h2 className="font-bold text-lg">{t("appearance.title")}</h2>
                </div>
                <p className="text-sm text-[var(--settings-text-muted)] mb-5">
                  {t("appearance.subtitle")}
                </p>

                <div className="flex bg-black/5 dark:bg-white/5 rounded-xl p-1 mb-5 relative">
                  {[
                    { id: "light", label: t("appearance.light") },
                    { id: "dark", label: t("appearance.dark") },
                    { id: "auto", label: t("appearance.auto") },
                  ].map((item) => (
                    <Button
                      key={item.id}
                      variant="ghost"
                      onClick={() => setTheme(item.id as any)}
                      className={`relative flex-1 py-2.5 text-sm rounded-lg z-10 transition-colors
                        ${theme === item.id ? "text-[#356F4C] dark:text-white font-bold" : "text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"}
                      `}
                    >
                      {theme === item.id && (
                        <motion.div
                          layoutId="theme-pill"
                          className="absolute inset-0 bg-[#DCFCE7] dark:bg-[#1C3A2D] rounded-lg -z-10 shadow-sm"
                          transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 25,
                          }}
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </Button>
                  ))}
                </div>

                <div className="flex items-center justify-between bg-black/5 dark:bg-white/5 rounded-xl p-4">
                  <div>
                    <p className="text-xs text-[var(--settings-text-muted)]">
                      {t("appearance.previewLabel")}
                    </p>
                    <p className="font-bold text-sm mt-0.5">
                      {t("appearance.previewValue")}
                    </p>
                  </div>
                  <Button variant="primary" size="sm">
                    {t("appearance.continue")}
                  </Button>
                </div>
              </div>

              {/* Til */}
              <div className="bg-[var(--settings-card)] rounded-2xl p-6 border border-[var(--settings-border)] transition-colors">
                <div className="flex items-center gap-2 mb-5">
                  <Globe className="size-5 text-[#00b533]" />
                  <h2 className="font-bold text-lg">{t("language.title")}</h2>
                </div>
                <div className="flex flex-col gap-2">
                  {[
                    { id: "uz", label: t("language.uz"), short: "UZ" },
                    { id: "ru", label: t("language.ru"), short: "RU" },
                    { id: "en", label: t("language.en"), short: "EN" },
                  ].map((l) => (
                    <button
                      key={l.id}
                      onClick={() => {
                        setLanguage(l.id);
                        i18n.changeLanguage(l.id);
                      }}
                      className={`relative flex justify-between items-center px-4 py-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer overflow-hidden
                        ${language === l.id ? "border-[#00b533] text-[#00b533] font-bold" : "border-transparent text-[var(--settings-text)] hover:bg-black/5 dark:hover:bg-white/5"}
                      `}
                    >
                      {language === l.id && (
                        <motion.div
                          layoutId="lang-bg"
                          className="absolute inset-0 bg-[#00b533]/5 -z-10"
                          transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 25,
                          }}
                        />
                      )}
                      <span className="relative z-10">{l.label}</span>
                      <span
                        className={`relative z-10 text-xs ${language === l.id ? "text-[#00b533]" : "text-[var(--settings-text-muted)]"}`}
                      >
                        {l.short}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Pastki qism: Sozlamalar ro'yxati */}
            <div className="bg-[var(--settings-card)] rounded-2xl border border-[var(--settings-border)] overflow-hidden transition-colors">
              {/* Bildirishnomalar */}
              <div className="flex items-center justify-between p-4 sm:px-6 border-b border-[var(--settings-border)]">
                <div className="flex items-center gap-3">
                  <Bell className="size-5 text-[#00b533]" />
                  <span className="text-sm font-medium">
                    {t("notifications")}
                  </span>
                </div>
                <button
                  onClick={() => setNotifications(!notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer
                    ${notifications ? "bg-[#00b533]" : "bg-gray-300 dark:bg-gray-600"}`}
                >
                  <motion.span
                    layout
                    className="inline-block h-4 w-4 rounded-full bg-white mx-1"
                    animate={{ x: notifications ? 20 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>

              {/* Ovozlar va tebranish */}
              <div className="flex items-center justify-between p-4 sm:px-6 border-b border-[var(--settings-border)]">
                <div className="flex items-center gap-3">
                  <Volume2 className="size-5 text-[#00b533]" />
                  <span className="text-sm font-medium">{t("sounds")}</span>
                </div>
                <button
                  onClick={() => setSounds(!sounds)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer
                    ${sounds ? "bg-[#00b533]" : "bg-gray-300 dark:bg-gray-600"}`}
                >
                  <motion.span
                    layout
                    className="inline-block h-4 w-4 rounded-full bg-white mx-1"
                    animate={{ x: sounds ? 20 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>

              {/* Qolgan qatorlar */}
              {[
                { icon: Lock, label: t("rows.password"), value: "••••••••" },
                { icon: RefreshCw, label: t("rows.cache"), value: "24 MB" },
                {
                  icon: FileText,
                  label: t("rows.offer"),
                  value: (
                    <ChevronRight className="size-4 text-[var(--settings-text-muted)]" />
                  ),
                },
                {
                  icon: MapPin,
                  label: t("rows.branches"),
                  value: t("rows.branchesValue"),
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 sm:px-6 border-b last:border-0 border-[var(--settings-border)] cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="size-5 text-[#00b533]" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <span className="text-sm text-[var(--settings-text-muted)]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
