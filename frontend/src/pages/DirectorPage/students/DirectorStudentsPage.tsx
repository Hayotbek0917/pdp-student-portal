// src/pages/director/DirectorStudentsPage.tsx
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
  Search,
  Users,
} from "lucide-react";

/* ---------------- Types & mock data ---------------- */
type Student = {
  id: number;
  name: string;
  phone: string;
  branch: string;
  group: string;
  attendance: number;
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

/* ---------------- Popover + Option (единый паттерн) ---------------- */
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

/* ---------------- StatBox с glow-за-курсором ---------------- */
function StatBox({
  label,
  value,
  color,
  Icon,
}: {
  label: string;
  value: number;
  color: string;
  Icon: typeof Users;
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
            <Num value={value} />
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function attendanceColor(v: number) {
  if (v < 70) return "text-[var(--dd-red)]";
  if (v < 85) return "text-[var(--dd-amber)]";
  return "text-[var(--dd-green)]";
}

/* ---------------- Page ---------------- */
export default function DirectorStudentsPage() {
  const reduce = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [payment, setPayment] = useState(PAYMENTS[0]);
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 8;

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

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, branch, payment]);

  const stats = [
    {
      label: "Jami talabalar",
      value: STUDENTS.length,
      color: "var(--dd-green)",
      Icon: Users,
    },
    {
      label: "O‘rtacha davomat",
      value: Math.round(
        STUDENTS.reduce((s, x) => s + x.attendance, 0) / STUDENTS.length,
      ),
      color: "var(--dd-text)",
      Icon: Users,
    },
    {
      label: "Qarzdorlar",
      value: STUDENTS.filter((s) => s.payment.status === "debtor").length,
      color: "var(--dd-red)",
      Icon: Users,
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
                <Users className="size-5" />
              </motion.span>
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.1em]"
                  style={{ color: "var(--dd-green)" }}
                >
                  Talabalar bazasi
                </p>
                <h1
                  className="font-heading text-[24px] font-bold tracking-[-0.02em] sm:text-[30px]"
                  style={{ color: "var(--dd-fg)" }}
                >
                  Talabalar
                </h1>
                <p className="dd-muted mt-1 text-[13px]">
                  Barcha filiallar bo‘yicha faol talabalar ro‘yxati, davomati va
                  to‘lov holati
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-[12px] font-medium"
                style={{
                  background: "var(--dd-green-soft)",
                  color: "var(--dd-green)",
                }}
              >
                <Users className="size-4" aria-hidden="true" />
                Jami: <Num value={12_840} /> nafar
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
                  placeholder="Ism, telefon yoki guruh qidirish..."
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

              <Popover
                text={payment}
                label="To‘lov holatini tanlash"
                className="w-[210px]"
                panelClass="left-0 w-full min-w-[220px]"
              >
                {(close) => (
                  <ul role="listbox" aria-label="To‘lov holatini tanlash">
                    {PAYMENTS.map((p) => (
                      <li key={p} role="option" aria-selected={p === payment}>
                        <Option
                          label={p}
                          selected={p === payment}
                          onClick={() => {
                            setPayment(p);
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
            <div className="hidden grid-cols-[1.4fr_1.2fr_1.2fr_1.2fr_0.8fr_1fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] @4xl:grid">
              <span>Talaba</span>
              <span>Telefon</span>
              <span>Filial</span>
              <span>Guruh</span>
              <span>Davomat</span>
              <span>To‘lov holati</span>
            </div>

            {/* Rows */}
            <ul>
              {visible.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.035 }}
                  className="grid grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 @4xl:grid-cols-[1.4fr_1.2fr_1.2fr_1.2fr_0.8fr_1fr] @4xl:items-center @4xl:gap-3"
                >
                  <span className="font-semibold text-[var(--dd-text)]">
                    {s.name}
                  </span>
                  <span className="text-[var(--dd-muted)]">{s.phone}</span>
                  <span className="text-[var(--dd-muted)]">{s.branch}</span>
                  <span className="text-[var(--dd-text)]">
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
                      <span
                        className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          background: "var(--dd-green-soft)",
                          color: "var(--dd-green)",
                        }}
                      >
                        To‘langan
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
                        style={
                          (s.payment.days ?? 0) >= 15
                            ? {
                                background: "var(--dd-red-soft)",
                                color: "var(--dd-red)",
                              }
                            : {
                                background: "var(--dd-amber-soft)",
                                color: "var(--dd-amber)",
                              }
                        }
                      >
                        Qarzdor ({s.payment.days} kun)
                      </span>
                    )}
                  </div>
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
