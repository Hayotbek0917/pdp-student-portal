import { useState, useEffect, type ReactNode } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import NumberFlow from "@number-flow/react";
import {
  Download,
  Crown,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  XCircle,
  MinusCircle,
  type LucideIcon,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── Namuna ma'lumotlar ───
interface Stat {
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  isCircle?: boolean;
  subtext?: string;
  icon?: LucideIcon;
  iconColor?: string;
  isProgressBar?: boolean;
}

const STATS: Stat[] = [
  {
    label: "O'rtacha Baho",
    value: "86%",
    trend: "+2.4%",
    trendUp: true,
    isCircle: true,
  },
  {
    label: "Eng Yuqori Natija",
    value: "98%",
    subtext: "Azizbek Karimov",
    icon: Crown,
    iconColor: "text-yellow-500",
  },
  { label: "O'rtacha Davomat", value: "92%", isProgressBar: true },
  { label: "Kurs Progressi", value: "74%", isProgressBar: true },
];

interface Student {
  id: number;
  name: string;
  attendance: number;
  today: string;
  grade: number;
  gradeStatus: string;
  medal?: "gold" | "silver" | "bronze";
}

const STUDENTS: Student[] = [
  {
    id: 1,
    name: "Madina Tursunova",
    attendance: 96,
    today: "Kelgan",
    grade: 98,
    gradeStatus: "A'lo",
    medal: "gold",
  },
  {
    id: 2,
    name: "Javohir Aliyev",
    attendance: 94,
    today: "Kelgan",
    grade: 91,
    gradeStatus: "A'lo",
    medal: "silver",
  },
  {
    id: 3,
    name: "Azizbek Karimov",
    attendance: 92,
    today: "Kelgan",
    grade: 89,
    gradeStatus: "Yaxshi",
    medal: "bronze",
  },
  {
    id: 4,
    name: "Shahnoza Sobirova",
    attendance: 88,
    today: "Sababli",
    grade: 84,
    gradeStatus: "Yaxshi",
  },
  {
    id: 5,
    name: "Bekzod Umarov",
    attendance: 82,
    today: "Kelgan",
    grade: 80,
    gradeStatus: "Qoniqarli",
  },
  {
    id: 6,
    name: "Diyor Rustamov",
    attendance: 78,
    today: "Sababsiz",
    grade: 73,
    gradeStatus: "Qoniqarli",
  },
  {
    id: 7,
    name: "Kamola Nurmatova",
    attendance: 75,
    today: "Sababli",
    grade: 68,
    gradeStatus: "Qoniqarli",
  },
  {
    id: 8,
    name: "Sardor To'rayev",
    attendance: 70,
    today: "Kelgan",
    grade: 62,
    gradeStatus: "Harakat kerak",
  },
];

const TABS = ["Baholar", "Tahlil"] as const;
type Tab = (typeof TABS)[number];

const BADGES: Record<string, string> = {
  "A'lo": "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Yaxshi: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  Qoniqarli: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  "Harakat kerak": "bg-red-500/10 text-red-500 border-red-500/20",
};

const TODAY: Record<string, { icon: LucideIcon; color: string }> = {
  Kelgan: { icon: CheckCircle2, color: "text-emerald-500" },
  Sababli: { icon: MinusCircle, color: "text-yellow-500" },
  Sababsiz: { icon: XCircle, color: "text-red-500" },
};

const MEDALS = {
  gold: "bg-yellow-500",
  silver: "bg-gray-400",
  bronze: "bg-orange-500",
};

const SELECT =
  "min-w-0 flex-1 cursor-pointer rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] px-4 py-2.5 text-sm font-medium outline-none transition-colors hover:border-[#00b533]/50 focus-visible:border-[#00b533] sm:flex-none";

// ─── Animatsiyalar ───
const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

const percent = (v: string) => parseInt(v, 10);

function Counter({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setShown(value), 250);
    return () => clearTimeout(timer);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

// ─── Kichik qismlar ───
function Bar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div
      className={`h-2 overflow-hidden rounded-full bg-[var(--settings-bg)] ${className}`}
    >
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: value / 100 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
        className="h-full origin-left rounded-full bg-[#00b533]"
      />
    </div>
  );
}

