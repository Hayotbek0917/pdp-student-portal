import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Code2, Globe, Gauge, Link2, Coins, Check } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

export interface AddLogicTasksProps {
  open: boolean;
  onClose: () => void;
  onSave?: (data: {
    title: string;
    platform: string;
    difficulty: string;
    url: string;
    points: number;
  }) => void;
}

const GlassInput = memo(function GlassInput({
  label,
  icon,
  value,
  onChange,
  placeholder,
  reduce,
  type = "text",
}: {
  label?: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  reduce: boolean;
  type?: string;
}) {
  const [focused, setFocused] = useState(false);
  const base =
    "relative flex items-center gap-2 rounded-[12px] border bg-[var(--pdp-stat-bg)] px-3.5 py-2.5 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] transition-[border-color,box-shadow] duration-300";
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
      <span className={`${base} ${state}`}>
        {icon && (
          <span className="shrink-0 text-[var(--pdp-stat-fg-muted)]">
            {icon}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="w-full bg-transparent text-[12.5px] outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 text-[var(--foreground)]"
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

const PillSelect = memo(function PillSelect({
  label,
  icon,
  value,
  onChange,
  options,
  reduce,
  layoutId,
}: {
  label: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
  reduce: boolean;
  layoutId: string;
}) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
        {label}
      </p>
      <div className="inline-flex flex-wrap rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-1">
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              aria-pressed={active}
              className={`pdp-focus relative rounded-[10px] px-3.5 py-1.5 text-[12px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                active
                  ? "text-[var(--pdp-lib-accent-fg)]"
                  : "text-[var(--pdp-stat-fg-muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={reduce ? { duration: 0 } : SPRING}
                  className="absolute inset-0 -z-10 rounded-[10px] bg-[var(--pdp-lib-accent-soft)]"
                />
              )}
              <span className="relative inline-flex items-center gap-1.5">
                {active && icon}
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

const AddLogicTasks = ({ open, onClose, onSave }: AddLogicTasksProps) => {
  const reduce = useReducedMotion() ?? false;
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("leetcode");
  const [difficulty, setDifficulty] = useState("oson");
  const [url, setUrl] = useState("");
  const [points, setPoints] = useState("75");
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

  const numericPoints = Number(points) || 0;
  const canSave =
    title.trim().length > 0 && url.trim().length > 0 && numericPoints > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave?.({
      title: title.trim(),
      platform,
      difficulty,
      url: url.trim(),
      points: numericPoints,
    });
    setTitle("");
    setUrl("");
    setPoints("75");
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
            aria-labelledby="add-logic-title"
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="group relative w-full max-w-[520px] overflow-hidden rounded-[26px] p-px outline-none"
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
                    "radial-gradient(closest-side, rgba(99,102,241,0.35), transparent)",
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
                      <Code2 className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2
                        id="add-logic-title"
                        className="font-heading text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[var(--foreground)]"
                      >
                        Yangi masala yaratish
                      </h2>
                      <p className="mt-0.5 text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
                        Algoritmik masala tafsilotlarini kiriting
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

                {/* Title */}
                <div className="mt-5">
                  <GlassInput
                    label="Masala nomi"
                    icon={<Code2 className="size-4" aria-hidden="true" />}
                    value={title}
                    onChange={setTitle}
                    placeholder="Masalan: Valid Parentheses (Stack)"
                    reduce={reduce}
                  />
                </div>

                {/* Platform */}
                <div className="mt-4">
                  <PillSelect
                    label="Platforma"
                    icon={<Globe className="size-3.5" aria-hidden="true" />}
                    value={platform}
                    onChange={setPlatform}
                    reduce={reduce}
                    layoutId="platform-pill"
                    options={[
                      { id: "leetcode", label: "LeetCode" },
                      { id: "kep", label: "kep.uz" },
                      { id: "custom", label: "Custom" },
                    ]}
                  />
                </div>

                {/* Difficulty */}
                <div className="mt-4">
                  <PillSelect
                    label="Qiyinlik darajasi"
                    icon={<Gauge className="size-3.5" aria-hidden="true" />}
                    value={difficulty}
                    onChange={setDifficulty}
                    reduce={reduce}
                    layoutId="difficulty-pill"
                    options={[
                      { id: "oson", label: "Oson" },
                      { id: "orta", label: "O'rta" },
                      { id: "qiyin", label: "Qiyin" },
                    ]}
                  />
                </div>

                {/* URL */}
                <div className="mt-4">
                  <GlassInput
                    label="Masala havolasi (URL)"
                    icon={<Link2 className="size-4" aria-hidden="true" />}
                    value={url}
                    onChange={setUrl}
                    placeholder="leetcode.com/problems/valid-parentheses/"
                    reduce={reduce}
                  />
                </div>

                {/* Points */}
                <div className="mt-4">
                  <GlassInput
                    label="PDP Tangalar mukofoti"
                    icon={<Coins className="size-4" aria-hidden="true" />}
                    value={points}
                    onChange={setPoints}
                    placeholder="75"
                    reduce={reduce}
                    type="number"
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
                    className="pdp-focus inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 py-2.5 text-[12px] font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--pdp-lib-accent-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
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
                    className={`pdp-focus inline-flex items-center justify-center gap-1.5 rounded-[12px] border px-4 py-2.5 text-[12px] font-semibold transition-[border-color,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                      canSave
                        ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] hover:border-[var(--pdp-card-hover-br)]"
                        : "cursor-not-allowed border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] opacity-60"
                    }`}
                  >
                    <Check className="size-4" aria-hidden="true" />
                    Masalani qo'shish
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

export default AddLogicTasks;
