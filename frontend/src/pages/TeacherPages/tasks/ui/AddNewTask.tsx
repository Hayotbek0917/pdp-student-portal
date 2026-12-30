// src/pages/teacher/ui/AddNewTask.tsx
import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, ClipboardList, Users, Check } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

export interface AddNewTaskProps {
  open: boolean;
  onClose: () => void;
  groups?: string[];
  onSave?: (data: {
    group: string;
    title: string;
    description: string;
  }) => void;
}

const GlassInput = memo(function GlassInput({
  label,
  icon,
  value,
  onChange,
  placeholder,
  reduce,
  textarea,
  rows = 3,
}: {
  label?: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  reduce: boolean;
  textarea?: boolean;
  rows?: number;
}) {
  const [focused, setFocused] = useState(false);
  const base =
    "relative flex items-start gap-2.5 rounded-xl border bg-[var(--pdp-stat-bg)] px-4 py-3 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] transition-[border-color,box-shadow] duration-300";
  const state = focused
    ? "border-[var(--pdp-lib-accent-fg)]/50 shadow-[0_0_0_3px_var(--pdp-lib-accent-soft)]"
    : "border-[var(--pdp-card-border)]";

  return (
    <label className="block">
      {label && (
        <span className="mb-2 block text-sm font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
          {label}
        </span>
      )}
      <span className={`${base} ${state}`}>
        {icon && (
          <span className="mt-0.5 shrink-0 text-[var(--pdp-stat-fg-muted)]">
            {icon}
          </span>
        )}
        {textarea ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            rows={rows}
            className="w-full resize-none bg-transparent text-base leading-relaxed outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 text-[var(--foreground)]"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            className="w-full bg-transparent text-base outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 text-[var(--foreground)]"
          />
        )}
      </span>
      {!reduce && focused && (
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="mt-1.5 block h-px origin-left bg-gradient-to-r from-[var(--pdp-lib-accent-fg)] to-transparent"
        />
      )}
    </label>
  );
});

const AddNewTask = ({
  open,
  onClose,
  onSave,
  groups = [],
}: AddNewTaskProps) => {
  const reduce = useReducedMotion() ?? false;
  const [group, setGroup] = useState(groups[0] ?? "");
  const effectiveGroup = group || groups[0] || "";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const dialogRef = useRef<HTMLDivElement | null>(null);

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

  const canSave = title.trim().length > 0 && effectiveGroup.length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave?.({
      group: effectiveGroup,
      title: title.trim(),
      description: description.trim(),
    });
    setTitle("");
    setDescription("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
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
            aria-labelledby="add-task-title"
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="group relative w-full max-w-[600px] overflow-hidden rounded-[32px] p-px outline-none"
          >
            {!reduce && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <span className="block size-[200%] shrink-0 bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] animate-[spin_8s_linear_infinite] will-change-transform" />
              </span>
            )}

            <div className="relative overflow-hidden rounded-[31px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-card-hover-sh)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full blur-3xl opacity-50"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent dark:via-white/20"
              />

              <div className="relative z-10 max-h-[85vh] overflow-y-auto p-6 sm:p-8">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]">
                      <ClipboardList className="size-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h2
                        id="add-task-title"
                        className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl"
                      >
                        Yangi vazifa yaratish
                      </h2>
                      <p className="mt-1 text-sm text-[var(--pdp-stat-fg-muted)]">
                        Uyga vazifa uchun guruh va tavsifni kiriting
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
                    className="pdp-focus grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] ring-1 ring-inset ring-white/10 transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
                  >
                    <X className="size-5" aria-hidden="true" />
                  </motion.button>
                </div>

                {/* Group */}
                <div className="mt-6">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
                      Guruh
                    </span>
                    <span className="relative flex items-center gap-2.5 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-4 py-3 ring-1 ring-inset ring-white/10 transition-[border-color] duration-300 focus-within:border-[var(--pdp-lib-accent-fg)]/50 dark:ring-white/[0.06]">
                      <Users
                        className="size-5 shrink-0 text-[var(--pdp-stat-fg-muted)]"
                        aria-hidden="true"
                      />
                      <select
                        value={group}
                        onChange={(e) => setGroup(e.target.value)}
                        className="w-full bg-transparent text-base text-[var(--foreground)] outline-none"
                      >
                        {groups.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </span>
                  </label>
                </div>

                {/* Title */}
                <div className="mt-5">
                  <GlassInput
                    label="Vazifa nomi"
                    icon={
                      <ClipboardList className="size-5" aria-hidden="true" />
                    }
                    value={title}
                    onChange={setTitle}
                    placeholder="Masalan: 4. Redis Caching integratsiyasi"
                    reduce={reduce}
                  />
                </div>

                {/* Description */}
                <div className="mt-5">
                  <GlassInput
                    label="Tavsif"
                    value={description}
                    onChange={setDescription}
                    placeholder="Texnik talablar va topshirish shartlari..."
                    reduce={reduce}
                    textarea
                    rows={4}
                  />
                </div>

                {/* Footer */}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className="pdp-focus inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-5 text-sm font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--pdp-lib-accent-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
                  >
                    Bekor qilish
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    whileHover={
                      reduce || !canSave ? undefined : { y: -2, scale: 1.03 }
                    }
                    whileTap={reduce || !canSave ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className={`pdp-focus inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition-[border-color,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                      canSave
                        ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] hover:border-[var(--pdp-card-hover-br)]"
                        : "cursor-not-allowed border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] opacity-60"
                    }`}
                  >
                    <Check className="size-5" aria-hidden="true" />
                    Vazifani e'lon qilish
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

export default AddNewTask;
