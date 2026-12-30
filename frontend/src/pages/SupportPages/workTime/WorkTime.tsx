// pages/SupportPages/worktime/WorkTime.tsx
import { useState, type PointerEvent, type Ref } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import { CalendarClock, Clock, DoorOpen, Plus, Trash2 } from "lucide-react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

import AddWorkTime, {
  type WorkTimePayload,
} from "../../../features/support-dashboard/components/ui/AddWorkTime";

type Weekday = WorkTimePayload["weekday"];

type WorkSlot = {
  id: number;
  weekday: Weekday;
  start: string;
  end: string;
  room: string;
  note: string;
};

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const DAY_ORDER: string[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const slot = (
  id: number,
  weekday: Weekday,
  start: string,
  end: string,
  room: string,
  note: string,
): WorkSlot => ({ id, weekday, start, end, room, note });

const MOCK_SLOTS: WorkSlot[] = [
  slot(1, "monday", "15:00", "16:00", "304-xona", ""),
  slot(
    2,
    "monday",
    "14:00",
    "15:00",
    "304-xona",
    "Frontend bo'yicha savol-javob",
  ),
  slot(
    3,
    "monday",
    "15:30",
    "16:30",
    "304-xona",
    "JavaScript / Backend yordam",
  ),
  slot(4, "monday", "17:00", "18:00", "304-xona", "Amaliy topshiriq tahlili"),
  slot(
    5,
    "monday",
    "18:30",
    "19:30",
    "304-xona",
    "Barcha guruhlar uchun ochiq soat",
  ),
  slot(6, "tuesday", "14:00", "16:00", "304-xona", "Python va Django amaliyot"),
  slot(
    7,
    "wednesday",
    "15:00",
    "17:00",
    "204-xona",
    "HTML/CSS va React savollar",
  ),
];

const minutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const hours = (list: WorkSlot[]) =>
  list.reduce((sum, s) => sum + minutes(s.end) - minutes(s.start), 0) / 60;

// свечение за курсором: только CSS-переменные, без ре-рендеров
const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

function SlotCard({
  item,
  order,
  onDelete,
  ref,
}: {
  item: WorkSlot;
  order: number;
  onDelete: (id: number) => void;
  ref?: Ref<HTMLLIElement>; // нужен для mode="popLayout"
}) {
  const { t } = useLazyTranslation("supportDashboard");

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 16 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { ...SPRING, delay: Math.min(order, 6) * 0.05 },
      }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
      whileHover={{ y: -4 }}
      transition={SPRING}
      onPointerMove={trackPointer}
      className="group relative min-w-0 overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-5 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/50 hover:shadow-[0_18px_40px_-22px_rgba(0,181,51,0.55)]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(260px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-10"
      />

      <div className="relative flex items-start justify-between gap-3">
        <p className="text-3xl font-extrabold tracking-tight tabular-nums">
          {item.start}
          <span className="ml-2 text-base font-semibold text-[var(--settings-text-muted)]">
            – {item.end}
          </span>
        </p>
        <motion.button
          type="button"
          onClick={() => onDelete(item.id)}
          aria-label={t("workTime.delete")}
          whileTap={{ scale: 0.88 }}
          className="pdp-focus grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl text-[var(--settings-text-muted)] transition-colors hover:bg-red-500/10 hover:text-red-500"
        >
          <Trash2 className="size-4" aria-hidden />
        </motion.button>
      </div>

      <div className="relative mt-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00b533]/10 px-3 py-1.5 text-[#00b533]">
          <DoorOpen className="size-3.5" aria-hidden />
          {item.room}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--settings-border)] px-3 py-1.5 text-[var(--settings-text-muted)] tabular-nums">
          <Clock className="size-3.5" aria-hidden />
          {minutes(item.end) - minutes(item.start)}{" "}
          {t("workTimePage.minutes", { defaultValue: "daqiqa" })}
        </span>
      </div>

      {item.note && (
        <p className="relative mt-4 break-words border-t border-[var(--settings-border)] pt-3 text-sm leading-relaxed text-[var(--settings-text-muted)]">
          {item.note}
        </p>
      )}
    </motion.li>
  );
}

