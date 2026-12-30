// src/pages/director/DirectorFinancePage.tsx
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
import NumberFlow, { type Format } from "@number-flow/react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Send,
  Users,
  Wallet,
} from "lucide-react";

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

/* ---------------- константы ---------------- */
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const softSpring = { type: "spring", stiffness: 220, damping: 26 } as const;
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]/50";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: softSpring },
};

/* ---------------- NumberFlow ---------------- */
function Num({
  value,
  suffix,
  format,
}: {
  value: number;
  suffix?: string;
  format?: Intl.NumberFormatOptions;
}) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} format={format as Format} />;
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
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="truncate"
        >
          {text}
        </motion.span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring}>
          <ChevronDown className="size-4" aria-hidden="true" />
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
            className={`absolute z-30 mt-1.5 origin-top rounded-2xl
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

/* ---------------- StatBox с glow-за-курсором ---------------- */
function StatBox({
  label,
  value,
  color,
  Icon,
  suffix,
  format,
}: {
  label: string;
  value: number;
  color: string;
  Icon: typeof Users;
  suffix?: string;
  format?: Intl.NumberFormatOptions;
}) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const glow = useMotionTemplate`radial-gradient(240px circle at ${x}px ${y}px, color-mix(in srgb, ${color} 16%, transparent), transparent 75%)`;
  const move = (e: ReactMouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -6 }}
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
            <Num value={value} suffix={suffix} format={format} />
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------- Checkbox ---------------- */
function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      transition={spring}
      className={`${FOCUS} grid size-5 shrink-0 place-items-center rounded-md border transition-colors ${
        checked
          ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
          : "border-[var(--pdp-card-border)] bg-transparent text-transparent hover:border-[var(--pdp-card-hover-br)]"
      }`}
    >
      <AnimatePresence initial={false}>
        {checked && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
          >
            <Check className="size-3.5" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorFinancePage() {
  const reduce = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [period, setPeriod] = useState(GROUP_FILTERS[0]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 6;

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

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  const totalDebt = 184_500_000;
  const debtorCount = 42;
  const avgOverdue = 11.4;

  const allChecked =
    visible.length > 0 && visible.every((d) => selected.has(d.id));

  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allChecked) visible.forEach((d) => next.delete(d.id));
      else visible.forEach((d) => next.add(d.id));
      return next;
    });
  };

  const toggleOne = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 tabular-nums sm:px-6 sm:py-7 lg:px-8">
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="@container mx-auto flex w-full max-w-[1600px] flex-col gap-5 sm:gap-6 lg:gap-7"
        >
          {/* ── top bar ── */}
          <motion.header
            variants={rise}
            className="relative z-30 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-wrap items-center gap-4"></div>

            <motion.button
              type="button"
              whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              transition={spring}
              className={`${FOCUS} flex h-11 items-center gap-2 rounded-xl
                          bg-[var(--pdp-stat-accent-soft)] px-4 text-sm
                          font-semibold text-[var(--pdp-stat-success)]
                          transition-colors`}
            >
              <Send className="size-4" aria-hidden="true" />
              Tanlanganlarga eslatma ({selected.size})
            </motion.button>
          </motion.header>

          {/* ── title ── */}
          <motion.div variants={rise} className="flex items-start gap-4">
            <motion.span
              initial={reduce ? false : { rotate: -180, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={spring}
              className="grid size-14 shrink-0 place-items-center rounded-2xl
                         bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]"
              aria-hidden="true"
            >
              <Wallet className="size-6" />
            </motion.span>
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.1em]
                            text-[var(--pdp-stat-success)]"
              >
                Moliya bo‘limi
              </p>
              <h1
                className="font-heading text-3xl font-extrabold tracking-[-0.02em]
                             text-[var(--foreground)] sm:text-4xl"
              >
                Muddati o‘tgan to‘lovlar
              </h1>
              <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
                Barcha filiallar bo‘yicha to‘lov muddati o‘tgan talabalar
                ro‘yxati va SMS/Telegram eslatmalar
              </p>
            </div>
          </motion.div>
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          {/* ── Stats ── */}
          <motion.section
            variants={stagger}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
          >
            <StatBox
              label="Jami qarzdorlik"
              value={totalDebt}
              color="var(--destructive)"
              Icon={Wallet}
            />
            <StatBox
              label="Qarzdor talabalar"
              value={debtorCount}
              color="var(--warning)"
              Icon={Users}
            />
            <StatBox
              label="O‘rtacha kechikish"
              value={avgOverdue}
              color="var(--pdp-stat-fg)"
              Icon={Clock}
              suffix=" kun"
              format={{ maximumFractionDigits: 1 }}
            />
          </motion.section>

          {/* ── Filters ── */}
          <motion.section
            variants={rise}
            className="group relative flex flex-col gap-4 overflow-hidden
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
                  placeholder="Talaba yoki guruh qidirish..."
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
                panelClass="left-0 w-full min-w-[240px]"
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
                text={period}
                label="Muddatni tanlash"
                className="w-[200px]"
                panelClass="left-0 w-full min-w-[220px]"
              >
                {(close) => (
                  <ul role="listbox" aria-label="Muddatni tanlash">
                    {GROUP_FILTERS.map((p) => (
                      <li key={p} role="option" aria-selected={p === period}>
                        <Option
                          label={p}
                          selected={p === period}
                          onClick={() => {
                            setPeriod(p);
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
              / {total} · Kechikkan kun bo‘yicha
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
              className="relative z-20 hidden grid-cols-[2.5rem_1.4fr_1fr_1fr_1.2fr_1fr_10rem] items-center gap-3
                            border-b border-[var(--pdp-card-border)] px-6 py-4
                            text-sm font-semibold uppercase tracking-[0.12em]
                            text-[var(--pdp-stat-fg-muted)] @4xl:grid"
            >
              <Checkbox
                checked={allChecked}
                onChange={toggleAll}
                label="Barchasini tanlash"
              />
              <span>Talaba</span>
              <span>Filial</span>
              <span>Guruh</span>
              <span>Qarzdorlik summasi</span>
              <span className="flex items-center gap-1">
                Kechikkan kun
                <ChevronDown className="size-4" aria-hidden="true" />
              </span>
              <span className="text-right">Amal</span>
            </div>

            {/* Rows */}
            <ul className="relative z-20">
              <AnimatePresence mode="popLayout">
                {visible.map((d, i) => {
                  const checked = selected.has(d.id);
                  const isHigh = d.overdueDays >= 15;
                  return (
                    <motion.li
                      key={d.id}
                      layout
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        x: -20,
                        transition: { duration: 0.18 },
                      }}
                      transition={{ duration: 0.22, delay: i * 0.035 }}
                      whileHover={reduce ? undefined : { x: 4 }}
                      className={`grid grid-cols-1 gap-2 border-b border-[var(--pdp-card-border)]
                                 px-6 py-5 text-sm last:border-b-0
                                 transition-colors duration-200
                                 hover:bg-[var(--pdp-stat-accent-soft)]
                                 @4xl:grid-cols-[2.5rem_1.4fr_1fr_1fr_1.2fr_1fr_10rem]
                                 @4xl:items-center @4xl:gap-3 ${
                                   checked
                                     ? "bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]"
                                     : ""
                                 }`}
                    >
                      {/* checkbox + name (mobile) */}
                      <div className="flex items-start gap-3 @4xl:items-center">
                        <Checkbox
                          checked={checked}
                          onChange={() => toggleOne(d.id)}
                          label={`${d.name} tanlash`}
                        />
                        <div className="min-w-0 @4xl:hidden">
                          <p className="font-semibold text-[var(--foreground)]">
                            {d.name}
                          </p>
                          <p className="text-xs text-[var(--muted-foreground)]">
                            {d.phone}
                          </p>
                        </div>
                      </div>

                      {/* name (desktop) */}
                      <div className="hidden min-w-0 @4xl:block">
                        <p className="truncate font-semibold text-[var(--foreground)]">
                          {d.name}
                        </p>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {d.phone}
                        </p>
                      </div>

                      <span className="text-[var(--muted-foreground)]">
                        {d.branch}
                      </span>

                      <span className="text-[var(--foreground)]">
                        <span className="underline decoration-[var(--pdp-card-border)] underline-offset-4">
                          {d.group}
                        </span>
                      </span>

                      <span className="font-semibold tabular-nums text-[var(--foreground)] @4xl:text-right">
                        {fmtSum(d.amount)}
                      </span>

                      <span className="@4xl:justify-self-start">
                        <motion.span
                          initial={reduce ? false : { scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ ...spring, delay: 0.1 + i * 0.03 }}
                          className="inline-flex items-center rounded-full px-3 py-1
                                     text-xs font-semibold"
                          style={
                            isHigh
                              ? {
                                  background:
                                    "color-mix(in srgb, var(--destructive) 12%, transparent)",
                                  color: "var(--destructive)",
                                }
                              : {
                                  background:
                                    "color-mix(in srgb, var(--warning) 15%, transparent)",
                                  color: "var(--warning)",
                                }
                          }
                        >
                          {d.overdueDays} kun
                        </motion.span>
                      </span>

                      <motion.button
                        type="button"
                        whileHover={reduce ? undefined : { y: -2, scale: 1.04 }}
                        whileTap={reduce ? undefined : { scale: 0.96 }}
                        transition={spring}
                        className={`${FOCUS} flex h-10 items-center justify-center gap-1.5
                                    rounded-xl bg-[var(--primary)] px-4
                                    text-xs font-semibold
                                    text-[var(--primary-foreground)]
                                    transition-colors hover:bg-[var(--primary-hover)]
                                    @4xl:justify-self-end`}
                      >
                        <Send className="size-4" aria-hidden="true" />
                        Eslatma yuborish
                      </motion.button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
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
