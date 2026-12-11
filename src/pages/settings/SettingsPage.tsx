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
  type LucideIcon,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import NumberFlow from "@number-flow/react";
import { Button } from "../../shared/ui/Button/Button";

// ─── Ma'lumotlar (O'zgartirilmagan) ───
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
  { id: "billing", label: "To'lov va hujjatlar", icon: CreditCard },
];

// ─── Animatsiyalar ───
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

// ─── Bloklar: bitta asosiy, qolganlari sokin ───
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
      className={`group relative overflow-hidden rounded-3xl border border-[var(--settings-border)] p-6 sm:p-8 ${
        primary ? "bg-[var(--settings-card)] shadow-lg" : ""
      }`}
    >
      {/* ✨ Hover shine-эффект */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover:translate-x-[320%]
                     transition-transform duration-[900ms]
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      {primary && (
        <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#00b533]/10 blur-3xl" />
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
    <h2 className="flex items-center gap-2 text-xl font-bold">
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
        className="mb-1.5 block text-xs font-semibold text-[var(--settings-text-muted)] transition-colors group-focus-within:text-[#00b533]"
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--settings-text-muted)]">
          {Icon ? <Icon className="size-4" /> : prefix}
        </span>
        <input
          id={id}
          {...props}
          className={`w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-bg)] py-3.5 pr-4 text-base transition-colors focus:border-[#00b533] focus:outline-none sm:text-sm ${
            Icon || prefix ? "pl-10" : "pl-4"
          }`}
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
    <div className="rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6 sm:p-8">
      <Skeleton height={32} width="40%" className="mb-6" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height={56} borderRadius={12} />
        ))}
      </div>
    </div>
  </SkeletonTheme>
);

// ─── Shaxsiy ma'lumotlar ───
function ProfileTab() {
  return (
    <>
      <Panel primary>
        <div className="mb-8 flex flex-col items-start gap-6 md:flex-row md:items-center">
          <div className="size-20 shrink-0 rounded-full bg-gradient-to-br from-gray-200 to-gray-400 p-1 shadow-md dark:from-gray-700 dark:to-gray-900 sm:size-24">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-[var(--settings-bg)]">
              <User className="size-10 text-[var(--settings-text-muted)]" />
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="break-words text-3xl font-extrabold tracking-tight sm:text-4xl">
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
        <h3 className="mb-6 text-lg font-bold">Kontakt ma'lumotlari</h3>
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
          className="mt-6 flex justify-end"
        >
          <Button
            variant="primary"
            className="w-full rounded-xl px-6 py-3 sm:w-auto"
          >
            Saqlash
          </Button>
        </motion.div>
      </Panel>
    </>
  );
}

// ─── Xavfsizlik ───
function SecurityTab() {
  const [password, setPassword] = useState("");
  const reduce = useReducedMotion() ?? false;

  return (
    <>
      <Panel primary>
        <Title icon={Key}>Parolni o'zgartirish</Title>
        <div className="mt-6 max-w-md space-y-5">
          <Field label="Joriy parol" type="password" placeholder="••••••••" />
          <div>
            <Field
              label="Yangi parol"
              type="password"
              placeholder="Kamida 8 ta belgi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {/* 8 ta belgigacha to'ladi */}
            <div
              aria-hidden
              className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--settings-border)]"
            >
              <motion.div
                initial={false}
                animate={{ scaleX: Math.min(password.length / 8, 1) }}
                className="h-full origin-left bg-[#00b533]"
              />
            </div>
          </div>
          <Field
            label="Yangi parolni tasdiqlash"
            type="password"
            placeholder="••••••••"
          />
          <motion.div whileTap={{ scale: 0.97 }}>
            <Button variant="primary" className="mt-2 w-full rounded-xl py-3.5">
              Parolni yangilash
            </Button>
          </motion.div>
        </div>
      </Panel>

      <Panel>
        <Title icon={Monitor}>Faol seanslar</Title>
        <ul className="mt-4 divide-y divide-[var(--settings-border)]">
          {ACTIVE_SESSIONS.map((session) => (
            <motion.li
              key={session.id}
              whileHover={{ x: 4 }}
              className="group relative overflow-hidden flex items-center gap-4 py-4"
            >
              {/* ✨ Hover shine-эффект для строки */}
              {!reduce && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                             -translate-x-full group-hover:translate-x-[320%]
                             transition-transform duration-[900ms]
                             bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                             z-10"
                />
              )}
              <Monitor className="relative z-20 size-5 shrink-0 text-[var(--settings-text-muted)]" />
              <div className="relative z-20 min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                  {session.device}
                  {session.isCurrent && (
                    <span className="rounded-full border border-[#00b533]/20 bg-[#00b533]/10 px-2 py-0.5 text-[10px] text-[#00b533]">
                      Joriy
                    </span>
                  )}
                </p>
                <p className="text-xs text-[var(--settings-text-muted)]">
                  {session.location} · {session.lastActive}
                </p>
              </div>
              {!session.isCurrent && (
                <button
                  type="button"
                  className="relative z-20 shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/10 hover:text-red-600"
                >
                  Chiqish
                </button>
              )}
            </motion.li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

// ─── To'lov va hujjatlar ───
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
        <p className="mt-1 text-[clamp(1.5rem,7vw,3.5rem)] font-extrabold tabular-nums tracking-tight text-[#00b533]">
          <NumberFlow
            value={balance}
            format={{ style: "currency", currency: "UZS" }}
          />
        </p>
      </Panel>

      <Panel>
        <Title icon={CreditCard}>To'lov tarixi</Title>
        <ul className="mt-4 divide-y divide-[var(--settings-border)]">
          {PAYMENT_HISTORY.map((payment) => (
            <motion.li
              key={payment.id}
              whileHover={{ x: 4 }}
              className="group relative overflow-hidden grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-4 sm:grid-cols-[1fr_auto_auto_auto]"
            >
              {/* ✨ Hover shine-эффект для строки */}
              {!reduce && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                             -translate-x-full group-hover:translate-x-[320%]
                             transition-transform duration-[900ms]
                             bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                             z-10"
                />
              )}
              <div className="relative z-20 min-w-0">
                <p className="text-sm font-bold">{payment.id}</p>
                <p className="text-xs text-[var(--settings-text-muted)]">
                  {payment.date}
                </p>
              </div>
              <span className="relative z-20 text-right text-sm font-bold tabular-nums">
                {payment.amount}
              </span>
              <span className="relative z-20 inline-flex items-center gap-1 justify-self-start rounded-md border border-[#00b533]/20 bg-[#00b533]/10 px-2.5 py-1 text-xs font-semibold text-[#00b533]">
                <CheckCircle2 className="size-3.5" />
                {payment.status}
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                title="Yuklab olish"
                aria-label="Yuklab olish"
                className="relative z-20 justify-self-end rounded-lg p-2 text-[var(--settings-text-muted)] transition-colors hover:bg-[var(--settings-card)] hover:text-[#00b533]"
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
      <div className="min-h-screen w-full bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto flex w-full flex-col gap-8 lg:flex-row">
          <aside className="w-full shrink-0 lg:sticky lg:top-8 lg:w-64 lg:self-start">
            <h1 className="mb-6 px-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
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
                    className={`relative isolate flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-center text-xs font-semibold transition-colors sm:text-sm lg:flex-row lg:gap-3 lg:px-4 lg:text-left ${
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
                        className="absolute inset-0 -z-10 rounded-2xl bg-[#00b533] shadow-md"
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
