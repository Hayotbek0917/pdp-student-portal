import {
  useState,
  useEffect,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  User,
  Shield,
  CreditCard,
  Smartphone,
  Mail,
  MapPin,
  Calendar,
  Key,
  Monitor,
  CheckCircle2,
  Download,
  ChevronRight,
  Loader2,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import NumberFlow from "@number-flow/react";
import { Button } from "../../../shared/ui/Button/Button";
import { authApi } from "../../../features/auth/api/auth.api";
import type { UserSessionItem } from "../../../features/auth/types/auth.types";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const USER_DATA = {
  fullName: "Azizbek Karimov",
  birthDate: "2000-yil 15-Mart",
  city: "Toshkent",
  phone: "+998 90 123 45 67",
  backupEmail: "azizbek.backup@gmail.com",
  telegram: "@azizbek_k",
  balance: 1500000,
};

const PAYMENT_HISTORY = [
  {
    id: "INV-2026-001",
    date: "01-Oktabr, 2026",
    amount: "1 500 000 so'm",
    status: "To'langan",
  },
  {
    id: "INV-2026-002",
    date: "01-Sentabr, 2026",
    amount: "1 500 000 so'm",
    status: "To'langan",
  },
  {
    id: "INV-2026-003",
    date: "01-Avgust, 2026",
    amount: "1 500 000 so'm",
    status: "To'langan",
  },
];

const ACTIVE_SESSIONS = [
  {
    id: 1,
    device: "Chrome · Windows",
    location: "Toshkent, UZ",
    lastActive: "Hozir",
    isCurrent: true,
  },
  {
    id: 2,
    device: "Safari · iPhone",
    location: "Toshkent, UZ",
    lastActive: "2 soat oldin",
    isCurrent: false,
  },
];

type TabId = "profile" | "security" | "billing";

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "profile", label: "Shaxsiy ma'lumotlar", icon: User },
  { id: "security", label: "Xavfsizlik", icon: Shield },
];

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
};

