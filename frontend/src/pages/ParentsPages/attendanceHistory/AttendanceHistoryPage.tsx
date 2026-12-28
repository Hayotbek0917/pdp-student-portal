// src/pages/teacher/AttendanceHistoryPage.tsx
import { useMemo, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock,
  Info,
  XCircle,
} from "lucide-react";
import NumberFlow from "@number-flow/react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 300, damping: 28 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

const MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentabr",
  "Oktabr",
  "Noyabr",
  "Dekabr",
];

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

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: SPRING },
};

function StatusPill({ status }: { status: AttendanceStatus }) {
  if (status === "present") {
    return (
      <span className="inline-flex items-center rounded-full border border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--pdp-lib-accent-fg)]">
        Kelgan
      </span>
    );
  }
  if (status === "excused") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/35 bg-sky-500/12 px-3 py-1 text-[11px] font-semibold text-sky-400">
        Sababli
        <Info className="size-3" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-red-500/35 bg-red-500/12 px-3 py-1 text-[11px] font-semibold text-red-400">
      Kelmagan
    </span>
  );
}

const AttendanceHistoryPage = () => {
  const reduce = useReducedMotion() ?? false;
  const [monthOpen, setMonthOpen] = useState(false);
  const [monthIndex, setMonthIndex] = useState(11);

  const stats = useMemo(
    () => [
      {
        label: "Oylik ko'rsatkich",
        value: 92,
        suffix: "%",
        Icon: BarChart3,
        iconClass: "text-[var(--pdp-lib-accent-fg)]",
        iconBox: ACCENT,
      },
      {
        label: "Kelgan",
        value: 11,
        suffix: " ta",
        Icon: CheckCircle2,
        iconClass: "text-[var(--pdp-lib-accent-fg)]",
        iconBox: ACCENT,
      },
      {
        label: "Sababli",
        value: 1,
        suffix: " ta",
        Icon: Info,
        iconClass: "text-sky-400",
        iconBox: "border-sky-500/30 bg-sky-500/10 text-sky-400",
      },
      {
        label: "Kelmagan",
        value: 0,
        suffix: " ta",
        Icon: XCircle,
        iconClass: "text-red-400",
        iconBox: "border-red-500/30 bg-red-500/10 text-red-400",
      },
    ],
    [],
  );

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 tabular-nums sm:px-5 sm:py-6 lg:px-6">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
          {/* Header */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex items-center justify-between gap-3"
          >
            <h1 className="font-heading text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
              Davomat tarixi
            </h1>

            <div className="flex items-center gap-2">
              <span className={`text-[12px] font-medium ${MUTED}`}>Oy:</span>
              <div className="relative">
                <motion.button
                  type="button"
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={SPRING}
                  onClick={() => setMonthOpen((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={monthOpen}
                  className={`${FOCUS} inline-flex h-9 items-center gap-2 rounded-[11px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 text-[12px] font-semibold text-[var(--foreground)] hover:border-[var(--pdp-card-hover-br)]`}
                >
                  {MONTHS[monthIndex]}, 2026
                  <motion.span
                    animate={{ rotate: monthOpen ? 180 : 0 }}
                    transition={SPRING}
                    className={MUTED}
                  >
                    <ChevronDown className="size-3.5" aria-hidden="true" />
                  </motion.span>
                </motion.button>

                <AnimatePresence>
                  {monthOpen && (
                    <motion.ul
                      role="listbox"
                      aria-label="Oyni tanlash"
                      initial={
                        reduce ? false : { opacity: 0, y: -8, scale: 0.96 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduce ? undefined : { opacity: 0, y: -6, scale: 0.96 }
                      }
                      transition={SPRING}
                      className="absolute right-0 z-40 mt-2 max-h-60 min-w-[160px] origin-top-right overflow-y-auto rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]"
                    >
                      {MONTHS.map((m, i) => {
                        const active = i === monthIndex;
                        return (
                          <li key={m} role="option" aria-selected={active}>
                            <button
                              type="button"
                              onClick={() => {
                                setMonthIndex(i);
                                setMonthOpen(false);
                              }}
                              className={`flex w-full items-center justify-between rounded-[8px] px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors ${
                                active
                                  ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                                  : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
                              }`}
                            >
                              {m}, 2026
                            </button>
                          </li>
                        );
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.header>

          {/* Stats */}
          <motion.section
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {stats.map(({ label, value, suffix, Icon, iconClass, iconBox }) => (
              <motion.div
                key={label}
                variants={rise}
                className={`${CARD} flex items-center justify-between gap-3 rounded-[18px] p-4`}
              >
                <div>
                  <p className={`text-[12px] font-medium ${MUTED}`}>{label}</p>
                  <p className="mt-1 text-[24px] font-bold leading-none tabular-nums text-[var(--foreground)]">
                    <NumberFlow value={value} suffix={suffix} />
                  </p>
                </div>
                <span
                  className={`grid size-9 place-items-center rounded-[11px] border ${iconBox}`}
                >
                  <Icon className={`size-4 ${iconClass}`} aria-hidden="true" />
                </span>
              </motion.div>
            ))}
          </motion.section>

          {/* Table */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
            className={`${CARD} overflow-hidden rounded-[22px]`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr
                    className={`border-b border-[var(--pdp-card-border)] text-[11px] font-semibold uppercase tracking-wider ${MUTED}`}
                  >
                    <th className="px-5 py-3.5">Sana</th>
                    <th className="px-5 py-3.5">Dars mavzusi</th>
                    <th className="px-5 py-3.5">Kelgan vaqti</th>
                    <th className="px-5 py-3.5 text-right">Holat</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row, i) => (
                    <motion.tr
                      key={row.id}
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...SPRING, delay: 0.15 + i * 0.05 }}
                      className="border-b border-[var(--pdp-card-border)] last:border-b-0 transition-colors hover:bg-[var(--pdp-nav-hover-bg)]"
                    >
                      <td
                        className={`px-5 py-4 text-[13px] font-medium ${MUTED}`}
                      >
                        {row.date}
                      </td>
                      <td className="px-5 py-4 text-[14px] font-bold text-[var(--foreground)]">
                        {row.topic}
                      </td>
                      <td
                        className={`px-5 py-4 text-[13px] font-medium ${MUTED}`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="size-3.5" aria-hidden="true" />
                          {row.arrivedAt}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <StatusPill status={row.status} />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
};

export default AttendanceHistoryPage;
