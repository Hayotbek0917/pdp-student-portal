// pages/SupportPages/dashboard/Dashboard.tsx
import { useState, useCallback } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import confetti from "canvas-confetti";

import { SupportWelcomeHeader } from "../../../features/support-dashboard/components/SupportWelcomeHeader";
import { SupportStatsandGrids } from "../../../features/support-dashboard/components/SupportStatsandGrids";
import { ScheduledForToday } from "../../../features/support-dashboard/components/ScheduledForToday";
import AddWorkTime from "../../../features/support-dashboard/components/ui/AddWorkTime";
import { SupportChat } from "../../../features/support-dashboard";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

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

/* ------------------------------- PAGE -------------------------------- */

export default function SupportDashboardPage() {
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion();

  // состояние модалки AddWorkTime
  const [addOpen, setAddOpen] = useState(false);

  const pendingCount = MOCK_SCHEDULED.filter(
    (s) => s.status === "pending",
  ).length;

  const handleApprove = useCallback(
    (id: (typeof MOCK_SCHEDULED)[number]["id"]) => {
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-clip tabular-nums">
        <div className="mx-auto max-w-[1600px] space-y-4 px-4 pt-6 sm:space-y-5 sm:px-6 lg:px-8">
          <SupportWelcomeHeader
            dateLabel={MOCK_USER.dateLabel}
            name={MOCK_USER.name}
            todayCount={MOCK_STATS.todayVisitors}
            pendingCount={pendingCount}
            onAddSlot={() => setAddOpen(true)} // ← открывает модалку
          />

          <SupportStatsandGrids
            totalStudents={MOCK_STATS.totalStudents}
            todayVisitors={MOCK_STATS.todayVisitors}
            approved={MOCK_STATS.approved}
            chats={MOCK_STATS.chats}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ ...SPRING, delay: 0.2 }}
              className="min-w-0 lg:col-span-7"
            >
              <ScheduledForToday
                items={MOCK_SCHEDULED}
                onApprove={handleApprove}
              />
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ ...SPRING, delay: 0.3 }}
              className="min-w-0 lg:col-span-5"
            >
              <SupportChat chats={MOCK_CHATS} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* модалка */}
      <AddWorkTime
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleSubmitWorkTime}
      />
    </MotionConfig>
  );
}