export default function WorkTime() {
  const { t } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  const [slots, setSlots] = useState<WorkSlot[]>(MOCK_SLOTS);
  const [selected, setSelected] = useState<Weekday | "all">("all");
  const [addOpen, setAddOpen] = useState(false);

  const days = [...new Set(slots.map((s) => s.weekday))].sort(
    (a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b),
  );
  // если в выбранном дне удалили всё, показываем все дни
  const active =
    selected !== "all" && days.includes(selected) ? selected : "all";
  const visibleDays = active === "all" ? days : [active];

  const handleAdd = (payload: WorkTimePayload) => {
    setSlots((prev) => [...prev, { ...payload, id: Date.now() }]);
    setSelected("all");
  };

  const handleDelete = (id: number) =>
    setSlots((prev) => prev.filter((s) => s.id !== id));

  const addButton = (
    <motion.button
      type="button"
      onClick={() => setAddOpen(true)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRING}
      className="pdp-focus inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#00b533] px-5 py-3 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_26px_-12px_#00b533]"
    >
      <Plus className="size-4" aria-hidden />
      {t("workTimePage.add")}
    </motion.button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          <motion.header
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#00b533]/10 text-[#00b533]">
                  <CalendarClock className="size-6" aria-hidden />
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {t("workTimePage.title")}
                </h1>
              </div>
              <p className="mt-2 max-w-2xl text-sm text-[var(--settings-text-muted)] sm:text-base">
                {t("workTimePage.subtitle")}
              </p>
            </div>
            {addButton}
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 relative top-[15px] block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <LayoutGroup>
            <nav className="scrollbar-hide my-6 flex gap-2 overflow-x-auto p-1">
              {(["all", ...days] as const).map((day) => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active === day}
                  onClick={() => setSelected(day)}
                  className={`pdp-focus relative shrink-0 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                    active === day
                      ? "text-white"
                      : "text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"
                  }`}
                >
                  {active === day && (
                    <motion.span
                      layoutId="worktime-tab"
                      transition={SPRING}
                      className="absolute inset-0 rounded-full bg-[#00b533]"
                    />
                  )}
                  <span className="relative">
                    {day === "all"
                      ? t("workTimePage.all", { defaultValue: "Barchasi" })
                      : t(`weekdays.${day}`)}
                  </span>
                </button>
              ))}
            </nav>
          </LayoutGroup>

          <AnimatePresence initial={false}>
            {visibleDays.map((day) => {
              const list = slots
                .filter((s) => s.weekday === day)
                .sort((a, b) => minutes(a.start) - minutes(b.start));

              return (
                <motion.section
                  key={day}
                  layout={reduce ? false : "position"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={SPRING}
                  className="mb-10"
                >
                  <div className="mb-4 flex items-center gap-4">
                    <h2 className="text-xl font-bold">
                      {t(`weekdays.${day}`)}
                    </h2>
                    <span className="h-px flex-1 bg-[var(--settings-border)]" />
                    <span className="text-sm font-semibold text-[var(--settings-text-muted)] tabular-nums">
                      {hours(list)}{" "}
                      {t("workTimePage.hourUnit", { defaultValue: "soat" })}
                    </span>
                  </div>
                  <ul className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                      {list.map((item, i) => (
                        <SlotCard
                          key={item.id}
                          item={item}
                          order={i}
                          onDelete={handleDelete}
                        />
                      ))}
                    </AnimatePresence>
                  </ul>
                </motion.section>
              );
            })}
          </AnimatePresence>

          {slots.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-[var(--settings-border)] px-6 py-16 text-center"
            >
              <p className="text-[var(--settings-text-muted)]">
                {t("workTimePage.empty", {
                  defaultValue: "Hali ish vaqti yo'q. Birinchisini qo'shing.",
                })}
              </p>
              {addButton}
            </motion.div>
          )}
        </div>
      </div>

      <AddWorkTime
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAdd}
      />
    </MotionConfig>
  );
}
