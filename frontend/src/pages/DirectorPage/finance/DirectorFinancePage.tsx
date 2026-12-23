import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  MessageSquareWarning,
  Search,
  Send,
  Users,
  Wallet,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------- Types & mock data ---------------- */
type Debtor = {
  id: number;
  name: string;
  phone: string;
  branch: string;
  group: string;
  amount: number;
  overdueDays: number;
};

const BRANCHES = [
  "Barcha filiallar",
  "Chilonzor filiali",
  "Yunusobod filiali",
  "Sergeli filiali",
  "Mirzo Ulug‘bek filiali",
];

const GROUP_FILTERS = ["Barcha muddatlar", "1–7 kun", "8–14 kun", "15+ kun"];

const DEBTORS: Debtor[] = [
  {
    id: 1,
    name: "Aziza Tursunova",
    phone: "+998 94 610 22 47",
    branch: "Chilonzor filiali",
    group: "Frontend F-28",
    amount: 3_600_000,
    overdueDays: 19,
  },
  {
    id: 2,
    name: "Jasur Abdullayev",
    phone: "+998 90 412 33 19",
    branch: "Chilonzor filiali",
    group: "Frontend F-28",
    amount: 3_200_000,
    overdueDays: 18,
  },
  {
    id: 3,
    name: "Madina Karimova",
    phone: "+998 93 518 74 02",
    branch: "Yunusobod filiali",
    group: "Backend B-31",
    amount: 2_850_000,
    overdueDays: 16,
  },
  {
    id: 4,
    name: "Bekzod Rustamov",
    phone: "+998 97 702 19 88",
    branch: "Chilonzor filiali",
    group: "Mobile M-14",
    amount: 2_400_000,
    overdueDays: 12,
  },
  {
    id: 5,
    name: "Dilnoza Saidova",
    phone: "+998 91 344 80 15",
    branch: "Sergeli filiali",
    group: "UI/UX Design D-09",
    amount: 2_100_000,
    overdueDays: 10,
  },
  {
    id: 6,
    name: "Otabek Xolmatov",
    phone: "+998 99 881 45 60",
    branch: "Mirzo Ulug‘bek filiali",
    group: "Data & AI A-07",
    amount: 1_950_000,
    overdueDays: 8,
  },
];

/* ---------------- Helpers ---------------- */
const fmtSum = (v: number) =>
  new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 0 }).format(v) +
  " so‘m";

const fmtNum = (v: number) => new Intl.NumberFormat("uz-UZ").format(v);

