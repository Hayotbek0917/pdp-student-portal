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

/* ---------------- константы ---------------- */
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]/50";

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
  const reduced = useReducedMotion() ?? false;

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
        whileHover={reduced ? undefined : { y: -2 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={`${FOCUS} inline-flex h-11 w-full items-center justify-between gap-2
                    rounded-xl border border-[var(--pdp-card-border)]
                    bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold
                    text-[var(--foreground)]
                    ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                    shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_8px_rgba(0,0,0,0.06)]
                    transition-[border-color,box-shadow] duration-300
                    hover:border-[var(--pdp-card-hover-br)]
                    hover:shadow-[var(--pdp-card-hover-sh)]`}
      >
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="truncate"
        >
          {text}
        </motion.span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -6,
              scale: 0.97,
              transition: { duration: 0.12 },
            }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`absolute left-0 z-[70] mt-1.5 w-full min-w-[240px] origin-top
                        overflow-hidden rounded-2xl
                        border border-[var(--pdp-card-border)]
                        bg-[var(--pdp-card-bg)] p-2
                        shadow-[var(--pdp-card-hover-sh)]
                        ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                        ${panelClass}`}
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
      className={`flex w-full items-center justify-between gap-1
                  rounded-lg px-3 py-2 text-left text-sm font-medium
                  transition-colors ${
                    selected
                      ? "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-success)]"
                      : "text-[var(--foreground)] hover:bg-[var(--pdp-stat-divider)]"
                  }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check className="size-4 shrink-0" aria-hidden="true" />}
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
  const glow = useMotionTemplate`radial-gradient(220px circle at ${x}px ${y}px, color-mix(in srgb, ${color} 14%, transparent), transparent 75%)`;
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
      className="group relative overflow-hidden rounded-[32px]
                 border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)] p-5
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-500
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/30 to-transparent
                   dark:via-white/20"
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />

      <div className="relative z-20 flex items-center gap-4">
        <motion.span
          className="grid size-14 shrink-0 place-items-center rounded-2xl
                     bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]"
          initial={{ rotate: -90, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ ...spring, delay: 0.25 }}
          aria-hidden="true"
        >
          <Icon className="size-6" />
        </motion.span>
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-[0.12em]
                        text-[var(--pdp-stat-fg-muted)]"
          >
            {label}
          </p>
          <p
            className="mt-1 text-3xl font-bold leading-none tabular-nums
                       tracking-[-0.02em] text-[var(--pdp-stat-fg)]
                       [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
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
  size = 84,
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
          stroke="var(--pdp-stat-divider)"
        />
        <motion.circle
          cx="34"
          cy="34"
          r="29"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke="var(--pdp-stat-success)"
          style={{ filter: "drop-shadow(0 0 5px var(--pdp-stat-success))" }}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: value / 100 }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        />
      </svg>
      <span className="text-base font-bold tabular-nums text-[var(--pdp-stat-fg)]">
        <Num value={value} suffix="%" />
      </span>
    </div>
  );
}

/* ---------------- helpers ---------------- */
function attendanceColor(v: number) {
  return v < 90 ? "text-[var(--warning)]" : "text-[var(--pdp-stat-success)]";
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

  const avgAttendance = Math.round(
    TEACHERS.reduce((s, t) => s + t.attendance, 0) / TEACHERS.length,
  );
  const totalGroups = TEACHERS.reduce((s, t) => s + t.groups, 0);

  const stats = [
    {
      label: "Jami o‘qituvchilar",
      value: TEACHERS.length,
      color: "var(--pdp-stat-success)",
      Icon: GraduationCap,
    },
    {
      label: "Guruhlar",
      value: totalGroups,
      color: "var(--pdp-stat-fg)",
      Icon: Users,
    },
    {
      label: "O‘rtacha davomat",
      value: avgAttendance,
      color: "var(--pdp-stat-success)",
      Icon: Users,
      suffix: "%",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 tabular-nums sm:px-6 sm:py-7 lg:px-8">
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="@container mx-auto flex w-full max-w-[1600px] flex-col gap-5 sm:gap-6 lg:gap-7"
        >
          {/* ── header ── */}
          <motion.header
            variants={rise}
            className="relative z-30 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <motion.span
                initial={reduce ? false : { rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={spring}
                className="grid size-14 shrink-0 place-items-center rounded-2xl
                 bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]"
                aria-hidden="true"
              >
                <GraduationCap className="size-6" />
              </motion.span>
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.1em]
                    text-[var(--pdp-stat-success)]"
                >
                  O‘qituvchilar bazasi
                </p>
                <h1
                  className="font-heading text-3xl font-bold tracking-[-0.02em]
                     text-[var(--foreground)] sm:text-4xl"
                >
                  O‘qituvchilar
                </h1>
                <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
                  Barcha filiallardagi mentorlar, ularning guruhlari va davomati
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Ring
                value={avgAttendance}
                label="O‘rtacha davomat"
                reduce={reduce}
                size={84}
              />
              <span
                className="inline-flex h-11 items-center gap-2 rounded-full
                 bg-[var(--pdp-stat-accent-soft)] px-4 text-sm
                 font-medium text-[var(--pdp-stat-success)]"
              >
                <GraduationCap className="size-5" aria-hidden="true" />
                Jami: <Num value={127} /> nafar
              </span>
            </div>
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          {/* ── Stats ── */}
          <motion.section
            variants={stagger}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
          >
            {stats.map((s) => (
              <StatBox key={s.label} {...s} />
            ))}
          </motion.section>

          {/* ── Filters ── */}
          <motion.section
            variants={rise}
            className="group relative z-40 flex flex-col gap-4 overflow-visible
             rounded-[32px] border border-[var(--pdp-card-border)]
             bg-[var(--pdp-card-bg)] p-4
             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
             transition-[border-color,box-shadow] duration-500
             hover:border-[var(--pdp-card-hover-br)]
             hover:shadow-[var(--pdp-card-hover-sh)]
             lg:flex-row lg:items-center lg:justify-between"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/30 to-transparent
                         dark:via-white/20"
            />

            <div className="relative z-20 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-[var(--muted-foreground)]"
                  aria-hidden="true"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="O‘qituvchi yoki yo‘nalish qidirish..."
                  className={`${FOCUS} h-11 w-full rounded-xl
                              border border-[var(--pdp-card-border)]
                              bg-transparent pl-10 pr-4 text-sm
                              text-[var(--foreground)]
                              placeholder:text-[var(--muted-foreground)]
                              focus:border-[var(--pdp-card-hover-br)]
                              focus:outline-none sm:w-80`}
                />
              </div>

              <Popover
                text={branch}
                label="Filialni tanlash"
                className="w-[220px]"
                panelClass=""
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

            <p className="relative z-20 text-xs text-[var(--muted-foreground)] lg:text-sm">
              {total === 0
                ? "0"
                : `${start + 1}–${Math.min(start + PAGE_SIZE, total)}`}{" "}
              / {total}
            </p>
          </motion.section>

          {/* ── Table ── */}
          <motion.section
            variants={rise}
            className="group relative overflow-hidden rounded-[32px]
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] p-0
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                       transition-[border-color,box-shadow] duration-500
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:shadow-[var(--pdp-card-hover-sh)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/30 to-transparent
                         dark:via-white/20"
            />

            {/* Desktop header */}
            <div
              className="relative z-20 hidden grid-cols-[1.6fr_1.2fr_1.2fr_0.7fr_0.8fr] items-center gap-3
                            border-b border-[var(--pdp-card-border)] px-6 py-4
                            text-sm font-semibold uppercase tracking-[0.12em]
                            text-[var(--pdp-stat-fg-muted)] @4xl:grid"
            >
              <span>O‘qituvchi</span>
              <span>Yo‘nalish</span>
              <span>Filial</span>
              <span className="text-right">Guruhlar</span>
              <span className="text-right">Davomat</span>
            </div>

            {/* Rows */}
            <ul className="relative z-20">
              {visible.map((t, i) => (
                <motion.li
                  key={t.id}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.035 }}
                  className="grid grid-cols-1 gap-2 border-b border-[var(--pdp-card-border)]
                             px-6 py-5 text-sm last:border-b-0
                             transition-colors duration-200
                             hover:bg-[var(--pdp-stat-accent-soft)]
                             @4xl:grid-cols-[1.6fr_1.2fr_1.2fr_0.7fr_0.8fr]
                             @4xl:items-center @4xl:gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--foreground)]">
                      {t.name}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {t.role}
                    </p>
                  </div>
                  <span className="text-[var(--muted-foreground)]">
                    {t.direction}
                  </span>
                  <span className="text-[var(--muted-foreground)]">
                    {t.branch}
                  </span>
                  <span className="font-semibold text-[var(--foreground)] @4xl:text-right">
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
                <li className="px-6 py-14 text-center text-sm text-[var(--muted-foreground)]">
                  Hech narsa topilmadi
                </li>
              )}
            </ul>

            {/* Footer / pagination */}
            <div
              className="relative z-20 flex flex-wrap items-center justify-between gap-4
                            border-t border-[var(--pdp-card-border)] px-6 py-4
                            text-xs text-[var(--muted-foreground)] sm:text-sm"
            >
              <span>
                {total === 0
                  ? "0"
                  : `${start + 1}–${Math.min(start + PAGE_SIZE, total)}`}{" "}
                / {total}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={`${FOCUS} flex h-9 items-center gap-1 rounded-lg
                              border border-[var(--pdp-card-border)] px-3
                              transition-colors
                              hover:bg-[var(--pdp-stat-divider)]
                              disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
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
                    className={`${FOCUS} size-9 rounded-lg text-sm transition-colors ${
                      currentPage === p
                        ? "bg-[var(--primary)] font-semibold text-[var(--primary-foreground)]"
                        : "border border-[var(--pdp-card-border)] hover:bg-[var(--pdp-stat-divider)]"
                    }`}
                  >
                    {p}
                  </button>
                ))}

                {totalPages > 3 && (
                  <>
                    <span className="px-1.5">...</span>
                    <button
                      type="button"
                      onClick={() => setPage(totalPages)}
                      className={`${FOCUS} h-9 rounded-lg
                                  border border-[var(--pdp-card-border)] px-3
                                  transition-colors
                                  hover:bg-[var(--pdp-stat-divider)]`}
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={`${FOCUS} flex h-9 items-center gap-1 rounded-lg
                              border border-[var(--pdp-card-border)] px-3
                              transition-colors
                              hover:bg-[var(--pdp-stat-divider)]
                              disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  Keyingi
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.section>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
