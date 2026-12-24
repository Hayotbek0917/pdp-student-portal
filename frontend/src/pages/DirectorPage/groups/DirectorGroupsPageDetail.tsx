// src/pages/director/DirectorGroupsPageDetail.tsx
import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Search,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import DirectorGroupsPage from "./DirectorGroupsPage";

/* ---------------- Types & mock data ---------------- */
type GroupRow = {
  id: number;
  group: string;
  direction: string;
  branch: string;
  teacher: string;
  students: number;
  attendance: number;
  isLow?: boolean;
};

const BRANCHES = [
  "Barcha filiallar",
  "Chilonzor filiali",
  "Yunusobod filiali",
  "Sergeli filiali",
  "Mirzo Ulug‘bek filiali",
];

const DIRECTIONS = [
  "Barcha yo‘nalishlar",
  "Frontend Development",
  "Backend Development",
  "Mobile Development",
  "Data & AI",
  "Design (UI/UX)",
];

const GROUPS: GroupRow[] = [
  {
    id: 1,
    group: "Frontend F-28",
    direction: "Frontend Development",
    branch: "Chilonzor filiali",
    teacher: "Dilshod Orifov",
    students: 24,
    attendance: 64.5,
    isLow: true,
  },
  {
    id: 2,
    group: "Python P-19",
    direction: "Data & AI",
    branch: "Sergeli filiali",
    teacher: "Anvar Sodiqov",
    students: 21,
    attendance: 84.2,
  },
  {
    id: 3,
    group: "Mobile M-14",
    direction: "Mobile Development",
    branch: "Chilonzor filiali",
    teacher: "Farrux Qodirov",
    students: 22,
    attendance: 92.0,
  },
  {
    id: 4,
    group: "Backend B-31",
    direction: "Backend Development",
    branch: "Yunusobod filiali",
    teacher: "Sardorbek Mirzayev",
    students: 26,
    attendance: 93.4,
  },
  {
    id: 5,
    group: "UI/UX Design D-09",
    direction: "Design (UI/UX)",
    branch: "Sergeli filiali",
    teacher: "Kamola Nazarova",
    students: 18,
    attendance: 94.1,
  },
  {
    id: 6,
    group: "UI/UX Design D-11",
    direction: "Design (UI/UX)",
    branch: "Chilonzor filiali",
    teacher: "Kamola Nazarova",
    students: 19,
    attendance: 94.8,
  },
  {
    id: 7,
    group: "Backend B-34",
    direction: "Backend Development",
    branch: "Chilonzor filiali",
    teacher: "Boburmirzo Rahimov",
    students: 28,
    attendance: 95.2,
  },
  {
    id: 8,
    group: "Frontend F-32",
    direction: "Frontend Development",
    branch: "Mirzo Ulug‘bek filiali",
    teacher: "Jamshid Qosimov",
    students: 25,
    attendance: 96.0,
  },
];