/* ---------------- Small UI ---------------- */
function SelectPill({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-2 rounded-lg border border-[var(--dd-border)] bg-[var(--dd-card)] px-3 text-xs text-[var(--dd-text)] transition-colors hover:border-[var(--dd-green)]/50"
      >
        <span className="whitespace-nowrap">{value}</span>
        <ChevronDown className="size-3.5 text-[var(--dd-muted)]" />
      </button>
      {open && (
        <ul className="absolute z-30 mt-1 w-48 overflow-hidden rounded-lg border border-[var(--dd-border)] bg-[var(--dd-card)] py-1 shadow-xl">
          {options.map((opt) => (
            <li key={opt}>
              <button
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--dd-track)] ${
                  opt === value
                    ? "text-[var(--dd-green)]"
                    : "text-[var(--dd-text)]"
                }`}
              >
                {opt}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
  delay,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "red" | "amber" | "blue";
  delay: number;
}) {
  const reduced = useReducedMotion();
  const toneBg = {
    red: "bg-[var(--dd-red-soft)] text-[var(--dd-red)]",
    amber: "bg-[var(--dd-amber-soft)] text-[var(--dd-amber)]",
    blue: "bg-[#0e2a33] text-[#38bdf8]",
  }[tone];

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      whileHover={reduced ? undefined : { y: -2 }}
      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--dd-border)] bg-[var(--dd-card)] px-4 py-3"
    >
      <div className="min-w-0">
        <p className="text-[11px] text-[var(--dd-muted)]">{label}</p>
        <p className="mt-1 truncate text-lg font-bold text-[var(--dd-text)] sm:text-xl">
          {value}
        </p>
      </div>
      <div
        className={`grid size-10 shrink-0 place-items-center rounded-lg ${toneBg}`}
      >
        {icon}
      </div>
    </motion.section>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorFinancePage() {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [period, setPeriod] = useState(GROUP_FILTERS[0]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return DEBTORS.filter((d) => {
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.group.toLowerCase().includes(q) ||
        d.phone.replace(/\s/g, "").includes(q.replace(/\s/g, ""));
      const matchB = branch === BRANCHES[0] || d.branch === branch;
      const matchP =
        period === GROUP_FILTERS[0] ||
        (period === "1–7 kun" && d.overdueDays <= 7) ||
        (period === "8–14 kun" && d.overdueDays >= 8 && d.overdueDays <= 14) ||
        (period === "15+ kun" && d.overdueDays >= 15);
      return matchQ && matchB && matchP;
    });
  }, [query, branch, period]);

  const totalDebt = 184_500_000;
  const debtorCount = 42;
  const avgOverdue = 11.4;

  const allChecked =
    filtered.length > 0 && filtered.every((d) => selected.has(d.id));

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) filtered.forEach((d) => next.delete(d.id));
      else filtered.forEach((d) => next.add(d.id));
      return next;
    });
  };

  const toggleOne = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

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
              <span className="text-[var(--dd-text)]">Qarzdorlik</span>
            </nav>
          </div>
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg bg-[var(--dd-green-soft)] px-3 text-xs font-medium text-[var(--dd-green)] transition-colors hover:bg-[var(--dd-green)] hover:text-[#04140c]"
          >
            <Send className="size-3.5" />
            Tanlanganlarga eslatma ({selected.size})
          </button>
        </div>

        {/* Title */}
        <div className="mt-5">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Muddati o‘tgan to‘lovlar
          </h1>
          <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
            Barcha filiallar bo‘yicha to‘lov muddati o‘tgan talabalar ro‘yxati
            va SMS/Telegram eslatmalar
          </p>
        </div>

        {/* Stats */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Jami qarzdorlik"
            value={fmtSum(totalDebt)}
            icon={<Wallet className="size-5" />}
            tone="red"
            delay={0.02}
          />
          <StatCard
            label="Qarzdor talabalar"
            value={`${debtorCount} nafar`}
            icon={<Users className="size-5" />}
            tone="amber"
            delay={0.08}
          />
          <StatCard
            label="O‘rtacha kechikish"
            value={`${avgOverdue} kun`}
            icon={<Clock className="size-5" />}
            tone="blue"
            delay={0.14}
          />
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[var(--dd-border)] bg-[var(--dd-card)] p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--dd-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Talaba yoki guruh qidirish..."
                className="h-9 w-full rounded-lg border border-[var(--dd-border)] bg-transparent pl-8 pr-3 text-xs text-[var(--dd-text)] placeholder:text-[var(--dd-muted)] focus:border-[var(--dd-green)]/60 focus:outline-none sm:w-64"
              />
            </div>
            <SelectPill
              value={branch}
              options={BRANCHES}
              onChange={setBranch}
            />
            <SelectPill
              value={period}
              options={GROUP_FILTERS}
              onChange={setPeriod}
            />
          </div>
          <p className="text-[11px] text-[var(--dd-muted)] lg:text-xs">
            1–6 / 42 · Kechikkan kun bo‘yicha
          </p>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-hidden rounded-xl border border-[var(--dd-border)] bg-[var(--dd-card)]">
          {/* Header — hidden on mobile */}
          <div className="hidden grid-cols-[2rem_1.4fr_1fr_1fr_1.2fr_1fr_9rem] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] lg:grid">
            <input
              type="checkbox"
              checked={allChecked}
              onChange={toggleAll}
              className="size-4 accent-[var(--dd-green)]"
            />
            <span>Talaba</span>
            <span>Filial</span>
            <span>Guruh</span>
            <span>Qarzdorlik summasi</span>
            <span className="flex items-center gap-1">
              Kechikkan kun
              <ChevronDown className="size-3" />
            </span>
            <span className="text-right">Amal</span>
          </div>

          {/* Rows */}
          <ul>
            {filtered.map((d, i) => {
              const checked = selected.has(d.id);
              const isHigh = d.overdueDays >= 15;
              return (
                <motion.li
                  key={d.id}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                  className="grid grid-cols-1 gap-3 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 lg:grid-cols-[2rem_1.4fr_1fr_1fr_1.2fr_1fr_9rem] lg:items-center"
                >
                  {/* checkbox + name */}
                  <div className="flex items-start gap-3 lg:items-center">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOne(d.id)}
                      className="mt-1 size-4 accent-[var(--dd-green)] lg:mt-0"
                    />
                    <div className="min-w-0 lg:hidden">
                      <p className="font-semibold">{d.name}</p>
                      <p className="text-[11px] text-[var(--dd-muted)]">
                        {d.phone}
                      </p>
                    </div>
                  </div>

                  {/* name desktop */}
                  <div className="hidden min-w-0 lg:block">
                    <p className="truncate font-semibold">{d.name}</p>
                    <p className="text-[11px] text-[var(--dd-muted)]">
                      {d.phone}
                    </p>
                  </div>

                  {/* branch */}
                  <span className="text-[var(--dd-muted)] lg:block">
                    {d.branch}
                  </span>

                  {/* group */}
                  <span className="underline decoration-[var(--dd-border)] underline-offset-4">
                    {d.group}
                  </span>

                  {/* amount */}
                  <span className="font-semibold text-[var(--dd-text)] lg:text-right">
                    {fmtSum(d.amount)}
                  </span>

                  {/* overdue badge */}
                  <span className="lg:justify-self-start">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        isHigh
                          ? "bg-[var(--dd-red-soft)] text-[var(--dd-red)]"
                          : "bg-[var(--dd-amber-soft)] text-[var(--dd-amber)]"
                      }`}
                    >
                      {d.overdueDays} kun
                    </span>
                  </span>

                  {/* action */}
                  <button
                    type="button"
                    className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[var(--dd-green)] px-3 text-[11px] font-medium text-[#04140c] transition-transform hover:scale-[1.03] active:scale-[0.98] lg:justify-self-end"
                  >
                    <Send className="size-3.5" />
                    Eslatma yuborish
                  </button>
                </motion.li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-4 py-10 text-center text-xs text-[var(--dd-muted)]">
                Hech narsa topilmadi
              </li>
            )}
          </ul>

          {/* Footer / pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dd-border)] px-4 py-3 text-[11px] text-[var(--dd-muted)]">
            <span>1–6 / 42</span>
            <div className="flex items-center gap-1">
              <button
                className="flex h-7 items-center gap-1 rounded-md border border-[var(--dd-border)] px-2 disabled:opacity-40"
                disabled
              >
                <ChevronLeft className="size-3.5" />
                Oldingi
              </button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`size-7 rounded-md text-[11px] ${
                    page === p
                      ? "bg-[var(--dd-green)] text-[#04140c]"
                      : "border border-[var(--dd-border)] hover:bg-[var(--dd-track)]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <span className="px-1">...</span>
              <button className="size-7 rounded-md border border-[var(--dd-border)] hover:bg-[var(--dd-track)]">
                7
              </button>
              <button className="flex h-7 items-center gap-1 rounded-md border border-[var(--dd-border)] px-2 hover:bg-[var(--dd-track)]">
                Keyingi
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
