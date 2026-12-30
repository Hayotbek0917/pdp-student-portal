// pages/SupportPages/dashboard/Dashboard.tsx
import { useState, useCallback, useEffect } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import confetti from "canvas-confetti";
import { Plus } from "lucide-react";

import { SupportStatsandGrids } from "../../../features/support-dashboard/components/SupportStatsandGrids";
import { ScheduledForToday } from "../../../features/support-dashboard/components/ScheduledForToday";
import AddWorkTime from "../../../features/support-dashboard/components/ui/AddWorkTime";
import { SupportChat } from "../../../features/support-dashboard";

import shapka from "../../../shared/assets/images/shapka-sayta.jpeg";
import lightShapka from "../../../shared/assets/images/shapka-sayta-light-v.jpeg";

/* ----------------------------- MOTION ----------------------------- */

const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const softSpring = { type: "spring", stiffness: 220, damping: 26 } as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: softSpring },
};

const greetingVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: spring },
};

/* ----------------------------- MOCK DATA ----------------------------- */

const MOCK_SCHEDULED = [
  {
    id: 1,
    studentName: "Azizbek Karimov",
    timeRange: "14:00 - 15:00",
    group: "Frontend N32",
    topic: "React Context API",
    status: "approved" as const,
  },
  {
    id: 2,
    studentName: "Diyor Rustamov",
    timeRange: "15:30 - 16:30",
    group: "Frontend N32",
    topic: "Async / Await xatolari",
    status: "pending" as const,
  },
  {
    id: 3,
    studentName: "Kamola Nurmatova",
    timeRange: "17:00 - 18:00",
    group: "Web Dasturlash #08",
    topic: "Responsive Flexbox",
    status: "pending" as const,
  },
];

const MOCK_CHATS = [
  {
    id: 1,
    name: "Azizbek Karimov",
    time: "21:40",
    message: "Va alaykum assalom! Zo'r, 304-xonada kutaman.",
  },
  {
    id: 2,
    name: "Diyor Rustamov",
    time: "19:15",
    message: "Ustoz, ertaga soat 15:00 ga qo'shimcha darsga kelsam bo'ladimi?",
  },
  {
    id: 3,
    name: "Kamola Nurmatova",
    time: "18:05",
    message: "17:00 da Flexbox bo'yicha savollarim bor edi, yozilib qo'ydim.",
  },
];

const MOCK_STATS = {
  totalStudents: 10,
  todayVisitors: 3,
  approved: 1,
  chats: 3,
};

const MOCK_USER = {
  dateLabel: "Dushanba, 28-Dekabr",
  name: "Jasurbek Abdullayev",
};

/* ----------------------------- THEME HOOK ----------------------------- */

