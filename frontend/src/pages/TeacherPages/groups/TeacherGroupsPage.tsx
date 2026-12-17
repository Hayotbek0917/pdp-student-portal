import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  FileText,
  GraduationCap,
  Search,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { cn } from "../../../shared/utils/cn";

/* ───────────────────────── presets ───────────────────────── */

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

/* ───────────────────────── helpers ───────────────────────── */

function AnimatedNumber({
  value,
  suffix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, (v) => {
    const n = Number(v);
    return `${decimals ? n.toFixed(decimals) : Math.round(n)}${suffix}`;
  });
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return <motion.span ref={ref}>{text}</motion.span>;
}

/* ───────────────────────── data ───────────────────────── */

interface Group {
  id: string;
  title: string;
  stack: string;
  room: string;
  days: string;
  time: string;
  students: number;
  progress: number;
  status: "active" | "finished";
}

const GROUPS: Group[] = [
  {
    id: "python-12",
    title: "Python Backend #12",
    stack: "Python & Django",
    room: "304-xona (IT Lab)",
    days: "Seshanba, Payshanba, Shanba",
    time: "14:00 – 16:00",
    students: 14,
    progress: 68,
    status: "active",
  },
  {
    id: "web-08",
    title: "Web Dasturlash #08",
    stack: "Frontend React & Tailwind",
    room: "201-xona",
    days: "Seshanba, Payshanba, Shanba",
    time: "16:30 – 18:30",
    students: 16,
    progress: 45,
    status: "active",
  },
  {
    id: "frontend-32",
    title: "Frontend N32",
    stack: "JavaScript & TypeScript",
    room: "105-xona",
    days: "Dushanba, Chorshanba, Juma",
    time: "10:00 – 12:00",
    students: 12,
    progress: 82,
    status: "active",
  },
];

