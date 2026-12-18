import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Layers,
  MapPin,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { cn } from "../../../shared/utils/cn";

/* ------------------------------------------------------------------ */
/*  Motion tokens                                                      */
/* ------------------------------------------------------------------ */

const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.8,
} as const;
const SOFT_SPRING = { stiffness: 160, damping: 22, mass: 0.6 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const list = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = {
  hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};
const slideIn = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE } },
};
const word = {
  hidden: { opacity: 0, y: "0.6em", rotateX: -50 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.7, ease: EASE },
  },
};

/* ------------------------------------------------------------------ */
/*  Shared styles (colors unchanged)                                   */
/* ------------------------------------------------------------------ */

const PANEL =
  "relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-sm sm:p-5 " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]";
const TITLE = "text-[15px] font-semibold text-[var(--foreground)] sm:text-base";
const FOCUS =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50";

const TONES = {
  indigo: {
    ring: "ring-indigo-400/25",
    bg: "bg-indigo-500/12",
    fg: "text-indigo-300",
    glow: "rgba(99,102,241,0.35)",
    solid: "#818cf8",
  },
  green: {
    ring: "ring-[#00b533]/30",
    bg: "bg-[#00b533]/12",
    fg: "text-[#26ae4d]",
    glow: "rgba(0,181,51,0.4)",
    solid: "#00b533",
  },
  amber: {
    ring: "ring-amber-400/25",
    bg: "bg-amber-500/12",
    fg: "text-amber-300",
    glow: "rgba(245,158,11,0.35)",
    solid: "#fbbf24",
  },
  teal: {
    ring: "ring-teal-400/25",
    bg: "bg-teal-500/12",
    fg: "text-teal-300",
    glow: "rgba(20,184,166,0.35)",
    solid: "#2dd4bf",
  },
} as const;

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const TODAY_LESSONS = [
  {
    id: "python-12",
    group: "Python Backend #12",
    time: "14:00 – 16:00",
    roomKey: "room",
    students: 14,
    topic: "Django ORM & QuerySet",
    accent: "green",
  },
  {
    id: "frontend-32",
    group: "Frontend N32",
    time: "16:30 – 18:30",
    roomKey: "room",
    students: 16,
    topic: "8.3 REST API",
    accent: "indigo",
  },
] as const;

const STATS = [
  { key: "groups", value: 3, decimals: 0, icon: BookOpen, tone: "indigo" },
  { key: "students", value: 42, decimals: 0, icon: Users, tone: "green" },
  { key: "lessons", value: 2, decimals: 0, icon: CalendarDays, tone: "amber" },
  {
    key: "attendance",
    value: 92.4,
    decimals: 1,
    icon: CheckCircle2,
    tone: "teal",
  },
] as const;

const WEEK_ACTIVITY = [
  ["mon", 62],
  ["tue", 78],
  ["wed", 54],
  ["thu", 88],
  ["fri", 71],
  ["sat", 40],
  ["sun", 24],
] as const;

const QUICK_ACTIONS = [
  {
    to: "/teacher/schedule",
    key: "schedule",
    icon: CalendarDays,
    tone: "green",
  },
  {
    to: "/teacher/attendance",
    key: "attendance",
    icon: CheckCircle2,
    tone: "teal",
  },
  { to: "/teacher/groups", key: "groups", icon: Layers, tone: "indigo" },
] as const;

const UPCOMING = [
  { key: "u1", time: "14:00", tagKey: "today" },
  { key: "u2", time: "16:30", tagKey: "today" },
  { key: "u3", time: "10:00", tagKey: "tomorrow" },
] as const;

/* Timeline window for the hero "day strip" */
const DAY_START = 8 * 60;
const DAY_END = 20 * 60;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.trim().split(":").map(Number);
  return h * 60 + m;
};
const parseRange = (time: string) => {
  const [a, b] = time.split("–");
  return { start: toMin(a), end: toMin(b) };
};
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

