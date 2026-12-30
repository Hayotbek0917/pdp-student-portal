// src/pages/teacher/TeacherGroupsPage.tsx
import {
  memo,
  useEffect,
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
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTeacherGroups } from "../../../features/teacher-dashboard/models/teacherDashboard.queries";
import AddGroupModal from "./ui/AddGroupModal";

const EASE = [0.22, 1, 0.36, 1] as const;
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;

const WEEK = [
  ["Du", "Dushanba"],
  ["Se", "Seshanba"],
  ["Cho", "Chorshanba"],
  ["Pa", "Payshanba"],
  ["Ju", "Juma"],
  ["Sha", "Shanba"],
] as const;
const DAY_NAMES = ["Yakshanba", ...WEEK.map((d) => d[1])];
const MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentabr",
  "Oktabr",
  "Noyabr",
  "Dekabr",
];

const FILTERS = [
  { id: "all", label: "Barchasi" },
  { id: "today", label: "Bugun" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

interface Group {
  id: string;
  category: string;
  room: string;
  title: string;
  days: string;
  time: string;
  students: number;
  progress: number;
}

const groups: Group[] = [];

const hasDay = (g: Group, name: string) => g.days.split(", ").includes(name);

const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
};

function Num({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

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
        className={`${FOCUS} inline-flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 hover:border-[var(--pdp-card-hover-br)] dark:ring-white/[0.06]`}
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
            className={`absolute left-0 z-[70] mt-1.5 w-full min-w-[240px] origin-top overflow-hidden rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-2 shadow-[var(--pdp-card-hover-sh)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] ${panelClass}`}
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
      className={`flex w-full items-center justify-between gap-1 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
        selected
          ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
          : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check className="size-4 shrink-0" aria-hidden="true" />}
    </motion.button>
  );
}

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
  const glow = useMotionTemplate`radial-gradient(220px circle at ${x}px ${y}px, color-mix(in srgb, ${color} 14%, transparent), transparent 75%)`;
  const move = (e: ReactMouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -5 }}
      onMouseMove={move}
      className="group relative overflow-hidden rounded-[24px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-5 shadow-[var(--pdp-stat-shadow)]"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative flex items-center gap-4">
        <motion.span
          className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-card-border)]"
          style={{ color }}
          initial={{ rotate: -90, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ ...spring, delay: 0.25 }}
          aria-hidden="true"
        >
          <Icon className="size-6" />
        </motion.span>
        <div>
          <p className={`text-sm font-medium ${MUTED}`}>{label}</p>
          <p
            className="mt-1 text-3xl font-bold leading-none tabular-nums"
            style={{ color }}
          >
            <Num value={value} />
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function Ring({
  value,
  label,
  reduce,
}: {
  value: number;
  label: string;
  reduce: boolean;
}) {
  return (
    <div
      className="relative grid size-24 shrink-0 place-items-center"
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
          stroke="var(--pdp-hw-track)"
        />
        <motion.circle
          cx="34"
          cy="34"
          r="29"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke="var(--pdp-lib-accent-fg)"
          style={{ filter: "drop-shadow(0 0 5px var(--pdp-lib-accent-fg))" }}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: value / 100 }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.25 }}
        />
      </svg>
      <span className="text-lg font-bold tabular-nums text-[var(--foreground)]">
        <Num value={value} suffix="%" />
      </span>
    </div>
  );
}

const GroupCard = memo(function GroupCard({
  group,
  reduce,
  today,
}: {
  group: Group;
  reduce: boolean;
  today: string;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;
  const isToday = hasDay(group, today);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={reduce ? undefined : { y: -6 }}
      transition={spring}
      className="group relative h-full overflow-hidden rounded-[28px] p-px"
    >
      {!reduce && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-500 ${
            isToday
              ? "opacity-80 group-hover:opacity-100"
              : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <span className="block size-[240%] shrink-0 animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-card-accent)_88%,var(--pdp-card-accent)_100%)] will-change-transform" />
        </span>
      )}

      <div className="relative flex size-full flex-col overflow-hidden rounded-[27px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-5 text-[var(--pdp-stat-fg)] shadow-[var(--pdp-stat-shadow)] transition-shadow duration-300 group-hover:shadow-[var(--pdp-card-hover-sh)] sm:p-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full opacity-45 blur-2xl transition-transform duration-700 group-hover:scale-150"
          style={{
            background:
              "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
          }}
        />

        {!reduce && (
          <>
            <motion.span
              aria-hidden="true"
              style={{ background: spotlight }}
              className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent transition-transform duration-1000 group-hover:translate-x-[420%]"
            />
          </>
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] px-3 py-1.5 font-semibold text-[var(--pdp-lib-accent-fg)]">
            {group.category}
          </span>
          {isToday && (
            <span className="inline-flex items-center gap-2 font-semibold text-[var(--pdp-lib-accent-fg)]">
              <span className="relative flex size-2.5" aria-hidden="true">
                {!reduce && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-current" />
                )}
                <span className="relative size-2.5 rounded-full bg-current" />
              </span>
              Bugun dars bor
            </span>
          )}
        </div>

        <div className="relative z-10 mt-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-heading text-2xl font-bold tracking-[-0.02em] text-[var(--foreground)]">
              {group.title}
            </h3>
            <ul className={`mt-3 space-y-2 text-sm ${MUTED}`}>
              <li className="flex items-center gap-2.5">
                <Clock className="size-4" aria-hidden="true" />
                <span className="tabular-nums">{group.time}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Building2 className="size-4" aria-hidden="true" />
                {group.room}
              </li>
              <li className="flex items-center gap-2.5">
                <Users className="size-4" aria-hidden="true" />
                {group.students} nafar o'quvchi
              </li>
            </ul>
          </div>
          <Ring
            value={group.progress}
            label={`${group.title}: o'quv dasturi`}
            reduce={reduce}
          />
        </div>

        <ol
          className="relative z-10 mt-5 grid grid-cols-6 gap-2"
          aria-label={group.days}
        >
          {WEEK.map(([short, full], i) => {
            const on = hasDay(group, full);
            return (
              <motion.li
                key={full}
                aria-hidden="true"
                initial={reduce ? false : { opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...spring, delay: 0.3 + i * 0.05 }}
                className={`rounded-xl border py-2 text-center text-xs font-semibold ${
                  on
                    ? "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                    : `border-[var(--pdp-card-border)] ${MUTED} opacity-50`
                } ${full === today ? "ring-2 ring-[var(--pdp-card-ring)]" : ""}`}
              >
                {short}
              </motion.li>
            );
          })}
        </ol>

        <div className="relative z-10 mt-5 grid grid-cols-2 gap-3">
          {[
            {
              label: "Davomat",
              Icon: ClipboardCheck,
              to: "/teacher/attendance",
              look: "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] border-[var(--pdp-lib-accent-fg)]/30",
            },
            {
              label: "Vazifalar",
              Icon: BookOpen,
              to: "/teacher/tasks",
              look: "bg-[var(--pdp-card-bg)] text-[var(--foreground)] border-[var(--pdp-card-border)]",
            },
          ].map(({ label, Icon, to, look }) => (
            <Link key={label} to={to} className={`block rounded-xl ${FOCUS}`}>
              <motion.span
                whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                transition={spring}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold hover:border-[var(--pdp-card-hover-br)] ${look}`}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </motion.span>
            </Link>
          ))}
        </div>
      </div>
    </motion.article>
  );
});

const TeacherGroupsPage = () => {
  const reduce = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<FilterId>("all");
  const [openModal, setOpenModal] = useState(false);
  const { data: apiGroups, isError: groupsError } = useTeacherGroups();
  const activeGroups: Group[] = apiGroups
    ? apiGroups.map((g) => ({
        id: String(g.id),
        category: g.category,
        room: g.room,
        title: g.name,
        days: g.days,
        time: g.time,
        students: g.students_count,
        progress: g.progress,
      }))
    : groups;
  const [now] = useState(() => new Date());
  const today = DAY_NAMES[now.getDay()];
  const visible =
    filter === "all"
      ? activeGroups
      : activeGroups.filter((g) => hasDay(g, today));

  const stats = [
    {
      label: "Faol guruhlar",
      value: activeGroups.length,
      color: "var(--pdp-lib-accent-fg)",
      Icon: Users,
    },
    {
      label: "Jami o'quvchilar",
      value: activeGroups.reduce((s, g) => s + g.students, 0),
      color: "var(--foreground)",
      Icon: Users,
    },
    {
      label: "Bugungi darslar",
      value: activeGroups.filter((g) => hasDay(g, today)).length,
      color: "var(--pdp-lib-accent-fg)",
      Icon: Clock,
    },
  ];

  const activeFilterLabel =
    FILTERS.find((f) => f.id === filter)?.label ?? "Barchasi";

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          {[
            {
              pos: "-left-32 -top-40",
              color: "var(--pdp-card-glow-a)",
              x: 80,
              y: 50,
            },
            {
              pos: "-bottom-48 -right-32",
              color: "var(--pdp-card-glow-b)",
              x: -70,
              y: -45,
            },
          ].map((b) => (
            <motion.div
              key={b.pos}
              className={`absolute size-[600px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
              style={{
                background: `radial-gradient(closest-side, ${b.color}, transparent)`,
              }}
              animate={
                reduce
                  ? undefined
                  : { x: [0, b.x, 0], y: [0, b.y, 0], scale: [1, 1.15, 1] }
              }
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 sm:gap-6"
        >
          <motion.header
            variants={rise}
            className="relative z-30 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <motion.span
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={spring}
                className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
              >
                <Users className="size-6" aria-hidden="true" />
              </motion.span>
              <div>
                <h1 className="font-heading text-3xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                  Mening guruhlarim
                </h1>
                <p
                  className={`mt-2 flex items-center gap-2 text-sm sm:text-base ${MUTED}`}
                >
                  <Clock className="size-4" aria-hidden="true" />
                  {today}, {now.getDate()}-{MONTHS[now.getMonth()]},{" "}
                  {now.getFullYear()}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Popover
                text={activeFilterLabel}
                label="Guruhlarni filtrlash"
                className="w-[180px] sm:w-[200px]"
                panelClass=""
              >
                {(close) => (
                  <ul role="listbox" aria-label="Guruhlarni filtrlash">
                    {FILTERS.map((f) => (
                      <li
                        key={f.id}
                        role="option"
                        aria-selected={f.id === filter}
                      >
                        <Option
                          label={f.label}
                          selected={f.id === filter}
                          onClick={() => {
                            setFilter(f.id);
                            close();
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Popover>
              <motion.button
                type="button"
                onClick={() => setOpenModal(true)}
                whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                transition={spring}
                className={`${FOCUS} inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] px-5 text-sm font-bold text-[var(--pdp-lib-accent-fg)] hover:border-[var(--pdp-card-hover-br)]`}
              >
                + Guruh qo'shish
              </motion.button>
            </div>
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <motion.section
            variants={stagger}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
          >
            {stats.map((s) => (
              <StatBox key={s.label} {...s} />
            ))}
          </motion.section>

          <motion.section
            variants={rise}
            className={`${CARD} group relative overflow-hidden rounded-[28px]`}
          >
            {!reduce && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              >
                <span className="block size-[180%] shrink-0 animate-[spin_6s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] [animation-play-state:paused] group-hover:[animation-play-state:running] will-change-transform" />
              </span>
            )}

            <div className="relative overflow-hidden rounded-[28px] bg-[var(--pdp-card-bg)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full blur-2xl opacity-45 transition-transform duration-700 group-hover:scale-125"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
              />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                    <BookOpen className="size-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                    Biriktirilgan o'quv guruhlari
                  </h2>
                </div>
                <p className={`text-sm ${MUTED}`}>
                  Siz dars berayotgan barcha faol guruhlar ro'yxati
                </p>
              </div>

              {groupsError && (
                <p
                  role="alert"
                  className="relative z-10 mx-5 mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500 sm:mx-6"
                >
                  Guruhlarni yuklab bo'lmadi (server/API xatosi). Backend
                  yangilanganini (`git pull` + `migrate`) va port `8000` da
                  ishlayotganini tekshiring.
                </p>
              )}

              <div className="relative z-10 px-5 pb-5 sm:px-6 sm:pb-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={filter}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.25, ease: EASE },
                    }}
                    exit={{
                      opacity: 0,
                      y: -8,
                      transition: { duration: 0.15, ease: "easeIn" },
                    }}
                    className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
                  >
                    {visible.map((group, i) => (
                      <motion.div
                        key={group.id}
                        initial={
                          reduce ? false : { opacity: 0, y: 24, scale: 0.96 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ ...spring, delay: i * 0.06 }}
                      >
                        <GroupCard
                          group={group}
                          reduce={reduce}
                          today={today}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </AnimatePresence>

                {visible.length === 0 && (
                  <p className={`py-12 text-center text-base ${MUTED}`}>
                    Bugun darsingiz yo'q. Barcha guruhlarni ko'rish uchun
                    «Barchasi»ni bosing.
                  </p>
                )}
              </div>
            </div>
          </motion.section>
        </motion.div>

        <AddGroupModal open={openModal} onClose={() => setOpenModal(false)} />
      </main>
    </MotionConfig>
  );
};

export default TeacherGroupsPage;
