// pages/SupportPages/settings/SupportSettings.tsx
import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isAxiosError } from "axios";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Shield,
  User,
} from "lucide-react";
import { authApi } from "../../../features/auth/api/auth.api";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { useChangePasswordMutation } from "../../../features/auth/model/auth.queries";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

import {
  maskUzPhone,
  normalizeUzPhoneDigits,
  toE164UzPhone,
  uzPhoneDigitsSchema,
} from "../../../shared/utils/phoneValidator";
import {
  maskName,
  nameSchema,
  normalizeName,
} from "../../../shared/utils/nameValidator";

/* ───────────── константы ───────────── */

const EASE = [0.22, 1, 0.36, 1] as const;
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";

type Tab = "profile" | "security";

/* ───────────── variants ───────────── */

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
};

/* ───────────── Popover ───────────── */

function Popover({
  text,
  label,
  className,
  panelClass,
  children,
}: {
  text: string;
  label: string;
  className: string;
  panelClass: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        onClick={() => setOpen((v) => !v)}
        whileHover={reduced ? undefined : { y: -2 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={`${FOCUS} inline-flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 hover:border-[var(--pdp-card-hover-br)] dark:ring-white/[0.06]`}
      >
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="truncate"
        >
          {text}
        </motion.span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -6,
              scale: 0.97,
              transition: { duration: 0.12 },
            }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`absolute left-0 z-[70] mt-1.5 w-full min-w-[240px] origin-top overflow-hidden rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-2 shadow-[var(--pdp-card-hover-sh)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] ${panelClass}`}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Option({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      role="option"
      aria-selected={selected}
      onClick={onClick}
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.95 }}
      className={`flex w-full items-center justify-between gap-1 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
        selected
          ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
          : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check className="size-4 shrink-0" aria-hidden="true" />}
    </motion.button>
  );
}

/* ───────────── GlassPanel ───────────── */

const GlassPanel = memo(function GlassPanel({
  children,
  reduce,
  className = "",
  glow = true,
}: {
  children: ReactNode;
  reduce: boolean;
  className?: string;
  glow?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={reduce ? undefined : { y: -4 }}
      transition={spring}
      className={`group relative overflow-hidden rounded-[32px] p-px ${className}`}
    >
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        >
          <span className="block size-[180%] shrink-0 animate-[spin_6s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] [animation-play-state:paused] group-hover:[animation-play-state:running] will-change-transform" />
        </span>
      )}

      <div className="relative overflow-hidden rounded-[31px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-6 shadow-[var(--pdp-stat-shadow)] transition-[border-color,box-shadow] duration-300 group-hover:border-[var(--pdp-card-hover-br)] group-hover:shadow-[var(--pdp-card-hover-sh)] sm:p-7">
        {glow && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full opacity-45 blur-2xl transition-transform duration-700 group-hover:scale-125"
            style={{
              background:
                "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
            }}
          />
        )}

        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: spotlight }}
          />
        )}

        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent transition-transform duration-[1000ms] ease-out group-hover:translate-x-[420%]"
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
        />

        <div className="relative z-10">{children}</div>
      </div>
    </motion.div>
  );
});

/* ───────────── GlassInput ───────────── */

function GlassInput({
  label,
  icon,
  value,
  onChange,
  type = "text",
  placeholder,
  reduce,
  revealable = false,
  error,
}: {
  label?: string;
  icon?: ReactNode;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  reduce: boolean;
  revealable?: boolean;
  error?: string | null;
}) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const inputType = revealable && revealed ? "text" : type;

  return (
    <div className="block">
      {label && (
        <label
          htmlFor={id}
          className={`mb-2 block text-xs font-semibold uppercase tracking-[0.12em] ${MUTED}`}
        >
          {label}
        </label>
      )}
      <span
        className={`relative flex items-center gap-2.5 rounded-xl border bg-[var(--pdp-stat-bg)] px-4 py-3 ring-1 ring-inset ring-white/10 transition-[border-color,box-shadow] duration-300 dark:ring-white/[0.06] ${
          focused
            ? "border-[var(--pdp-lib-accent-fg)]/50 shadow-[0_0_0_3px_var(--pdp-lib-accent-soft)]"
            : error
              ? "border-red-500/50"
              : "border-[var(--pdp-card-border)]"
        }`}
      >
        {icon && <span className={`shrink-0 ${MUTED}`}>{icon}</span>}
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          className={`w-full bg-transparent text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 ${FOCUS}`}
        />
        {revealable && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? "Yashirish" : "Ko'rsatish"}
            aria-pressed={revealed}
            className={`${FOCUS} grid size-8 shrink-0 place-items-center rounded-lg text-[var(--pdp-stat-fg-muted)] transition-colors hover:bg-[var(--pdp-nav-hover-bg)] hover:text-[var(--foreground)]`}
          >
            {revealed ? (
              <EyeOff className="size-5" aria-hidden="true" />
            ) : (
              <Eye className="size-5" aria-hidden="true" />
            )}
          </button>
        )}
      </span>
      {error && (
        <p className="mt-2 text-xs font-medium text-red-500" role="alert">
          {error}
        </p>
      )}
      {!reduce && focused && !error && (
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="mt-1.5 block h-px origin-left bg-gradient-to-r from-[var(--pdp-lib-accent-fg)] to-transparent"
        />
      )}
    </div>
  );
}

/* ───────────── страница ───────────── */

const SupportSettings = () => {
  const { t, ready } = useLazyTranslation("supportSettings");
  const reduce = useReducedMotion() ?? false;
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const changePasswordMutation = useChangePasswordMutation();
  const authUser = useAuthStore((s) => s.user);

  // Profile draft
  const [profileDraft, setProfileDraft] = useState<{
    fullName?: string;
    role?: string;
    city?: string;
    phoneDigits?: string;
    email?: string;
  }>({});
  const fullName = profileDraft.fullName ?? authUser?.full_name ?? "";
  const role = profileDraft.role ?? "";
  const city = profileDraft.city ?? "";
  const phoneDigits =
    profileDraft.phoneDigits ?? normalizeUzPhoneDigits(authUser?.phone ?? "");

  const setFullName = (v: string) =>
    setProfileDraft((p) => ({ ...p, fullName: v }));
  const setRole = (v: string) => setProfileDraft((p) => ({ ...p, role: v }));
  const setCity = (v: string) => setProfileDraft((p) => ({ ...p, city: v }));
  const setPhoneDigits = (v: string) =>
    setProfileDraft((p) => ({ ...p, phoneDigits: v }));

  const phoneMasked = useMemo(() => maskUzPhone(phoneDigits), [phoneDigits]);

  const [errors, setErrors] = useState<{
    fullName?: string;
    phone?: string;
    email?: string;
  }>({});
  const [saved, setSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // Password state
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);

  const handleSave = useCallback(async () => {
    setProfileError(null);
    const nextErrors: { fullName?: string; phone?: string; email?: string } =
      {};
    if (!nameSchema.safeParse(fullName).success)
      nextErrors.fullName = t("errors.fullName", {
        defaultValue: "F.I.SH noto'g'ri",
      });
    if (!uzPhoneDigitsSchema.safeParse(phoneDigits).success)
      nextErrors.phone = t("errors.phone", {
        defaultValue: "Telefon raqami noto'g'ri",
      });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const currentAuth = useAuthStore.getState();
      if (currentAuth.role) {
        currentAuth.setUserRole(currentAuth.role, {
          full_name: normalizeName(maskName(fullName)),
          phone: toE164UzPhone(phoneDigits),
        });
      }
      void role;
      void city;
      setProfileDraft({});
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err: unknown) {
      const msg = isAxiosError<{
        error?: { message?: string };
        detail?: string;
      }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setProfileError(
        msg ||
          t("errors.save", {
            defaultValue: "Ma'lumotlarni saqlashda xatolik yuz berdi.",
          }),
      );
    }
  }, [fullName, role, city, phoneDigits, t]);

  const handleChangePassword = async () => {
    setPwdError(null);
    setPwdSuccess(null);

    if (!currentPwd) {
      setPwdError(
        t("errors.currentPassword", {
          defaultValue: "Joriy parolni kiriting.",
        }),
      );
      return;
    }
    if (newPwd.length < 8) {
      setPwdError(
        t("errors.newPasswordShort", {
          defaultValue:
            "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.",
        }),
      );
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError(
        t("errors.passwordMismatch", {
          defaultValue: "Yangi parollar bir xil emas.",
        }),
      );
      return;
    }

    try {
      const res = await changePasswordMutation.mutateAsync({
        current_password: currentPwd,
        new_password: newPwd,
        confirm_password: confirmPwd,
      });
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      setPwdSuccess(
        res.detail ||
          t("success.passwordUpdated", {
            defaultValue: "Parol muvaffaqiyatli yangilandi.",
          }),
      );
    } catch (err: unknown) {
      const msg = isAxiosError<{
        error?: { message?: string };
        detail?: string;
      }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setPwdError(
        msg ||
          t("errors.passwordUpdate", {
            defaultValue: "Parolni o'zgartirishda xatolik yuz berdi.",
          }),
      );
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      setLoggingOut(false);
      window.location.href = "/auth";
    }
  };

  // ⌘S / Ctrl+S
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleSave]);

  const tabs: { id: Tab; label: string; Icon: typeof User }[] = [
    {
      id: "profile",
      label: t("tabs.profile", { defaultValue: "Shaxsiy ma'lumotlar" }),
      Icon: User,
    },
    {
      id: "security",
      label: t("tabs.security", { defaultValue: "Xavfsizlik" }),
      Icon: Shield,
    },
  ];

  const activeLabel =
    tabs.find((t) => t.id === activeTab)?.label ??
    t("tabs.profile", { defaultValue: "Shaxsiy ma'lumotlar" });

  if (!ready) {
    return (
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 sm:gap-6">
          <div className="h-16 w-72 rounded-2xl bg-[var(--pdp-card-border)]/40 animate-pulse" />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-7">
            <div className="hidden lg:flex lg:flex-col lg:gap-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 rounded-2xl bg-[var(--pdp-card-bg)] animate-pulse"
                />
              ))}
            </div>
            <div className="space-y-5">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-72 rounded-[32px] bg-[var(--pdp-card-bg)] animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* фоновые свечения */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          {[
            {
              pos: "-left-32 -top-40",
              color: "var(--pdp-card-glow-a)",
              x: 80,
              y: 50,
            },
            {
              pos: "-bottom-48 -right-32",
              color: "var(--pdp-card-glow-b)",
              x: -70,
              y: -45,
            },
          ].map((b) => (
            <motion.div
              key={b.pos}
              className={`absolute size-[600px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
              style={{
                background: `radial-gradient(closest-side, ${b.color}, transparent)`,
              }}
              animate={
                reduce
                  ? undefined
                  : { x: [0, b.x, 0], y: [0, b.y, 0], scale: [1, 1.15, 1] }
              }
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 sm:gap-6"
        >
          {/* ── header ── */}
          <motion.header
            variants={rise}
            className="relative z-30 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <motion.span
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={spring}
                className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
              >
                <User className="size-6" aria-hidden="true" />
              </motion.span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pdp-lib-accent-fg)]">
                  {t("eyebrow", { defaultValue: "Hisob sozlamalari" })}
                </p>
                <h1 className="font-heading text-3xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                  {t("title", { defaultValue: "Sozlamalar" })}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="lg:hidden">
                <Popover
                  text={activeLabel}
                  label={t("tabs.label", { defaultValue: "Bo'limni tanlash" })}
                  className="w-[220px] sm:w-[240px]"
                  panelClass=""
                >
                  {(close) => (
                    <ul
                      role="listbox"
                      aria-label={t("tabs.label", {
                        defaultValue: "Bo'limni tanlash",
                      })}
                    >
                      {tabs.map((tab) => (
                        <li
                          key={tab.id}
                          role="option"
                          aria-selected={tab.id === activeTab}
                        >
                          <Option
                            label={tab.label}
                            selected={tab.id === activeTab}
                            onClick={() => {
                              setActiveTab(tab.id);
                              close();
                            }}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </Popover>
              </div>
            </div>
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-7">
            {/* ── LEFT: Sidebar ── */}
            <motion.aside
              variants={rise}
              className="hidden lg:flex lg:flex-col lg:gap-4"
            >
              <nav
                aria-label={t("tabs.navLabel", {
                  defaultValue: "Sozlamalar bo'limlari",
                })}
                className="flex flex-col gap-3"
              >
                {tabs.map(({ id, label, Icon }) => {
                  const active = activeTab === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      whileHover={reduce ? undefined : { y: -2 }}
                      whileTap={reduce ? undefined : { scale: 0.98 }}
                      transition={spring}
                      aria-pressed={active}
                      className={`${FOCUS} relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border px-4 py-3.5 text-sm font-semibold transition-[border-color,color,background-color] duration-300 ${
                        active
                          ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
                          : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg-muted)] hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {active && !reduce && (
                        <motion.span
                          layoutId="supportSettingsTab"
                          transition={spring}
                          className="pointer-events-none absolute inset-0 rounded-2xl bg-[var(--pdp-lib-accent-soft)]"
                        />
                      )}
                      <span className="relative inline-flex items-center gap-3">
                        <Icon className="size-5" aria-hidden="true" />
                        {label}
                      </span>
                      {active && (
                        <ChevronRight
                          className="relative size-5 transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </nav>
            </motion.aside>

            {/* ── RIGHT: Content ── */}
            <section className="@container flex min-w-0 flex-col gap-5 sm:gap-6">
              {activeTab === "profile" ? (
                <>
                  {/* Profile Card */}
                  <GlassPanel reduce={reduce}>
                    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                      <div className="relative shrink-0">
                        <div
                          className={`${FOCUS} grid size-28 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-[#00b533] bg-[var(--pdp-lib-accent-soft)] text-2xl font-bold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]`}
                        >
                          {fullName
                            .split(" ")
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((p) => p[0])
                            .join("")
                            .toUpperCase() || <User className="size-10" />}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-heading text-2xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-3xl break-words">
                          {fullName || "—"}
                        </h2>
                        <p className={`mt-1 text-sm sm:text-base ${MUTED}`}>
                          {t("profile.subtitle", {
                            defaultValue: "Shaxsiy hisob ma'lumotlari",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 space-y-5">
                      <GlassInput
                        label={t("profile.fullName", {
                          defaultValue: "F.I.SH",
                        })}
                        icon={<User className="size-5" aria-hidden="true" />}
                        value={fullName}
                        onChange={(v) => {
                          setFullName(maskName(v));
                          setErrors((p) => ({ ...p, fullName: undefined }));
                        }}
                        error={errors.fullName}
                        reduce={reduce}
                      />
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <GlassInput
                          label={t("profile.role", {
                            defaultValue: "Lavozim",
                          })}
                          icon={
                            <Briefcase className="size-5" aria-hidden="true" />
                          }
                          value={role}
                          onChange={setRole}
                          reduce={reduce}
                        />
                        <GlassInput
                          label={t("profile.city", {
                            defaultValue: "Shahar",
                          })}
                          icon={
                            <MapPin className="size-5" aria-hidden="true" />
                          }
                          value={city}
                          onChange={setCity}
                          reduce={reduce}
                        />
                      </div>
                    </div>
                  </GlassPanel>

                  {/* Contact Card */}
                  <GlassPanel reduce={reduce}>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                        <Mail className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-heading text-lg font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-xl">
                        {t("contact.title", {
                          defaultValue: "Kontakt ma'lumotlari",
                        })}
                      </h3>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <GlassInput
                        label={t("contact.phone", {
                          defaultValue: "Telefon raqam",
                        })}
                        icon={<Phone className="size-5" aria-hidden="true" />}
                        value={phoneMasked}
                        onChange={(v) => {
                          setPhoneDigits(normalizeUzPhoneDigits(v));
                          setErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        error={errors.phone}
                        reduce={reduce}
                        revealable
                      />
                    </div>

                    {profileError && (
                      <p
                        className="mt-4 text-sm font-medium text-red-500"
                        role="alert"
                      >
                        {profileError}
                      </p>
                    )}

                    <div className="mt-6 flex justify-end">
                      <motion.button
                        type="button"
                        onClick={handleSave}
                        whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        transition={spring}
                        className={`${FOCUS} relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-xl border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] px-5 text-sm font-semibold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] transition-[border-color,background-color] duration-300 hover:border-[var(--pdp-card-hover-br)]`}
                      >
                        <AnimatePresence mode="popLayout" initial={false}>
                          {saved ? (
                            <motion.span
                              key="saved"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, transition: { duration: 0 } }}
                              transition={{ duration: 0.18, ease: EASE }}
                              className="inline-flex items-center gap-2"
                            >
                              <Check className="size-4" aria-hidden="true" />
                              {t("saved", { defaultValue: "Saqlandi" })}
                            </motion.span>
                          ) : (
                            <motion.span
                              key="save"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, transition: { duration: 0 } }}
                              transition={{ duration: 0.18, ease: EASE }}
                            >
                              {t("save", { defaultValue: "Saqlash" })}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </GlassPanel>
                </>
              ) : (
                <>
                  {/* Password Card */}
                  <GlassPanel reduce={reduce}>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                        <KeyRound className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-heading text-lg font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-xl">
                        {t("security.title", {
                          defaultValue: "Parolni o'zgartirish",
                        })}
                      </h3>
                    </div>

                    <div className="mt-5 space-y-4">
                      <GlassInput
                        type="password"
                        value={currentPwd}
                        onChange={setCurrentPwd}
                        placeholder={t("security.currentPassword", {
                          defaultValue: "Joriy parol",
                        })}
                        reduce={reduce}
                        revealable
                      />
                      <GlassInput
                        type="password"
                        value={newPwd}
                        onChange={setNewPwd}
                        placeholder={t("security.newPassword", {
                          defaultValue: "Yangi parol (Kamida 8 ta belgi)",
                        })}
                        reduce={reduce}
                        revealable
                      />
                      <GlassInput
                        type="password"
                        value={confirmPwd}
                        onChange={setConfirmPwd}
                        placeholder={t("security.confirmPassword", {
                          defaultValue: "Yangi parolni tasdiqlash",
                        })}
                        reduce={reduce}
                        revealable
                      />

                      {pwdError && (
                        <p
                          className="text-sm font-medium text-red-500"
                          role="alert"
                        >
                          {pwdError}
                        </p>
                      )}
                      {pwdSuccess && (
                        <p
                          className="text-sm font-medium text-[#22c55e]"
                          role="status"
                        >
                          {pwdSuccess}
                        </p>
                      )}

                      <motion.button
                        type="button"
                        onClick={handleChangePassword}
                        whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
                        whileTap={reduce ? undefined : { scale: 0.98 }}
                        transition={spring}
                        className={`${FOCUS} h-11 w-full rounded-xl border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] px-5 text-sm font-semibold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] transition-[border-color,background-color] duration-300 hover:border-[var(--pdp-card-hover-br)]`}
                      >
                        {t("security.update", {
                          defaultValue: "Parolni yangilash",
                        })}
                      </motion.button>
                    </div>
                  </GlassPanel>
                </>
              )}

              {/* Bottom Logout button */}
              <motion.button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                whileHover={reduce ? undefined : { y: -2 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
                transition={spring}
                className={`${FOCUS} flex w-full items-center justify-center gap-3 rounded-[24px] border-2 border-red-500/60 bg-[var(--pdp-card-bg)] px-6 py-4 text-base font-bold text-red-500 ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)] transition-colors hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:ring-white/[0.06]`}
              >
                {loggingOut ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="size-5" aria-hidden="true" />
                )}
                <span>
                  {loggingOut
                    ? t("loggingOut", { defaultValue: "Chiqilmoqda..." })
                    : t("logout", { defaultValue: "Chiqish" })}
                </span>
              </motion.button>
            </section>
          </div>
        </motion.div>
      </main>
    </MotionConfig>
  );
};

export default SupportSettings;
