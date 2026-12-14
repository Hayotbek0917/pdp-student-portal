import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CheckCheck, Bell, ArrowBigLeft, Inbox, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

type NotifType = "success" | "warning" | "info";

interface NotifItem {
  id: number;
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  type?: NotifType;
}

const NotificationSkeleton = () => (
  <div className="flex flex-col gap-3">
    {[1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="rounded-2xl p-5 border border-[var(--settings-border)] bg-[var(--settings-card)]"
      >
        <div className="flex items-start gap-4">
          <Skeleton
            circle
            height={10}
            width={10}
            className="mt-1.5"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <div className="flex-1">
            <Skeleton
              height={20}
              width="40%"
              className="mb-2"
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
            <Skeleton
              height={16}
              width="80%"
              className="mb-3"
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
            <Skeleton
              height={12}
              width="20%"
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Варианты анимации для списка и элементов
const listVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
  exit: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      staggerDirection: -1, // Удаление начнется с последнего элемента
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 25 },
  },
  // Анимация удаления: улетает вправо, уменьшается и растворяется
  exit: {
    opacity: 0,
    x: 100,
    scale: 0.9,
    transition: { duration: 0.3, ease: "easeInOut" as const },
  },
};

export default function NotificationsPage() {
  const { t } = useTranslation("notifications");
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  const MOCK_NOTIFICATIONS: NotifItem[] = [
    {
      id: 1,
      title: t("items.lessonConfirmed.title"),
      description: t("items.lessonConfirmed.description"),
      time: t("items.lessonConfirmed.time"),
      isRead: false,
      type: "success",
    },
    {
      id: 2,
      title: t("items.homeworkReminder.title"),
      description: t("items.homeworkReminder.description"),
      time: t("items.homeworkReminder.time"),
      isRead: false,
      type: "warning",
    },
    {
      id: 3,
      title: t("items.newGrade.title"),
      description: t("items.newGrade.description"),
      time: t("items.newGrade.time"),
      isRead: true,
    },
    {
      id: 4,
      title: t("items.duelInvite.title"),
      description: t("items.duelInvite.description"),
      time: t("items.duelInvite.time"),
      isRead: true,
    },
    {
      id: 5,
      title: t("items.streak.title"),
      description: t("items.streak.description"),
      time: t("items.streak.time"),
      isRead: true,
    },
  ];

  const [notifications, setNotifications] =
    useState<NotifItem[]>(MOCK_NOTIFICATIONS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // Удаление всех уведомлений
  const clearAll = () => {
    setNotifications([]);
  };

  const markAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
  };

  // ✅ Новая функция для удаления одного уведомления
  const deleteNotification = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Останавливаем всплытие, чтобы не сработал markAsRead
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        {/* Orqaga qaytish */}
        <button
          onClick={() => navigate("/dashboard")}
          className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer mb-4"
          aria-label={t("back")}
        >
          <ArrowBigLeft className="size-7" />
        </button>

        {/* Sarlavha */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#00AE32]/10 text-[#00AE32]">
              <Bell className="size-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t("title")}
            </h1>
          </div>

          <button
            onClick={clearAll}
            className="text-sm font-semibold text-[#00AE32] hover:text-[#00962b] transition-colors cursor-pointer self-start sm:self-auto flex items-center gap-1.5"
          >
            <CheckCheck className="size-4" />
            {t("markAllRead")}
          </button>
        </div>

        {/* Kontent */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <NotificationSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              variants={listVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex flex-col gap-3"
            >
              {notifications.length > 0 ? (
                notifications.map((notif) => (
                  <motion.div
                    key={notif.id}
                    layout
                    variants={itemVariants}
                    onClick={() => markAsRead(notif.id)}
                    className={`group relative overflow-hidden rounded-2xl p-4 sm:p-5 border cursor-pointer transition-all duration-300
                      ${
                        notif.isRead
                          ? "bg-[var(--settings-card)] border-[var(--settings-border)] opacity-70 hover:opacity-100"
                          : "bg-[var(--settings-card)] border-[#00AE32]/30 shadow-[0_4px_20px_-10px_rgba(0,174,50,0.15)]"
                      }
                    `}
                  >
                    {/* Зелёная полоска слева — для ВСЕХ */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00AE32]" />

                    {/* Hover shine-эффект */}
                    {!reduce && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                                   -translate-x-full group-hover:translate-x-[320%]
                                   transition-transform duration-[900ms]
                                   bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                   z-10"
                      />
                    )}

                    <div className="relative z-20 flex items-start gap-3 sm:gap-4">
                      <div className="mt-1.5 shrink-0">
                        {!notif.isRead ? (
                          <span
                            className={`flex size-2.5 rounded-full ${
                              notif.type === "success"
                                ? "bg-[#00AE32]"
                                : "bg-blue-500"
                            }`}
                          />
                        ) : (
                          <span className="flex size-2.5 rounded-full bg-transparent" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold mb-1 truncate">
                          {notif.title}
                        </h3>
                        <p className="text-sm text-[var(--settings-text-muted)] mb-2.5 line-clamp-2">
                          {notif.description}
                        </p>
                        <span className="text-xs font-medium text-[var(--settings-text-muted)] opacity-70">
                          {notif.time}
                        </span>
                      </div>

                      {/* ✅ Блок с иконками справа */}
                      <div className="flex items-center gap-2">
                        {notif.isRead && (
                          <CheckCheck className="size-5 text-[#00AE32]" />
                        )}

                        {/* Кнопка удаления (корзина) — теперь всегда видна */}
                        <button
                          type="button"
                          onClick={(e) => deleteNotification(e, notif.id)}
                          className="p-1.5 rounded-lg text-red-500 transition-all hover:bg-red-500/10 cursor-pointer"
                          aria-label="O'chirish"
                          title="O'chirish"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-[var(--settings-text-muted)]"
                >
                  <Inbox className="size-16 opacity-20 mb-4" />
                  <p className="text-lg font-medium">{t("empty")}</p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
