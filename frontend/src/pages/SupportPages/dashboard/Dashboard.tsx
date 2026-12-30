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

import { SupportWelcomeHeader } from "../../../features/support-dashboard/components/SupportWelcomeHeader";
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
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: softSpring },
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
      className="pointer-events-none absolute left-0 inset-x-0 top-0 h-64 w-full overflow-hidden rounded-2xl dark:rounded-none sm:h-72 lg:h-80"
    >
      <div className="relative size-full dark:[mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_28%,rgba(0,0,0,0.4)_65%,transparent_100%)] dark:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_28%,rgba(0,0,0,0.4)_65%,transparent_100%)] dark:[mask-composite:intersect] dark:[-webkit-mask-composite:source-in]">
        <img
          src={isDark ? shapka : lightShapka}
          alt=""
          aria-hidden
          className="size-full scale-105 object-cover object-center opacity-100 will-change-transform animate-[heroDrift_20s_ease-in-out_infinite] motion-reduce:animate-none"
        />

        {isDark ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[#04100b]/85 via-[#04100b]/45 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.28),transparent_65%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--pdp-app-bg)]/35 to-[var(--pdp-app-bg)]" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--pdp-card-bg)]/70 via-[var(--pdp-card-bg)]/25 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.10),transparent_65%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[var(--pdp-card-bg)]" />
          </>
        )}

        <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/8 to-transparent blur-2xl animate-[sheen_11s_ease-in-out_infinite] motion-reduce:animate-none" />
      </div>
    </div>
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
      // здесь позже можно добавить в локальный стейт / вызвать API
    },
    [reduce],
  );

  const { scrollY } = useScroll();
  const headerY = useTransform(scrollY, [0, 220], [0, -36]);
  const headerOpacity = useTransform(scrollY, [0, 200], [1, 0]);

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-4 py-6 tabular-nums sm:px-6 sm:py-7 lg:px-8">
        <HeroBackdrop isDark={isDark} />

        <motion.div
          style={reduce ? undefined : { y: headerY, opacity: headerOpacity }}
          className="relative z-10 mx-auto w-full max-w-[1600px]"
        >
          <SupportWelcomeHeader
            dateLabel={MOCK_USER.dateLabel}
            name={MOCK_USER.name}
            todayCount={MOCK_STATS.todayVisitors}
            pendingCount={pendingCount}
            onAddSlot={() => setAddOpen(true)}
          />
        </motion.div>

        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="@container relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-4 sm:gap-5 lg:gap-6"
        >
          <motion.div variants={rise}>
            <SupportStatsandGrids
              totalStudents={MOCK_STATS.totalStudents}
              todayVisitors={MOCK_STATS.todayVisitors}
              approved={MOCK_STATS.approved}
              chats={MOCK_STATS.chats}
            />
          </motion.div>

          <motion.div
            variants={rise}
            className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
          >
            <div className="min-w-0 lg:col-span-7">
              <ScheduledForToday
                items={MOCK_SCHEDULED}
                onApprove={handleApprove}
              />
            </div>

            <div className="min-w-0 lg:col-span-5">
              <SupportChat chats={MOCK_CHATS} />
            </div>
          </motion.div>
        </motion.div>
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
