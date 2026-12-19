import { memo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const lessons = [
  {
    id: "1",
    time: "14:00 - 16:00",
    title: "Python Backend #12",
    meta: "304-xona (IT Lab) • 14 o'quvchi • Django ORM & QuerySet",
    isToday: true,
  },
  {
    id: "2",
    time: "16:30 - 18:30",
    title: "Frontend N32",
    meta: "201-xona • 16 o'quvchi • 8.3 REST API",
    isToday: true,
  },
];

export const TodayLessonsSchedule = memo(function TodayLessonsSchedule() {
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: EASE, delay: 0.2 }}
      className="relative overflow-hidden rounded-[16px] border p-5 sm:p-6"
      style={{
        backgroundColor: "var(--pdp-card-bg)",
        borderColor: "var(--pdp-card-border)",
      }}
    >
      <div className="relative z-10 mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="relative inline-flex size-2 rounded-full bg-[#22c55e]">
              {!reduce && (
                <span
                  className="pdp-ping absolute inset-0 rounded-full bg-[#22c55e]"
                  aria-hidden="true"
                />
              )}
            </span>
            <h3
              className="font-heading text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em]"
              style={{ color: "var(--foreground)" }}
            >
              Bugungi darslar jadvali
            </h3>
          </div>
          <p
            className="mt-1 text-[11px] sm:text-[12px]"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            Payshanba kuni o'tiladigan mashg'ulotlar
          </p>
        </div>

        <button
          type="button"
          className="pdp-focus inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] sm:text-[12px] font-semibold text-[#22c55e] transition-opacity hover:opacity-80"
        >
          To'liq jadval
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      <motion.ul
        variants={listVariants}
        initial={reduce ? false : "hidden"}
        animate="show"
        className="relative z-10 space-y-3"
      >
        {lessons.map((lesson) => (
          <motion.li
            key={lesson.id}
            variants={rowVariants}
            className={`group flex flex-col gap-3 rounded-[12px] border p-4
                        sm:flex-row sm:items-center sm:justify-between
                        transition-colors duration-300
                        ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)]"}`}
            style={{
              backgroundColor: "var(--pdp-stat-bg)",
              borderColor: "var(--pdp-card-border)",
            }}
          >
            <div className="flex min-w-0 items-center gap-4">
              <span
                className="shrink-0 rounded-[10px] px-3.5 py-2.5 text-[12px] font-semibold tabular-nums
                           border"
                style={{
                  backgroundColor: "rgba(34,197,94,0.14)",
                  color: "#4ade80",
                  borderColor: "rgba(34,197,94,0.25)",
                }}
              >
                {lesson.time}
              </span>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className="truncate text-[13px] sm:text-[15px] font-semibold"
                    style={{ color: "var(--foreground)" }}
                  >
                    {lesson.title}
                  </p>
                  {lesson.isToday && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: "rgba(34,197,94,0.14)",
                        color: "#4ade80",
                      }}
                    >
                      Bugun
                    </span>
                  )}
                </div>
                <p
                  className="mt-1 truncate text-[11px] sm:text-[12px]"
                  style={{ color: "var(--pdp-stat-fg-muted)" }}
                >
                  {lesson.meta}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              whileHover={reduce ? undefined : { y: -1 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="pdp-focus shrink-0 cursor-pointer rounded-[10px] border px-4 py-2.5 text-[12px] font-semibold transition-colors duration-200 hover:bg-[var(--pdp-nav-hover-bg)]"
              style={{
                backgroundColor: "var(--pdp-card-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--foreground)",
              }}
            >
              Davomat qilish
            </motion.button>
          </motion.li>
        ))}
      </motion.ul>
    </motion.section>
  );
});