function Ring({ value }: { value: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="size-24 shrink-0 -rotate-90 sm:size-28"
      aria-hidden
    >
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        strokeWidth="9"
        className="stroke-[var(--settings-border)]"
      />
      <motion.circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
        className="stroke-[#00b533]"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: value / 100 }}
        transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
      />
    </svg>
  );
}

function Rank({ student, index }: { student: Student; index: number }) {
  return student.medal ? (
    <span
      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${MEDALS[student.medal]}`}
    >
      {index + 1}
    </span>
  ) : (
    <span className="w-6 shrink-0 text-center text-sm font-semibold text-[var(--settings-text-muted)]">
      {index + 1}
    </span>
  );
}

const Avatar = ({ name }: { name: string }) => (
  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-500 dark:bg-gray-700">
    {name.charAt(0)}
  </span>
);

const Attendance = ({ value }: { value: number }) => (
  <div className="flex w-full items-center gap-3">
    <Bar value={value} className="flex-1" />
    <span className="w-10 text-right text-xs font-bold tabular-nums text-[var(--settings-text-muted)]">
      {value}%
    </span>
  </div>
);

function Today({ status }: { status: string }) {
  const item = TODAY[status];
  if (!item) return null;
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium">
      <item.icon className={`size-4 ${item.color}`} /> {status}
    </span>
  );
}

function Badge({ status }: { status: string }) {
  const style = BADGES[status];
  if (!style) return null;
  return (
    <span
      className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold ${style}`}
    >
      {status}
    </span>
  );
}

const Grade = ({ value }: { value: number }) => (
  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--settings-border)] bg-[var(--settings-bg)] text-sm font-bold tabular-nums">
    {value}%
  </span>
);

