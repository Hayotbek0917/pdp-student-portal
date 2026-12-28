// src/pages/parent/NotificationPage.tsx
import { useMemo, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import NotificationChild from "./ui/NotificationChild";
import {
  INITIAL_NOTIFICATIONS,
  type NotificationDetail,
} from "../../../features/parent-dashboard/mockData/notification.data";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 300, damping: 28 } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

type FilterId = "all" | "unread";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "Barchasi" },
  { id: "unread", label: "O'qilmagan" },
];

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: SPRING },
};

export default function NotificationPage() {
  const reduce = useReducedMotion() ?? false;
  const [items, setItems] = useState<NotificationDetail[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [filter, setFilter] = useState<FilterId>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => items.filter((i) => i.unread).length,
    [items],
  );

  const visible = useMemo(
    () => (filter === "unread" ? items.filter((i) => i.unread) : items),
    [items, filter],
  );

  const selected = useMemo(
    () => items.find((i) => i.id === selectedId) ?? null,
    [items, selectedId],
  );

  const openItem = (id: string) => {
    setSelectedId(id);
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, unread: false } : i)),
    );
  };

  const markAllRead = () =>
    setItems((prev) => prev.map((i) => ({ ...i, unread: false })));

  const markUnread = (id: string) =>
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, unread: true } : i)),
    );

  const removeOne = (id: string) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  const clearAll = () => {
    setItems([]);
    setSelectedId(null);
  };

  /* ── detail view ── */
  if (selectedId) {
    return (
      <MotionConfig reducedMotion="user">
        <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 tabular-nums sm:px-5 sm:py-6 lg:px-6">
          <div className="mx-auto w-full max-w-[1200px]">
            <NotificationChild
              item={selected}
              onBack={() => setSelectedId(null)}
              onMarkUnread={markUnread}
              onDelete={(id) => {
                removeOne(id);
                setSelectedId(null);
              }}
            />
          </div>
        </main>
      </MotionConfig>
    );
  }

  /* ── list view ── */
  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 tabular-nums sm:px-5 sm:py-6 lg:px-6">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <h1 className="font-heading text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
              Bildirishnomalar
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                onClick={clearAll}
                disabled={items.length === 0}
                whileHover={
                  reduce || items.length === 0 ? undefined : { y: -2 }
                }
                whileTap={
                  reduce || items.length === 0 ? undefined : { scale: 0.97 }
                }
                transition={GLIDE}
                className={`${FOCUS} inline-flex h-10 items-center gap-1.5 rounded-[12px] border border-red-500/30 bg-red-500/10 px-3.5 text-[12px] font-semibold text-red-400 transition-colors hover:border-red-500/50 disabled:cursor-not-allowed disabled:opacity-40`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Barchasini tozalash
              </motion.button>

              <motion.button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                whileHover={reduce || unreadCount === 0 ? undefined : { y: -2 }}
                whileTap={
                  reduce || unreadCount === 0 ? undefined : { scale: 0.97 }
                }
                transition={GLIDE}
                className={`${FOCUS} inline-flex h-10 items-center gap-1.5 rounded-[12px] border px-3.5 text-[12px] font-semibold ${ACCENT} disabled:cursor-not-allowed disabled:opacity-40`}
              >
                <CheckCheck className="size-4" aria-hidden="true" />
                Barchasini o&apos;qilgan deb belgilash
              </motion.button>
            </div>
          </motion.header>

          <div className="flex items-center gap-2">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
                  className={`${FOCUS} rounded-[11px] border px-3.5 py-2 text-[12px] font-semibold transition-colors ${
                    active
                      ? ACCENT
                      : `border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ${MUTED} hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)]`
                  }`}
                >
                  {f.label}
                  {f.id === "unread" && unreadCount > 0 && (
                    <span className="ml-1.5 text-[11px] opacity-80">
                      ({unreadCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <motion.section
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="flex flex-col gap-3"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((item) => {
                const Icon = item.Icon;
                return (
                  <motion.article
                    key={item.id}
                    layout
                    variants={rise}
                    initial={reduce ? false : "hidden"}
                    animate="show"
                    exit={{
                      opacity: 0,
                      x: 24,
                      scale: 0.98,
                      transition: { duration: 0.2, ease: "easeIn" },
                    }}
                    whileHover={reduce ? undefined : { y: -2 }}
                    transition={SPRING}
                    onClick={() => openItem(item.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openItem(item.id);
                      }
                    }}
                    className={`${CARD} group relative flex cursor-pointer items-start gap-3.5 rounded-[18px] p-4 transition-colors hover:border-[var(--pdp-card-hover-br)] sm:p-5`}
                  >
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-[12px] border ${
                        item.tone === "amber"
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                          : item.tone === "sky"
                            ? "border-sky-500/30 bg-sky-500/10 text-sky-400"
                            : ACCENT
                      }`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[14px] font-bold text-[var(--foreground)]">
                          {item.title}
                        </p>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className={`text-[11px] font-medium ${MUTED}`}>
                            {item.time}
                          </span>
                          {item.unread && (
                            <span
                              aria-label="O'qilmagan"
                              className="size-2 rounded-full bg-[var(--pdp-lib-accent-fg)]"
                            />
                          )}
                        </div>
                      </div>

                      <p
                        className={`mt-1 text-[12.5px] leading-relaxed ${MUTED}`}
                      >
                        {item.shortBody}
                      </p>

                      {item.replyTo && (
                        <span className="mt-1.5 inline-flex text-[12px] font-semibold text-[var(--pdp-lib-accent-fg)]">
                          Batafsil →
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeOne(item.id);
                      }}
                      aria-label="Bildirishnomani o'chirish"
                      title="O'chirish"
                      className={`${FOCUS} grid size-8 shrink-0 place-items-center rounded-[10px] border border-transparent ${MUTED} opacity-70 transition-all hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </motion.article>
                );
              })}
            </AnimatePresence>

            {visible.length === 0 && (
              <div
                className={`${CARD} flex flex-col items-center justify-center gap-2 rounded-[18px] px-4 py-12 text-center`}
              >
                <Bell
                  className={`size-8 ${MUTED} opacity-60`}
                  aria-hidden="true"
                />
                <p className="text-[14px] font-semibold text-[var(--foreground)]">
                  {filter === "unread"
                    ? "O'qilmagan bildirishnomalar yo'q"
                    : "Bildirishnomalar yo'q"}
                </p>
                <p className={`text-[12px] ${MUTED}`}>
                  {filter === "unread"
                    ? "Barcha xabarlar o'qilgan."
                    : "Yangi bildirishnomalar shu yerda ko'rinadi."}
                </p>
              </div>
            )}
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
}
