// features/support-dashboard/components/AddWorkTime.tsx
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { X, Clock, ChevronDown, CalendarPlus, Sparkles } from "lucide-react";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";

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

const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

const panelVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.95, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.97,
    filter: "blur(6px)",
    transition: { duration: 0.18 },
  },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: SPRING },
};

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
    <motion.label variants={fadeUp} className={`block min-w-0 ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      {children}
    </motion.label>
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
  const { t } = useLazyTranslation("supportDashboard");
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
    if (!reduce) {
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.6 },
        disableForReducedMotion: true,
      });
    }
    onClose();
  };

  // длительность слота в минутах (для NumberFlow)
  const durationMinutes = (() => {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return 0;
    const diff = eh * 60 + em - (sh * 60 + sm);
    return diff > 0 ? diff : 0;
  })();

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            variants={overlayVariants}
            initial="hidden"
            animate="show"
            exit="exit"
          >
            {/* backdrop */}
            <motion.div
              aria-hidden
              onClick={onClose}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              variants={overlayVariants}
            />

            {/* panel */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-work-time-title"
              variants={reduce ? undefined : panelVariants}
              initial={reduce ? { opacity: 0 } : "hidden"}
              animate={reduce ? { opacity: 1 } : "show"}
              exit={reduce ? { opacity: 0 } : "exit"}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)]
                         shadow-[0_24px_80px_-24px_rgba(0,0,0,0.7)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]"
            >
              {/* emerald-свечение сверху, как в lead-блоке */}
              <motion.span
                aria-hidden
                className="pointer-events-none absolute -left-20 -top-24 -z-10 size-64 rounded-full bg-emerald-400/15 blur-3xl"
                animate={
                  reduce
                    ? undefined
                    : { scale: [1, 1.12, 1], opacity: [0.7, 0.95, 0.7] }
                }
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />

              {/* header */}
              <motion.div
                variants={reduce ? undefined : stagger}
                initial={reduce ? false : "hidden"}
                animate={reduce ? undefined : "show"}
                className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6"
              >
                <motion.div
                  variants={fadeUp}
                  className="flex min-w-0 items-center gap-3"
                >
                  <span
                    className="relative grid size-10 shrink-0 place-items-center rounded-2xl
                               bg-emerald-400/12 text-emerald-400 ring-1 ring-inset ring-white/10"
                    aria-hidden
                  >
                    <motion.span
                      className="absolute inset-0 rounded-2xl ring-2 ring-emerald-400/40"
                      animate={
                        reduce
                          ? undefined
                          : { scale: [1, 1.18, 1], opacity: [0.6, 0, 0.6] }
                      }
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                    <CalendarPlus className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="add-work-time-title"
                      className="min-w-0 break-words text-lg font-extrabold tracking-tight text-[var(--foreground)] sm:text-xl"
                    >
                      {t("workTime.title")}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--pdp-stat-fg-muted)]">
                      <Sparkles
                        className="size-3 text-emerald-400"
                        aria-hidden
                      />
                      <span className="tabular-nums">
                        <NumberFlow value={durationMinutes} />
                      </span>
                      <span>
                        {t("workTime.minutesShort", { defaultValue: "min" })}
                      </span>
                    </p>
                  </div>
                </motion.div>

                <motion.button
                  type="button"
                  variants={fadeUp}
                  onClick={onClose}
                  aria-label={t("workTime.close")}
                  whileHover={reduce ? undefined : { scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg
                             text-[var(--pdp-stat-fg-muted)]
                             transition-colors hover:bg-white/5 hover:text-[var(--foreground)]
                             focus-visible:outline-none focus-visible:ring-2
                             focus-visible:ring-emerald-400 focus-visible:ring-offset-2
                             focus-visible:ring-offset-[var(--pdp-card-bg)]"
                >
                  <X className="size-5" aria-hidden />
                </motion.button>
              </motion.div>

              {/* form */}
              <motion.form
                variants={reduce ? undefined : stagger}
                initial={reduce ? false : "hidden"}
                animate={reduce ? undefined : "show"}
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
                <motion.div
                  variants={fadeUp}
                  className="grid grid-cols-2 gap-3"
                >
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
                </motion.div>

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
                  variants={fadeUp}
                  whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 350, damping: 24 }}
                  className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2
                             rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold
                             text-[var(--primary-foreground)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_28px_-12px_rgba(16,185,129,0.65)]
                             transition-[filter] hover:brightness-105
                             focus-visible:outline-none focus-visible:ring-2
                             focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2
                             focus-visible:ring-offset-[var(--pdp-card-bg)]"
                >
                  {t("workTime.save")}
                </motion.button>
              </motion.form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
