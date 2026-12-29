// src/pages/teacher/AttendanceHistoryPage.tsx
import { useMemo, useState } from "react";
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
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock,
  Info,
  XCircle,
} from "lucide-react";
import NumberFlow from "@number-flow/react";

import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const MONTH_KEYS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const;

type MonthKey = (typeof MONTH_KEYS)[number];

type AttendanceStatus = "present" | "excused" | "absent";

interface AttendanceRow {
  id: string;
  date: string;
  topic: string;
  arrivedAt: string;
  status: AttendanceStatus;
}

const ROWS: AttendanceRow[] = [
  {
    id: "1",
    date: "26-Dekabr, 2026",
    topic: "10.1 Next.js Kirish",
    arrivedAt: "16:20",
    status: "present",
  },
  {
    id: "2",
    date: "24-Dekabr, 2026",
    topic: "9.6 Tailwind CSS",
    arrivedAt: "16:24",
    status: "present",
  },
  {
    id: "3",
    date: "22-Dekabr, 2026",
    topic: "9.5 Responsive UI",
    arrivedAt: "16:42",
    status: "present",
  },
  {
    id: "4",
    date: "19-Dekabr, 2026",
    topic: "9.4 Context API",
    arrivedAt: "16:29",
    status: "present",
  },
  {
    id: "5",
    date: "17-Dekabr, 2026",
    topic: "9.3 Custom Hooks",
    arrivedAt: "—",
    status: "excused",
  },
  {
    id: "6",
    date: "15-Dekabr, 2026",
    topic: "9.2 React Router",
    arrivedAt: "16:21",
    status: "present",
  },
];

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
/*  STATUS PILL                                                        */
/* ------------------------------------------------------------------ */

