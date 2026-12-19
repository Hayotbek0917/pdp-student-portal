import { memo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Plus, Calendar, Clock } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};

const dayVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

interface ScheduleItem {
  time: string;
  title: string;
  meta: string;
  room: string;
}

interface DaySchedule {
  id: string;
  day: string;
  count: number;
  isToday?: boolean;
  items: ScheduleItem[];
}

const schedule: DaySchedule[] = [
  {
    id: "mon",
    day: "Dushanba",
    count: 1,
    items: [
      {
        time: "10:00 - 12:00",
        title: "Frontend N32",
        meta: "JavaScript & TypeScript • 12 o'quvchi",
        room: "105-xona",
      },
    ],
  },
  {
    id: "tue",
    day: "Seshanba",
    count: 2,
    items: [
      {
        time: "14:00 - 16:00",
        title: "Python Backend #12",
        meta: "Python & Django • 14 o'quvchi",
        room: "304-xona (IT Lab)",
      },
      {
        time: "16:30 - 18:30",
        title: "Web Dasturlash #08",
        meta: "Frontend React & Tailwind • 16 o'quvchi",
        room: "201-xona",
      },
    ],
  },
  {
    id: "wed",
    day: "Chorshanba",
    count: 1,
    items: [
      {
        time: "10:00 - 12:00",
        title: "Frontend N32",
        meta: "JavaScript & TypeScript • 12 o'quvchi",
        room: "105-xona",
      },
    ],
  },
  {
    id: "thu",
    day: "Payshanba",
    count: 2,
    isToday: true,
    items: [
      {
        time: "14:00 - 16:00",
        title: "Python Backend #12",
        meta: "Python & Django • 14 o'quvchi",
        room: "304-xona (IT Lab)",
      },
      {
        time: "16:30 - 18:30",
        title: "Web Dasturlash #08",
        meta: "Frontend React & Tailwind • 16 o'quvchi",
        room: "201-xona",
      },
    ],
  },
  {
    id: "fri",
    day: "Juma",
    count: 1,
    items: [
      {
        time: "10:00 - 12:00",
        title: "Frontend N32",
        meta: "JavaScript & TypeScript • 12 o'quvchi",
        room: "105-xona",
      },
    ],
  },
  {
    id: "sat",
    day: "Shanba",
    count: 2,
    items: [
      {
        time: "14:00 - 16:00",
        title: "Python Backend #12",
        meta: "Python & Django • 14 o'quvchi",
        room: "304-xona (IT Lab)",
      },
      {
        time: "16:30 - 18:30",
        title: "Web Dasturlash #08",
        meta: "Frontend React & Tailwind • 16 o'quvchi",
        room: "201-xona",
      },
    ],
  },
];

const DayCard = memo(function DayCard({
  day,
  reduce,
}: {
  day: DaySchedule;
  reduce: boolean;
}) {
  const { isToday } = day;

  return (
    <motion.article
      variants={dayVariants}
      className={`flex flex-col overflow-hidden rounded-[16px] border
                  transition-colors duration-300 ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)]"}`}
      style={
        isToday
          ? {
              backgroundColor: "var(--pdp-card-bg)",
              borderColor: "#22c55e",
            }
          : {
              backgroundColor: "var(--pdp-card-bg)",
              borderColor: "var(--pdp-card-border)",
            }
      }
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 sm:px-5"
        style={
          isToday
            ? {
                backgroundColor: "#22c55e",
              }
            : {
                backgroundColor: "var(--pdp-stat-bg)",
                borderBottom: "1px solid var(--pdp-card-border)",
              }
        }
      >
        <span
          className="text-[13px] sm:text-[14px] font-semibold"
          style={{
            color: isToday ? "#06210f" : "var(--foreground)",
          }}
        >
          {day.day}
        </span>

        <div className="flex items-center gap-2">
          {isToday && (
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase
                         bg-[rgba(6,33,15,0.16)] text-[#06210f]"
            >
              BUGUN
            </span>
          )}
          <span
            className="text-[11px] font-medium"
            style={{
              color: isToday ? "#06210f" : "var(--pdp-stat-fg-muted)",
            }}
          >
            {day.count} ta dars
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        {day.items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-[12px] border p-3.5"
            style={{
              backgroundColor: "var(--pdp-stat-bg)",
              borderColor: "var(--pdp-card-border)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#22c55e] tabular-nums">
                <Clock className="size-3.5" />
                {item.time}
              </span>
              <span
                className="text-[10px] font-medium truncate"
                style={{ color: "var(--pdp-stat-fg-muted)" }}
              >
                {item.room}
              </span>
            </div>

            <p
              className="mt-2 text-[13px] sm:text-[14px] font-bold"
              style={{ color: "var(--foreground)" }}
            >
              {item.title}
            </p>
            <p
              className="mt-0.5 text-[11px] sm:text-[12px]"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              {item.meta}
            </p>
          </div>
        ))}
      </div>
    </motion.article>
  );
});

const TeacherSchedulePage = () => {
  const reduce = useReducedMotion() ?? false;

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        {/* Top header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1
              className="font-heading text-[22px] sm:text-[26px] font-bold tracking-[-0.02em]"
              style={{ color: "var(--foreground)" }}
            >
              Haftalik dars jadvali
            </h1>
            <p
              className="mt-1 text-[12px] sm:text-[13px]"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              Payshanba, 17-Dekabr, 2026
            </p>
          </div>

          <button
            type="button"
            className="pdp-focus inline-flex w-fit items-center gap-1.5 rounded-[10px]
                       bg-[#22c55e] px-4 py-2.5 text-[12px] sm:text-[13px] font-semibold
                       text-[#06210f] transition-colors hover:bg-[#16a34a] active:scale-[0.98]"
          >
            <Plus className="size-4" />
            Dars jadvali qo'shish
          </button>
        </header>

        {/* Info card */}
        <section
          className="flex flex-col gap-4 rounded-[16px] border px-4 py-4 sm:px-5
                     sm:flex-row sm:items-center sm:justify-between"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          <div>
            <h2
              className="font-heading text-[14px] sm:text-[15px] font-semibold tracking-[-0.02em]"
              style={{ color: "var(--foreground)" }}
            >
              Haftalik dars jadvali
            </h2>
            <p
              className="mt-0.5 text-[11px] sm:text-[12px]"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              Hafta kunlari kesimida barcha guruhlar va xonalar taqsimoti
            </p>
          </div>

          <span
            className="inline-flex w-fit items-center gap-1.5 rounded-[10px] border px-3 py-1.5
                       text-[11px] sm:text-[12px] font-semibold"
            style={{
              backgroundColor: "rgba(34,197,94,0.12)",
              borderColor: "rgba(34,197,94,0.3)",
              color: "#4ade80",
            }}
          >
            <Calendar className="size-3.5" />
            Bugun: Payshanba
          </span>
        </section>

        {/* Weekly grid */}
        <motion.div
          variants={listVariants}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {schedule.map((day) => (
            <DayCard key={day.id} day={day} reduce={reduce} />
          ))}
        </motion.div>
      </div>
    </main>
  );
};

export default TeacherSchedulePage;