// ─── Statistika ───
function StatCard({ stat, hero }: { stat: Stat; hero: boolean }) {
  const value = percent(stat.value);
  const reduce = useReducedMotion() ?? false;

  if (hero) {
    return (
      <motion.div
        variants={rise}
        className="group relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-5 shadow-lg sm:p-6 md:col-span-3 lg:col-span-1"
      >
        {/* ✨ Hover shine-эффект */}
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

        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[#00b533]/10 blur-3xl" />
        <div className="relative z-20 flex items-center gap-5">
          {stat.isCircle && <Ring value={value} />}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--settings-text-muted)]">
              {stat.label}
            </p>
            <p className="text-5xl font-extrabold tracking-tight tabular-nums text-[#00b533]">
              <Counter value={value} />
            </p>
            {stat.trend && (
              <p className="mt-1 flex items-center gap-1 text-xs font-bold text-emerald-500">
                <TrendingUp className="size-3" /> {stat.trend}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden flex flex-col justify-between rounded-3xl border border-[var(--settings-border)] p-5"
    >
      {/* ✨ Hover shine-эффект */}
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

      <div className="relative z-20 mb-4 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[var(--settings-text-muted)]">
          {stat.label}
        </span>
        {stat.icon ? (
          <stat.icon className={`size-5 shrink-0 ${stat.iconColor}`} />
        ) : (
          <ArrowRight className="size-4 shrink-0 text-[var(--settings-text-muted)]" />
        )}
      </div>
      <div className="relative z-20">
        <p className="text-3xl font-extrabold tabular-nums">
          <Counter value={value} />
        </p>
        {stat.subtext && (
          <p className="mt-1 break-words text-xs font-medium text-[var(--settings-text-muted)]">
            {stat.subtext}
          </p>
        )}
        {stat.isProgressBar && <Bar value={value} className="mt-3" />}
      </div>
    </motion.div>
  );
}

// ─── Talabalar: lg dan jadval, kichik ekranda kartalar ───
function StudentsTable() {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="hidden lg:block">
      <table className="w-full text-left">
        <thead className="bg-[var(--settings-bg)]/50 text-xs uppercase text-[var(--settings-text-muted)]">
          <tr>
            <th className="px-6 py-4 font-semibold">#</th>
            <th className="px-6 py-4 font-semibold">Talaba</th>
            <th className="w-1/4 px-6 py-4 font-semibold">Davomat</th>
            <th className="px-6 py-4 font-semibold">Bugun</th>
            <th className="px-6 py-4 font-semibold">O'rtacha Baho</th>
            <th className="px-6 py-4 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--settings-border)]">
          {STUDENTS.map((s, i) => (
            <motion.tr
              key={s.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="group relative transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              {/* ✨ Hover shine-эффект для строки */}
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
              <td className="relative z-20 px-6 py-4">
                <Rank student={s} index={i} />
              </td>
              <td className="relative z-20 px-6 py-4">
                <div className="flex items-center gap-3">
                  <Avatar name={s.name} />
                  <span className="text-sm font-semibold">{s.name}</span>
                </div>
              </td>
              <td className="relative z-20 px-6 py-4">
                <Attendance value={s.attendance} />
              </td>
              <td className="relative z-20 px-6 py-4">
                <Today status={s.today} />
              </td>
              <td className="relative z-20 px-6 py-4">
                <Grade value={s.grade} />
              </td>
              <td className="relative z-20 px-6 py-4">
                <Badge status={s.gradeStatus} />
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StudentsCards() {
  const reduce = useReducedMotion() ?? false;

  return (
    <ul className="space-y-3 px-4 pb-4 sm:px-6 sm:pb-6 lg:hidden">
      {STUDENTS.map((s, i) => (
        <motion.li
          key={s.id}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          whileTap={{ scale: 0.98 }}
          className="group relative overflow-hidden rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-bg)]/50 p-4"
        >
          {/* ✨ Hover shine-эффект для карточки */}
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

          <div className="relative z-20 flex items-center gap-3">
            <Rank student={s} index={i} />
            <Avatar name={s.name} />
            <span className="min-w-0 flex-1 break-words text-sm font-semibold">
              {s.name}
            </span>
            <Grade value={s.grade} />
          </div>
          <div className="relative z-20 mt-3 flex flex-wrap items-center justify-between gap-2">
            <Badge status={s.gradeStatus} />
            <Today status={s.today} />
          </div>
          <div className="relative z-20 mt-3">
            <Attendance value={s.attendance} />
          </div>
        </motion.li>
      ))}
    </ul>
  );
}

const Panel = ({ children }: { children: ReactNode }) => {
  const reduce = useReducedMotion() ?? false;
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] shadow-sm">
      {/* ✨ Hover shine-эффект */}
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
      <div className="relative z-20">{children}</div>
    </div>
  );
};

const GradesSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-6">
      <Skeleton height={44} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height={120} borderRadius={24} />
        ))}
      </div>
      <Skeleton height={420} borderRadius={24} />
    </div>
  </SkeletonTheme>
);

export default function GradesPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("Baholar");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto w-full space-y-6">
          {/* Sarlavha va Tabs */}
          <div>
            <h1 className="mb-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Baholar
            </h1>
            <div className="flex items-center gap-6 border-b border-[var(--settings-border)]">
              {TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  aria-current={tab === t ? "page" : undefined}
                  className={`relative pb-3 text-sm transition-colors ${
                    tab === t
                      ? "font-bold text-[#00b533]"
                      : "font-medium text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"
                  }`}
                >
                  {t}
                  {tab === t && (
                    <motion.span
                      layoutId="grades-tab"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-[#00b533]"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <GradesSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                variants={stagger}
                initial="hidden"
                animate="show"
                className="space-y-6"
              >
                {/* Filtrlar va Eksport */}
                <motion.div
                  variants={rise}
                  className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <select aria-label="Oy" className={SELECT}>
                      <option>Oktyabr 2026</option>
                    </select>
                    <select aria-label="Guruh" className={SELECT}>
                      <option>Frontend N32</option>
                    </select>
                    <select aria-label="Ko'rinish" className={SELECT}>
                      <option>% / ✓</option>
                    </select>
                  </div>
                  <motion.div whileTap={{ scale: 0.97 }}>
                    <Button
                      variant="secondary"
                      className="w-full gap-2 rounded-xl border-[var(--settings-border)] px-4 py-2.5 sm:w-auto"
                    >
                      <Download className="size-4" /> Eksport
                    </Button>
                  </motion.div>
                </motion.div>

                {/* Statistika */}
                <motion.div
                  variants={stagger}
                  className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]"
                >
                  {STATS.map((stat, i) => (
                    <StatCard key={stat.label} stat={stat} hero={i === 0} />
                  ))}
                </motion.div>

                {/* Talabalar */}
                <motion.div variants={rise}>
                  <Panel>
                    <h2 className="p-4 pb-4 text-lg font-bold sm:p-6 lg:p-8 lg:pb-4">
                      Talabalar
                    </h2>
                    <StudentsTable />
                    <StudentsCards />
                  </Panel>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
