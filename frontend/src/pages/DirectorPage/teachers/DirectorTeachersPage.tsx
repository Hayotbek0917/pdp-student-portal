// src/pages/director/DirectorTeachersPage.tsx
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Search,
  Users,
} from "lucide-react";

/* ---------------- Types & mock data ---------------- */
type Teacher = {
  id: number;
  name: string;
  role: string;
  direction: string;
  branch: string;
  groups: number;
  attendance: number;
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

/* ---------------- константы (цвета не трогаю) ---------------- */
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dd-green)]/50";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
};

/* ---------------- NumberFlow ---------------- */
function Num({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

/* ---------------- Popover + Option ---------------- */
function Popover({
  text,
  label,
  className,
  panelClass,
  children,
}: {
  text: string;
  label: string;
  className: string;
  panelClass: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        onClick={() => setOpen((v) => !v)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        className={`${FOCUS} inline-flex h-9 w-full items-center justify-between gap-2 rounded-[12px] border border-[var(--dd-border)] bg-[var(--dd-card)] px-3 text-[12px] font-semibold text-[var(--dd-text)] ring-1 ring-inset ring-white/10 hover:border-[var(--dd-green)]/50 dark:ring-white/[0.06]`}
      >
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="truncate"
        >
          {text}
        </motion.span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring}>
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -8,
              scale: 0.96,
              transition: { duration: 0.14 },
            }}
            transition={spring}
            className={`absolute z-30 mt-1.5 origin-top rounded-[12px] border border-[var(--dd-border)] bg-[var(--dd-card)] p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)] ${panelClass}`}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Option({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      role="option"
      aria-selected={selected}
      onClick={onClick}
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.95 }}
      className={`flex w-full items-center justify-between gap-1 rounded-[8px] px-2 py-1.5 text-left text-[12px] font-medium transition-colors ${
        selected
          ? "bg-[var(--dd-green-soft)] text-[var(--dd-green)]"
          : "text-[var(--dd-text)] hover:bg-[var(--dd-track)]"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
    </motion.button>
  );
}

/* ---------------- StatBox ---------------- */
function StatBox({
  label,
  value,
  color,
  Icon,
  suffix,
}: {
  label: string;
  value: number;
  color: string;
  Icon: typeof Users;
  suffix?: string;
}) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const glow = useMotionTemplate`radial-gradient(180px circle at ${x}px ${y}px, color-mix(in srgb, ${color} 14%, transparent), transparent 75%)`;
  const move = (e: ReactMouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -4 }}
      onMouseMove={move}
      className="group relative overflow-hidden rounded-[18px] border border-[var(--dd-border)] bg-[var(--dd-card)] p-4 shadow-[var(--dd-shadow)]"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative flex items-center gap-3.5">
        <motion.span
          className="grid size-11 shrink-0 place-items-center rounded-[12px] border border-[var(--dd-border)]"
          style={{ color }}
          initial={{ rotate: -90, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ ...spring, delay: 0.25 }}
          aria-hidden="true"
        >
          <Icon className="size-5" />
        </motion.span>
        <div>
          <p className="text-[11px] font-medium text-[var(--dd-muted)]">
            {label}
          </p>
          <p
            className="mt-0.5 text-[24px] font-bold leading-none tabular-nums"
            style={{ color }}
          >
            <Num value={value} suffix={suffix} />
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------- Ring ---------------- */
function Ring({
  value,
  label,
  reduce,
  size = 68,
}: {
  value: number;
  label: string;
  reduce: boolean;
  size?: number;
}) {
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <svg
        viewBox="0 0 68 68"
        className="absolute inset-0 -rotate-90 overflow-visible"
        aria-hidden="true"
      >
        <circle
          cx="34"
          cy="34"
          r="29"
          fill="none"
          strokeWidth="6"
          stroke="var(--dd-track)"
        />
        <motion.circle
          cx="34"
          cy="34"
          r="29"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke="var(--dd-green)"
          style={{ filter: "drop-shadow(0 0 5px var(--dd-green))" }}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: value / 100 }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        />
      </svg>
      <span className="text-[14px] font-bold tabular-nums text-[var(--dd-text)]">
        <Num value={value} suffix="%" />
      </span>
    </div>
  );
}

/* ---------------- helpers ---------------- */
function attendanceColor(v: number) {
  return v < 90 ? "text-[var(--dd-amber)]" : "text-[var(--dd-green)]";
}

/* ---------------- Page ---------------- */
export default function DirectorTeachersPage() {
  const reduce = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 8;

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

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, branch]);

  const avgAttendance = Math.round(
    TEACHERS.reduce((s, t) => s + t.attendance, 0) / TEACHERS.length,
  );
  const totalGroups = TEACHERS.reduce((s, t) => s + t.groups, 0);

  const stats = [
    {
      label: "Jami o‘qituvchilar",
      value: TEACHERS.length,
      color: "var(--dd-green)",
      Icon: GraduationCap,
    },
    {
      label: "Guruhlar",
      value: totalGroups,
      color: "var(--dd-text)",
      Icon: Users,
    },
    {
      label: "O‘rtacha davomat",
      value: avgAttendance,
      color: "var(--dd-green)",
      Icon: Users,
      suffix: "%",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <main className="dd-page relative isolate min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="@container mx-auto flex w-full max-w-[1400px] flex-col gap-4 sm:gap-5"
        >
          {/* ── header ── */}
          <motion.header
            variants={rise}
            className="relative z-30 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <motion.span
                initial={reduce ? false : { rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={spring}
                className="dd-icon shrink-0"
                aria-hidden="true"
              >
                <GraduationCap className="size-5" />
              </motion.span>
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.1em]"
                  style={{ color: "var(--dd-green)" }}
                >
                  O‘qituvchilar bazasi
                </p>
                <h1
                  className="font-heading text-[24px] font-bold tracking-[-0.02em] sm:text-[30px]"
                  style={{ color: "var(--dd-fg)" }}
                >
                  O‘qituvchilar
                </h1>
                <p className="dd-muted mt-1 text-[13px]">
                  Barcha filiallardagi mentorlar, ularning guruhlari va davomati
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Ring
                value={avgAttendance}
                label="O‘rtacha davomat"
                reduce={reduce}
                size={56}
              />
              <span
                className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-[12px] font-medium"
                style={{
                  background: "var(--dd-green-soft)",
                  color: "var(--dd-green)",
                }}
              >
                <GraduationCap className="size-4" aria-hidden="true" />
                Jami: <Num value={127} /> nafar
              </span>
            </div>
          </motion.header>

          {/* ── Stats ── */}
          <motion.section
            variants={stagger}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {stats.map((s) => (
              <StatBox key={s.label} {...s} />
            ))}
          </motion.section>

          {/* ── Filters ── */}
          <motion.section
            variants={rise}
            className="dd-card flex flex-col gap-3 p-3 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--dd-muted)]"
                  aria-hidden="true"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="O‘qituvchi yoki yo‘nalish qidirish..."
                  className={`${FOCUS} h-9 w-full rounded-[12px] border border-[var(--dd-border)] bg-transparent pl-8 pr-3 text-[12px] text-[var(--dd-text)] placeholder:text-[var(--dd-muted)] focus:border-[var(--dd-green)]/60 focus:outline-none sm:w-64`}
                />
              </div>

              <Popover
                text={branch}
                label="Filialni tanlash"
                className="w-[190px]"
                panelClass="left-0 w-full min-w-[220px]"
              >
                {(close) => (
                  <ul role="listbox" aria-label="Filialni tanlash">
                    {BRANCHES.map((b) => (
                      <li key={b} role="option" aria-selected={b === branch}>
                        <Option
                          label={b}
                          selected={b === branch}
                          onClick={() => {
                            setBranch(b);
                            close();
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Popover>
            </div>

            <p className="text-[11px] text-[var(--dd-muted)] lg:text-xs">
              {total === 0
                ? "0"
                : `${start + 1}–${Math.min(start + PAGE_SIZE, total)}`}{" "}
              / {total}
            </p>
          </motion.section>

          {/* ── Table ── */}
          <motion.section
            variants={rise}
            className="dd-card overflow-hidden p-0"
          >
            {/* Desktop header */}
            <div className="hidden grid-cols-[1.6fr_1.2fr_1.2fr_0.7fr_0.8fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] @4xl:grid">
              <span>O‘qituvchi</span>
              <span>Yo‘nalish</span>
              <span>Filial</span>
              <span className="text-right">Guruhlar</span>
              <span className="text-right">Davomat</span>
            </div>

            {/* Rows */}
            <ul>
              {visible.map((t, i) => (
                <motion.li
                  key={t.id}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.035 }}
                  className="grid grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 @4xl:grid-cols-[1.6fr_1.2fr_1.2fr_0.7fr_0.8fr] @4xl:items-center @4xl:gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--dd-text)]">
                      {t.name}
                    </p>
                    <p className="text-[11px] text-[var(--dd-muted)]">
                      {t.role}
                    </p>
                  </div>
                  <span className="text-[var(--dd-muted)]">{t.direction}</span>
                  <span className="text-[var(--dd-muted)]">{t.branch}</span>
                  <span className="font-semibold text-[var(--dd-text)] @4xl:text-right">
                    {t.groups}
                  </span>
                  <span
                    className={`font-semibold tabular-nums @4xl:text-right ${attendanceColor(
                      t.attendance,
                    )}`}
                  >
                    {t.attendance.toFixed(1)}%
                  </span>
                </motion.li>
              ))}
              {visible.length === 0 && (
                <li className="px-4 py-10 text-center text-xs text-[var(--dd-muted)]">
                  Hech narsa topilmadi
                </li>
              )}
            </ul>

            {/* Footer / pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dd-border)] px-4 py-3 text-[11px] text-[var(--dd-muted)]">
              <span>
                {total === 0
                  ? "0"
                  : `${start + 1}–${Math.min(start + PAGE_SIZE, total)}`}{" "}
                / {total}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={`${FOCUS} flex h-7 items-center gap-1 rounded-md border border-[var(--dd-border)] px-2 transition-colors hover:bg-[var(--dd-track)] disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                  Oldingi
                </button>

                {Array.from(
                  { length: Math.min(totalPages, 3) },
                  (_, i) => i + 1,
                ).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    aria-current={currentPage === p ? "page" : undefined}
                    className={`${FOCUS} size-7 rounded-md text-[11px] transition-colors ${
                      currentPage === p
                        ? "bg-[var(--dd-green)] font-medium text-[#04140c]"
                        : "border border-[var(--dd-border)] hover:bg-[var(--dd-track)]"
                    }`}
                  >
                    {p}
                  </button>
                ))}

                {totalPages > 3 && (
                  <>
                    <span className="px-1">...</span>
                    <button
                      type="button"
                      onClick={() => setPage(totalPages)}
                      className={`${FOCUS} h-7 rounded-md border border-[var(--dd-border)] px-2 transition-colors hover:bg-[var(--dd-track)]`}
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={`${FOCUS} flex h-7 items-center gap-1 rounded-md border border-[var(--dd-border)] px-2 transition-colors hover:bg-[var(--dd-track)] disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  Keyingi
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.section>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