function useNowMinutes() {
  const get = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  };
  const [now, setNow] = useState(get);
  useEffect(() => {
    const id = window.setInterval(() => setNow(get()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function trackPointer(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--x", `${e.clientX - r.left}px`);
  el.style.setProperty("--y", `${e.clientY - r.top}px`);
}

/** Smooth cubic path through points */
function smoothPath(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
}

/* ------------------------------------------------------------------ */
/*  Primitives                                                         */
/* ------------------------------------------------------------------ */

function Spotlight({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style={{
        background: `radial-gradient(200px circle at var(--x, 20%) var(--y, 30%), ${color}, transparent 70%)`,
      }}
    />
  );
}

/** Card that tilts in 3D toward the pointer and lights up under it */
function TiltCard({
  children,
  className,
  glow,
  max = 5,
}: {
  children: ReactNode;
  className?: string;
  glow: string;
  max?: number;
}) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, SOFT_SPRING);
  const ry = useSpring(0, SOFT_SPRING);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    trackPointer(e);
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * max * 2);
    rx.set(-py * max * 2);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={{ scale: 0.98 }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className={cn("group relative", className)}
    >
      <Spotlight color={glow} />
      {children}
    </motion.div>
  );
}

/** Button that gently follows the cursor */
function Magnetic({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, SOFT_SPRING);
  const y = useSpring(0, SOFT_SPRING);
  return (
    <motion.div
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.12);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.2);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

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
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, (v) => `${v.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    if (!inView) return;
    mv.set(value);
    if (reduce) spring.jump(value);
  }, [inView, value, mv, spring, reduce]);

  return <motion.span ref={ref}>{text}</motion.span>;
}

/** Circular progress that draws itself */
function Ring({
  value,
  size = 64,
  stroke = 6,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00b533" />
            <stop offset="100%" stopColor="#26ae4d" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-white/8"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="url(#ring-grad)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: value }}
          transition={{ duration: 1.4, delay: 0.4, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero: live day strip                                               */
/* ------------------------------------------------------------------ */

function DayStrip({ now }: { now: number }) {
  const pct = (m: number) =>
    clamp((m - DAY_START) / (DAY_END - DAY_START)) * 100;
  const nowPct = pct(now);
  const inWindow = now >= DAY_START && now <= DAY_END;
  const hours = [8, 10, 12, 14, 16, 18, 20];

  return (
    <div className="relative mt-2 select-none">
      <div className="relative h-11 rounded-xl border border-[var(--border)] bg-[var(--background)]/40">
        {/* hour grid */}
        {hours.map((h) => (
          <span
            key={h}
            aria-hidden
            className="absolute top-0 h-full w-px bg-white/5"
            style={{ left: `${pct(h * 60)}%` }}
          />
        ))}

        {/* lessons */}
        {TODAY_LESSONS.map((l, i) => {
          const { start, end } = parseRange(l.time);
          const tone = TONES[l.accent];
          const done = now >= end;
          return (
            <motion.div
              key={l.id}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 + i * 0.15, ease: EASE }}
              className="absolute top-1.5 bottom-1.5 origin-left overflow-hidden rounded-lg border"
              style={{
                left: `${pct(start)}%`,
                width: `${pct(end) - pct(start)}%`,
                borderColor: `${tone.solid}66`,
                background: `${tone.solid}${done ? "14" : "30"}`,
              }}
              title={`${l.group} · ${l.time}`}
            >
              <span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-[var(--foreground)]/90">
                <span className="truncate">{l.group}</span>
              </span>
            </motion.div>
          );
        })}

        {/* now marker */}
        {inWindow && (
          <motion.div
            aria-hidden
            className="absolute -top-1.5 -bottom-1.5 w-0.5 rounded-full bg-[#26ae4d] shadow-[0_0_10px_#00b533]"
            initial={{ left: "0%" }}
            animate={{ left: `${nowPct}%` }}
            transition={{ duration: 1.6, delay: 0.6, ease: EASE }}
          >
            <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#00b533]">
              <motion.span
                className="absolute inset-0 rounded-full bg-[#00b533]"
                animate={{ scale: [1, 2.8], opacity: [0.6, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            </span>
          </motion.div>
        )}
      </div>

      <div className="relative mt-1.5 h-3 text-[10px] tabular-nums text-[var(--muted-foreground)]">
        {hours.map((h, i) => (
          <span
            key={h}
            className="absolute -translate-x-1/2"
            style={{
              left: `${pct(h * 60)}%`,
              transform:
                i === 0
                  ? "translateX(0)"
                  : i === hours.length - 1
                    ? "translateX(-100%)"
                    : "translateX(-50%)",
            }}
          >
            {String(h).padStart(2, "0")}:00
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Weekly chart (smooth area, draws itself, hover tooltip)            */
/* ------------------------------------------------------------------ */

function WeekChart() {
  const { t } = useTranslation("teacherDashboard");
  const [active, setActive] = useState<number | null>(null);
  const W = 700;
  const H = 200;
  const padX = 24;
  const padTop = 20;
  const padBottom = 12;

  const pts = useMemo(
    () =>
      WEEK_ACTIVITY.map(([, v], i) => [
        padX + (i * (W - padX * 2)) / (WEEK_ACTIVITY.length - 1),
        padTop + (1 - v / 100) * (H - padTop - padBottom),
      ]) as [number, number][],
    [],
  );
  const line = useMemo(() => smoothPath(pts), [pts]);
  const area = `${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`;

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    let dist = Infinity;
    pts.forEach(([px], i) => {
      const d = Math.abs(px - x);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setActive(best);
  };

  return (
    <div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full touch-none overflow-visible"
          onPointerMove={onMove}
          onPointerLeave={() => setActive(null)}
          role="img"
          aria-label={t("weeklyActivity")}
        >
          <defs>
            <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00b533" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#00b533" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="line-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00b533" />
              <stop offset="100%" stopColor="#26ae4d" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((g) => (
            <line
              key={g}
              x1={0}
              x2={W}
              y1={padTop + g * (H - padTop - padBottom)}
              y2={padTop + g * (H - padTop - padBottom)}
              strokeDasharray="3 6"
              className="stroke-white/8"
            />
          ))}

          <motion.path
            d={area}
            fill="url(#area-fill)"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.5, ease: EASE }}
          />
          <motion.path
            d={line}
            fill="none"
            stroke="url(#line-stroke)"
            strokeWidth={3}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE }}
          />

          {pts.map(([x, y], i) => (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              fill="var(--card)"
              stroke="#26ae4d"
              strokeWidth={2}
              initial={{ r: 0 }}
              whileInView={{ r: active === i ? 6 : 3.5 }}
              animate={{ r: active === i ? 6 : 3.5 }}
              viewport={{ once: true }}
              transition={{
                ...SPRING,
                delay: active === null ? 0.9 + i * 0.07 : 0,
              }}
            />
          ))}

          {active !== null && (
            <line
              x1={pts[active][0]}
              x2={pts[active][0]}
              y1={padTop - 6}
              y2={H}
              strokeDasharray="2 4"
              className="stroke-[#26ae4d]/50"
            />
          )}
        </svg>

        <AnimatePresence>
          {active !== null && (
            <motion.div
              key="tip"
              initial={{ opacity: 0, y: 6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.9 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-[#00b533]/35 bg-[var(--card)] px-2 py-1 text-[11px] font-semibold tabular-nums text-[#26ae4d] shadow-lg"
              style={{
                left: `${(pts[active][0] / W) * 100}%`,
                top: `${(pts[active][1] / H) * 100}%`,
                marginTop: -10,
              }}
            >
              {WEEK_ACTIVITY[active][1]}%
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2 grid grid-cols-7 text-center">
        {WEEK_ACTIVITY.map(([dayKey], i) => (
          <span
            key={dayKey}
            className={cn(
              "text-[10px] font-medium transition-colors duration-200",
              active === i
                ? "text-[#26ae4d]"
                : "text-[var(--muted-foreground)]",
            )}
          >
            {t(`weekdays.${dayKey}`)}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const TeacherDashboardPage = () => {
  const { t, i18n } = useTranslation("teacherDashboard");
  const userName = useAuthStore((s) => s.user?.full_name) ?? "Sardorbek Alimov";
  const now = useNowMinutes();

  /* page scroll progress hairline */
  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const lessons = useMemo(
    () =>
      TODAY_LESSONS.map((l) => {
        const { start, end } = parseRange(l.time);
        const status: "done" | "live" | "next" =
          now >= end ? "done" : now >= start ? "live" : "next";
        return { ...l, start, end, status };
      }),
    [now],
  );

  const nextLesson = lessons.find((l) => l.status !== "done") ?? lessons[0];
  const dayProgress =
    lessons.filter((l) => l.status === "done").length / lessons.length;
  const average = Math.round(
    WEEK_ACTIVITY.reduce((s, [, v]) => s + v, 0) / WEEK_ACTIVITY.length,
  );

  const minsLeft = Math.max(0, Math.round(nextLesson.start - now));
  const countdown =
    nextLesson.status === "live"
      ? t("liveNow", { defaultValue: "Идёт сейчас" })
      : nextLesson.status === "done"
        ? t("allDone", { defaultValue: "Уроки на сегодня завершены" })
        : t("startsIn", {
            defaultValue: "Через {{time}}",
            time:
              minsLeft >= 60
                ? `${Math.floor(minsLeft / 60)} ${t("hShort", { defaultValue: "ч" })} ${minsLeft % 60} ${t("mShort", { defaultValue: "мин" })}`
                : `${minsLeft} ${t("mShort", { defaultValue: "мин" })}`,
          });

  const dateLabel = new Date().toLocaleDateString(i18n.language, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const greetingWords = `${t("greeting")},`.split(" ");

  return (
    <MotionConfig reducedMotion="user">
      {/* scroll progress */}
      <motion.div
        aria-hidden
        style={{ scaleX: progressX }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-2 sm:gap-6 sm:px-6 lg:px-8"
      >
        {/* ===================== HERO ===================== */}
        <motion.section
          variants={fadeUp}
          className="relative overflow-hidden rounded-3xl border border-[#00b533]/25 bg-[linear-gradient(120deg,rgba(0,181,51,0.16)_0%,rgba(0,181,51,0.05)_45%,rgba(15,23,42,0.0)_100%)] px-5 py-6 sm:px-8 sm:py-8"
        >
          {/* drifting aurora */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(0,181,51,0.26),transparent_70%)]"
            animate={{
              x: [0, -40, 10, 0],
              y: [0, 30, -10, 0],
              scale: [1, 1.18, 1.05, 1],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(38,174,77,0.16),transparent_70%)]"
            animate={{ x: [0, 60, -20, 0], y: [0, -20, 20, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -left-20 top-1/4 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.12),transparent_70%)]"
            animate={{ x: [0, 30, 0], y: [0, 40, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* fine grid */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
          />

          <div className="relative z-10 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-center">
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#00b533]/35 bg-[#00b533]/12 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#26ae4d]">
                  <motion.span
                    animate={{ rotate: [0, 18, -12, 0], scale: [1, 1.2, 1] }}
                    transition={{
                      duration: 3.2,
                      repeat: Infinity,
                      repeatDelay: 2,
                      ease: "easeInOut",
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                  </motion.span>
                  {t("welcomeBadge")}
                </span>
                <span className="text-[11px] font-medium capitalize text-[var(--muted-foreground)]">
                  {dateLabel}
                </span>
              </div>

              <motion.h1
                variants={list}
                className="flex flex-wrap gap-x-3 text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] [perspective:600px] sm:text-3xl lg:text-[40px]"
              >
                {greetingWords.map((w, i) => (
                  <motion.span key={i} variants={word} className="inline-block">
                    {w}
                  </motion.span>
                ))}
                <motion.span
                  variants={word}
                  className="inline-block bg-[linear-gradient(90deg,#00b533,#26ae4d,#00b533)] bg-[length:200%_100%] bg-clip-text text-transparent"
                  animate={{ backgroundPosition: ["0% 0%", "200% 0%"] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                >
                  {userName}!
                </motion.span>
              </motion.h1>

              <p className="max-w-2xl text-sm text-[var(--muted-foreground)] sm:text-[15px]">
                {t("subtitleBefore")}{" "}
                <span className="font-semibold text-[#26ae4d]">
                  {TODAY_LESSONS.length}
                </span>{" "}
                {t("subtitleAfter")}
              </p>

              <div className="mt-1 flex items-center gap-4">
                <Ring value={Math.max(dayProgress, 0.02)} size={56} stroke={5}>
                  <span className="text-[11px] font-bold tabular-nums text-[var(--foreground)]">
                    {Math.round(dayProgress * 100)}%
                  </span>
                </Ring>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {t("dayProgress", { percent: Math.round(dayProgress * 100) })}
                </span>
              </div>

              <DayStrip now={now} />
            </div>

            {/* next lesson */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={SPRING}
              className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_30px_-20px_rgba(0,0,0,0.7)] backdrop-blur-md"
            >
              {/* shimmering edge */}
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.06),transparent)]"
                animate={{ left: ["-50%", "150%"] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  repeatDelay: 4,
                  ease: "easeInOut",
                }}
              />
              <div className="relative mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {t("nextLesson")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00b533]/12 px-2 py-0.5 text-[10px] font-semibold text-[#26ae4d]">
                  <Clock className="h-3 w-3" />
                  {nextLesson.time}
                </span>
              </div>

              <div className="relative text-base font-semibold text-[var(--foreground)]">
                {nextLesson.group}
              </div>
              <div className="relative mt-0.5 text-xs text-[var(--muted-foreground)]">
                {nextLesson.topic}
              </div>

              <div className="relative mt-3 flex items-center gap-2 text-[11px] font-semibold text-[#26ae4d]">
                {nextLesson.status === "live" && (
                  <span className="relative h-2 w-2 rounded-full bg-[#00b533]">
                    <motion.span
                      className="absolute inset-0 rounded-full bg-[#00b533]"
                      animate={{ scale: [1, 2.6], opacity: [0.6, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                    />
                  </span>
                )}
                <AnimatePresence mode="wait">
                  <motion.span
                    key={countdown}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    {countdown}
                  </motion.span>
                </AnimatePresence>
              </div>

              <Magnetic>
                <Link
                  to={`/teacher/attendance/${nextLesson.id}`}
                  className={cn(
                    "group relative mt-3 inline-flex w-full items-center justify-center gap-1.5 overflow-hidden rounded-lg bg-[#00b533] px-3 py-2.5 text-xs font-semibold text-white shadow-[0_8px_24px_-10px_#00b533] transition-[background-color,transform,box-shadow] duration-200 hover:bg-[#00992b] hover:shadow-[0_12px_28px_-10px_#00b533] active:scale-[0.97]",
                    FOCUS,
                  )}
                >
                  {t("takeAttendance")}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Magnetic>
            </motion.div>
          </div>
        </motion.section>

        {/* ===================== STATS ===================== */}
        <motion.section
          variants={list}
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          {STATS.map((s) => {
            const tone = TONES[s.tone];
            const Icon = s.icon;
            return (
              <motion.div key={s.key} variants={fadeUp}>
                <TiltCard
                  glow={tone.glow}
                  className="flex h-full items-center gap-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_24px_-16px_rgba(0,0,0,0.6)] backdrop-blur-sm"
                >
                  <span
                    className={cn(
                      "relative grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-6deg]",
                      tone.bg,
                      tone.ring,
                    )}
                  >
                    <Icon className={cn("h-5 w-5", tone.fg)} />
                  </span>
                  <div className="relative min-w-0">
                    <div className="truncate text-[11px] font-medium tracking-wide text-[var(--muted-foreground)]">
                      {t(`stats.${s.key}`)}
                    </div>
                    <div className="mt-0.5 text-xl font-bold leading-none tabular-nums text-[var(--foreground)] sm:text-2xl">
                      <AnimatedNumber
                        value={s.value}
                        suffix={t(`statsSuffix.${s.key}`)}
                        decimals={s.decimals}
                      />
                    </div>
                  </div>
                  {/* accent line that grows on hover */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                    style={{ background: tone.solid }}
                  />
                </TiltCard>
              </motion.div>
            );
          })}
        </motion.section>

        {/* ===================== MAIN GRID ===================== */}
        <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          <motion.div variants={fadeUp} className="flex flex-col gap-5">
            {/* schedule */}
            <section className={PANEL}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="relative mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#00b533] shadow-[0_0_8px_#00b533]">
                    <motion.span
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-[#00b533]"
                      animate={{ scale: [1, 2.6], opacity: [0.6, 0] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                  </span>
                  <div>
                    <h2 className={TITLE}>{t("scheduleTitle")}</h2>
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {t("scheduleSubtitle")}
                    </p>
                  </div>
                </div>
                <Link
                  to="/teacher/schedule"
                  className={cn(
                    "group inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#26ae4d] transition-colors hover:bg-[#00b533]/10",
                    FOCUS,
                  )}
                >
                  {t("viewAll")}
                  <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>

              <motion.ul variants={list} className="flex flex-col gap-2.5">
                {lessons.map((lesson) => {
                  const tone = TONES[lesson.accent];
                  const progress = clamp(
                    (now - lesson.start) / (lesson.end - lesson.start),
                  );
                  return (
                    <motion.li key={lesson.id} variants={slideIn}>
                      <motion.div
                        onPointerMove={trackPointer}
                        whileHover={{ x: 4 }}
                        transition={SPRING}
                        className={cn(
                          "group relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-[var(--background)]/40 p-3 transition-colors duration-300 hover:border-[#00b533]/35 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-3.5",
                          lesson.status === "live"
                            ? "border-[#00b533]/40"
                            : "border-[var(--border)]",
                          lesson.status === "done" && "opacity-70",
                        )}
                      >
                        <Spotlight color="rgba(0,181,51,0.10)" />

                        {/* lesson progress along the bottom edge */}
                        {lesson.status !== "next" && (
                          <motion.span
                            aria-hidden
                            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: progress }}
                            transition={{
                              duration: 1.2,
                              delay: 0.6,
                              ease: EASE,
                            }}
                          />
                        )}

                        <div className="relative flex min-w-0 items-start gap-3 sm:items-center">
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold tabular-nums sm:text-xs",
                              tone.bg,
                              tone.ring,
                              tone.fg,
                            )}
                          >
                            <Clock className="h-3 w-3" />
                            {lesson.time}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                                {lesson.group}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#00b533]/30 bg-[#00b533]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#26ae4d]">
                                {lesson.status === "live" && (
                                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00b533]" />
                                )}
                                {lesson.status === "live"
                                  ? t("liveNow", {
                                      defaultValue: "Идёт сейчас",
                                    })
                                  : lesson.status === "done"
                                    ? t("finished", {
                                        defaultValue: "Завершён",
                                      })
                                    : t("today")}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--muted-foreground)] sm:text-xs">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {t(lesson.roomKey)}
                              </span>
                              <span aria-hidden>•</span>
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {t("students", { count: lesson.students })}
                              </span>
                              <span aria-hidden>•</span>
                              <span className="inline-flex items-center gap-1">
                                <GraduationCap className="h-3 w-3" />
                                {lesson.topic}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Link
                          to={`/teacher/attendance/${lesson.id}`}
                          className={cn(
                            "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-[color,background-color,border-color,transform] duration-200 hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#26ae4d] active:scale-[0.97]",
                            FOCUS,
                          )}
                        >
                          {t("takeAttendance")}
                        </Link>
                      </motion.div>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </section>

            {/* weekly activity */}
            <section className={PANEL}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <TrendingUp className="h-4 w-4 text-[#26ae4d]" />
                  <h2 className={TITLE}>{t("weeklyActivity")}</h2>
                </div>
                <span className="rounded-full border border-[#00b533]/25 bg-[#00b533]/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#26ae4d]">
                  {t("average", { percent: average })}
                </span>
              </div>
              <WeekChart />
            </section>
          </motion.div>

          <motion.div variants={fadeUp} className="flex flex-col gap-5">
            {/* quick actions */}
            <section className={PANEL}>
              <div className="mb-3 flex items-center gap-2.5">
                <motion.span
                  whileHover={{ rotate: 90 }}
                  transition={SPRING}
                  className="grid"
                >
                  <Plus className="h-4 w-4 text-[#26ae4d]" />
                </motion.span>
                <h2 className={TITLE}>{t("quickActions")}</h2>
              </div>
              <motion.div variants={list} className="flex flex-col gap-2">
                {QUICK_ACTIONS.map((a) => {
                  const tone = TONES[a.tone];
                  const Icon = a.icon;
                  return (
                    <motion.div
                      key={a.to}
                      variants={slideIn}
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.98 }}
                      transition={SPRING}
                    >
                      <Link
                        to={a.to}
                        onPointerMove={trackPointer}
                        className={cn(
                          "group relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]/40 px-3 py-2.5 transition-colors duration-300 hover:border-[#00b533]/35 hover:bg-[#00b533]/8",
                          FOCUS,
                        )}
                      >
                        <Spotlight
                          color={tone.glow.replace(/0\.\d+\)/, "0.14)")}
                        />
                        <span className="relative flex items-center gap-2.5">
                          <span
                            className={cn(
                              "grid h-8 w-8 place-items-center rounded-lg ring-1 ring-inset transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6",
                              tone.bg,
                              tone.ring,
                            )}
                          >
                            <Icon className={cn("h-4 w-4", tone.fg)} />
                          </span>
                          <span className="text-xs font-semibold text-[var(--foreground)] sm:text-sm">
                            {t(`actions.${a.key}`)}
                          </span>
                        </span>
                        <ChevronRight className="relative h-4 w-4 text-[var(--muted-foreground)] transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-[#26ae4d]" />
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </section>

            {/* upcoming — a real sequence, so a timeline fits */}
            <section className={PANEL}>
              <div className="mb-3 flex items-center gap-2.5">
                <CalendarDays className="h-4 w-4 text-[#26ae4d]" />
                <h2 className={TITLE}>{t("upcoming")}</h2>
              </div>
              <motion.ul
                variants={list}
                className="relative flex flex-col gap-1"
              >
                <motion.span
                  aria-hidden
                  className="absolute bottom-3 left-[11px] top-3 w-px origin-top bg-[linear-gradient(180deg,#00b533,transparent)]"
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
                />
                {UPCOMING.map((u) => (
                  <motion.li
                    key={u.key}
                    variants={slideIn}
                    whileHover={{ x: 3 }}
                    transition={SPRING}
                    className="group relative flex items-start gap-3 rounded-xl border border-transparent px-1.5 py-2 transition-colors hover:border-[var(--border)] hover:bg-[var(--background)]/40"
                  >
                    <span className="relative z-10 mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--card)] ring-1 ring-[#00b533]/40">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#00b533] transition-transform duration-300 group-hover:scale-150" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-[var(--foreground)] sm:text-sm">
                        {t(`upcomingItems.${u.key}`)}
                      </div>
                      <div className="mt-0.5 text-[11px] tabular-nums text-[var(--muted-foreground)]">
                        {u.time} • {t(u.tagKey)}
                      </div>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            </section>
          </motion.div>
        </div>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherDashboardPage;
