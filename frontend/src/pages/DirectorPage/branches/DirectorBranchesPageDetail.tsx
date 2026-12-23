import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  CircleDollarSign,
  Users,
  Wallet,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import DirectorBranchesPage from "./DirectorBranchesPage";

/* ---------------- Types & mock data ---------------- */
type BranchRow = {
  id: number;
  branch: string;
  students: number;
  incomeMln: number;
  debtMln: number;
  attendance: number; // %
};

const BRANCHES: BranchRow[] = [
  {
    id: 1,
    branch: "Chilonzor",
    students: 3420,
    incomeMln: 940,
    debtMln: 58.4,
    attendance: 91.8,
  },
  {
    id: 2,
    branch: "Yunusobod",
    students: 2980,
    incomeMln: 780,
    debtMln: 46.2,
    attendance: 94.0,
  },
  {
    id: 3,
    branch: "Sergeli",
    students: 2160,
    incomeMln: 510,
    debtMln: 31.5,
    attendance: 93.0,
  },
  {
    id: 4,
    branch: "Mirzo Ulug‘bek",
    students: 2050,
    incomeMln: 480,
    debtMln: 24.8,
    attendance: 94.1,
  },
  {
    id: 5,
    branch: "Yakkasaroy",
    students: 1640,
    incomeMln: 385,
    debtMln: 17.6,
    attendance: 93.9,
  },
  {
    id: 6,
    branch: "Boshqa",
    students: 590,
    incomeMln: 150,
    debtMln: 6.0,
    attendance: 94.0,
  },
];

const TOTALS = {
  students: 12840,
  incomeMln: 3245,
  debtMln: 184.5,
  attendance: 93.2,
};