function StatusPill({ status }: { status: AttendanceStatus }) {
  const { t } = useLazyTranslation("parentAttendanceHistory");

  if (status === "present") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${ACCENT}`}
      >
        <CheckCircle2 className="size-3" aria-hidden />
        {t("status.present")}
      </span>
    );
  }
  if (status === "excused") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/12 px-3 py-1 text-[11px] font-semibold text-sky-400">
        <Info className="size-3" aria-hidden />
        {t("status.excused")}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/12 px-3 py-1 text-[11px] font-semibold text-red-400">
      <XCircle className="size-3" aria-hidden />
      {t("status.absent")}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  PROGRESS RING                                                      */
/* ------------------------------------------------------------------ */

function ProgressRing({ value, reduce }: { value: number; reduce: boolean }) {
  return (
    <div className="relative grid size-20 shrink-0 place-items-center">
      <svg
        viewBox="0 0 80 80"
        className="absolute inset-0 -rotate-90"
        fill="none"
        strokeWidth="7"
        aria-hidden
      >
        <circle cx="40" cy="40" r="34" className="stroke-amber-500/30" />
        <motion.circle
          cx="40"
          cy="40"
          r="34"
          stroke="#00b533"
          strokeLinecap="round"
          initial={{ pathLength: reduce ? value : 0 }}
          animate={{ pathLength: value }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>
      <span className="text-sm font-extrabold text-[var(--foreground)]">
        <NumberFlow value={Math.round(value * 100)} suffix="%" />
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

const AttendanceHistoryPage = () => {
  const { t, ready } = useLazyTranslation("parentAttendanceHistory");
  const reduce = useReducedMotion() ?? false;
  const [monthOpen, setMonthOpen] = useState(false);
  const [monthIndex, setMonthIndex] = useState(11);

  const stats = useMemo(
    () => [
      {
        key: "monthlyRate",
        value: 92,
        suffix: t("stats.percentSuffix"),
        Icon: BarChart3,
        iconBox: ACCENT,
      },
      {
        key: "present",
        value: 11,
        suffix: t("stats.countSuffix"),
        Icon: CheckCircle2,
        iconBox: ACCENT,
      },
      {
        key: "excused",
        value: 1,
        suffix: t("stats.countSuffix"),
        Icon: Info,
        iconBox: "border-sky-500/30 bg-sky-500/10 text-sky-400",
      },
      {
        key: "absent",
        value: 0,
        suffix: t("stats.countSuffix"),
        Icon: XCircle,
        iconBox: "border-red-500/30 bg-red-500/10 text-red-400",
      },
    ],
    [t],
  );

  const total = ROWS.length;
  const presentCount = ROWS.filter((r) => r.status === "present").length;
  const progress = total ? presentCount / total : 0;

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
                <h1 className="font-heading text-[24px] font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
                  {ready ? t("page.title") : "\u00A0"}
                </h1>
                <p className={`mt-1 text-[13px] ${MUTED}`}>
                  {ready ? t("page.subtitle") : "\u00A0"}
                </p>
              </div>
            </div>

            {/* Month picker */}
            <div className="flex items-center gap-2">
              <span className={`text-[12px] font-medium ${MUTED}`}>
                {t("month.label")}:
              </span>
              <div className="relative">
                <motion.button
                  type="button"
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={SPRING}
                  onClick={() => setMonthOpen((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={monthOpen}
                  className={`${FOCUS} inline-flex h-9 cursor-pointer items-center gap-2 rounded-[11px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 text-[12px] font-semibold text-[var(--foreground)] hover:border-[#00b533]/50`}
                >
                  {t("month.year", {
                    month: t(`months.${MONTH_KEYS[monthIndex]}`),
                    year: 2026,
                  })}
                  <motion.span
                    animate={{ rotate: monthOpen ? 180 : 0 }}
                    transition={SPRING}
                    className={MUTED}
                  >
                    <ChevronDown className="size-3.5" aria-hidden />
                  </motion.span>
                </motion.button>

                <AnimatePresence>
                  {monthOpen && (
                    <motion.ul
                      role="listbox"
                      aria-label={t("month.selectAria")}
                      initial={
                        reduce ? false : { opacity: 0, y: -8, scale: 0.96 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduce ? undefined : { opacity: 0, y: -6, scale: 0.96 }
                      }
                      transition={SPRING}
                      className="absolute right-0 z-40 mt-2 max-h-60 min-w-[180px] origin-top-right overflow-y-auto rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]"
                    >
                      <LayoutGroup>
                        {MONTH_KEYS.map((m, i) => {
                          const active = i === monthIndex;
                          return (
                            <li key={m} role="option" aria-selected={active}>
                              <button
                                type="button"
                                onClick={() => {
                                  setMonthIndex(i);
                                  setMonthOpen(false);
                                }}
                                className={`relative flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors ${
                                  active
                                    ? "text-[var(--pdp-lib-accent-fg)]"
                                    : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="attendance-month-active"
                                    transition={SPRING}
                                    className="absolute inset-0 rounded-[8px] bg-[var(--pdp-lib-accent-soft)]"
                                  />
                                )}
                                <span className="relative">
                                  {t(`months.${m}`)}, 2026
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </LayoutGroup>
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.header>

          {/* Stats + progress ring */}
          <motion.section
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {stats.map(({ key, value, suffix, Icon, iconBox }) => (
              <motion.div
                key={key}
                variants={rise}
                whileHover={reduce ? undefined : { y: -3 }}
                transition={SPRING}
                className={`${CARD} flex items-center justify-between gap-3 rounded-[18px] p-4 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/45 hover:shadow-[0_18px_40px_-24px_rgba(0,181,51,0.5)]`}
              >
                <div className="min-w-0">
                  <p className={`text-[12px] font-medium ${MUTED}`}>
                    {t(`stats.${key}`)}
                  </p>
                  <p className="mt-1 text-[24px] font-extrabold leading-none tabular-nums text-[var(--foreground)]">
                    <NumberFlow value={value} suffix={suffix} />
                  </p>
                </div>
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-[11px] border ${iconBox}`}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
              </motion.div>
            ))}
          </motion.section>

          {/* Table card */}
          <motion.section
            initial={
              reduce ? false : { opacity: 0, y: 20, filter: "blur(8px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ ...SPRING, delay: 0.1 }}
            className={`${CARD} overflow-hidden rounded-[22px] ring-1 ring-inset ring-white/10`}
          >
            {/* Card head: title + ring */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--pdp-card-border)] px-4 py-5 sm:px-6">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[var(--foreground)]">
                  {t("page.title")}
                </h2>
                <p className={`mt-1 text-xs sm:text-sm ${MUTED}`}>
                  {t("page.subtitle")}
                </p>
              </div>
              <ProgressRing value={progress} reduce={reduce} />
            </div>

            {ROWS.length === 0 ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING}
                className={`flex flex-col items-center gap-3 px-6 py-16 text-center text-sm ${MUTED}`}
              >
                <span className="grid size-14 place-items-center rounded-full bg-[#00b533]/10 text-[#00b533]">
                  <CheckCircle2 className="size-7" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold text-[var(--foreground)]">
                    {t("empty.title")}
                  </p>
                  <p className="mt-1 text-xs">{t("empty.hint")}</p>
                </div>
              </motion.div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left">
                  <thead>
                    <tr
                      className={`border-b border-[var(--pdp-card-border)] text-[11px] font-semibold uppercase tracking-wider ${MUTED}`}
                    >
                      <th className="px-5 py-3.5">{t("table.date")}</th>
                      <th className="px-5 py-3.5">{t("table.topic")}</th>
                      <th className="px-5 py-3.5">{t("table.arrivedAt")}</th>
                      <th className="px-5 py-3.5 text-right">
                        {t("table.status")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence mode="popLayout">
                      {ROWS.map((row, i) => (
                        <motion.tr
                          key={row.id}
                          layout="position"
                          initial={
                            reduce
                              ? false
                              : {
                                  opacity: 0,
                                  y: 12,
                                  filter: "blur(6px)",
                                }
                          }
                          animate={{
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                          }}
                          exit={{
                            opacity: 0,
                            x: reduce ? 0 : 32,
                            transition: { duration: 0.18 },
                          }}
                          transition={{
                            ...SPRING,
                            delay: 0.15 + i * 0.05,
                          }}
                          className="border-b border-[var(--pdp-card-border)] last:border-b-0 transition-colors hover:bg-[var(--pdp-nav-hover-bg)]"
                        >
                          <td
                            className={`px-5 py-4 text-[13px] font-medium tabular-nums ${MUTED}`}
                          >
                            {row.date}
                          </td>
                          <td className="px-5 py-4 text-[14px] font-bold text-[var(--foreground)]">
                            {row.topic}
                          </td>
                          <td
                            className={`px-5 py-4 text-[13px] font-medium tabular-nums ${MUTED}`}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="size-3.5" aria-hidden />
                              {row.arrivedAt}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <StatusPill status={row.status} />
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
};

export default AttendanceHistoryPage;
