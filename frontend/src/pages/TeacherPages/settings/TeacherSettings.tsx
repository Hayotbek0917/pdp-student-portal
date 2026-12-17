import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronRight,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  Shield,
  User,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { cn } from "../../../shared/utils/cn";

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

type TabKey = "personal" | "security";

const TeacherSettings = () => {
  const { t } = useTranslation("teacherSettings");
  const reduce = useReducedMotion() ?? false;

  const storeName =
    useAuthStore((s) => s.user?.full_name) ?? "Sardorbek Alimov";

  const [tab, setTab] = useState<TabKey>("personal");
  const [name, setName] = useState(storeName);
  const [role, setRole] = useState("Senior Frontend & Backend Mentor");
  const [city, setCity] = useState("Toshkent, Chilonzor");
  const [phone, setPhone] = useState("+998 90 987 65 43");
  const [email, setEmail] = useState("sardorbek.alimov@pdp.uz");
  const [saved, setSaved] = useState(false);

  const initials = useMemo(() => getInitials(name), [name]);

  const emailInvalid = email.length > 0 && !/^\S+@\S+\.\S+$/.test(email);
  const phoneInvalid = phone.length > 0 && phone.replace(/\D/g, "").length < 9;

  const save = () => {
    if (emailInvalid || phoneInvalid) return;
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.06,
        delayChildren: reduce ? 0 : 0.03,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 14, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  const TABS: { key: TabKey; labelKey: string; icon: typeof User }[] = [
    { key: "personal", labelKey: "tabs.personal", icon: User },
    { key: "security", labelKey: "tabs.security", icon: Shield },
  ];

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-6
                 sm:px-6 lg:flex-row lg:items-start lg:gap-6 lg:px-8"
    >
      {/* LEFT NAV */}
      <motion.aside
        variants={fadeUp}
        className="w-full shrink-0 lg:sticky lg:top-24 lg:w-[260px]"
        aria-label={t("navLabel")}
      >
        <h1 className="mb-3 px-1 text-xl font-bold text-[var(--foreground)] sm:text-2xl">
          {t("title")}
        </h1>

        <nav className="flex flex-col gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-2 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]">
          {TABS.map((tb) => {
            const Icon = tb.icon;
            const active = tab === tb.key;
            return (
              <button
                key={tb.key}
                type="button"
                onClick={() => setTab(tb.key)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors sm:text-sm",
                  active
                    ? "text-[#06130b]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="settings-active-tab"
                    transition={SPRING}
                    className="absolute inset-0 rounded-xl bg-[#26ae4d]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {t(tb.labelKey)}
                </span>
                {active && <ChevronRight className="relative z-10 h-4 w-4" />}
              </button>
            );
          })}
        </nav>
      </motion.aside>

      {/* RIGHT CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <AnimatePresence mode="wait" initial={false}>
          {tab === "personal" ? (
            <motion.div
              key="personal"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={SOFT_SPRING}
              className="flex flex-col gap-5"
            >
              {/* Personal card */}
              <section
                className="relative overflow-hidden rounded-2xl border border-[var(--border)]
                           bg-[linear-gradient(160deg,rgba(0,181,51,0.10)_0%,rgba(15,23,42,0)_45%)]
                           bg-[var(--card)]/70 p-4 backdrop-blur-xl
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]
                           sm:p-6"
              >
                <div className="mb-5 flex items-center gap-4">
                  <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-[#26ae4d]/60 bg-[#00b533]/10 text-sm font-bold text-[#26ae4d]">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-base font-bold text-[var(--foreground)] sm:text-lg">
                      {name || "—"}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {t("personalSubtitle")}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <Field
                    label={t("fields.fullName")}
                    value={name}
                    onChange={setName}
                    icon={User}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                      label={t("fields.role")}
                      value={role}
                      onChange={setRole}
                    />
                    <Field
                      label={t("fields.city")}
                      value={city}
                      onChange={setCity}
                      icon={MapPin}
                    />
                  </div>
                </div>
              </section>

              {/* Contact card */}
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-6">
                <h2 className="mb-4 text-sm font-bold text-[var(--foreground)] sm:text-base">
                  {t("contactTitle")}
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label={t("fields.phone")}
                    value={phone}
                    onChange={setPhone}
                    icon={Phone}
                    invalid={phoneInvalid}
                  />
                  <Field
                    label={t("fields.email")}
                    value={email}
                    onChange={setEmail}
                    icon={Mail}
                    invalid={emailInvalid}
                  />
                </div>

                <div className="mt-5 flex items-center justify-end gap-2">
                  <AnimatePresence>
                    {saved && (
                      <motion.span
                        key="saved"
                        initial={reduce ? false : { opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={reduce ? undefined : { opacity: 0, x: 8 }}
                        transition={{ duration: 0.2 }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#26ae4d]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {t("saved")}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="button"
                    onClick={save}
                    disabled={emailInvalid || phoneInvalid}
                    whileHover={reduce ? undefined : { y: -1 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b533]/40 bg-[#00b533]/12 px-4 py-2 text-xs font-semibold text-[#26ae4d] transition-colors hover:bg-[#00b533]/18 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 disabled:pointer-events-none disabled:opacity-50 sm:text-sm"
                  >
                    <Save className="h-4 w-4" />
                    {t("save")}
                  </motion.button>
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="security"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={SOFT_SPRING}
            >
              <section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/50 p-10 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
                  <Lock className="h-5 w-5" />
                </span>
                <h2 className="text-sm font-bold text-[var(--foreground)] sm:text-base">
                  {t("securityTitle")}
                </h2>
                <p className="max-w-sm text-xs text-[var(--muted-foreground)]">
                  {t("securityHint")}
                </p>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default TeacherSettings;

function Field({
  label,
  value,
  onChange,
  icon: Icon,
  invalid,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon?: typeof User;
  invalid?: boolean;
}) {
  const id = useMemo(
    () => `f-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    [label],
  );
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[11px] font-semibold text-[var(--muted-foreground)]"
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
        )}
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          className={cn(
            "w-full rounded-xl border bg-[var(--background)]/50 py-2.5 text-xs font-medium text-[var(--foreground)] outline-none transition-all sm:text-sm",
            Icon ? "pl-9 pr-3" : "px-3.5",
            invalid
              ? "border-red-400/60 focus:border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-[var(--border)] focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20",
          )}
        />
      </div>
    </div>
  );
}
