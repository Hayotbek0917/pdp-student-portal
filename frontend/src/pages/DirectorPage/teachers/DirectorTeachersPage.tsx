import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Search,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------- Types & mock data ---------------- */
type Teacher = {
  id: number;
  name: string;
  role: string;
  direction: string;
  branch: string;
  groups: number;
  attendance: number; // %
};

const BRANCHES = [
  "Barcha filiallar",
  "Chilonzor filiali",
  "Yunusobod filiali",
  "Sergeli filiali",
  "Mirzo Ulug‘bek filiali",
  "Yakkasaroy filiali",
];

const TEACHERS: Teacher[] = [
  {
    id: 1,
    name: "Boburmirzo Rahimov",
    role: "Senior Backend Mentor",
    direction: "Backend Development",
    branch: "Chilonzor filiali",
    groups: 5,
    attendance: 95.2,
  },
  {
    id: 2,
    name: "Kamola Nazarova",
    role: "Lead UI/UX Mentor",
    direction: "Design (UI/UX)",
    branch: "Chilonzor filiali",
    groups: 4,
    attendance: 94.8,
  },
  {
    id: 3,
    name: "Dilshod Orifov",
    role: "Senior Frontend Mentor",
    direction: "Frontend Development",
    branch: "Chilonzor filiali",
    groups: 4,
    attendance: 84.6,
  },
  {
    id: 4,
    name: "Farrux Qodirov",
    role: "Senior Flutter Mentor",
    direction: "Mobile Development",
    branch: "Chilonzor filiali",
    groups: 3,
    attendance: 92.0,
  },
  {
    id: 5,
    name: "Sardorbek Mirzayev",
    role: "Senior Java Mentor",
    direction: "Backend Development",
    branch: "Yunusobod filiali",
    groups: 5,
    attendance: 93.4,
  },
  {
    id: 6,
    name: "Jamshid Qosimov",
    role: "Middle Frontend Mentor",
    direction: "Frontend Development",
    branch: "Mirzo Ulug‘bek filiali",
    groups: 4,
    attendance: 96.0,
  },
  {
    id: 7,
    name: "Anvar Sodiqov",
    role: "Data Science Mentor",
    direction: "Data & AI",
    branch: "Sergeli filiali",
    groups: 3,
    attendance: 88.5,
  },
  {
    id: 8,
    name: "Nargiza Usmonova",
    role: "Senior Python Mentor",
    direction: "Data & AI",
    branch: "Yakkasaroy filiali",
    groups: 4,
    attendance: 94.0,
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

function attendanceColor(v: number) {
  return v < 90 ? "text-[var(--dd-amber)]" : "text-[var(--dd-green)]";
}

/* ---------------- Page ---------------- */
export default function DirectorTeachersPage() {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEACHERS.filter((t) => {
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.direction.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q);
      const matchB = branch === BRANCHES[0] || t.branch === branch;
      return matchQ && matchB;
    });
  }, [query, branch]);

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
            <h1 className="text-2xl font-bold sm:text-3xl">O‘qituvchilar</h1>
            <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
              Barcha filiallardagi mentorlar, ularning guruhlari va davomati
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--dd-green-soft)] px-3 text-xs font-medium text-[var(--dd-green)]">
            <GraduationCap className="size-4" />
            Jami: 127 nafar o‘qituvchi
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
                placeholder="O‘qituvchi yoki yo‘nalish qidirish..."
                className="h-9 w-full rounded-lg border border-[var(--dd-border)] bg-transparent pl-8 pr-3 text-xs placeholder:text-[var(--dd-muted)] focus:border-[var(--dd-green)]/60 focus:outline-none sm:w-64"
              />
            </div>
            <SelectPill
              value={branch}
              options={BRANCHES}
              onChange={setBranch}
            />
          </div>
          <p className="text-[11px] text-[var(--dd-muted)] lg:text-xs">
            1–8 / 127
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
          <div className="hidden grid-cols-[1.6fr_1.2fr_1.2fr_0.7fr_0.8fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] lg:grid">
            <span>O‘qituvchi</span>
            <span>Yo‘nalish</span>
            <span>Filial</span>
            <span className="text-right">Guruhlar</span>
            <span className="text-right">Davomat</span>
          </div>

          {/* Rows */}
          <ul>
            {filtered.map((t, i) => (
              <motion.li
                key={t.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.035 }}
                className="grid grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 lg:grid-cols-[1.6fr_1.2fr_1.2fr_0.7fr_0.8fr] lg:items-center lg:gap-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{t.name}</p>
                  <p className="text-[11px] text-[var(--dd-muted)]">{t.role}</p>
                </div>
                <span className="text-[var(--dd-muted)]">{t.direction}</span>
                <span className="text-[var(--dd-muted)]">{t.branch}</span>
                <span className="font-semibold lg:text-right">{t.groups}</span>
                <span
                  className={`font-semibold tabular-nums lg:text-right ${attendanceColor(
                    t.attendance,
                  )}`}
                >
                  {t.attendance.toFixed(1)}%
                </span>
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
            <span>1–8 / 127</span>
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
                16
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
