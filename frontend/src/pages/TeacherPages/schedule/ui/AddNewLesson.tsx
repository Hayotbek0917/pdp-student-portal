import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  CalendarDays,
  Users,
  Clock,
  MapPin,
  Check,
  ChevronDown,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

export interface AddNewLessonProps {
  open: boolean;
  onClose: () => void;
  groups?: string[];
  onSave?: (data: {
    day: string;
    group: string;
    time: string;
    room: string;
  }) => void;
}

const DAYS = [
  "Dushanba",
  "Seshanba",
  "Chorshanba",
  "Payshanba",
  "Juma",
  "Shanba",
] as const;

/* Стеклянный select с иконкой и шевроном — одинаковый для дня и группы */
const GlassSelect = memo(function GlassSelect({
  label,
  icon,
  value,
  onChange,
  options,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      <span className="relative flex h-[44px] items-center gap-2 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 ring-1 ring-inset ring-white/10 transition-[border-color] duration-300 focus-within:border-[var(--pdp-lib-accent-fg)]/50 dark:ring-white/[0.06]">
        <span className="shrink-0 text-[var(--pdp-stat-fg-muted)]">{icon}</span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-full w-full appearance-none bg-transparent pr-6 text-[12.5px] font-medium text-[var(--foreground)] outline-none"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--pdp-stat-fg-muted)]"
          aria-hidden="true"
        />
      </span>
    </label>
  );
});

/* Стеклянный инпут */
const GlassInput = memo(function GlassInput({
  label,
  icon,
  value,
  onChange,
  placeholder,
  reduce,
}: {
  label?: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  reduce: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const state = focused
    ? "border-[var(--pdp-lib-accent-fg)]/50 shadow-[0_0_0_3px_var(--pdp-lib-accent-soft)]"
    : "border-[var(--pdp-card-border)]";

  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
          {label}
        </span>
      )}
      <span
        className={`relative flex h-[44px] items-center gap-2 rounded-[12px] border bg-[var(--pdp-stat-bg)] px-3.5 ring-1 ring-inset ring-white/10 transition-[border-color,box-shadow] duration-300 dark:ring-white/[0.06] ${state}`}
      >
        {icon && (
          <span className="shrink-0 text-[var(--pdp-stat-fg-muted)]">
            {icon}
          </span>
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="h-full w-full bg-transparent text-[12.5px] outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 text-[var(--foreground)]"
        />
      </span>
      {!reduce && focused && (
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="mt-1 block h-px origin-left bg-gradient-to-r from-[var(--pdp-lib-accent-fg)] to-transparent"
        />
      )}
    </label>
  );
});

const AddNewLesson = ({
  open,
  onClose,
  onSave,
  groups = [],
}: AddNewLessonProps) => {
  const reduce = useReducedMotion() ?? false;
  const [day, setDay] = useState<string>(DAYS[0]);
  const [group, setGroup] = useState(groups[0] ?? "");
  const [time, setTime] = useState("18:30 - 20:30");
  const [room, setRoom] = useState("");
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!group && groups.length > 0) {
      setGroup(groups[0]);
    }
  }, [groups, group]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  const canSave =
    day.length > 0 &&
    group.length > 0 &&
    time.trim().length > 0 &&
    room.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave?.({
      day,
      group,
      time: time.trim(),
      room: room.trim(),
    });
    setRoom("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-lesson-title"
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="group relative w-full max-w-[480px] overflow-hidden rounded-[26px] p-px outline-none"
          >
            {!reduce && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <span className="block size-[200%] shrink-0 bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] animate-[spin_8s_linear_infinite] will-change-transform" />
              </span>
            )}

            <div className="relative overflow-hidden rounded-[25px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-card-hover-sh)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full blur-3xl opacity-50"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent dark:via-white/20"
              />

              <div className="relative z-10 max-h-[85vh] overflow-y-auto p-5 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]">
                      <CalendarDays className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id="add-lesson-title"
                        className="font-heading text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[var(--foreground)]"
                      >
                        Dars jadvali qo'shish
                      </h2>
                      <p className="mt-0.5 text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
                        Hafta kuni, guruh, vaqt va xonani tanlang
                      </p>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={
                      reduce ? undefined : { scale: 1.08, rotate: 90 }
                    }
                    whileTap={reduce ? undefined : { scale: 0.92 }}
                    transition={SPRING}
                    aria-label="Yopish"
                    className="pdp-focus grid size-9 shrink-0 place-items-center rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] ring-1 ring-inset ring-white/10 transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </motion.button>
                </div>

                {/* Поля — ровная вертикальная сетка */}
                <div className="mt-5 space-y-4">
                  <GlassSelect
                    label="Hafta kuni"
                    icon={
                      <CalendarDays className="size-4" aria-hidden="true" />
                    }
                    value={day}
                    onChange={setDay}
                    options={DAYS}
                  />

                  <GlassSelect
                    label="Guruh"
                    icon={<Users className="size-4" aria-hidden="true" />}
                    value={group}
                    onChange={setGroup}
                    options={groups}
                  />

                  <GlassInput
                    label="Dars vaqti"
                    icon={<Clock className="size-4" aria-hidden="true" />}
                    value={time}
                    onChange={setTime}
                    placeholder="18:30 - 20:30"
                    reduce={reduce}
                  />

                  <GlassInput
                    label="Xona"
                    icon={<MapPin className="size-4" aria-hidden="true" />}
                    value={room}
                    onChange={setRoom}
                    placeholder="304-xona (IT Lab)"
                    reduce={reduce}
                  />
                </div>

                {/* Footer */}
                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={reduce ? undefined : { y: -1 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className="pdp-focus inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 text-[12px] font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--pdp-lib-accent-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
                  >
                    Bekor qilish
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    whileHover={
                      reduce || !canSave ? undefined : { y: -1, scale: 1.03 }
                    }
                    whileTap={reduce || !canSave ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className={`pdp-focus inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[12px] border px-4 text-[12px] font-semibold transition-[border-color,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                      canSave
                        ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] hover:border-[var(--pdp-card-hover-br)]"
                        : "cursor-not-allowed border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] opacity-60"
                    }`}
                  >
                    <Check className="size-4" aria-hidden="true" />
                    Jadvalga qo'shish
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddNewLesson;
