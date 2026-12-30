// src/pages/director/DirectorBranchesPage.tsx
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AlertCircle,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  Wallet,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";

/* ---------------- Mock data ---------------- */
type GroupRow = {
  id: number;
  group: string;
  direction: string;
  teacher: string;
  students: number;
  attendance: number;
  isLow?: boolean;
};

const GROUPS: GroupRow[] = [
  {
    id: 1,
    group: "Frontend F-28",
    direction: "Frontend Development",
    teacher: "Dilshod Orifov",
    students: 24,
    attendance: 64.5,
    isLow: true,
  },
  {
    id: 2,
    group: "Mobile M-14",
    direction: "Mobile Development",
    teacher: "Farrux Qodirov",
    students: 22,
    attendance: 92.0,
  },
  {
    id: 3,
    group: "UI/UX Design D-11",
    direction: "Design (UI/UX)",
    teacher: "Kamola Nazarova",
    students: 19,
    attendance: 94.8,
  },
  {
    id: 4,
    group: "Backend B-34",
    direction: "Backend Development",
    teacher: "Boburmirzo Rahimov",
    students: 28,
    attendance: 95.2,
  },
];

/* ---------------- UI bits ---------------- */
function MetricCard({
  label,
  value,
  icon,
  accent,
  children,
  delay,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: "green" | "red" | "blue" | "neutral";
  children?: React.ReactNode;
  delay: number;
}) {
  const reduced = useReducedMotion() ?? false;
  const accentCls = {
    green: "text-[var(--pdp-stat-success)]",
    red: "text-[var(--destructive)]",
    blue: "text-[var(--primary)]",
    neutral: "text-[var(--muted-foreground)]",
  }[accent];

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      whileHover={reduced ? undefined : { y: -5 }}
      className="group relative flex flex-col overflow-hidden rounded-[32px]
                 border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)] px-5 py-5
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-500
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/30 to-transparent
                   dark:via-white/20"
      />

      <div className="relative z-20 flex items-center justify-between">
        <p
          className="text-xs font-semibold uppercase tracking-[0.12em]
                      text-[var(--pdp-stat-fg-muted)]"
        >
          {label}
        </p>
        <motion.span
          className={`shrink-0 ${accentCls}`}
          whileHover={reduced ? undefined : { rotate: 12, scale: 1.1 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
        >
          {icon}
        </motion.span>
      </div>
      <p
        className={`relative z-20 mt-3 text-2xl font-bold tabular-nums
                    tracking-[-0.02em] sm:text-3xl
                    [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)] ${
                      accent === "red"
                        ? "text-[var(--destructive)]"
                        : "text-[var(--pdp-stat-fg)]"
                    }`}
      >
        {value}
      </p>
      <div className="relative z-20 mt-2">{children}</div>
    </motion.section>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorBranchesPage() {
  const reduced = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [, setPage] = useState(1);
  const navigate = useNavigate();
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GROUPS;
    return GROUPS.filter(
      (g) =>
        g.group.toLowerCase().includes(q) ||
        g.teacher.toLowerCase().includes(q) ||
        g.direction.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="pdp-app-bg min-h-screen px-4 py-6 tabular-nums text-[var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/director/branches")}
              className="flex h-11 items-center gap-2 rounded-xl
             border border-[var(--pdp-card-border)]
             bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold
             text-[var(--foreground)]
             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
             shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_8px_rgba(0,0,0,0.06)]
             transition-[border-color,box-shadow] duration-300
             hover:border-[var(--pdp-card-hover-br)]
             hover:shadow-[var(--pdp-card-hover-sh)]"
            >
              <ArrowLeft className="size-5" />
              Orqaga
            </button>
            <nav className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
              <span className="text-[var(--foreground)]">
                Chilonzor filiali
              </span>
            </nav>
          </div>
          <button
            type="button"
            className="flex h-11 items-center gap-2 rounded-xl
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold
                       text-[var(--foreground)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_8px_rgba(0,0,0,0.06)]
                       transition-[border-color,box-shadow] duration-300
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:shadow-[var(--pdp-card-hover-sh)]"
          >
            <Wallet className="size-5 text-[var(--destructive)]" />
            Filial qarzdorliklari
          </button>
        </div>

        {/* Hero */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className="group relative mt-5 flex flex-col gap-5 overflow-hidden
                     rounded-[32px] border border-[var(--pdp-card-border)]
                     bg-[var(--pdp-card-bg)] px-5 py-5
                     ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                     transition-[border-color,box-shadow] duration-500
                     hover:border-[var(--pdp-card-hover-br)]
                     hover:shadow-[var(--pdp-card-hover-sh)]
                     sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-6"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px
                       bg-gradient-to-r from-transparent via-white/30 to-transparent
                       dark:via-white/20"
          />

          <div className="relative z-20 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="font-heading text-2xl font-extrabold tracking-[-0.02em]
                             text-[var(--foreground)] sm:text-3xl"
              >
                Chilonzor filiali
              </h1>
              <span
                className="rounded-full bg-[var(--pdp-stat-accent-soft)] px-3 py-1
                               text-xs font-semibold text-[var(--pdp-stat-success)]"
              >
                Faol filial
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
              Filial rahbari: Sherzod Alimov · 3,420 nafar talaba · 142 ta faol
              guruh
            </p>
          </div>

          <div className="relative z-20 sm:text-right">
            <p
              className="text-xs font-semibold uppercase tracking-[0.12em]
                          text-[var(--pdp-stat-fg-muted)]"
            >
              Oylik tushum rejasi
            </p>
            <p
              className="text-xl font-bold tabular-nums text-[var(--pdp-stat-success)]
                          sm:text-2xl"
            >
              94.0% bajarildi
            </p>
          </div>
        </motion.section>

        {/* Metrics */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <MetricCard
            label="Tushum / Reja"
            value="940,000,000 so‘m"
            icon={<ArrowUpRight className="size-5" />}
            accent="green"
            delay={0.04}
          >
            <p className="text-xs text-[var(--muted-foreground)]">
              Reja: 1,000,000,000 so‘m
            </p>
            <div
              className="mt-3 h-2.5 w-full overflow-hidden rounded-full
                            bg-[var(--pdp-stat-divider)]
                            shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]"
            >
              <motion.div
                className="h-full rounded-full bg-[var(--pdp-stat-success)]
                           shadow-[0_0_8px_var(--pdp-stat-accent-soft)]"
                initial={reduced ? { width: "94%" } : { width: 0 }}
                animate={{ width: "94%" }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 110,
                        damping: 20,
                        delay: 0.25,
                      }
                }
              />
            </div>
          </MetricCard>

          <MetricCard
            label="Muddati o‘tgan qarz"
            value="58,400,000 so‘m"
            icon={<AlertCircle className="size-5" />}
            accent="red"
            delay={0.08}
          >
            <p className="text-xs text-[var(--muted-foreground)]">
              14 nafar talaba
            </p>
            <button
              type="button"
              className="mt-2 text-xs font-semibold text-[var(--destructive)]
                         underline decoration-[var(--destructive)]/40
                         underline-offset-4
                         hover:decoration-[var(--destructive)]"
            >
              Qarzdorlik ro‘yxati →
            </button>
          </MetricCard>

          <MetricCard
            label="Filial davomati"
            value="91.8%"
            icon={<CalendarCheck2 className="size-5" />}
            accent="blue"
            delay={0.12}
          >
            <p className="text-xs text-[var(--warning)]">
              1 ta guruhda past davomat
            </p>
            <button
              type="button"
              className="mt-2 text-xs font-semibold text-[var(--pdp-stat-success)]
                         underline decoration-[var(--pdp-stat-success)]/40
                         underline-offset-4
                         hover:decoration-[var(--pdp-stat-success)]"
            >
              Past davomatli guruh →
            </button>
          </MetricCard>

          <MetricCard
            label="Qabul konversiyasi"
            value="42.5%"
            icon={<Filter className="size-5" />}
            accent="neutral"
            delay={0.16}
          >
            <p className="text-xs text-[var(--pdp-stat-success)]">
              +4.1 pp o‘tgan oyga nisbatan
            </p>
            <button
              type="button"
              className="mt-2 text-xs font-semibold text-[var(--muted-foreground)]
                         underline decoration-[var(--pdp-card-border)]
                         underline-offset-4
                         hover:text-[var(--foreground)]"
            >
              CRM voronkasini ko‘rish →
            </button>
          </MetricCard>
        </div>

        {/* Groups table */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 24,
            delay: 0.1,
          }}
          className="group relative mt-5 overflow-hidden rounded-[32px]
                     border border-[var(--pdp-card-border)]
                     bg-[var(--pdp-card-bg)]
                     ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                     transition-[border-color,box-shadow] duration-500
                     hover:border-[var(--pdp-card-hover-br)]
                     hover:shadow-[var(--pdp-card-hover-sh)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px
                       bg-gradient-to-r from-transparent via-white/30 to-transparent
                       dark:via-white/20"
          />

          {/* head */}
          <div
            className="relative z-20 flex flex-col gap-4 border-b border-[var(--pdp-card-border)]
                          px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div>
              <h2
                className="font-heading text-lg font-extrabold tracking-[-0.02em]
                             text-[var(--foreground)] sm:text-xl"
              >
                Filial guruhlari ro‘yxati
              </h2>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Eng past davomatdan boshlab tartiblangan · Guruh ustiga bosib
                batafsil ko‘ring
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Guruh yoki o‘qituvchi qidirish..."
                  className="h-11 w-full rounded-xl border border-[var(--pdp-card-border)]
                             bg-transparent pl-10 pr-4 text-sm text-[var(--foreground)]
                             placeholder:text-[var(--muted-foreground)]
                             focus:border-[var(--pdp-card-hover-br)]
                             focus:outline-none sm:w-80"
                />
              </div>
              <span
                className="inline-flex h-10 items-center whitespace-nowrap rounded-full px-4
                           text-xs font-semibold"
                style={{
                  background:
                    "color-mix(in srgb, var(--warning) 15%, transparent)",
                  color: "var(--warning)",
                }}
              >
                Diqqat talab: Frontend F-28 (64.5%)
              </span>
            </div>
          </div>

          {/* desktop header */}
          <div
            className="relative z-20 hidden grid-cols-[1.2fr_1.2fr_1.2fr_0.6fr_0.8fr_0.8fr] items-center gap-3
                          border-b border-[var(--pdp-card-border)] px-5 py-4
                          text-sm font-semibold uppercase tracking-[0.12em]
                          text-[var(--pdp-stat-fg-muted)] lg:grid"
          >
            <span>Guruh</span>
            <span>Yo‘nalish</span>
            <span>O‘qituvchi</span>
            <span className="text-right">Talabalar</span>
            <span>Davomat ↑</span>
            <span className="text-right">Tafsilot</span>
          </div>

          {/* rows */}
          <ul className="relative z-20">
            {filtered.map((g, i) => (
              <motion.li
                key={g.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.04 }}
                whileHover={reduced ? undefined : { x: 4 }}
                className={`grid grid-cols-1 gap-2 border-b border-[var(--pdp-card-border)]
                            px-5 py-5 text-sm last:border-b-0
                            transition-colors duration-200
                            lg:grid-cols-[1.2fr_1.2fr_1.2fr_0.6fr_0.8fr_0.8fr]
                            lg:items-center lg:gap-3 ${
                              g.isLow
                                ? "bg-[color-mix(in_srgb,var(--destructive)_8%,transparent)]"
                                : "hover:bg-[var(--pdp-stat-accent-soft)]"
                            }`}
              >
                <span className="font-semibold text-[var(--foreground)]">
                  {g.group}
                </span>
                <span className="text-[var(--muted-foreground)]">
                  {g.direction}
                </span>
                <span className="text-[var(--foreground)]">{g.teacher}</span>
                <span className="tabular-nums text-[var(--foreground)] lg:text-right">
                  {g.students}
                </span>
                <span>
                  <motion.span
                    initial={reduced ? false : { scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 18,
                      delay: 0.1 + i * 0.03,
                    }}
                    className={`inline-flex items-center rounded-full px-3 py-1
                                text-xs font-semibold ${
                                  g.isLow
                                    ? "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] text-[var(--destructive)]"
                                    : "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-success)]"
                                }`}
                  >
                    {g.attendance.toFixed(1)}%{g.isLow ? " · Past" : ""}
                  </motion.span>
                </span>
                <div className="lg:text-right">
                  {g.isLow ? (
                    <motion.button
                      type="button"
                      whileHover={reduced ? undefined : { y: -2, scale: 1.04 }}
                      whileTap={reduced ? undefined : { scale: 0.96 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 18,
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl
                                 bg-[var(--primary)] px-4 text-xs font-semibold
                                 text-[var(--primary-foreground)]
                                 transition-[transform,background-color]
                                 hover:bg-[var(--primary-hover)]"
                    >
                      Ko‘rish
                      <ArrowRight className="size-4" />
                    </motion.button>
                  ) : (
                    <motion.button
                      type="button"
                      whileHover={reduced ? undefined : { x: 3 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 18,
                      }}
                      className="inline-flex items-center gap-1 text-xs
                                 font-semibold text-[var(--pdp-stat-success)]
                                 hover:underline"
                    >
                      Ko‘rish →
                    </motion.button>
                  )}
                </div>
              </motion.li>
            ))}
            {filtered.length === 0 && (
              <li className="px-5 py-14 text-center text-sm text-[var(--muted-foreground)]">
                Hech narsa topilmadi
              </li>
            )}
          </ul>

          {/* footer */}
          <div
            className="relative z-20 flex flex-wrap items-center justify-between gap-4
                          border-t border-[var(--pdp-card-border)] px-5 py-4
                          text-xs text-[var(--muted-foreground)] sm:text-sm"
          >
            <span>1–4 / 142</span>
            <div className="flex items-center gap-1.5">
              <button
                disabled
                className="flex h-9 items-center gap-1 rounded-lg
                           border border-[var(--pdp-card-border)] px-3 opacity-40"
              >
                <ChevronLeft className="size-4" />
                Oldingi
              </button>
              <button
                onClick={() => setPage(1)}
                className="size-9 rounded-lg bg-[var(--primary)] text-sm
                           font-semibold text-[var(--primary-foreground)]"
              >
                1
              </button>
              <button
                className="flex h-9 items-center gap-1 rounded-lg
                                 border border-[var(--pdp-card-border)] px-3
                                 transition-colors
                                 hover:bg-[var(--pdp-stat-divider)]"
              >
                Keyingi
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