/* ---------------- Helpers ---------------- */
const fmt = (v: number, digits = 0) =>
  new Intl.NumberFormat("uz-UZ", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(v);

/* ---------------- UI bits ---------------- */
function StatCard({
  label,
  value,
  icon,
  tone,
  valueClass,
  delay,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "violet" | "green" | "red" | "blue";
  valueClass?: string;
  delay: number;
}) {
  const reduced = useReducedMotion();
  const iconBg = {
    violet: "bg-[var(--dd-violet)]/20 text-[var(--dd-violet)]",
    green: "bg-[var(--dd-green-soft)] text-[var(--dd-green)]",
    red: "bg-[var(--dd-red-soft)] text-[var(--dd-red)]",
    blue: "bg-[#0e2a33] text-[var(--dd-blue)]",
  }[tone];

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      whileHover={reduced ? undefined : { y: -2 }}
      className="flex items-center gap-3 rounded-xl border border-[var(--dd-border)] bg-[var(--dd-card)] px-4 py-3"
    >
      <div
        className={`grid size-10 shrink-0 place-items-center rounded-lg ${iconBg}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-[var(--dd-muted)]">{label}</p>
        <p
          className={`mt-0.5 truncate text-lg font-bold sm:text-xl ${valueClass ?? "text-[var(--dd-text)]"}`}
        >
          {value}
        </p>
      </div>
    </motion.section>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorBranchesPageDetail() {
  const reduced = useReducedMotion();
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);

  // При выборе филиала открываем детальную страницу
  if (selectedBranch) {
    return <DirectorBranchesPage />;
  }

  return (
    <div className="min-h-screen bg-[var(--dd-bg)] px-4 py-5 text-[var(--dd-text)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
        >
          <h1 className="text-2xl font-bold sm:text-3xl">Filiallar</h1>
          <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
            Barcha filiallar bo‘yicha talabalar soni, oylik tushum, qarzdorlik
            va davomat taqqoslashi
          </p>
        </motion.div>

        {/* Top stat cards */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Jami talabalar"
            value={fmt(TOTALS.students)}
            icon={<Users className="size-5" />}
            tone="violet"
            delay={0.04}
          />
          <StatCard
            label="Jami tushum"
            value={`${fmt(TOTALS.incomeMln)} mln so‘m`}
            icon={<Wallet className="size-5" />}
            tone="green"
            delay={0.08}
          />
          <StatCard
            label="Jami qarzdorlik"
            value={`${fmt(TOTALS.debtMln, 1)} mln so‘m`}
            icon={<CircleDollarSign className="size-5" />}
            tone="red"
            valueClass="text-[var(--dd-red)]"
            delay={0.12}
          />
          <StatCard
            label="O‘rtacha davomat"
            value={`${fmt(TOTALS.attendance, 1)}%`}
            icon={<CalendarCheck2 className="size-5" />}
            tone="blue"
            delay={0.16}
          />
        </div>

        {/* Table card */}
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
          {/* Head */}
          <div className="border-b border-[var(--dd-border)] px-4 py-3 sm:px-5">
            <h2 className="text-sm font-semibold">Filiallar ko‘rsatkichlari</h2>
            <p className="mt-0.5 text-[11px] text-[var(--dd-muted)]">
              Chilonzor filialini tanlab, guruhlar va reja bajarilishini
              batafsil ko‘ring
            </p>
          </div>

          {/* Desktop header */}
          <div className="hidden grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.8fr_0.8fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] lg:grid sm:px-5">
            <span>Filial</span>
            <span className="text-right">Talabalar</span>
            <span className="text-right">Tushum (mln)</span>
            <span className="text-right">Qarz (mln)</span>
            <span>Davomat</span>
            <span className="text-right">Tafsilot</span>
          </div>

          {/* Rows */}
          <ul>
            {BRANCHES.map((b, i) => {
              const isChilonzor = b.branch === "Chilonzor";
              return (
                <motion.li
                  key={b.id}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.035 }}
                  onClick={() => setSelectedBranch(b.branch)}
                  className="grid cursor-pointer grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 hover:bg-[var(--dd-track)]/40 lg:grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.8fr_0.8fr] lg:items-center lg:gap-3 sm:px-5"
                >
                  <span
                    className={`font-semibold ${
                      isChilonzor
                        ? "text-[var(--dd-green)]"
                        : "text-[var(--dd-text)]"
                    }`}
                  >
                    {b.branch}
                  </span>
                  <span className="font-semibold tabular-nums lg:text-right">
                    {fmt(b.students)}
                  </span>
                  <span className="text-[var(--dd-muted)] tabular-nums lg:text-right">
                    {fmt(b.incomeMln)}
                  </span>
                  <span className="text-[var(--dd-red)] tabular-nums lg:text-right">
                    {fmt(b.debtMln, 1)}
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--dd-green)]">
                    {fmt(b.attendance, 1)}%
                  </span>
                  <div className="lg:text-right">
                    {isChilonzor ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBranch(b.branch);
                        }}
                        className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--dd-green)] px-3 text-[11px] font-medium text-[#04140c] transition-transform hover:scale-[1.03] active:scale-[0.98]"
                      >
                        Ko‘rish
                        <ArrowRight className="size-3.5" />
                      </button>
                    ) : (
                      <span className="text-[var(--dd-muted)]">–</span>
                    )}
                  </div>
                </motion.li>
              );
            })}

            {/* Totals row */}
            <li className="grid grid-cols-1 gap-2 bg-[var(--dd-track)]/30 px-4 py-3 text-xs font-semibold lg:grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.8fr_0.8fr] lg:items-center lg:gap-3 sm:px-5">
              <span>Jami</span>
              <span className="tabular-nums lg:text-right">
                {fmt(TOTALS.students)}
              </span>
              <span className="tabular-nums lg:text-right">
                {fmt(TOTALS.incomeMln)}
              </span>
              <span className="tabular-nums text-[var(--dd-red)] lg:text-right">
                {fmt(TOTALS.debtMln, 1)}
              </span>
              <span className="tabular-nums text-[var(--dd-green)]">
                {fmt(TOTALS.attendance, 1)}%
              </span>
              <span />
            </li>
          </ul>
        </motion.section>
      </div>
    </div>
  );
}
