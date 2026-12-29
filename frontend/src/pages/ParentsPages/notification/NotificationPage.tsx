// src/pages/parent/NotificationPage.tsx
import { useMemo, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  ChevronRight,
  Trash2,
} from "lucide-react";
import NumberFlow from "@number-flow/react";

import NotificationChild from "./ui/NotificationChild";
import {
  INITIAL_NOTIFICATIONS,
  type NotificationDetail,
} from "../../../features/parent-dashboard/mockData/notification.data";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

type FilterId = "all" | "unread";

/* ------------------------------------------------------------------ */
/*  POINTER GLOW                                                       */
/* ------------------------------------------------------------------ */

const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

/* ------------------------------------------------------------------ */
/*  VARIANTS                                                           */
/* ------------------------------------------------------------------ */

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.985, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
};

/* ------------------------------------------------------------------ */
/*  TONE MAP                                                           */
/* ------------------------------------------------------------------ */

const TONE_BOX: Record<string, string> = {
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  sky: "border-sky-500/30 bg-sky-500/10 text-sky-400",
  green: ACCENT,
};

/* ------------------------------------------------------------------ */
/*  LIST ROW                                                           */
/* ------------------------------------------------------------------ */

function NotificationRow({
  item,
  reduce,
  onOpen,
  onDelete,
}: {
  item: NotificationDetail;
  reduce: boolean;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { t } = useLazyTranslation("parentNotification");
  const Icon = item.Icon;
  const toneBox = TONE_BOX[item.tone ?? "green"] ?? ACCENT;

  return (
    <motion.li
      layout="position"
      variants={rise}
      exit={{
        opacity: 0,
        x: reduce ? 0 : 24,
        scale: 0.98,
        transition: { duration: 0.2, ease: "easeIn" },
      }}
      whileHover={reduce ? undefined : { y: -2 }}
      transition={SPRING}
      onPointerMove={trackPointer}
      className="group relative sm:pl-7"
    >
      {/* timeline dot */}
      <span
        aria-hidden
        className="absolute left-0 top-1/2 hidden size-4 -translate-y-1/2 place-items-center sm:grid"
      >
        {item.unread && !reduce && (
          <span className="absolute size-3 animate-ping rounded-full bg-[#00b533] opacity-60 motion-reduce:animate-none" />
        )}
        <motion.span
          key={String(item.unread)}
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 14 }}
          className={`relative size-2.5 rounded-full ${
            item.unread
              ? "bg-[#00b533] shadow-[0_0_10px_#00b533]"
              : "bg-[var(--pdp-stat-fg-muted)]/40"
          }`}
        />
      </span>

      <article
        onClick={() => onOpen(item.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(item.id);
          }
        }}
        role="button"
        tabIndex={0}
        className={`${CARD} relative flex cursor-pointer items-start gap-3.5 overflow-hidden rounded-[18px] p-4 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/45 hover:shadow-[0_18px_40px_-24px_rgba(0,181,51,0.55)] sm:p-5`}
      >
        {/* pointer glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.08]"
        />

        <span
          className={`relative grid size-10 shrink-0 place-items-center rounded-[12px] border ${toneBox}`}
        >
          <Icon className="size-4" aria-hidden />
        </span>

        <div className="relative min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[14px] font-bold text-[var(--foreground)]">
              {item.title}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <span className={`text-[11px] font-medium tabular-nums ${MUTED}`}>
                {item.time}
              </span>
              {item.unread && (
                <span
                  aria-label={t("item.unreadAria")}
                  className="size-2 rounded-full bg-[#00b533] shadow-[0_0_8px_#00b533]"
                />
              )}
            </div>
          </div>

          <p className={`mt-1 text-[12.5px] leading-relaxed ${MUTED}`}>
            {item.shortBody}
          </p>

          {item.replyTo && (
            <span className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#00b533]">
              {t("actions.open")}
              <ChevronRight className="size-3" aria-hidden />
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(item.id);
          }}
          aria-label={t("actions.deleteAria")}
          title={t("actions.delete")}
          className={`${FOCUS} relative grid size-8 shrink-0 place-items-center rounded-[10px] border border-transparent ${MUTED} opacity-70 transition-all hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100`}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </article>
    </motion.li>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function NotificationPage() {
  const { t, ready } = useLazyTranslation("parentNotification");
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

  const filters: { id: FilterId; label: string; count?: number }[] = [
    { id: "all", label: t("filters.all"), count: items.length },
    { id: "unread", label: t("filters.unread"), count: unreadCount },
  ];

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
        {/* background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <motion.div
            className="absolute -top-40 -left-32 size-[480px] rounded-full opacity-30 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, rgba(0,181,51,0.55), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, 26, 0], y: [0, 18, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-48 -right-32 size-[520px] rounded-full opacity-25 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, var(--pdp-card-glow-b), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, -22, 0], y: [0, -16, 0] }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />
        </div>

        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
          {/* Header */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={t("page.back")}
                className={`${FOCUS} grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] transition-colors hover:border-[#00b533]/50`}
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-[24px] font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
                    {ready ? t("page.title") : "\u00A0"}
                  </h1>
                  {unreadCount > 0 && (
                    <motion.span
                      initial={reduce ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 14,
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#00b533]/35 bg-[#00b533]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#00b533]"
                    >
                      <span className="size-1.5 animate-pulse rounded-full bg-[#00b533] motion-reduce:animate-none" />
                      <NumberFlow value={unreadCount} />
                    </motion.span>
                  )}
                </div>
                <p className={`mt-1 text-[13px] ${MUTED}`}>
                  {ready ? t("page.subtitle") : "\u00A0"}
                </p>
              </div>
            </div>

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
                className={`${FOCUS} inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] border border-red-500/30 bg-red-500/10 px-3.5 text-[12px] font-semibold text-red-400 transition-colors hover:border-red-500/50 disabled:cursor-not-allowed disabled:opacity-40`}
              >
                <Trash2 className="size-4" aria-hidden />
                {t("actions.clearAll")}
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
                className={`${FOCUS} relative inline-flex h-10 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[12px] bg-[#00b533] px-3.5 text-[12px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_22px_-8px_rgba(0,181,51,0.7)] disabled:cursor-not-allowed disabled:opacity-40`}
              >
                {!reduce && unreadCount > 0 && (
                  <motion.span
                    aria-hidden
                    animate={{ x: ["-150%", "250%"] }}
                    transition={{
                      duration: 1.1,
                      repeat: Infinity,
                      repeatDelay: 2.2,
                    }}
                    className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />
                )}
                <CheckCheck className="relative size-4" aria-hidden />
                <span className="relative">{t("actions.markAllRead")}</span>
              </motion.button>
            </div>
          </motion.header>

          {/* Filters */}
          <LayoutGroup>
            <nav className="scrollbar-hide flex gap-2 overflow-x-auto p-1">
              {filters.map((f) => {
                const active = filter === f.id;
                return (
                  <motion.button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f.id)}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                    className={`${FOCUS} relative shrink-0 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "text-white"
                        : `${MUTED} hover:text-[var(--foreground)]`
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="notif-filter"
                        transition={SPRING}
                        className="absolute inset-0 rounded-full bg-[#00b533] shadow-[0_8px_20px_-8px_rgba(0,181,51,0.8)]"
                      />
                    )}
                    <span className="relative inline-flex items-center gap-2">
                      {f.label}
                      {typeof f.count === "number" && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                            active
                              ? "bg-white/20 text-white"
                              : `bg-[var(--pdp-card-border)] ${MUTED}`
                          }`}
                        >
                          <NumberFlow value={f.count} />
                        </span>
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* List */}
          <motion.section
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="flex flex-col gap-3"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((item) => (
                <NotificationRow
                  key={item.id}
                  item={item}
                  reduce={reduce}
                  onOpen={openItem}
                  onDelete={removeOne}
                />
              ))}
            </AnimatePresence>

            {visible.length === 0 && (
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING}
                className={`${CARD} flex flex-col items-center justify-center gap-3 rounded-[18px] px-4 py-12 text-center`}
              >
                <motion.span
                  animate={reduce ? undefined : { y: [0, -8, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="grid size-14 place-items-center rounded-full bg-[#00b533]/10 text-[#00b533]"
                >
                  <Bell className="size-7" aria-hidden />
                </motion.span>
                <div>
                  <p className="text-[14px] font-semibold text-[var(--foreground)]">
                    {filter === "unread"
                      ? t("empty.unreadTitle")
                      : t("empty.allTitle")}
                  </p>
                  <p className={`mt-1 text-[12px] ${MUTED}`}>
                    {filter === "unread"
                      ? t("empty.unreadHint")
                      : t("empty.allHint")}
                  </p>
                </div>
              </motion.div>
            )}
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
}