/* ---------------- UI bits ---------------- */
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
        className="flex h-9 items-center gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 text-xs text-[var(--foreground)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] transition-[border-color,box-shadow] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]"
      >
        <span className="whitespace-nowrap">{value}</span>
        <ChevronDown className="size-3.5 text-[var(--muted-foreground)]" />
      </button>
      {open && (
        <ul className="absolute z-30 mt-1 w-56 overflow-hidden rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] py-1 shadow-[var(--pdp-card-hover-sh)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]">
          {options.map((opt) => (
            <li key={opt}>
              <button
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--pdp-stat-divider)] ${
                  opt === value
                    ? "font-semibold text-[var(--pdp-stat-success)]"
                    : "text-[var(--foreground)]"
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

function attendanceTone(v: number) {
  if (v < 70)
    return "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] text-[var(--destructive)]";
  if (v < 90)
    return "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-[var(--warning)]";
  return "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-success)]";
}

/* ---------------- Page ---------------- */
export default function DirectorGroupsPageDetail() {
  const reduced = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [direction, setDirection] = useState(DIRECTIONS[0]);
  const [page, setPage] = useState(1);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GROUPS.filter((g) => {
      const matchQ =
        !q ||
        g.group.toLowerCase().includes(q) ||
        g.teacher.toLowerCase().includes(q) ||
        g.direction.toLowerCase().includes(q);
      const matchB = branch === BRANCHES[0] || g.branch === branch;
      const matchD = direction === DIRECTIONS[0] || g.direction === direction;
      return matchQ && matchB && matchD;
    });
  }, [query, branch, direction]);

  if (branch !== BRANCHES[0]) return <DirectorGroupsPage />;
  if (selectedGroup) return <DirectorGroupsPage />;

  return (
    <div className="pdp-app-bg min-h-screen px-4 py-5 tabular-nums text-[var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className="flex flex-wrap items-start justify-between gap-3"
        >
          <div>
            <h1 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-3xl">
              Guruhlar
            </h1>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
              Eng past davomatdan boshlab tartiblangan faol guruhlar ro‘yxati
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--pdp-stat-accent-soft)] px-3 text-xs font-semibold text-[var(--pdp-stat-success)]">
            <Layers className="size-4" />
            Jami: 548 ta guruh
          </span>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 240,
            damping: 24,
            delay: 0.05,
          }}
          className="relative mt-5 flex flex-col gap-3 overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-3 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)] lg:flex-row lg:items-center lg:justify-between"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
          />

          <div className="relative z-20 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Guruh yoki o‘qituvchi qidirish..."
                className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent pl-8 pr-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--pdp-card-hover-br)] focus:outline-none sm:w-64"
              />
            </div>
            <SelectPill
              value={branch}
              options={BRANCHES}
              onChange={setBranch}
            />
            <SelectPill
              value={direction}
              options={DIRECTIONS}
              onChange={setDirection}
            />
          </div>
          <p className="relative z-20 text-[11px] text-[var(--muted-foreground)] lg:text-xs">
            1–8 / 548 · Davomat ↑
          </p>
        </motion.div>

        {/* Table */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 24,
            delay: 0.1,
          }}
          className="relative mt-4 overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
          />

          {/* Header */}
          <div className="relative z-20 hidden grid-cols-[1.2fr_1.2fr_1.2fr_1.1fr_0.6fr_0.9fr] items-center gap-3 border-b border-[var(--pdp-card-border)] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)] lg:grid">
            <span>Guruh</span>
            <span>Yo‘nalish</span>
            <span>Filial</span>
            <span>O‘qituvchi</span>
            <span className="text-right">Talabalar</span>
            <span className="text-right">Davomat ↑</span>
          </div>

          {/* Rows */}
          <ul className="relative z-20">
            {filtered.map((g, i) => (
              <motion.li
                key={g.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.035 }}
                onClick={() => setSelectedGroup(g.group)}
                className={`grid cursor-pointer grid-cols-1 gap-2 border-b border-[var(--pdp-card-border)] px-4 py-3 text-xs last:border-b-0 transition-colors duration-200 lg:grid-cols-[1.2fr_1.2fr_1.2fr_1.1fr_0.6fr_0.9fr] lg:items-center lg:gap-3 ${
                  g.isLow
                    ? "bg-[color-mix(in_srgb,var(--destructive)_8%,transparent)]"
                    : "hover:bg-[var(--pdp-stat-accent-soft)]"
                }`}
              >
                <span
                  className={`font-semibold ${
                    g.isLow
                      ? "text-[var(--pdp-stat-success)]"
                      : "text-[var(--foreground)]"
                  }`}
                >
                  {g.group}
                  {g.isLow && <span className="ml-1.5 inline-block">→</span>}
                </span>
                <span className="text-[var(--muted-foreground)]">
                  {g.direction}
                </span>
                <span className="text-[var(--muted-foreground)]">
                  {g.branch}
                </span>
                <span className="text-[var(--foreground)]">{g.teacher}</span>
                <span className="font-semibold tabular-nums text-[var(--foreground)] lg:text-right">
                  {g.students}
                </span>
                <div className="lg:text-right">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${attendanceTone(
                      g.attendance,
                    )}`}
                  >
                    {g.attendance.toFixed(1)}%{g.isLow ? " · Past" : ""}
                  </span>
                </div>
              </motion.li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-10 text-center text-xs text-[var(--muted-foreground)]">
                Hech narsa topilmadi
              </li>
            )}
          </ul>

          {/* Footer / pagination */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--pdp-card-border)] px-4 py-3 text-[11px] text-[var(--muted-foreground)]">
            <span>1–8 / 548</span>
            <div className="flex items-center gap-1">
              <button
                disabled
                className="flex h-7 items-center gap-1 rounded-lg border border-[var(--pdp-card-border)] px-2 opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                Oldingi
              </button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`size-7 rounded-lg text-[11px] transition-colors ${
                    page === p
                      ? "bg-[var(--primary)] font-semibold text-[var(--primary-foreground)]"
                      : "border border-[var(--pdp-card-border)] hover:bg-[var(--pdp-stat-divider)]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <span className="px-1">...</span>
              <button className="h-7 rounded-lg border border-[var(--pdp-card-border)] px-2 transition-colors hover:bg-[var(--pdp-stat-divider)]">
                69
              </button>
              <button className="flex h-7 items-center gap-1 rounded-lg border border-[var(--pdp-card-border)] px-2 transition-colors hover:bg-[var(--pdp-stat-divider)]">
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
