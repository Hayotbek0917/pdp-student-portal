// features/support-dashboard/components/AddWorkTime.tsx
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { X, Clock, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

type Weekday =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type WorkTimePayload = {
  weekday: Weekday;
  start: string; // "15:00"
  end: string; // "16:00"
  room: string;
  note: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit?: (payload: WorkTimePayload) => void;
};

const WEEKDAYS: { key: Weekday; labelKey: string }[] = [
  { key: "monday", labelKey: "weekdays.monday" },
  { key: "tuesday", labelKey: "weekdays.tuesday" },
  { key: "wednesday", labelKey: "weekdays.wednesday" },
  { key: "thursday", labelKey: "weekdays.thursday" },
  { key: "friday", labelKey: "weekdays.friday" },
  { key: "saturday", labelKey: "weekdays.saturday" },
  { key: "sunday", labelKey: "weekdays.sunday" },
];

/* ----------------------------- FIELD ------------------------------ */

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputBase =
  "w-full min-w-0 rounded-xl border border-[var(--pdp-card-border)] " +
  "bg-[var(--pdp-card-bg)] px-3.5 py-2.5 text-sm text-[var(--foreground)] " +
  "outline-none transition-[border-color,box-shadow] duration-200 " +
  "placeholder:text-[var(--pdp-stat-fg-muted)]/70 " +
  "focus:border-[#10b981]/60 focus:ring-2 focus:ring-[#10b981]/20";

/* ----------------------------- MODAL ------------------------------ */

export default function AddWorkTime({ open, onClose, onSubmit }: Props) {
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion();

  const [weekday, setWeekday] = useState<Weekday>("monday");
  const [start, setStart] = useState("15:00");
  const [end, setEnd] = useState("16:00");
  const [room, setRoom] = useState("304-xona");
  const [note, setNote] = useState("");

  // Esc закрывает
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // блокируем скролл под модалкой
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.({ weekday, start, end, room, note });
    onClose();
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* backdrop */}
            <motion.div
              aria-hidden
              onClick={onClose}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* panel */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-work-time-title"
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }
              }
              transition={SPRING}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)]
                         shadow-[0_24px_80px_-24px_rgba(0,0,0,0.7)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]"
            >
              {/* emerald-свечение сверху, как в lead-блоке */}
              <span
                aria-hidden
                className="pointer-events-none absolute -left-20 -top-24 -z-10 size-64 rounded-full bg-emerald-400/15 blur-3xl"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />

              {/* header */}
              <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
                <h2
                  id="add-work-time-title"
                  className="min-w-0 break-words text-lg font-extrabold tracking-tight text-[var(--foreground)] sm:text-xl"
                >
                  {t("workTime.title")}
                </h2>
                <motion.button
                  type="button"
                  onClick={onClose}
                  aria-label={t("workTime.close")}
                  whileHover={reduce ? undefined : { scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg
                             text-[var(--pdp-stat-fg-muted)]
                             transition-colors hover:bg-white/5 hover:text-[var(--foreground)]"
                >
                  <X className="size-5" aria-hidden />
                </motion.button>
              </div>

              {/* form */}
              <form
                onSubmit={handleSubmit}
                className="space-y-4 px-5 pb-5 pt-4 sm:px-6 sm:pb-6"
              >
                <Field label={t("workTime.weekday")}>
                  <div className="relative">
                    <select
                      value={weekday}
                      onChange={(e) => setWeekday(e.target.value as Weekday)}
                      className={`${inputBase} cursor-pointer appearance-none pr-9`}
                    >
                      {WEEKDAYS.map(({ key, labelKey }) => (
                        <option key={key} value={key}>
                          {t(labelKey)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--pdp-stat-fg-muted)]"
                      aria-hidden
                    />
                  </div>
                </Field>

                {/* start / end */}
                <div className="grid grid-cols-2 gap-3">
                  <Field label={t("workTime.start")}>
                    <div className="relative">
                      <input
                        type="time"
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                        className={`${inputBase} pr-9 tabular-nums [color-scheme:dark]`}
                      />
                      <Clock
                        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--pdp-stat-fg-muted)]"
                        aria-hidden
                      />
                    </div>
                  </Field>

                  <Field label={t("workTime.end")}>
                    <div className="relative">
                      <input
                        type="time"
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                        className={`${inputBase} pr-9 tabular-nums [color-scheme:dark]`}
                      />
                      <Clock
                        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--pdp-stat-fg-muted)]"
                        aria-hidden
                      />
                    </div>
                  </Field>
                </div>

                <Field label={t("workTime.room")}>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder={t("workTime.roomPlaceholder")}
                    className={inputBase}
                  />
                </Field>

                <Field label={t("workTime.note")}>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    placeholder={t("workTime.notePlaceholder")}
                    className={`${inputBase} resize-y min-h-[84px] leading-relaxed`}
                  />
                </Field>

                <motion.button
                  type="submit"
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 350, damping: 24 }}
                  className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2
                             rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold
                             text-[var(--primary-foreground)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_28px_-12px_rgba(16,185,129,0.65)]
                             transition-[filter] hover:brightness-105"
                >
                  {t("workTime.save")}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
