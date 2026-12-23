import { useMemo, useState } from "react";
import {
  Briefcase,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------- Types & mock data ---------------- */
type Staff = {
  id: number;
  name: string;
  role: string;
  branch: string;
  phone: string;
  status: "active" | "vacation";
};

const BRANCHES = [
  "Barcha filiallar",
  "Chilonzor filiali",
  "Yunusobod filiali",
  "Sergeli filiali",
  "Mirzo Ulug‘bek filiali",
  "Bosh ofis",
];

const STAFF: Staff[] = [
  {
    id: 1,
    name: "Sherzod Alimov",
    role: "Filial rahbari",
    branch: "Chilonzor filiali",
    phone: "+998 90 112 45 00",
    status: "active",
  },
  {
    id: 2,
    name: "Javohir Tursunov",
    role: "Filial rahbari",
    branch: "Yunusobod filiali",
    phone: "+998 93 401 77 18",
    status: "active",
  },
  {
    id: 3,
    name: "Mohira Qodirova",
    role: "Qabul va CRM rahbari",
    branch: "Bosh ofis",
    phone: "+998 94 520 31 09",
    status: "active",
  },
  {
    id: 4,
    name: "Dostonbek Karimov",
    role: "Bosh hisobchi",
    branch: "Bosh ofis",
    phone: "+998 97 308 12 64",
    status: "active",
  },
  {
    id: 5,
    name: "Zulfiya Ergasheva",
    role: "Akademik koordinator",
    branch: "Sergeli filiali",
    phone: "+998 91 215 90 44",
    status: "active",
  },
  {
    id: 6,
    name: "Ulug‘bek Normatov",
    role: "Filial rahbari",
    branch: "Mirzo Ulug‘bek filiali",
    phone: "+998 99 640 82 11",
    status: "active",
  },
  {
    id: 7,
    name: "Nodira Ismoilova",
    role: "Mijozlar bilan ishlash menejeri",
    branch: "Chilonzor filiali",
    phone: "+998 90 874 15 33",
    status: "vacation",
  },
  {
    id: 8,
    name: "Oybek Raxmonov",
    role: "HR menejeri",
    branch: "Bosh ofis",
    phone: "+998 93 711 28 50",
    status: "active",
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

function StatusBadge({ status }: { status: Staff["status"] }) {
  return status === "active" ? (
    <span className="inline-flex items-center rounded-full bg-[var(--dd-green-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--dd-green)]">
      Faol
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-[var(--dd-amber-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--dd-amber)]">
      Ta’tilda
    </span>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorStaffPage() {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STAFF.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.phone.replace(/\s/g, "").includes(q.replace(/\s/g, ""));
      const matchB = branch === BRANCHES[0] || s.branch === branch;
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
            <h1 className="text-2xl font-bold sm:text-3xl">Xodimlar</h1>
            <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
              Filiallar rahbarlari, ma’muriy xodimlar, CRM va moliya bo‘limi
              mutaxassislari
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--dd-green-soft)] px-3 text-xs font-medium text-[var(--dd-green)]">
            <Briefcase className="size-4" />
            Jami: 86 nafar xodim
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
                placeholder="Ism yoki lavozim qidirish..."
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
            1–8 / 86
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
          <div className="hidden grid-cols-[1.3fr_1.4fr_1.2fr_1.2fr_0.7fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] lg:grid">
            <span>Xodim</span>
            <span>Lavozim</span>
            <span>Filial</span>
            <span>Telefon</span>
            <span>Holat</span>
          </div>

          {/* Rows */}
          <ul>
            {filtered.map((s, i) => (
              <motion.li
                key={s.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.035 }}
                className="grid grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 lg:grid-cols-[1.3fr_1.4fr_1.2fr_1.2fr_0.7fr] lg:items-center lg:gap-3"
              >
                <span className="font-semibold">{s.name}</span>
                <span className="text-[var(--dd-muted)]">{s.role}</span>
                <span className="text-[var(--dd-muted)]">{s.branch}</span>
                <span className="text-[var(--dd-muted)] tabular-nums">
                  {s.phone}
                </span>
                <StatusBadge status={s.status} />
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
            <span>1–8 / 86</span>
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
                11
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
