// src/pages/teacher/ui/ParentNotificationModal.tsx
import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, MessageSquareWarning, Phone, User, Send, Copy } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

export type ParentRelation = "father" | "mother" | "guardian";

export interface ParentContact {
  id?: number;
  relation: ParentRelation;
  name: string;
  phone: string;
}

export interface ParentNotificationModalProps {
  open: boolean;
  onClose: () => void;
  student: {
    name: string;
    initial: string;
    attendance: number;
    grade: number;
    status: "keldi" | "sababli" | "sababsiz" | "unmarked";
  } | null;
  parents?: ParentContact[];
  onSend?: (data: {
    studentName: string;
    parent: ParentContact;
    templateCode: string;
    message: string;
  }) => void;
}

const TEMPLATES: { id: string; label: string; text: string }[] = [
  {
    id: "hw",
    label: "Uyga vazifa qilinmagan",
    text: "Hurmatli ota-ona! Farzandingiz uyga vazifani bajarmagan. Iltimos, nazorat qilib qo'yishingizni so'raymiz.",
  },
  {
    id: "late",
    label: "Darsga kechikish",
    text: "Hurmatli ota-ona! Farzandingiz darsga muntazam kechikmoqda. Iltimos, e'tibor bering.",
  },
  {
    id: "talk",
    label: "Darsda suhbatlashish",
    text: "Hurmatli ota-ona! Farzandingiz dars paytida boshqa o'quvchilar bilan suhbatlashmoqda, diqqati darsda emas.",
  },
  {
    id: "absent",
    label: "Sababsiz kelmagan",
    text: "Hurmatli ota-ona! Farzandingiz bugun darsga sababsiz kelmadi. Sababini biz bilan bog'lansangiz, xabar berishingizni so'raymiz.",
  },
  {
    id: "grade",
    label: "Baholar pasaygan",
    text: "Hurmatli ota-ona! Farzandingizning o'zlashtirish ko'rsatkichi pasaymoqda. Qo'shimcha mashg'ulotlar bo'yicha maslahatlashsak bo'ladi.",
  },
];

