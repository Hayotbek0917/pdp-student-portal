// pages/SupportPages/worktime/WorkTime.tsx
import { useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { Plus, Clock, DoorOpen, FileText, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import AddWorkTime, {
  type WorkTimePayload,
} from "../../../features/support-dashboard/components/ui/AddWorkTime";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

type WorkSlot = {
  id: number;
  weekday: WorkTimePayload["weekday"];
  start: string;
  end: string;
  room: string;
  note: string;
};

const MOCK_SLOTS: WorkSlot[] = [
  {
    id: 1,
    weekday: "monday",
    start: "15:00",
    end: "16:00",
    room: "304-xona",
    note: "",
  },
  {
    id: 2,
    weekday: "monday",
    start: "14:00",
    end: "15:00",
    room: "304-xona",
    note: "Frontend bo'yicha savol-javob",
  },
  {
    id: 3,
    weekday: "monday",
    start: "15:30",
    end: "16:30",
    room: "304-xona",
    note: "JavaScript / Backend yordam",
  },
  {
    id: 4,
    weekday: "monday",
    start: "17:00",
    end: "18:00",
    room: "304-xona",
    note: "Amaliy topshiriq tahlili",
  },
  {
    id: 5,
    weekday: "monday",
    start: "18:30",
    end: "19:30",
    room: "304-xona",
    note: "Barcha guruhlar uchun ochiq soat",
  },
  {
    id: 6,
    weekday: "tuesday",
    start: "14:00",
    end: "16:00",
    room: "304-xona",
    note: "Python va Django amaliyot",
  },
  {
    id: 7,
    weekday: "wednesday",
    start: "15:00",
    end: "17:00",
    room: "204-xona",
    note: "HTML/CSS va React savollar",
  },
];

/* ------------------------------- CARD -------------------------------- */

function SlotCard({
  slot,
  reduce,
  onDelete,
}: {
  slot: WorkSlot;
  reduce: boolean;
  onDelete: (id: number) => void;
}) {
  const { t } = useTranslation("supportDashboard");

  return (
    <motion.article
      layout
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
      transition={SPRING}
      whileHover={reduce ? undefined : { y: -3 }}
      className="group relative flex min-w-0 flex-col gap-3 overflow-hidden rounded-3xl
                 border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]
                 p-4 sm:p-5
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow] duration-500
                 hover:border-[#10b981]/45
                 hover:shadow-[0_18px_40px_-18px_rgba(16,185,129,0.35)]"
    >
      {!reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300
                     group-hover:opacity-10
                     bg-[radial-gradient(280px_circle_at_50%_0%,#10b981,transparent)]"
        />
      )}

      {/* header */}
      <div className="relative flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-base font-extrabold tracking-tight text-[var(--foreground)] sm:text-lg">
          {t(`weekdays.${slot.weekday}`)}
        </h3>

        <motion.button
          type="button"
          onClick={() => onDelete(slot.id)}
          aria-label={t("workTime.delete")}
          whileHover={reduce ? undefined : { scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          transition={SPRING}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg
                     text-[var(--pdp-stat-fg-muted)]
                     transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <Trash2 className="size-4" aria-hidden />
        </motion.button>
      </div>

      {/* время */}
      <div className="relative flex items-center gap-2 text-sm font-semibold text-[#10b981] tabular-nums">
        <Clock className="size-4 shrink-0" aria-hidden />
        <span>
          {slot.start} - {slot.end}
        </span>
      </div>

      {/* комната */}
      <div className="relative flex items-center gap-2 text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm">
        <DoorOpen className="size-4 shrink-0" aria-hidden />
        <span className="break-words">{slot.room}</span>
      </div>

      {/* заметка */}
      {slot.note && (
        <div
          className="relative mt-1 flex items-start gap-2 rounded-xl border border-[var(--pdp-card-border)]
                     bg-black/20 px-3 py-2 text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm"
        >
          <FileText
            className="mt-0.5 size-3.5 shrink-0 text-[#10b981]"
            aria-hidden
          />
          <span className="break-words leading-relaxed">{slot.note}</span>
        </div>
      )}
    </motion.article>
  );
}

/* ------------------------------- PAGE -------------------------------- */

export default function WorkTime() {
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  const [slots, setSlots] = useState<WorkSlot[]>(MOCK_SLOTS);
  const [addOpen, setAddOpen] = useState(false);

  const handleAdd = (payload: WorkTimePayload) => {
    setSlots((prev) => [
      {
        id: Date.now(),
        weekday: payload.weekday,
        start: payload.start,
        end: payload.end,
        room: payload.room,
        note: payload.note,
      },
      ...prev,
    ]);
  };

  const handleDelete = (id: number) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-clip tabular-nums">
        <div className="mx-auto max-w-[1600px] px-4 pt-6 sm:px-6 lg:px-8">
          {/* header */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <h1 className="break-words text-2xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-3xl">
                {t("workTimePage.title")}
              </h1>
              <p className="mt-1 text-sm text-[var(--pdp-stat-fg-muted)] sm:text-base">
                {t("workTimePage.subtitle")}
              </p>
            </div>

            <motion.button
              type="button"
              onClick={() => setAddOpen(true)}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl
                         bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold
                         text-[var(--primary-foreground)]
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_-10px_rgba(16,185,129,0.6)]
                         transition-[filter] hover:brightness-105"
            >
              <Plus className="size-4" aria-hidden />
              {t("workTimePage.add")}
            </motion.button>
          </motion.div>

          {/* grid */}
          <motion.div
            layout
            className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            <AnimatePresence mode="popLayout">
              {slots.map((slot) => (
                <SlotCard
                  key={slot.id}
                  slot={slot}
                  reduce={reduce}
                  onDelete={handleDelete}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* модалка */}
      <AddWorkTime
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAdd}
      />
    </MotionConfig>
  );
}
