// src/features/director-branches/components/DirectorAddBranchModal.tsx
import { useEffect, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  Building2,
  Check,
  ChevronDown,
  MapPin,
  Phone,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";

/* ---------------- Types ---------------- */
export type NewBranchPayload = {
  name: string;
  manager: string;
  phone: string;
  address: string;
  currency: string;
  plan: string;
  capacity: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit?: (payload: NewBranchPayload) => void;
};

/* ---------------- Constants ---------------- */
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]/50";

const CURRENCIES = ["UZS (so‘m)", "USD ($)", "EUR (€)"];
const PLANS = ["Standart", "Premium", "Enterprise"];

/* ---------------- Field ---------------- */
function Field({
  label,
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
  delay,
  reduced,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  delay: number;
  reduced: boolean;
}) {
  return (
    <motion.label
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      className="block"
    >
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
          {icon}
        </span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${FOCUS} h-11 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted-foreground)] focus:border-[var(--pdp-card-hover-br)]`}
        />
      </div>
    </motion.label>
  );
}

/* ---------------- Select ---------------- */
function SelectField({
  label,
  icon,
  value,
  options,
  onChange,
  delay,
  reduced,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  delay: number;
  reduced: boolean;
}) {
  return (
    <motion.label
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      className="block"
    >
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
          {icon}
        </span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${FOCUS} h-11 w-full appearance-none rounded-xl border border-[var(--pdp-card-border)] bg-transparent pl-10 pr-10 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--pdp-card-hover-br)]`}
        >
          {options.map((o) => (
            <option key={o} value={o} className="bg-[var(--pdp-card-bg)]">
              {o}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
      </div>
    </motion.label>
  );
}

/* ---------------- Modal ---------------- */
export default function DirectorAddBranchModal({
  open,
  onClose,
  onSubmit,
}: Props) {
  const reduced = useReducedMotion() ?? false;

  const [form, setForm] = useState<NewBranchPayload>({
    name: "",
    manager: "",
    phone: "",
    address: "",
    currency: CURRENCIES[0],
    plan: PLANS[0],
    capacity: "",
  });

  const set = <K extends keyof NewBranchPayload>(
    k: K,
    v: NewBranchPayload[K],
  ) => setForm((f) => ({ ...f, [k]: v }));

  /* lock body scroll */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  /* esc to close */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const canSubmit =
    form.name.trim().length > 1 &&
    form.manager.trim().length > 1 &&
    form.phone.trim().length >= 7;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit?.(form);
    onClose();
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* backdrop */}
            <motion.div
              aria-hidden
              onClick={onClose}
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* dialog */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Yangi filial qo‘shish"
              initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: 20,
                scale: 0.97,
                transition: { duration: 0.16 },
              }}
              transition={spring}
              className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06),0_30px_80px_-30px_rgba(0,0,0,0.6)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />

              {/* header */}
              <div className="relative z-20 flex items-start justify-between gap-4 border-b border-[var(--pdp-card-border)] px-6 py-5">
                <div className="flex items-center gap-4">
                  <motion.span
                    initial={reduced ? false : { rotate: -180, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={spring}
                    className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]"
                    aria-hidden
                  >
                    <Building2 className="size-6" />
                  </motion.span>
                  <div>
                    <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                      Yangi filial qo‘shish
                    </h2>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                      Filial ma’lumotlari, rahbari va reja sozlamalari
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Yopish"
                  className={`${FOCUS} grid size-10 shrink-0 place-items-center rounded-xl text-[var(--muted-foreground)] transition-colors hover:bg-[var(--pdp-stat-divider)] hover:text-[var(--foreground)]`}
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* body */}
              <div className="relative z-20 flex-1 overflow-y-auto px-6 py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Filial nomi"
                    icon={<Building2 className="size-5" />}
                    value={form.name}
                    onChange={(v) => set("name", v)}
                    placeholder="Chilonzor filiali"
                    delay={0.06}
                    reduced={reduced}
                  />
                  <Field
                    label="Filial rahbari"
                    icon={<User className="size-5" />}
                    value={form.manager}
                    onChange={(v) => set("manager", v)}
                    placeholder="Sherzod Alimov"
                    delay={0.1}
                    reduced={reduced}
                  />
                  <Field
                    label="Telefon"
                    icon={<Phone className="size-5" />}
                    value={form.phone}
                    onChange={(v) => set("phone", v)}
                    placeholder="+998 90 123 45 67"
                    type="tel"
                    delay={0.14}
                    reduced={reduced}
                  />
                  <Field
                    label="Manzil"
                    icon={<MapPin className="size-5" />}
                    value={form.address}
                    onChange={(v) => set("address", v)}
                    placeholder="Toshkent, Chilonzor tumani"
                    delay={0.18}
                    reduced={reduced}
                  />
                  <Field
                    label="Talabalar sig‘imi"
                    icon={<Users className="size-5" />}
                    value={form.capacity}
                    onChange={(v) => set("capacity", v)}
                    placeholder="3000"
                    type="number"
                    delay={0.3}
                    reduced={reduced}
                  />
                </div>
              </div>

              {/* footer */}
              <div className="relative z-20 flex flex-col-reverse gap-3 border-t border-[var(--pdp-card-border)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--muted-foreground)]">
                  Filial qo‘shilgach, unga guruhlar va xodimlar biriktirilishi
                  mumkin
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`${FOCUS} inline-flex h-11 items-center justify-center rounded-xl border border-[var(--pdp-card-border)] px-5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--pdp-stat-divider)]`}
                  >
                    Bekor qilish
                  </button>
                  <motion.button
                    type="button"
                    disabled={!canSubmit}
                    onClick={handleSubmit}
                    whileHover={
                      reduced || !canSubmit ? undefined : { y: -2, scale: 1.03 }
                    }
                    whileTap={
                      reduced || !canSubmit ? undefined : { scale: 0.97 }
                    }
                    transition={spring}
                    className={`${FOCUS} inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <Check className="size-5" />
                    Filialni qo‘shish
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