function useIsDark() {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setIsDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

/* --------------------------- HERO BACKDROP --------------------------- */

function HeroBackdrop({ isDark }: { isDark: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-72 w-full overflow-hidden rounded-b-[2rem] dark:rounded-none sm:h-80 lg:h-96"
    >
      <div className="relative size-full dark:[mask-image:linear-gradient(to_right,transparent_0%,#000_12%,#000_88%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_30%,rgba(0,0,0,0.45)_68%,transparent_100%)] dark:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,#000_12%,#000_88%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_30%,rgba(0,0,0,0.45)_68%,transparent_100%)] dark:[mask-composite:intersect] dark:[-webkit-mask-composite:source-in]">
        <img
          src={isDark ? shapka : lightShapka}
          alt=""
          aria-hidden
          className="size-full scale-110 object-cover object-center opacity-100 will-change-transform animate-[heroDrift_22s_ease-in-out_infinite] motion-reduce:animate-none"
        />

        {isDark ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[#04100b]/90 via-[#04100b]/55 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_10%_45%,rgba(16,185,129,0.30),transparent_65%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.09),transparent_60%)]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--pdp-app-bg)]/40 to-[var(--pdp-app-bg)]" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--pdp-card-bg)]/75 via-[var(--pdp-card-bg)]/30 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_10%_45%,rgba(16,185,129,0.12),transparent_65%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[var(--pdp-card-bg)]" />
          </>
        )}

        {/* sheen */}
        <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent blur-2xl animate-[sheen_12s_ease-in-out_infinite] motion-reduce:animate-none" />
        {/* bottom hairline */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
      </div>
    </div>
  );
}

/* ----------------------------- GREETING ----------------------------- */

function Greeting({
  title,
  kicker,
  subtitle,
  isDark,
  action,
}: {
  title: string;
  kicker: string;
  subtitle: string;
  isDark: boolean;
  action?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 220], [0, -40]);
  const opacity = useTransform(scrollY, [0, 200], [1, 0]);

  return (
    <motion.div
      style={reduce ? undefined : { y, opacity }}
      className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 pt-10 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pt-12 lg:px-8 lg:pt-24"
    >
      <motion.div
        variants={greetingVariants}
        initial="hidden"
        animate="show"
        className="flex min-w-0 flex-col gap-3"
      >
        <div className="flex items-center gap-4">
          <motion.span
            initial={reduce ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 20 }}
            className="h-12 w-[4px] shrink-0 origin-top rounded-full bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 shadow-[0_0_18px_rgba(52,211,153,0.8)] sm:h-14 lg:h-16"
          />
          <motion.h1
            variants={lineVariants}
            className={`min-w-0 break-words text-[2rem] font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.02] ${
              isDark
                ? "text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)]"
                : "text-[var(--foreground)] drop-shadow-[0_2px_12px_rgba(255,255,255,0.7)]"
            }`}
          >
            {title}{" "}
            <span className="inline-block origin-[70%_70%] animate-[wave_2s_ease-in-out_infinite] drop-shadow-[0_0_16px_rgba(251,191,36,0.4)] motion-reduce:animate-none">
              👋
            </span>
          </motion.h1>
        </div>

        <motion.p
          variants={lineVariants}
          className={`flex flex-wrap items-center gap-x-2 gap-y-1 pl-[20px] text-sm sm:pl-[22px] sm:text-base lg:pl-[24px] ${
            isDark ? "text-white/65" : "text-[var(--foreground)]/75"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300 sm:text-xs">
            <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            {kicker}
          </span>
          <span
            className={isDark ? "text-white/35" : "text-[var(--foreground)]/40"}
          >
            ·
          </span>
          <span className="font-medium">{subtitle}</span>
        </motion.p>
      </motion.div>

      {action && (
        <motion.div variants={lineVariants} className="shrink-0">
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}

/* ------------------------------- PAGE -------------------------------- */

export default function SupportDashboardPage() {
  const { t } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;
  const isDark = useIsDark();

  // состояние модалки AddWorkTime
  const [addOpen, setAddOpen] = useState(false);

  const pendingCount = MOCK_SCHEDULED.filter(
    (s) => s.status === "pending",
  ).length;

  const handleApprove = useCallback(
    (id: string | number) => {
      console.log("approve", id);
      if (!reduce) {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          disableForReducedMotion: true,
        });
      }
    },
    [reduce],
  );

  const handleSubmitWorkTime = useCallback(
    (payload: unknown) => {
      console.log("new work time", payload);
      if (!reduce) {
        confetti({
          particleCount: 80,
          spread: 90,
          origin: { y: 0.55 },
          disableForReducedMotion: true,
        });
      }
    },
    [reduce],
  );

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-6 tabular-nums sm:px-6 sm:py-8 lg:px-8">
        <HeroBackdrop isDark={isDark} />

        <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-6 sm:gap-7 lg:gap-8">
          <Greeting
            title={`Salom, ${MOCK_USER.name.split(" ")[0]}`}
            kicker="Support paneli"
            subtitle={MOCK_USER.dateLabel}
            isDark={isDark}
            action={
              <motion.button
                type="button"
                onClick={() => setAddOpen(true)}
                whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                transition={spring}
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-br from-[#00b533] to-[#00a32e] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_30px_-8px_rgba(0,181,51,0.55)] ring-1 ring-white/15 transition-shadow hover:shadow-[0_16px_40px_-10px_rgba(0,181,51,0.7)]"
              >
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/20 transition-transform duration-300 group-hover:rotate-90">
                  <Plus className="size-4" />
                </span>
                Add Work Time
              </motion.button>
            }
          />

          <motion.div
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="@container relative z-10 flex w-full flex-col gap-4 sm:gap-5 lg:gap-6"
          >
            {/* Stats */}
            <motion.div variants={rise}>
              <SupportStatsandGrids
                totalStudents={MOCK_STATS.totalStudents}
                todayVisitors={MOCK_STATS.todayVisitors}
                approved={MOCK_STATS.approved}
                chats={MOCK_STATS.chats}
              />
            </motion.div>

            {/* Main grid */}
            <motion.div
              variants={rise}
              className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6"
            >
              <div className="min-w-0 lg:col-span-7 xl:col-span-8">
                <ScheduledForToday
                  items={MOCK_SCHEDULED}
                  onApprove={handleApprove}
                />
              </div>

              <div className="min-w-0 lg:col-span-5 xl:col-span-4">
                <SupportChat chats={MOCK_CHATS} />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </main>

      {/* модалка */}
      <AddWorkTime
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleSubmitWorkTime}
      />
    </MotionConfig>
  );
}
