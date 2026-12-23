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

/* ---------------- Mock data ---------------- */
type GroupRow = {
  id: number;
  group: string;
  direction: string;
  teacher: string;
  students: number;
  attendance: number; // %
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

/* ---------------- Helpers ---------------- */
const fmt = (v: number) =>
  new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 0 }).format(v);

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
  const reduced = useReducedMotion();
  const accentCls = {
    green: "text-[var(--dd-green)]",
    red: "text-[var(--dd-red)]",
    blue: "text-[var(--dd-blue)]",
    neutral: "text-[var(--dd-muted)]",
  }[accent];

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      whileHover={reduced ? undefined : { y: -2 }}
      className="flex flex-col rounded-xl border border-[var(--dd-border)] bg-[var(--dd-card)] px-4 py-3"
    >
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-[var(--dd-muted)]">{label}</p>
        <span className={`shrink-0 ${accentCls}`}>{icon}</span>
      </div>
      <p
        className={`mt-2 text-xl font-bold sm:text-2xl ${
          accent === "red" ? "text-[var(--dd-red)]" : "text-[var(--dd-text)]"
        }`}
      >
        {value}
      </p>
      {children}
    </motion.section>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorBranchesPage() {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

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
    <div className="min-h-screen bg-[var(--dd-bg)] px-4 py-5 text-[var(--dd-text)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="flex h-9 items-center gap-2 rounded-lg border border-[var(--dd-border)] bg-[var(--dd-card)] px-3 text-xs font-medium transition-colors hover:border-[var(--dd-green)]/50"
            >
              <ArrowLeft className="size-4" />
              Orqaga
            </button>
            <nav className="flex items-center gap-2 text-xs text-[var(--dd-muted)]">
              <span>Boshqaruv</span>
              <ChevronRight className="size-3.5" />
              <span className="text-[var(--dd-text)]">Chilonzor filiali</span>
            </nav>
          </div>
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg border border-[var(--dd-border)] bg-[var(--dd-card)] px-3 text-xs font-medium transition-colors hover:border-[var(--dd-green)]/50"
          >
            <Wallet className="size-4 text-[var(--dd-red)]" />
            Filial qarzdorliklari
          </button>
        </div>

        {/* Hero */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className="mt-4 flex flex-col gap-4 rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold sm:text-2xl">
                Chilonzor filiali
              </h1>
              <span className="rounded-full bg-[var(--dd-green-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--dd-green)]">
                Faol filial
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
              Filial rahbari: Sherzod Alimov · 3,420 nafar talaba · 142 ta faol
              guruh
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] text-[var(--dd-muted)]">
              Oylik tushum rejasi
            </p>
            <p className="text-lg font-bold text-[var(--dd-green)] sm:text-xl">
              94.0% bajarildi
            </p>
          </div>
        </motion.section>

        {/* Metrics */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Tushum / Reja"
            value="940,000,000 so‘m"
            icon={<ArrowUpRight className="size-4" />}
            accent="green"
            delay={0.04}
          >
            <p className="mt-1 text-[11px] text-[var(--dd-muted)]">
              Reja: 1,000,000,000 so‘m
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--dd-track)]">
              <motion.div
                className="h-full rounded-full bg-[var(--dd-green)]"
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
            icon={<AlertCircle className="size-4" />}
            accent="red"
            delay={0.08}
          >
            <p className="mt-1 text-[11px] text-[var(--dd-muted)]">
              14 nafar talaba
            </p>
            <button
              type="button"
              className="mt-1 text-[11px] font-medium text-[var(--dd-red)] underline decoration-[var(--dd-red)]/40 underline-offset-4 hover:decoration-[var(--dd-red)]"
            >
              Qarzdorlik ro‘yxati →
            </button>
          </MetricCard>

          <MetricCard
            label="Filial davomati"
            value="91.8%"
            icon={<CalendarCheck2 className="size-4" />}
            accent="blue"
            delay={0.12}
          >
            <p className="mt-1 text-[11px] text-[var(--dd-amber)]">
              1 ta guruhda past davomat
            </p>
            <button
              type="button"
              className="mt-1 text-[11px] font-medium text-[var(--dd-green)] underline decoration-[var(--dd-green)]/40 underline-offset-4 hover:decoration-[var(--dd-green)]"
            >
              Past davomatli guruh →
            </button>
          </MetricCard>

          <MetricCard
            label="Qabul konversiyasi"
            value="42.5%"
            icon={<Filter className="size-4" />}
            accent="neutral"
            delay={0.16}
          >
            <p className="mt-1 text-[11px] text-[var(--dd-green)]">
              +4.1 pp o‘tgan oyga nisbatan
            </p>
            <button
              type="button"
              className="mt-1 text-[11px] font-medium text-[var(--dd-muted)] underline decoration-[var(--dd-border)] underline-offset-4 hover:text-[var(--dd-text)]"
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
          className="mt-4 overflow-hidden rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)]"
        >
          {/* head */}
          <div className="flex flex-col gap-3 border-b border-[var(--dd-border)] px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-sm font-semibold">
                Filial guruhlari ro‘yxati
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--dd-muted)]">
                Eng past davomatdan boshlab tartiblangan · Guruh ustiga bosib
                batafsil ko‘ring
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--dd-muted)]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Guruh yoki o‘qituvchi qidirish..."
                  className="h-9 w-full rounded-lg border border-[var(--dd-border)] bg-transparent pl-8 pr-3 text-xs placeholder:text-[var(--dd-muted)] focus:border-[var(--dd-green)]/60 focus:outline-none sm:w-64"
                />
              </div>
              <span className="inline-flex h-8 items-center whitespace-nowrap rounded-lg bg-[var(--dd-amber-soft)] px-3 text-[11px] font-medium text-[var(--dd-amber)]">
                Diqqat talab: Frontend F-28 (64.5%)
              </span>
            </div>
          </div>

          {/* desktop header */}
          <div className="hidden grid-cols-[1.2fr_1.2fr_1.2fr_0.6fr_0.8fr_0.8fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] lg:grid">
            <span>Guruh</span>
            <span>Yo‘nalish</span>
            <span>O‘qituvchi</span>
            <span className="text-right">Talabalar</span>
            <span>Davomat ↑</span>
            <span className="text-right">Tafsilot</span>
          </div>

          {/* rows */}
          <ul>
            {filtered.map((g, i) => (
              <motion.li
                key={g.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.04 }}
                className={`grid grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 lg:grid-cols-[1.2fr_1.2fr_1.2fr_0.6fr_0.8fr_0.8fr] lg:items-center lg:gap-3 ${
                  g.isLow ? "bg-[var(--dd-red-soft)]/25" : ""
                }`}
              >
                <span className="font-semibold">{g.group}</span>
                <span className="text-[var(--dd-muted)]">{g.direction}</span>
                <span>{g.teacher}</span>
                <span className="lg:text-right">{g.students}</span>
                <span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      g.isLow
                        ? "bg-[var(--dd-red-soft)] text-[var(--dd-red)]"
                        : "bg-[var(--dd-green-soft)] text-[var(--dd-green)]"
                    }`}
                  >
                    {g.attendance.toFixed(1)}%{g.isLow ? " · Past" : ""}
                  </span>
                </span>
                <div className="lg:text-right">
                  {g.isLow ? (
                    <button
                      type="button"
                      className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--dd-green)] px-3 text-[11px] font-medium text-[#04140c] transition-transform hover:scale-[1.03] active:scale-[0.98]"
                    >
                      Ko‘rish
                      <ArrowRight className="size-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--dd-green)] hover:underline"
                    >
                      Ko‘rish →
                    </button>
                  )}
                </div>
              </motion.li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-10 text-center text-xs text-[var(--dd-muted)]">
                Hech narsa topilmadi
              </li>
            )}
          </ul>

          {/* footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dd-border)] px-4 py-3 text-[11px] text-[var(--dd-muted)]">
            <span>1–4 / 142</span>
            <div className="flex items-center gap-1">
              <button
                disabled
                className="flex h-7 items-center gap-1 rounded-md border border-[var(--dd-border)] px-2 opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                Oldingi
              </button>
              <button
                onClick={() => setPage(1)}
                className="size-7 rounded-md bg-[var(--dd-green)] text-[11px] font-medium text-[#04140c]"
              >
                1
              </button>
              <button className="flex h-7 items-center gap-1 rounded-md border border-[var(--dd-border)] px-2 hover:bg-[var(--dd-track)]">
                Keyingi
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
