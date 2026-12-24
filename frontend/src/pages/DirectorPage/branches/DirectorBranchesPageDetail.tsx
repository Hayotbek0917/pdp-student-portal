// src/pages/director/DirectorBranchesPageDetail.tsx
import { useState } from "react";
import {
  ArrowRight,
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
  attendance: number;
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

const CARD =
  "relative overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]";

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
  const reduced = useReducedMotion() ?? false;
  const iconBg = {
    violet: "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]",
    green: "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-success)]",
    red: "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] text-[var(--destructive)]",
    blue: "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]",
  }[tone];

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      whileHover={reduced ? undefined : { y: -2 }}
      className={`${CARD} flex items-center gap-3 px-4 py-3`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
      />
      <div
        className={`relative z-20 grid size-10 shrink-0 place-items-center rounded-2xl ${iconBg}`}
      >
        {icon}
      </div>
      <div className="relative z-20 min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
          {label}
        </p>
        <p
          className={`mt-0.5 truncate text-lg font-bold tabular-nums tracking-[-0.02em] sm:text-xl ${
            valueClass ?? "text-[var(--pdp-stat-fg)]"
          }`}
        >
          {value}
        </p>
      </div>
    </motion.section>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorBranchesPageDetail() {
  const reduced = useReducedMotion() ?? false;
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);

  if (selectedBranch) {
    return <DirectorBranchesPage />;
  }

  return (
    <div className="pdp-app-bg min-h-screen px-4 py-5 tabular-nums text-[var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
        >
          <h1 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-3xl">
            Filiallar
          </h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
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
            valueClass="text-[var(--destructive)]"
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
          className={`${CARD} mt-4 overflow-hidden`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
          />

          {/* Head */}
          <div className="relative z-20 border-b border-[var(--pdp-card-border)] px-4 py-3 sm:px-5">
            <h2 className="font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
              Filiallar ko‘rsatkichlari
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              Chilonzor filialini tanlab, guruhlar va reja bajarilishini
              batafsil ko‘ring
            </p>
          </div>

          {/* Desktop header */}
          <div className="relative z-20 hidden grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.8fr_0.8fr] items-center gap-3 border-b border-[var(--pdp-card-border)] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)] lg:grid sm:px-5">
            <span>Filial</span>
            <span className="text-right">Talabalar</span>
            <span className="text-right">Tushum (mln)</span>
            <span className="text-right">Qarz (mln)</span>
            <span>Davomat</span>
            <span className="text-right">Tafsilot</span>
          </div>

          {/* Rows */}
          <ul className="relative z-20">
            {BRANCHES.map((b, i) => {
              const isChilonzor = b.branch === "Chilonzor";
              return (
                <motion.li
                  key={b.id}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.035 }}
                  onClick={() => setSelectedBranch(b.branch)}
                  className="grid cursor-pointer grid-cols-1 gap-2 border-b border-[var(--pdp-card-border)] px-4 py-3 text-xs last:border-b-0 transition-colors duration-200 hover:bg-[var(--pdp-stat-accent-soft)] lg:grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.8fr_0.8fr] lg:items-center lg:gap-3 sm:px-5"
                >
                  <span
                    className={`font-semibold ${
                      isChilonzor
                        ? "text-[var(--pdp-stat-success)]"
                        : "text-[var(--foreground)]"
                    }`}
                  >
                    {b.branch}
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--foreground)] lg:text-right">
                    {fmt(b.students)}
                  </span>
                  <span className="tabular-nums text-[var(--muted-foreground)] lg:text-right">
                    {fmt(b.incomeMln)}
                  </span>
                  <span className="tabular-nums text-[var(--destructive)] lg:text-right">
                    {fmt(b.debtMln, 1)}
                  </span>
                  <span className="font-semibold tabular-nums text-[var(--pdp-stat-success)]">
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
                        className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--primary)] px-3 text-[11px] font-semibold text-[var(--primary-foreground)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
                      >
                        Ko‘rish
                        <ArrowRight className="size-3.5" />
                      </button>
                    ) : (
                      <span className="text-[var(--muted-foreground)]">–</span>
                    )}
                  </div>
                </motion.li>
              );
            })}

            {/* Totals row */}
            <li className="grid grid-cols-1 gap-2 bg-[var(--pdp-stat-divider)]/30 px-4 py-3 text-xs font-semibold lg:grid-cols-[1.3fr_0.9fr_1fr_0.9fr_0.8fr_0.8fr] lg:items-center lg:gap-3 sm:px-5">
              <span className="text-[var(--foreground)]">Jami</span>
              <span className="tabular-nums text-[var(--foreground)] lg:text-right">
                {fmt(TOTALS.students)}
              </span>
              <span className="tabular-nums text-[var(--foreground)] lg:text-right">
                {fmt(TOTALS.incomeMln)}
              </span>
              <span className="tabular-nums text-[var(--destructive)] lg:text-right">
                {fmt(TOTALS.debtMln, 1)}
              </span>
              <span className="tabular-nums text-[var(--pdp-stat-success)]">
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
