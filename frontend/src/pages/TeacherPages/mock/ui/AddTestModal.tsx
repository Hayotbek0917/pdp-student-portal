import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Plus, Code2, HelpCircle, Check, Layers } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

export interface AddTestModalProps {
  open: boolean;
  onClose: () => void;
  onSave?: (data: {
    moduleMode: "new" | "existing";
    moduleKey: string;
    moduleTitle: string;
    question: string;
    code: string;
  }) => void;
  existingModules?: { key: string; label: string }[];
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
    "relative flex items-start gap-2 rounded-[12px] border bg-[var(--pdp-stat-bg)] px-3.5 py-2.5 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] transition-[border-color,box-shadow] duration-300";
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
            className="w-full resize-none bg-transparent font-mono text-[12px] leading-relaxed outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 text-[var(--foreground)]"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            className="w-full bg-transparent text-[12.5px] outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 text-[var(--foreground)]"
          />
        )}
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

const AddTestModal = ({
  open,
  onClose,
  onSave,
  existingModules = [],
}: AddTestModalProps) => {
  const reduce = useReducedMotion() ?? false;
  const [moduleMode, setModuleMode] = useState<"new" | "existing">("new");
  const [moduleKey, setModuleKey] = useState(existingModules[0]?.key ?? "");
  const [moduleTitle, setModuleTitle] = useState("");
  const [question, setQuestion] = useState("");
  const [code, setCode] = useState("");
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

  const canSave =
    question.trim().length > 0 &&
    (moduleMode === "new"
      ? moduleTitle.trim().length > 0
      : moduleKey.length > 0);

  const handleSave = () => {
    if (!canSave) return;
    onSave?.({
      moduleMode,
      moduleKey,
      moduleTitle,
      question: question.trim(),
      code: code.trim(),
    });
    setModuleTitle("");
    setQuestion("");
    setCode("");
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
          {/* Overlay */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Dialog */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-test-title"
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="group relative w-full max-w-[560px] overflow-hidden rounded-[26px] p-px
                       outline-none [transform-style:preserve-3d]"
          >
            {/* conic-рамка */}
            {!reduce && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <span
                  className="block size-[200%] shrink-0
                             bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)]
                             animate-[spin_8s_linear_infinite]
                             will-change-transform"
                />
              </span>
            )}

            <div className="relative overflow-hidden rounded-[25px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-card-hover-sh)]">
              {/* glow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full blur-3xl opacity-50"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)",
                }}
              />
              {/* hairline */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent dark:via-white/20"
              />

              <div className="relative z-10 max-h-[85vh] overflow-y-auto p-5 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]">
                      <HelpCircle className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2
                        id="add-test-title"
                        className="font-heading text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[var(--foreground)]"
                      >
                        Mock savol qo'shish
                      </h2>
                      <p className="mt-0.5 text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
                        Yangi savol modulga qo'shish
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

                {/* Module mode */}
                <div className="mt-5">
                  <div className="mt-3">
                    {moduleMode === "new" ? (
                      <GlassInput
                        label="Modul nomi"
                        icon={<Layers className="size-4" aria-hidden="true" />}
                        value={moduleTitle}
                        onChange={setModuleTitle}
                        placeholder="Masalan: MODULE 8 — Microservices"
                        reduce={reduce}
                      />
                    ) : existingModules.length > 0 ? (
                      <label className="block">
                        <span className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
                          Modulni tanlang
                        </span>
                        <span className="relative flex items-center gap-2 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 py-2.5 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]">
                          <Layers
                            className="size-4 shrink-0 text-[var(--pdp-stat-fg-muted)]"
                            aria-hidden="true"
                          />
                          <select
                            value={moduleKey}
                            onChange={(e) => setModuleKey(e.target.value)}
                            className="w-full bg-transparent text-[12.5px] text-[var(--foreground)] outline-none"
                          >
                            {existingModules.map((m) => (
                              <option key={m.key} value={m.key}>
                                {m.label}
                              </option>
                            ))}
                          </select>
                        </span>
                      </label>
                    ) : (
                      <p className="rounded-[12px] border border-dashed border-[var(--pdp-card-border)] px-3.5 py-3 text-[12px] text-[var(--pdp-stat-fg-muted)]">
                        Hozircha mavjud modullar yo'q — yangi modul yarating.
                      </p>
                    )}
                  </div>
                </div>

                {/* Question */}
                <div className="mt-4">
                  <GlassInput
                    label="Savol matni"
                    icon={<HelpCircle className="size-4" aria-hidden="true" />}
                    value={question}
                    onChange={setQuestion}
                    placeholder="Savol matni..."
                    reduce={reduce}
                    textarea
                    rows={3}
                  />
                </div>

                {/* Code */}
                <div className="mt-4">
                  <GlassInput
                    label="Kod yoki model"
                    icon={<Code2 className="size-4" aria-hidden="true" />}
                    value={code}
                    onChange={setCode}
                    placeholder="Kod yoki model..."
                    reduce={reduce}
                    textarea
                    rows={4}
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
                    Saqlash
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

export default AddTestModal;