const FILTERS = [
  { key: "all", label: "Barchasi" },
  { key: "active", label: "Faol" },
  { key: "finished", label: "Yakunlangan" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

/* ───────────────────────── page ───────────────────────── */

const TeacherGroupsPage = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;

  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GROUPS.filter((g) => {
      if (filter !== "all" && g.status !== filter) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.stack.toLowerCase().includes(q) ||
        g.room.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const dateLabel = useMemo(() => {
    return new Intl.DateTimeFormat("uz-UZ", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
  }, []);

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.07,
        delayChildren: reduce ? 0 : 0.04,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 16, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-4
                 sm:gap-6 sm:px-6 lg:px-8"
    >
      {/* ═══════════ PAGE HEADER ═══════════ */}
      <motion.header variants={fadeUp} className="flex flex-col gap-1">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[34px]">
              {t("teacher.groups.title", "Mening guruhlarim")}
            </h1>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
              {dateLabel}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00b533]/30 bg-[#00b533]/10 px-3 py-1 text-[11px] font-semibold text-[#26ae4d]">
            <GraduationCap className="h-3.5 w-3.5" />
            {filtered.length} ta faol guruh
          </span>
        </div>
      </motion.header>

      {/* ═══════════ OUTER PANEL ═══════════ */}
      <motion.section
        variants={fadeUp}
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/70
                   p-4 sm:p-5 lg:p-6 backdrop-blur-xl
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]"
      >
        {/* panel head */}
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
              {t("teacher.groups.panelTitle", "Biriktirilgan o'quv guruhlari")}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
              {t(
                "teacher.groups.panelSubtitle",
                "Siz dars berayotgan barcha faol guruhlar ro'yxati",
              )}
            </p>
          </div>

          {/* filters + search */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-1">
              {FILTERS.map((f) => {
                const active = filter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFilter(f.key)}
                    className={cn(
                      "relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                      active
                        ? "text-[#26ae4d]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="groups-filter-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-lg bg-[#00b533]/12 ring-1 ring-inset ring-[#00b533]/30"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>

            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("teacher.groups.search", "Qidirish...")}
                aria-label={t("teacher.groups.search", "Qidirish")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/40
                           py-2 pl-9 pr-3 text-xs outline-none transition-colors
                           focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20
                           placeholder:text-[var(--muted-foreground)] sm:w-56 sm:text-sm"
              />
            </label>
          </div>
        </div>

        {/* grid */}
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            <motion.ul
              layout
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {filtered.map((g, i) => (
                <GroupCard key={g.id} group={g} index={i} reduce={reduce} />
              ))}
            </motion.ul>
          ) : (
            <motion.div
              key="empty"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0 }}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] py-14 text-center"
            >
              <Search className="h-6 w-6 text-[var(--muted-foreground)]" />
              <p className="text-sm font-semibold text-[var(--foreground)]">
                {t("teacher.groups.emptyTitle", "Guruh topilmadi")}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {t(
                  "teacher.groups.emptyHint",
                  "Qidiruv yoki filtrni o'zgartirib ko'ring",
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
};

export default TeacherGroupsPage;

/* ───────────────────────── GroupCard ───────────────────────── */

function GroupCard({
  group,
  index,
  reduce,
}: {
  group: Group;
  index: number;
  reduce: boolean;
}) {
  const cardRef = useRef<HTMLLIElement>(null);
  const inView = useInView(cardRef, { once: true, margin: "-10% 0px" });

  const progressMv = useMotionValue(0);
  const progressSpring = useSpring(progressMv, {
    stiffness: 110,
    damping: 22,
  });
  const scaleX = useTransform(progressSpring, (v) => v / 100);

  useEffect(() => {
    if (inView) progressMv.set(group.progress);
  }, [inView, group.progress, progressMv]);

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 16, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.li
      ref={cardRef}
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={reduce ? undefined : { y: -4 }}
      whileTap={reduce ? undefined : { scale: 0.992 }}
      transition={{ ...SPRING, delay: reduce ? 0 : index * 0.04 }}
      className="group relative flex flex-col gap-4 rounded-2xl
                 border border-[var(--border)] bg-[var(--background)]/40
                 p-4 sm:p-5 transition-colors hover:border-[#00b533]/35"
    >
      {/* top row: stack tag + room */}
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center rounded-md border border-[#00b533]/30 bg-[#00b533]/10 px-2 py-1 text-[11px] font-semibold text-[#26ae4d]">
          {group.stack}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--muted-foreground)]">
          <DoorOpen className="h-3 w-3" />
          {group.room}
        </span>
      </div>

      {/* title */}
      <h3 className="text-lg font-bold leading-tight text-[var(--foreground)] sm:text-xl">
        {group.title}
      </h3>

      {/* meta */}
      <ul className="flex flex-col gap-1.5 text-xs text-[var(--muted-foreground)] sm:text-[13px]">
        <li className="flex items-center gap-2">
          <CalendarDays className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{group.days}</span>
        </li>
        <li className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span className="tabular-nums">{group.time}</span>
        </li>
        <li className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 shrink-0" />
          <span>
            Jami o'quvchilar:{" "}
            <span className="font-semibold text-[var(--foreground)]">
              {group.students} nafar
            </span>
          </span>
        </li>
      </ul>

      {/* progress */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--muted-foreground)]">O'quv dasturi</span>
          <span className="font-semibold text-[var(--foreground)] tabular-nums">
            <AnimatedNumber value={group.progress} suffix="%" />
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
          <motion.div
            style={{ scaleX, transformOrigin: "left" }}
            className="h-full w-full rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
          />
        </div>
      </div>

      {/* divider */}
      <div className="h-px w-full bg-[var(--border)]" />

      {/* actions */}
      <div className="flex items-center gap-2">
        <Link
          to={`/teacher/attendance/${group.id}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl
                     bg-[#00b533] px-3 py-2.5 text-xs font-semibold text-white
                     transition-colors hover:bg-[#00992b]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50
                     active:scale-[0.98]"
        >
          <CheckCircle2 className="h-4 w-4" />
          Davomat
        </Link>
        <Link
          to={`/teacher/groups/${group.id}/tasks`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl
                     border border-[var(--border)] bg-[var(--card)] px-3 py-2.5
                     text-xs font-semibold text-[var(--foreground)]
                     transition-colors hover:border-[#00b533]/40 hover:bg-[#00b533]/10
                     hover:text-[#26ae4d] focus:outline-none focus-visible:ring-2
                     focus-visible:ring-[#00b533]/50 active:scale-[0.98]"
        >
          <FileText className="h-4 w-4" />
          Vazifalar
        </Link>
      </div>
    </motion.li>
  );
}
