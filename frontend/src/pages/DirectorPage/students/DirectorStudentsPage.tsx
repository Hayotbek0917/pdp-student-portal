import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------- Types & mock data ---------------- */
type Student = {
  id: number;
  name: string;
  phone: string;
  branch: string;
  group: string;
  attendance: number; // %
  payment: { status: "debtor" | "paid"; days?: number };
};

const BRANCHES = [
  "Barcha filiallar",
  "Chilonzor filiali",
  "Yunusobod filiali",
  "Sergeli filiali",
  "Mirzo Ulug‘bek filiali",
  "Yakkasaroy filiali",
];

const PAYMENTS = ["Barcha to‘lov holatlari", "Qarzdorlar", "To‘langanlar"];

const STUDENTS: Student[] = [
  {
    id: 1,
    name: "Aziza Tursunova",
    phone: "+998 94 610 22 47",
    branch: "Chilonzor filiali",
    group: "Frontend F-28",
    attendance: 60.0,
    payment: { status: "debtor", days: 19 },
  },
  {
    id: 2,
    name: "Jasur Abdullayev",
    phone: "+998 90 412 33 19",
    branch: "Chilonzor filiali",
    group: "Frontend F-28",
    attendance: 55.0,
    payment: { status: "debtor", days: 18 },
  },
  {
    id: 3,
    name: "Madina Karimova",
    phone: "+998 93 518 74 02",
    branch: "Yunusobod filiali",
    group: "Backend B-31",
    attendance: 94.5,
    payment: { status: "debtor", days: 16 },
  },
  {
    id: 4,
    name: "Bekzod Rustamov",
    phone: "+998 97 702 19 88",
    branch: "Chilonzor filiali",
    group: "Mobile M-14",
    attendance: 92.0,
    payment: { status: "debtor", days: 12 },
  },
  {
    id: 5,
    name: "Dilnoza Saidova",
    phone: "+998 91 344 80 15",
    branch: "Sergeli filiali",
    group: "UI/UX Design D-09",
    attendance: 95.0,
    payment: { status: "debtor", days: 10 },
  },
  {
    id: 6,
    name: "Sanjarbek Valiyev",
    phone: "+998 93 204 88 12",
    branch: "Chilonzor filiali",
    group: "Frontend F-28",
    attendance: 78.0,
    payment: { status: "paid" },
  },
  {
    id: 7,
    name: "Shohruh Aliyev",
    phone: "+998 90 552 14 77",
    branch: "Mirzo Ulug‘bek filiali",
    group: "Backend B-34",
    attendance: 96.2,
    payment: { status: "paid" },
  },
  {
    id: 8,
    name: "Gulnoza Toshpo‘latova",
    phone: "+998 94 218 09 34",
    branch: "Yakkasaroy filiali",
    group: "Data & AI A-07",
    attendance: 93.8,
    payment: { status: "paid" },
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
  if (v < 70) return "text-[var(--dd-red)]";
  if (v < 85) return "text-[var(--dd-amber)]";
  return "text-[var(--dd-green)]";
}

/* ---------------- Page ---------------- */
export default function DirectorStudentsPage() {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [payment, setPayment] = useState(PAYMENTS[0]);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STUDENTS.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.group.toLowerCase().includes(q) ||
        s.phone.replace(/\s/g, "").includes(q.replace(/\s/g, ""));
      const matchB = branch === BRANCHES[0] || s.branch === branch;
      const matchP =
        payment === PAYMENTS[0] ||
        (payment === "Qarzdorlar" && s.payment.status === "debtor") ||
        (payment === "To‘langanlar" && s.payment.status === "paid");
      return matchQ && matchB && matchP;
    });
  }, [query, branch, payment]);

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
            <h1 className="text-2xl font-bold sm:text-3xl">Talabalar</h1>
            <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
              Barcha filiallar bo‘yicha faol talabalar ro‘yxati, davomati va
              to‘lov holati
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--dd-green-soft)] px-3 text-xs font-medium text-[var(--dd-green)]">
            <Users className="size-4" />
            Jami: 12,840 nafar talaba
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
                placeholder="Ism, telefon yoki guruh qidirish..."
                className="h-9 w-full rounded-lg border border-[var(--dd-border)] bg-transparent pl-8 pr-3 text-xs placeholder:text-[var(--dd-muted)] focus:border-[var(--dd-green)]/60 focus:outline-none sm:w-64"
              />
            </div>
            <SelectPill
              value={branch}
              options={BRANCHES}
              onChange={setBranch}
            />
            <SelectPill
              value={payment}
              options={PAYMENTS}
              onChange={setPayment}
            />
          </div>
          <p className="text-[11px] text-[var(--dd-muted)] lg:text-xs">
            1–8 / 12,840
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
          {/* Desktop header */}
          <div className="hidden grid-cols-[1.4fr_1.2fr_1.2fr_1.2fr_0.8fr_1fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] lg:grid">
            <span>Talaba</span>
            <span>Telefon</span>
            <span>Filial</span>
            <span>Guruh</span>
            <span>Davomat</span>
            <span>To‘lov holati</span>
          </div>

          {/* Rows */}
          <ul>
            {filtered.map((s, i) => (
              <motion.li
                key={s.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.035 }}
                className="grid grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 lg:grid-cols-[1.4fr_1.2fr_1.2fr_1.2fr_0.8fr_1fr] lg:items-center lg:gap-3"
              >
                <span className="font-semibold">{s.name}</span>
                <span className="text-[var(--dd-muted)]">{s.phone}</span>
                <span className="text-[var(--dd-muted)]">{s.branch}</span>
                <span>
                  <span className="underline decoration-[var(--dd-border)] underline-offset-4">
                    {s.group}
                  </span>
                </span>
                <span
                  className={`font-semibold tabular-nums ${attendanceColor(s.attendance)}`}
                >
                  {s.attendance.toFixed(1)}%
                </span>
                <div>
                  {s.payment.status === "paid" ? (
                    <span className="inline-flex items-center rounded-full bg-[var(--dd-green-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--dd-green)]">
                      To‘langan
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        (s.payment.days ?? 0) >= 15
                          ? "bg-[var(--dd-red-soft)] text-[var(--dd-red)]"
                          : "bg-[var(--dd-amber-soft)] text-[var(--dd-amber)]"
                      }`}
                    >
                      Qarzdor ({s.payment.days} kun)
                    </span>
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

          {/* Footer / pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dd-border)] px-4 py-3 text-[11px] text-[var(--dd-muted)]">
            <span>1–8 / 12,840</span>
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
                1,605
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
