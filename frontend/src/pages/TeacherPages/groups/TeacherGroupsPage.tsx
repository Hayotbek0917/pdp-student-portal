import { memo, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import {
  BookOpen,
  Building2,
  ClipboardCheck,
  Clock,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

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

const groups: Group[] = [
  {
    id: "1",
    category: "Python & Django",
    room: "304-xona (IT Lab)",
    title: "Python Backend #12",
    days: "Seshanba, Payshanba, Shanba",
    time: "14:00 - 16:00",
    students: 14,
    progress: 68,
  },
  {
    id: "2",
    category: "Frontend React & Tailwind",
    room: "201-xona",
    title: "Web Dasturlash #08",
    days: "Seshanba, Payshanba, Shanba",
    time: "16:30 - 18:30",
    students: 16,
    progress: 45,
  },
  {
    id: "3",
    category: "JavaScript & TypeScript",
    room: "105-xona",
    title: "Frontend N32",
    days: "Dushanba, Chorshanba, Juma",
    time: "10:00 - 12:00",
    students: 12,
    progress: 82,
  },
];

const hasDay = (g: Group, name: string) => g.days.split(", ").includes(name);

/* Raqam 0 dan sanab chiqadi */
function Count({ to, reduce }: { to: number; reduce: boolean }) {
  const value = useMotionValue(reduce ? to : 0);
  const text = useTransform(value, (v) => Math.round(v));
  useEffect(() => {
    if (reduce) return value.set(to);
    const controls = animate(value, to, { duration: 1.1, ease: EASE });
    return () => controls.stop();
  }, [to, reduce, value]);
  return <motion.span>{text}</motion.span>;
}

/* Aylanma progress */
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
      className="relative grid size-[68px] shrink-0 place-items-center"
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
      <span className="text-[14px] font-bold tabular-nums text-[var(--foreground)]">
        <Count to={value} reduce={reduce} />%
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
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 220, damping: 20 });
  const rotateY = useSpring(tiltY, { stiffness: 220, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;
  const isToday = hasDay(group, today);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      rotateY.set((x / r.width - 0.5) * 6);
      rotateX.set((0.5 - y / r.height) * 6);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={reduce ? undefined : { y: -6 }}
      transition={SPRING}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative h-full overflow-hidden rounded-[22px] p-px
                 [transform-style:preserve-3d]"
    >
      {!reduce && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 grid place-items-center
                      transition-opacity duration-500
                      ${
                        isToday
                          ? "opacity-80 group-hover:opacity-100"
                          : "opacity-0 group-hover:opacity-100"
                      }`}
        >
          <span className="block size-[240%] shrink-0 animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-card-accent)_88%,var(--pdp-card-accent)_100%)] will-change-transform" />
        </span>
      )}

      <div className="relative flex size-full flex-col overflow-hidden rounded-[21px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-4 text-[var(--pdp-stat-fg)] shadow-[var(--pdp-stat-shadow)] transition-shadow duration-300 group-hover:shadow-[var(--pdp-card-hover-sh)] sm:p-5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full opacity-45 blur-2xl transition-transform duration-700 group-hover:scale-150"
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

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="rounded-[10px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] px-2.5 py-1 font-semibold text-[var(--pdp-lib-accent-fg)]">
            {group.category}
          </span>
          {isToday && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--pdp-lib-accent-fg)]">
              <span className="relative flex size-2" aria-hidden="true">
                {!reduce && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-current" />
                )}
                <span className="relative size-2 rounded-full bg-current" />
              </span>
              Bugun dars bor
            </span>
          )}
        </div>

        <div className="relative z-10 mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-heading text-[18px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
              {group.title}
            </h3>
            <ul className="mt-2 space-y-1.5 text-[12px] text-[var(--pdp-stat-fg-muted)]">
              <li className="flex items-center gap-2">
                <Clock className="size-3.5" aria-hidden="true" />
                <span className="tabular-nums">{group.time}</span>
              </li>
              <li className="flex items-center gap-2">
                <Building2 className="size-3.5" aria-hidden="true" />
                {group.room}
              </li>
              <li className="flex items-center gap-2">
                <Users className="size-3.5" aria-hidden="true" />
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
          className="relative z-10 mt-4 grid grid-cols-6 gap-1.5"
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
                transition={{ ...SPRING, delay: 0.3 + i * 0.05 }}
                className={`rounded-[9px] border py-1.5 text-center text-[11px] font-semibold ${
                  on
                    ? "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                    : "border-[var(--pdp-card-border)] text-[var(--pdp-stat-fg-muted)] opacity-50"
                } ${full === today ? "ring-2 ring-[var(--pdp-card-ring)]" : ""}`}
              >
                {short}
              </motion.li>
            );
          })}
        </ol>

        <div className="relative z-10 mt-4 grid grid-cols-2 gap-2.5">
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
            <Link
              key={label}
              to={to}
              className="block rounded-[12px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]"
            >
              <motion.span
                whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                transition={SPRING}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-[12px] border px-3 py-2.5 text-[12px] font-semibold hover:border-[var(--pdp-card-hover-br)] ${look}`}
              >
                <Icon className="size-4" aria-hidden="true" />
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
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const now = useRef(new Date()).current;
  const today = DAY_NAMES[now.getDay()];
  const visible =
    filter === "all" ? groups : groups.filter((g) => hasDay(g, today));

  const stats = [
    { label: "Faol guruhlar", value: groups.length },
    {
      label: "Jami o'quvchilar",
      value: groups.reduce((s, g) => s + g.students, 0),
    },
    {
      label: "Bugungi darslar",
      value: groups.filter((g) => hasDay(g, today)).length,
    },
  ];

  const rise = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: EASE, delay },
  });

  return (
    <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      {/* фоновые свечения */}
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
            className={`absolute size-[540px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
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

      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 sm:gap-6">
        <motion.header {...rise(0)}>
          <h1 className="font-heading text-[26px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[32px]">
            Mening guruhlarim
          </h1>
          <p className="mt-1 text-[13px] text-[var(--pdp-stat-fg-muted)]">
            {today}, {now.getDate()}-{MONTHS[now.getMonth()]},{" "}
            {now.getFullYear()}
          </p>
        </motion.header>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              {...rise(0.08 * (i + 1))}
              whileHover={reduce ? undefined : { y: -4 }}
              className="rounded-[18px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-3 shadow-[var(--pdp-stat-shadow)] hover:border-[var(--pdp-card-hover-br)] sm:p-4"
            >
              <p className="text-[24px] font-bold tabular-nums text-[var(--pdp-lib-accent-fg)] sm:text-[32px]">
                <Count to={s.value} reduce={reduce} />
              </p>
              <p className="text-[11px] text-[var(--pdp-stat-fg-muted)] sm:text-[12px]">
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Панель с группами */}
        <motion.section
          {...rise(0.3)}
          className="group relative overflow-hidden rounded-[24px] p-px"
        >
          {!reduce && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            >
              <span className="block size-[180%] shrink-0 bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] animate-[spin_6s_linear_infinite] [animation-play-state:paused] group-hover:[animation-play-state:running] will-change-transform" />
            </span>
          )}

          <div className="relative overflow-hidden rounded-[23px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 shadow-[var(--pdp-stat-shadow)] sm:p-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full blur-2xl opacity-45 transition-transform duration-700 group-hover:scale-125"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
            />

            <div className="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-[16px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[18px]">
                  Biriktirilgan o'quv guruhlari
                </h2>
                <p className="mt-0.5 text-[11px] text-[var(--pdp-stat-fg-muted)] sm:text-[12px]">
                  Siz dars berayotgan barcha faol guruhlar ro'yxati
                </p>
              </div>
              <div className="flex rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-1">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    aria-pressed={filter === f.id}
                    className={`pdp-focus relative rounded-[10px] px-3.5 py-1.5 text-[12px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                      filter === f.id
                        ? "text-[var(--pdp-lib-accent-fg)]"
                        : "text-[var(--pdp-stat-fg-muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {filter === f.id && (
                      <motion.span
                        layoutId="filter-pill"
                        transition={reduce ? { duration: 0 } : SPRING}
                        className="absolute inset-0 rounded-[10px] bg-[var(--pdp-lib-accent-soft)]"
                      />
                    )}
                    <span className="relative">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visible.map((group, i) => (
                  <motion.div
                    key={group.id}
                    layout={!reduce}
                    initial={
                      reduce ? false : { opacity: 0, y: 40, scale: 0.92 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ ...SPRING, delay: i * 0.08 }}
                  >
                    <GroupCard group={group} reduce={reduce} today={today} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {visible.length === 0 && (
              <p className="relative z-10 py-8 text-center text-[13px] text-[var(--pdp-stat-fg-muted)]">
                Bugun darsingiz yo'q. Barcha guruhlarni ko'rish uchun
                «Barchasi»ni bosing.
              </p>
            )}
          </div>
        </motion.section>
      </div>
    </main>
  );
};

export default TeacherGroupsPage;
