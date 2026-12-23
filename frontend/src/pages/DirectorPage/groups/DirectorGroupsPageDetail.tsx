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
  attendance: number; // %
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
        className="flex h-9 items-center gap-2 rounded-lg border border-[var(--dd-border)] bg-[var(--dd-card)] px-3 text-xs transition-colors hover:border-[var(--dd-green)]/50"
      >
        <span className="whitespace-nowrap">{value}</span>
        <ChevronDown className="size-3.5 text-[var(--dd-muted)]" />
      </button>
      {open && (
        <ul className="absolute z-30 mt-1 w-56 overflow-hidden rounded-lg border border-[var(--dd-border)] bg-[var(--dd-card)] py-1 shadow-xl">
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

function attendanceTone(v: number) {
  if (v < 70) return "bg-[var(--dd-red-soft)] text-[var(--dd-red)]";
  if (v < 90) return "bg-[var(--dd-amber-soft)] text-[var(--dd-amber)]";
  return "bg-[var(--dd-green-soft)] text-[var(--dd-green)]";
}

/* ---------------- Page ---------------- */
export default function DirectorGroupsPageDetail() {
  const reduced = useReducedMotion();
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

  // Если выбран конкретный филиал — открываем детальную страницу групп
  if (branch !== BRANCHES[0]) {
    return <DirectorGroupsPage />;
  }

  // Если кликнули по группе — тоже показываем детальную
  if (selectedGroup) {
    return <DirectorGroupsPage />;
  }

  return (
    <div className="min-h-screen bg-[var(--dd-bg)] px-4 py-5 text-[var(--dd-text)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className="flex flex-wrap items-start justify-between gap-3"
        >
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Guruhlar</h1>
            <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
              Eng past davomatdan boshlab tartiblangan faol guruhlar ro‘yxati
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--dd-green-soft)] px-3 text-xs font-medium text-[var(--dd-green)]">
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
          className="mt-5 flex flex-col gap-3 rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)] p-3 lg:flex-row lg:items-center lg:justify-between"
        >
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
          <p className="text-[11px] text-[var(--dd-muted)] lg:text-xs">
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
          className="mt-4 overflow-hidden rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)]"
        >
          {/* Header */}
          <div className="hidden grid-cols-[1.2fr_1.2fr_1.2fr_1.1fr_0.6fr_0.9fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] lg:grid">
            <span>Guruh</span>
            <span>Yo‘nalish</span>
            <span>Filial</span>
            <span>O‘qituvchi</span>
            <span className="text-right">Talabalar</span>
            <span className="text-right">Davomat ↑</span>
          </div>

          {/* Rows */}
          <ul>
            {filtered.map((g, i) => (
              <motion.li
                key={g.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.035 }}
                onClick={() => setSelectedGroup(g.group)}
                className={`grid cursor-pointer grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 lg:grid-cols-[1.2fr_1.2fr_1.2fr_1.1fr_0.6fr_0.9fr] lg:items-center lg:gap-3 ${
                  g.isLow
                    ? "bg-[var(--dd-red-soft)]/25"
                    : "hover:bg-[var(--dd-track)]/40"
                }`}
              >
                <span
                  className={`font-semibold ${
                    g.isLow ? "text-[var(--dd-green)]" : "text-[var(--dd-text)]"
                  }`}
                >
                  {g.group}
                  {g.isLow && <span className="ml-1.5 inline-block">→</span>}
                </span>
                <span className="text-[var(--dd-muted)]">{g.direction}</span>
                <span className="text-[var(--dd-muted)]">{g.branch}</span>
                <span>{g.teacher}</span>
                <span className="font-semibold lg:text-right">
                  {g.students}
                </span>
                <div className="lg:text-right">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${attendanceTone(
                      g.attendance,
                    )}`}
                  >
                    {g.attendance.toFixed(1)}%{g.isLow ? " · Past" : ""}
                  </span>
                </div>
              </motion.li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-10 text-center text-xs text-[var(--dd-muted)]">
                Hech narsa topilmadi
              </li>
            )}
          </ul>

          {/* Footer / pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dd-border)] px-4 py-3 text-[11px] text-[var(--dd-muted)]">
            <span>1–8 / 548</span>
            <div className="flex items-center gap-1">
              <button
                disabled
                className="flex h-7 items-center gap-1 rounded-md border border-[var(--dd-border)] px-2 opacity-40"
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
                      ? "bg-[var(--dd-green)] font-medium text-[#04140c]"
                      : "border border-[var(--dd-border)] hover:bg-[var(--dd-track)]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <span className="px-1">...</span>
              <button className="h-7 rounded-md border border-[var(--dd-border)] px-2 hover:bg-[var(--dd-track)]">
                69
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
