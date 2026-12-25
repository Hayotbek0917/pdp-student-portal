import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CheckCheck, Bell, ArrowBigLeft, Inbox, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { studentApi } from "../../../shared/api/student.api";
import { buildWsUrl } from "../../../shared/api/ws";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

type NotifType = "success" | "warning" | "info";

interface NotifItem {
  id: number | string;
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
        className="rounded-[20px] p-5
                   border border-[var(--settings-border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   bg-[var(--settings-card)]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]"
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
      staggerDirection: -1,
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

  const [notifications, setNotifications] = useState<NotifItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    studentApi
      .getNotifications()
      .then((res) => {
        if (!cancelled) {
          setNotifications(
            res.map((n) => ({
              id: n.id,
              title: n.title,
              description: n.description,
              time: n.time,
              isRead: n.isRead,
              type: n.type,
            })),
          );
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    const wsUrl = buildWsUrl("/ws/notifications/");
    const ws = wsUrl ? new WebSocket(wsUrl) : null;
    if (ws) {
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === "notification.new" && payload.notification) {
            const n = payload.notification;
            setNotifications((prev) => [
              {
                id: n.id,
                title: n.title,
                description: n.description,
                time: n.time,
                isRead: n.isRead,
                type: n.type,
              },
              ...prev.filter((item) => item.id !== n.id),
            ]);
          }
        } catch {
          // Ignore malformed frame.
        }
      };
    }

    return () => {
      cancelled = true;
      ws?.close();
    };
  }, []);

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await studentApi.markAllNotificationsRead();
    } catch {
      // Ignore transient error.
    }
  };

  const markAsRead = async (id: number | string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
    if (typeof id === "string") {
      try {
        await studentApi.markNotificationRead(id);
      } catch {
        // Ignore transient error.
      }
    }
  };

  const deleteNotification = async (
    e: React.MouseEvent,
    id: number | string,
  ) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (typeof id === "string") {
      try {
        await studentApi.deleteNotification(id);
      } catch {
        // Ignore transient error.
      }
    }
  };

  return (
    <div
      className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)]
                    transition-colors duration-300 sm:p-8"
    >
      <div className="max-w-4xl mx-auto">
        <motion.button
          onClick={() => navigate("/dashboard")}
          whileHover={reduce ? undefined : { scale: 1.08, x: -2 }}
          whileTap={reduce ? undefined : { scale: 0.92 }}
          transition={SPRING}
          className="p-2 -ml-2 rounded-[14px] hover:bg-black/5 dark:hover:bg-white/10
                     transition-colors cursor-pointer mb-4
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AE32]/40"
          aria-label={t("back")}
        >
          <ArrowBigLeft className="size-7" />
        </motion.button>

        <div
          className="mb-8 flex flex-col justify-between gap-4 border-b border-white/20 pb-4
                        sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-[14px] bg-[#00AE32]/10 text-[#00AE32]
                            ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                            shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
            >
              <Bell className="size-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
              {t("title")}
            </h1>
          </div>

          <motion.button
            onClick={markAllRead}
            whileHover={reduce ? undefined : { scale: 1.04 }}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={SPRING}
            className="text-sm font-semibold text-[#00AE32] hover:text-[#00962b]
                       transition-colors cursor-pointer self-start sm:self-auto
                       flex items-center gap-1.5
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AE32]/40 rounded-lg px-1 py-0.5"
          >
            <CheckCheck className="size-4" />
            {t("markAllRead")}
          </motion.button>
        </div>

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
                    className={`group relative overflow-hidden rounded-[20px]
                      p-4 sm:p-5 border cursor-pointer
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                      transition-[border-color,box-shadow,opacity,transform] duration-300
                      before:pointer-events-none before:absolute before:inset-0
                      before:rounded-[inherit]
                      before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                      after:pointer-events-none after:absolute after:inset-x-4 after:top-0
                      after:h-px after:bg-gradient-to-r after:from-transparent
                      after:via-white/25 after:to-transparent
                      ${
                        notif.isRead
                          ? "bg-[var(--settings-card)] border-[var(--settings-border)] opacity-70 hover:opacity-100"
                          : "bg-[var(--settings-card)] border-[#00AE32]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_20px_-10px_rgba(0,174,50,0.20)]"
                      }
                    `}
                  >
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1 bg-[#00AE32] z-20
                                    shadow-[0_0_8px_#00AE32]"
                    />

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
                    >
                      {!reduce && (
                        <span
                          className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                     transition-transform duration-[900ms] ease-out
                                     group-hover:translate-x-[340%]"
                        />
                      )}
                      <span
                        className="absolute inset-0
                                   bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                                   opacity-70"
                      />
                    </span>

                    <div className="relative z-20 flex items-start gap-3 sm:gap-4">
                      <div className="mt-1.5 shrink-0">
                        {!notif.isRead ? (
                          <span
                            className={`flex size-2.5 rounded-full ${
                              notif.type === "success"
                                ? "bg-[#00AE32] shadow-[0_0_6px_#00AE32]"
                                : "bg-blue-500 shadow-[0_0_6px_#3b82f6]"
                            }`}
                          />
                        ) : (
                          <span className="flex size-2.5 rounded-full bg-transparent" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold mb-1 truncate tracking-[-0.01em]">
                          {notif.title}
                        </h3>
                        <p className="text-sm text-[var(--settings-text-muted)] mb-2.5 line-clamp-2">
                          {notif.description}
                        </p>
                        <span className="text-xs font-medium text-[var(--settings-text-muted)] opacity-70">
                          {notif.time}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {notif.isRead && (
                          <CheckCheck className="size-5 text-[#00AE32]" />
                        )}

                        <motion.button
                          type="button"
                          onClick={(e) => deleteNotification(e, notif.id)}
                          whileHover={reduce ? undefined : { scale: 1.1 }}
                          whileTap={reduce ? undefined : { scale: 0.9 }}
                          transition={SPRING}
                          className="p-1.5 rounded-[10px] text-red-500
                                     transition-colors hover:bg-red-500/10 cursor-pointer
                                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                          aria-label="O'chirish"
                          title="O'chirish"
                        >
                          <Trash2 className="size-4" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-[var(--settings-text-muted)]
                             rounded-[28px] border border-dashed border-[var(--settings-border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             bg-[var(--settings-card)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                >
                  <span
                    className="mb-4 inline-flex size-16 items-center justify-center rounded-[20px]
                                   bg-[var(--settings-bg)] text-[var(--settings-text-muted)]/60
                                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                   shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                  >
                    <Inbox className="size-8" />
                  </span>
                  <p className="text-lg font-semibold tracking-[-0.01em]">
                    {t("empty")}
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