function Panel({
  primary = false,
  children,
}: {
  primary?: boolean;
  children: ReactNode;
}) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.section
      variants={item}
      className={`group relative overflow-hidden rounded-[28px]
                  border border-[var(--settings-border)]
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  p-6 sm:p-8
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                  before:pointer-events-none before:absolute before:inset-0
                  before:rounded-[inherit]
                  before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                  after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                  after:h-px after:bg-gradient-to-r after:from-transparent
                  after:via-white/25 after:to-transparent
                  ${primary ? "bg-[var(--settings-card)]" : ""}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                       transition-transform duration-[900ms] ease-out
                       group-hover:translate-x-[340%]"
          />
        )}
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      {primary && (
        <div
          className="pointer-events-none absolute -right-20 -top-20 size-64
                        rounded-full bg-[#00b533]/10 blur-[64px]"
        />
      )}
      <div className="relative z-20">{children}</div>
    </motion.section>
  );
}

function Title({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <h2 className="flex items-center gap-2 text-xl font-bold tracking-[-0.01em]">
      <Icon className="size-5 shrink-0 text-[#00b533]" />
      {children}
    </h2>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: LucideIcon;
  prefix?: string;
};

function Field({
  label,
  icon: Icon,
  prefix,
  className = "",
  ...props
}: FieldProps) {
  const id = useId();
  return (
    <div className={`group min-w-0 ${className}`}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-[var(--settings-text-muted)]
                   transition-colors group-focus-within:text-[#00b533]"
      >
        {label}
      </label>
      <div className="relative">
        <span
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2
                         text-sm font-bold text-[var(--settings-text-muted)]"
        >
          {Icon ? <Icon className="size-4" /> : prefix}
        </span>
        <input
          id={id}
          {...props}
          className={`w-full rounded-[14px]
                      border border-[var(--settings-border)]
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                      bg-[var(--settings-bg)] py-3.5 pr-4 text-base
                      transition-colors focus:border-[#00b533] focus:outline-none sm:text-sm
                      ${Icon || prefix ? "pl-10" : "pl-4"}`}
        />
      </div>
    </div>
  );
}

const SettingsSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div
      className="rounded-[28px] border border-[var(--settings-border)]
                    ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                    bg-[var(--settings-card)] p-6 sm:p-8
                    shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]"
    >
      <Skeleton height={32} width="40%" className="mb-6" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height={56} borderRadius={14} />
        ))}
      </div>
    </div>
  </SkeletonTheme>
);

function ProfileTab() {
  return (
    <>
      <Panel primary>
        <div className="mb-8 flex flex-col items-start gap-6 md:flex-row md:items-center">
          <div
            className="size-20 shrink-0 rounded-full
                          bg-gradient-to-br from-gray-200 to-gray-400 p-1
                          ring-1 ring-white/20 dark:ring-white/10
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_14px_rgba(0,0,0,0.18)]
                          dark:from-gray-700 dark:to-gray-900 sm:size-24"
          >
            <div className="flex h-full w-full items-center justify-center rounded-full bg-[var(--settings-bg)]">
              <User className="size-10 text-[var(--settings-text-muted)]" />
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="break-words text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
              {USER_DATA.fullName}
            </h2>
            <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
              Shaxsiy hisob ma'lumotlari
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field
            label="F.I.SH"
            icon={User}
            defaultValue={USER_DATA.fullName}
            className="sm:col-span-2"
          />
          <Field
            label="Tug'ilgan sana"
            icon={Calendar}
            defaultValue={USER_DATA.birthDate}
          />
          <Field label="Shahar" icon={MapPin} defaultValue={USER_DATA.city} />
        </div>
      </Panel>

      <Panel>
        <h3 className="mb-6 text-lg font-bold tracking-[-0.01em]">
          Kontakt ma'lumotlari
        </h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field
            label="Telefon raqam"
            icon={Smartphone}
            type="tel"
            defaultValue={USER_DATA.phone}
          />
          <Field
            label="Zaxira Email"
            icon={Mail}
            type="email"
            defaultValue={USER_DATA.backupEmail}
          />
          <Field
            label="Telegram"
            prefix="@"
            defaultValue={USER_DATA.telegram.replace("@", "")}
            className="sm:col-span-2"
          />
        </div>
        <motion.div
          whileTap={{ scale: 0.97 }}
          transition={SPRING}
          className="mt-6 flex justify-end"
        >
          <Button
            variant="primary"
            className="w-full rounded-[14px] px-6 py-3 sm:w-auto
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]"
          >
            Saqlash
          </Button>
        </motion.div>
      </Panel>
    </>
  );
}

function SecurityTab() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [sessions, setSessions] = useState<UserSessionItem[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    let active = true;
    authApi
      .getSessions()
      .then((list) => {
        if (active) setSessions(list);
      })
      .catch(() => {
        if (active) {
          setSessions(
            ACTIVE_SESSIONS.map((s) => ({
              id: String(s.id),
              device: s.device,
              location: s.location,
              ip_address: null,
              last_active: s.lastActive,
              is_current: s.isCurrent,
            })),
          );
        }
      })
      .finally(() => {
        if (active) setSessionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword) {
      setErrorMsg("Joriy parolni kiriting.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Yangi parol va tasdiqlash paroli mos kelmadi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.changePassword({
        current_password: currentPassword,
        new_password: password,
        confirm_password: confirmPassword,
      });
      setSuccessMsg(res.detail || "Parol muvaffaqiyatli yangilandi.");
      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      const msg =
        err?.response?.data?.error?.message ||
        "Parolni yangilashda xatolik yuz berdi.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (revokingId) return;
    setRevokingId(sessionId);
    try {
      await authApi.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch {
      // keep state unchanged on failure
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <>
      <Panel primary>
        <Title icon={Key}>Parolni o'zgartirish</Title>
        <form
          onSubmit={handlePasswordSubmit}
          className="mt-6 max-w-md space-y-5"
        >
          <Field
            label="Joriy parol"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <div>
            <Field
              label="Yangi parol"
              type="password"
              placeholder="Kamida 8 ta belgi"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div
              aria-hidden
              className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--settings-border)]
                         shadow-[inset_0_1px_2px_rgba(0,0,0,0.25),inset_0_-1px_0_rgba(255,255,255,0.08)]"
            >
              <motion.div
                initial={false}
                animate={{ scaleX: Math.min(password.length / 8, 1) }}
                className="h-full origin-left bg-[#00b533]
                           shadow-[0_0_8px_#00b533,inset_0_1px_0_rgba(255,255,255,0.35)]"
              />
            </div>
          </div>
          <Field
            label="Yangi parolni tasdiqlash"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {errorMsg && (
            <p
              className="flex items-center gap-2 rounded-[14px]
                          border border-red-500/30 bg-red-500/10 px-3.5 py-2.5
                          text-xs font-medium text-red-500
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <AlertCircle className="size-4 shrink-0" />
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p
              className="flex items-center gap-2 rounded-[14px]
                          border border-[#00b533]/30 bg-[#00b533]/10 px-3.5 py-2.5
                          text-xs font-medium text-[#00b533]
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <CheckCircle2 className="size-4 shrink-0" />
              {successMsg}
            </p>
          )}

          <motion.div whileTap={{ scale: 0.97 }} transition={SPRING}>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              className="mt-2 w-full rounded-[14px] py-3.5
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" />
                  Yangilanmoqda...
                </span>
              ) : (
                "Parolni yangilash"
              )}
            </Button>
          </motion.div>
        </form>
      </Panel>

      <Panel>
        <Title icon={Monitor}>Faol seanslar</Title>
        {sessionsLoading ? (
          <div className="mt-4 space-y-3">
            <Skeleton height={48} borderRadius={14} />
            <Skeleton height={48} borderRadius={14} />
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--settings-border)]">
            {sessions.map((session) => (
              <motion.li
                key={session.id}
                whileHover={{ x: 4 }}
                transition={SPRING}
                className="group relative overflow-hidden flex items-center gap-4 py-4"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
                >
                  {!reduce && (
                    <span
                      className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                                 bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                 transition-transform duration-[900ms] ease-out
                                 group-hover:translate-x-[340%]"
                    />
                  )}
                </span>
                <Monitor className="relative z-20 size-5 shrink-0 text-[var(--settings-text-muted)]" />
                <div className="relative z-20 min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-bold tracking-[-0.01em]">
                    {session.device}
                    {session.is_current && (
                      <span
                        className="rounded-full border border-[#00b533]/20 bg-[#00b533]/10 px-2 py-0.5
                                       text-[10px] font-semibold uppercase tracking-[0.1em] text-[#00b533]
                                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                      >
                        Joriy
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--settings-text-muted)]">
                    {session.location} ·{" "}
                    {session.is_current
                      ? "Hozir"
                      : new Date(session.last_active).toLocaleString("uz-UZ")}
                  </p>
                </div>
                {!session.is_current && (
                  <button
                    type="button"
                    disabled={revokingId === session.id}
                    onClick={() => handleRevokeSession(session.id)}
                    className="relative z-20 shrink-0 rounded-[10px] px-3 py-2
                               text-xs font-semibold text-red-500
                               transition-colors hover:bg-red-500/10 hover:text-red-600
                               disabled:opacity-50"
                  >
                    {revokingId === session.id ? "..." : "Chiqish"}
                  </button>
                )}
              </motion.li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

function BillingTab() {
  const [balance, setBalance] = useState(0);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const timer = setTimeout(() => setBalance(USER_DATA.balance), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Panel primary>
        <p className="text-sm text-[var(--settings-text-muted)]">
          Joriy balans
        </p>
        <p
          className="mt-1 text-[clamp(1.5rem,7vw,3.5rem)] font-bold
                      tabular-nums tracking-[-0.03em] text-[#00b533]
                      [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_6px_18px_rgba(0,0,0,0.16)]"
        >
          <NumberFlow
            value={balance}
            format={{ style: "currency", currency: "UZS" }}
          />
        </p>
      </Panel>

      <Panel>
        <ul className="mt-4 divide-y divide-[var(--settings-border)]">
          {PAYMENT_HISTORY.map((payment) => (
            <motion.li
              key={payment.id}
              whileHover={{ x: 4 }}
              transition={SPRING}
              className="group relative overflow-hidden grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-4 sm:grid-cols-[1fr_auto_auto_auto]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
              >
                {!reduce && (
                  <span
                    className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                               bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                               transition-transform duration-[900ms] ease-out
                               group-hover:translate-x-[340%]"
                  />
                )}
              </span>
              <div className="relative z-20 min-w-0">
                <p className="text-sm font-bold tracking-[-0.01em]">
                  {payment.id}
                </p>
                <p className="text-xs text-[var(--settings-text-muted)]">
                  {payment.date}
                </p>
              </div>
              <span className="relative z-20 text-right text-sm font-bold tabular-nums">
                {payment.amount}
              </span>
              <span
                className="relative z-20 inline-flex items-center gap-1 justify-self-start
                               rounded-full border border-[#00b533]/20 bg-[#00b533]/10
                               px-2.5 py-1 text-xs font-semibold text-[#00b533]
                               shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
              >
                <CheckCircle2 className="size-3.5" />
                {payment.status}
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                transition={SPRING}
                title="Yuklab olish"
                aria-label="Yuklab olish"
                className="relative z-20 justify-self-end rounded-[10px] p-2
                           text-[var(--settings-text-muted)]
                           transition-colors hover:bg-[var(--settings-card)] hover:text-[#00b533]"
              >
                <Download className="size-4" />
              </motion.button>
            </motion.li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

const CONTENT: Record<TabId, () => ReactNode> = {
  profile: ProfileTab,
  security: SecurityTab,
  billing: BillingTab,
};

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const ActiveContent = CONTENT[activeTab];

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full bg-[var(--settings-bg)] p-4
                      text-[var(--settings-text)] transition-colors duration-300 sm:p-8"
      >
        <div className="mx-auto flex w-full flex-col gap-8 lg:flex-row">
          <aside className="w-full shrink-0 lg:sticky lg:top-8 lg:w-64 lg:self-start">
            <h1 className="mb-6 px-1 text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
              Sozlamalar
            </h1>
            <nav className="grid grid-cols-3 gap-2 lg:grid-cols-1">
              {TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <motion.button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={isActive ? "page" : undefined}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING}
                    className={`relative isolate flex min-w-0 flex-col items-center gap-1.5
                                rounded-[16px] px-2 py-3 text-center text-xs font-semibold
                                transition-colors sm:text-sm lg:flex-row lg:gap-3
                                lg:px-4 lg:text-left
                                ${
                                  isActive
                                    ? "text-white"
                                    : "text-[var(--settings-text-muted)] hover:bg-[var(--settings-card)]"
                                }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-tab-bg"
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                        }}
                        className="absolute inset-0 -z-10 rounded-[16px] bg-[#00b533]
                                   shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.3)]"
                      />
                    )}
                    <Icon className="size-5 shrink-0" />
                    <span className="min-w-0">{label}</span>
                    {isActive && (
                      <ChevronRight className="ml-auto hidden size-4 shrink-0 lg:block" />
                    )}
                  </motion.button>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLoading ? "skeleton" : activeTab}
                variants={container}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                className="space-y-6"
              >
                {isLoading ? <SettingsSkeleton /> : <ActiveContent />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