const GlassInput = memo(function GlassInput({
  label,
  icon,
  value,
  onChange,
  placeholder,
  reduce,
  textarea,
  rows = 4,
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
      <span
        className={`relative flex items-start gap-2.5 rounded-xl border bg-[var(--pdp-stat-bg)] px-4 py-3 ring-1 ring-inset ring-white/10 transition-[border-color,box-shadow] duration-300 dark:ring-white/[0.06] ${state}`}
      >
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

const ParentNotificationModal = ({
  open,
  onClose,
  student,
  parents = [],
  onSend,
}: ParentNotificationModalProps) => {
  const reduce = useReducedMotion() ?? false;
  const [selected, setSelected] = useState(0);
  const [templateCode, setTemplateCode] = useState("custom");
  const [message, setMessage] = useState("");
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

  if (!student) return null;

  const effectiveParents = parents.length > 0 ? parents : [];
  const parent = effectiveParents[selected] ?? effectiveParents[0];
  const canSend = message.trim().length > 0 && !!parent;

  const handleSend = () => {
    if (!canSend || !parent) return;
    onSend?.({
      studentName: student.name,
      parent,
      templateCode,
      message: message.trim(),
    });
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
            aria-labelledby="parent-notify-title"
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="group relative w-full max-w-[640px] overflow-hidden rounded-[32px] p-px outline-none"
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
                    "radial-gradient(closest-side, rgba(239,68,68,0.28), transparent)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent dark:via-white/20"
              />

              <div className="relative z-10 max-h-[85vh] overflow-y-auto p-6 sm:p-8">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]">
                      <MessageSquareWarning
                        className="size-6"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id="parent-notify-title"
                        className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl"
                      >
                        Ota-onaga xabar yuborish
                      </h2>
                      <p className="mt-1 text-sm text-[var(--pdp-stat-fg-muted)]">
                        Shikoyat yoki ogohlantirish xabarini yuboring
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

                {/* Student */}
                <div className="mt-6 flex items-center gap-4 rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-4 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]">
                  <span className="grid size-14 shrink-0 place-items-center rounded-full border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-base font-bold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                    {student.initial}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-bold tracking-[-0.02em] text-[var(--foreground)]">
                      {student.name}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-[var(--pdp-stat-fg-muted)]">
                      <span>O'zlashtirish: {student.attendance}%</span>
                      <span>• Baho: {student.grade}%</span>
                    </p>
                  </div>
                </div>

                {/* Parents */}
                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
                    Kimga yuborish
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {effectiveParents.length === 0 ? (
                      <p className="col-span-full rounded-2xl border border-dashed border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-4 py-3 text-sm text-[var(--pdp-stat-fg-muted)]">
                        Bu o&apos;quvchiga ota-ona kontakti biriktirilmagan.
                      </p>
                    ) : null}
                    {effectiveParents.map((p, i) => {
                      const active = i === selected;
                      return (
                        <motion.button
                          key={`${p.relation}-${p.phone}`}
                          type="button"
                          onClick={() => setSelected(i)}
                          whileHover={reduce ? undefined : { y: -2 }}
                          whileTap={reduce ? undefined : { scale: 0.98 }}
                          transition={SPRING}
                          aria-pressed={active}
                          className={`pdp-focus relative flex items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3.5 text-left transition-[border-color,background-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                            active
                              ? "border-[var(--pdp-lib-accent-fg)]/50 bg-[var(--pdp-lib-accent-soft)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                              : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] hover:border-[var(--pdp-card-hover-br)]"
                          }`}
                        >
                          <span
                            className={`grid size-11 shrink-0 place-items-center rounded-full border ${
                              active
                                ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-accent-fg)]"
                                : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg-muted)]"
                            }`}
                          >
                            <User className="size-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-base font-semibold text-[var(--foreground)]">
                              {p.name}
                            </span>
                            <span
                              className={`mt-1 block text-xs font-semibold uppercase tracking-wide ${
                                active
                                  ? "text-[var(--pdp-lib-accent-fg)]"
                                  : "text-[var(--pdp-stat-fg-muted)]"
                              }`}
                            >
                              {p.relation === "father"
                                ? "Otasi"
                                : p.relation === "mother"
                                  ? "Onasi"
                                  : "Vasiysi"}
                            </span>
                            <span className="mt-1.5 flex items-center gap-2 text-sm tabular-nums text-[var(--pdp-stat-fg-muted)]">
                              <Phone
                                className="size-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">{p.phone}</span>
                            </span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Templates */}
                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
                    Tez shablonlar
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {TEMPLATES.map((tpl) => (
                      <motion.button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateCode(tpl.id);
                          setMessage(tpl.text);
                        }}
                        whileHover={reduce ? undefined : { y: -2 }}
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        transition={SPRING}
                        className="pdp-focus rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 py-2 text-sm font-semibold text-[var(--pdp-stat-fg-muted)] transition-[border-color,color,background-color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:bg-[var(--pdp-nav-hover-bg)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]"
                      >
                        {tpl.label}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div className="mt-5">
                  <GlassInput
                    label="Xabar matni"
                    value={message}
                    onChange={setMessage}
                    placeholder="Xabar matnini kiriting yoki shablondan tanlang..."
                    reduce={reduce}
                    textarea
                    rows={4}
                  />
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-xs text-[var(--pdp-stat-fg-muted)]">
                      {message.trim().length} / 500 belgi
                    </span>
                    <motion.button
                      type="button"
                      onClick={() => {
                        if (message.trim()) {
                          navigator.clipboard?.writeText(message.trim());
                        }
                      }}
                      whileHover={reduce ? undefined : { y: -2 }}
                      whileTap={reduce ? undefined : { scale: 0.96 }}
                      transition={SPRING}
                      className="pdp-focus inline-flex items-center gap-1.5 rounded-lg border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--pdp-stat-fg-muted)] transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]"
                    >
                      <Copy className="size-4" aria-hidden="true" />
                      Nusxalash
                    </motion.button>
                  </div>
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
                    onClick={handleSend}
                    disabled={!canSend}
                    whileHover={
                      reduce || !canSend ? undefined : { y: -2, scale: 1.03 }
                    }
                    whileTap={reduce || !canSend ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className={`pdp-focus inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition-[border-color,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                      canSend
                        ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] hover:border-[var(--pdp-card-hover-br)]"
                        : "cursor-not-allowed border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] opacity-60"
                    }`}
                  >
                    <Send className="size-5" aria-hidden="true" />
                    Yuborish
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

export default ParentNotificationModal;
