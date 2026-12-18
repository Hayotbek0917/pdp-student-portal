import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  Check,
  ChevronRight,
  Clock,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  Shield,
  Sparkles,
  User,
  UserCheck,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { cn } from "../../../shared/utils/cn";

/* ───────────────────────── presets ───────────────────────── */

const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.8,
} as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

/* ───────────────────────── helpers ───────────────────────── */

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function useNow(intervalMs = 15000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function AnimatedNumber({
  value,
  suffix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, (v) => {
    const n = Number(v);
    return `${decimals ? n.toFixed(decimals) : Math.round(n)}${suffix}`;
  });
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return (
    <motion.span ref={ref} className="tabular-nums">
      {text}
    </motion.span>
  );
}

/* ───────────────────────── page ───────────────────────── */

type TabKey = "personal" | "security";

const TeacherSettings = () => {
  const { t } = useTranslation("teacherSettings");
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

  const storeName =
    useAuthStore((s) => s.user?.full_name) ?? "Sardorbek Alimov";

  const [tab, setTab] = useState<TabKey>("personal");
  const [name, setName] = useState(storeName);
  const [role, setRole] = useState("Senior Frontend & Backend Mentor");
  const [city, setCity] = useState("Toshkent, Chilonzor");
  const [phone, setPhone] = useState("+998 90 987 65 43");
  const [email, setEmail] = useState("sardorbek.alimov@pdp.uz");
  const [saved, setSaved] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const initials = useMemo(() => getInitials(name), [name]);

  const emailInvalid = email.length > 0 && !/^\S+@\S+\.\S+$/.test(email);
  const phoneInvalid = phone.length > 0 && phone.replace(/\D/g, "").length < 9;

  /* profile completeness (computed from fields, not hardcoded) */
  const completeness = useMemo(() => {
    const fields = [name, role, city, phone, email];
    const filled = fields.filter((f) => f.trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  }, [name, role, city, phone, email]);

  const save = () => {
    if (emailInvalid || phoneInvalid) return;
    setSaved(true);
    setSavedAt(new Date());
    window.setTimeout(() => setSaved(false), 2200);
  };

  /* scroll progress */
  const { scrollYProgress } = useScroll();
  const scrollScale = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
  });

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.07,
        delayChildren: reduce ? 0 : 0.04,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 16, filter: "blur(8px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: 0.6, ease: EASE },
    },
  };

  const TABS: { key: TabKey; labelKey: string; icon: typeof User }[] = [
    { key: "personal", labelKey: "tabs.personal", icon: User },
    { key: "security", labelKey: "tabs.security", icon: Shield },
  ];

  /* countdown to next save reminder (every 5 min) */
  const nextReminder = useMemo(() => {
    const ms = 5 * 60 * 1000;
    const elapsed = now.getSeconds() * 1000 + now.getMilliseconds();
    return Math.max(0, ms - (elapsed % ms));
  }, [now]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        style={{ scaleX: scrollScale, transformOrigin: "left" }}
        className="fixed left-0 right-0 top-0 z-50 h-0.5 bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
        aria-hidden
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-6 sm:px-6 lg:gap-6 lg:px-8"
      >
        {/* ═══════════ HERO ═══════════ */}
        <motion.header
          variants={fadeUp}
          className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-5 sm:p-7 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_60px_-30px_rgba(0,0,0,0.8)]"
        >
          {/* drifting blobs */}
          {!reduce && (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <motion.div
                className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-[#00b533]/20 blur-3xl"
                animate={{
                  x: [0, 36, -8, 0],
                  y: [0, 26, 18, 0],
                  scale: [1, 1.12, 0.96, 1],
                }}
                transition={{
                  duration: 16,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.div
                className="absolute -right-16 top-6 h-64 w-64 rounded-full bg-[#26ae4d]/15 blur-3xl"
                animate={{
                  x: [0, -28, 18, 0],
                  y: [0, 18, -10, 0],
                  scale: [1, 0.92, 1.08, 1],
                }}
                transition={{
                  duration: 18,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          )}
          {/* grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "40px 40px",
              maskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)",
            }}
            aria-hidden
          />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {/* avatar with running gradient ring */}
              <div className="relative grid h-16 w-16 shrink-0 place-items-center">
                <motion.span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      "conic-gradient(from 0deg, #00b533, #26ae4d, transparent 70%)",
                  }}
                  animate={reduce ? undefined : { rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  aria-hidden
                />
                <span className="relative grid h-[58px] w-[58px] place-items-center rounded-full border-2 border-[var(--card)] bg-[var(--card)] text-sm font-bold text-[#26ae4d]">
                  {initials}
                </span>
              </div>

              <div className="min-w-0">
                <motion.h1
                  className="truncate text-xl font-bold tracking-tight sm:text-2xl"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, var(--foreground), #26ae4d, var(--foreground))",
                    backgroundSize: "200% 100%",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                  animate={
                    reduce
                      ? undefined
                      : { backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }
                  }
                  transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                >
                  {name || "—"}
                </motion.h1>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
                  {role || t("personalSubtitle")}
                </p>
              </div>
            </div>

            {/* completeness ring */}
            <CompletenessRing value={completeness} reduce={reduce} />
          </div>

          {/* mini stats */}
          <div className="relative mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatTile
              icon={<UserCheck className="h-4 w-4" aria-hidden />}
              label={t("stats.fieldsFilled", "To'ldirilgan maydonlar")}
              value={<AnimatedNumber value={completeness} suffix="%" />}
            />
            <StatTile
              icon={<Clock className="h-4 w-4" aria-hidden />}
              label={t("stats.nextReminder", "Keyingi eslatma")}
              value={
                <AnimatePresence mode="wait">
                  <motion.span
                    key={Math.floor(nextReminder / 1000)}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="tabular-nums"
                  >
                    {Math.floor(nextReminder / 60000)}:
                    {Math.floor((nextReminder % 60000) / 1000)
                      .toString()
                      .padStart(2, "0")}
                  </motion.span>
                </AnimatePresence>
              }
            />
            <StatTile
              icon={<Sparkles className="h-4 w-4" aria-hidden />}
              label={t("stats.lastSaved", "Oxirgi saqlash")}
              value={
                savedAt ? (
                  savedAt.toLocaleTimeString("uz-UZ", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                ) : (
                  <span className="text-[var(--muted-foreground)]">—</span>
                )
              }
            />
          </div>
        </motion.header>

        {/* ═══════════ BODY ═══════════ */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6">
          {/* LEFT NAV */}
          <motion.aside
            variants={fadeUp}
            className="w-full shrink-0 lg:sticky lg:top-24 lg:w-[260px]"
            aria-label={t("navLabel")}
          >
            <h2 className="mb-3 px-1 text-base font-bold tracking-tight text-[var(--foreground)] sm:text-lg">
              {t("title")}
            </h2>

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
                      "relative flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-sm",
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
                      <Icon className="h-4 w-4" aria-hidden />
                      {t(tb.labelKey)}
                    </span>
                    {active && (
                      <ChevronRight
                        className="relative z-10 h-4 w-4"
                        aria-hidden
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* activity timeline */}
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl">
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                {t("timeline.title", "Faoliyat")}
              </h3>
              <ActivityTimeline savedAt={savedAt} reduce={reduce} />
            </div>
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
                  <TiltCard reduce={reduce} className="p-4 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                        <User className="h-4 w-4" aria-hidden />
                      </span>
                      <h2 className="text-sm font-bold text-[var(--foreground)] sm:text-base">
                        {t("personalTitle", "Shaxsiy ma'lumotlar")}
                      </h2>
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
                  </TiltCard>

                  <TiltCard reduce={reduce} className="p-4 sm:p-6">
                    <div className="mb-4 flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                        <Mail className="h-4 w-4" aria-hidden />
                      </span>
                      <h2 className="text-sm font-bold text-[var(--foreground)] sm:text-base">
                        {t("contactTitle")}
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        label={t("fields.phone")}
                        value={phone}
                        onChange={setPhone}
                        icon={Phone}
                        invalid={phoneInvalid}
                        errorHint={t("errors.phone", "Telefon raqam noto'g'ri")}
                      />
                      <Field
                        label={t("fields.email")}
                        value={email}
                        onChange={setEmail}
                        icon={Mail}
                        invalid={emailInvalid}
                        errorHint={t("errors.email", "Email noto'g'ri")}
                      />
                    </div>

                    <div className="mt-5 flex items-center justify-end gap-3">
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
                            <Check className="h-3.5 w-3.5" aria-hidden />
                            {t("saved")}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <MagneticButton
                        onClick={save}
                        disabled={emailInvalid || phoneInvalid}
                        reduce={reduce}
                        label={t("save")}
                        icon={<Save className="h-4 w-4" aria-hidden />}
                      />
                    </div>
                  </TiltCard>
                </motion.div>
              ) : (
                <motion.div
                  key="security"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={SOFT_SPRING}
                >
                  <section className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--card)]/50 p-10 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
                      <Lock className="h-5 w-5" aria-hidden />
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
        </div>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherSettings;

/* ───────────────────────── CompletenessRing ───────────────────────── */

function CompletenessRing({
  value,
  reduce,
}: {
  value: number;
  reduce: boolean;
}) {
  const { t } = useTranslation("teacherSettings");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const r = 26;
  const c = 2 * Math.PI * r;

  return (
    <div ref={ref} className="flex items-center gap-3">
      <div className="relative h-16 w-16">
        <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden>
          <circle
            cx="32"
            cy="32"
            r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth="4"
          />
          <motion.circle
            cx="32"
            cy="32"
            r={r}
            fill="none"
            stroke="url(#ringGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={reduce ? { pathLength: value / 100 } : { pathLength: 0 }}
            animate={{ pathLength: inView ? value / 100 : 0 }}
            transition={{ duration: 1.2, ease: EASE }}
          />
          <defs>
            <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00b533" />
              <stop offset="100%" stopColor="#26ae4d" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 grid place-items-center text-xs font-bold text-[var(--foreground)] tabular-nums">
          <AnimatedNumber value={value} suffix="%" />
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
          {t("stats.completeness", "Profil to'liqligi")}
        </p>

        <p className="text-xs text-[var(--foreground)]">
          {value >= 100
            ? t("stats.complete", "To'liq to'ldirilgan")
            : t("stats.incomplete", "To'ldirishni davom ettiring")}
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── StatTile ───────────────────────── */

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)]/40 p-3.5 transition-colors hover:border-[#00b533]/35">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-[var(--muted-foreground)]">
          {label}
        </p>
        <p className="text-base font-bold text-[var(--foreground)] tabular-nums">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── TiltCard ───────────────────────── */

function TiltCard({
  children,
  className,
  reduce,
}: {
  children: React.ReactNode;
  className?: string;
  reduce: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxSpring = useSpring(rx, { stiffness: 200, damping: 20 });
  const rySpring = useSpring(ry, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(rxSpring, (v) => `${v}deg`);
  const rotateY = useTransform(rySpring, (v) => `${v}deg`);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 8);
    rx.set(-(py - 0.5) * 8);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };
  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  /* shine sweep */
  const shineX = useMotionValue(-120);
  useEffect(() => {
    if (reduce) return;
    let timeout: ReturnType<typeof setTimeout>;
    const run = () => {
      shineX.set(-120);
      const start = performance.now();
      const dur = 1000;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        shineX.set(-120 + p * 240);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const loop = () => {
      run();
      timeout = setTimeout(loop, 6000 + Math.random() * 2000);
    };
    timeout = setTimeout(loop, 3000);
    return () => clearTimeout(timeout);
  }, [reduce, shineX]);

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] transition-colors hover:border-[#00b533]/35",
        className,
      )}
    >
      {!reduce && (
        <motion.span
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: useTransform(
              [glowX, glowY],
              ([x, y]) =>
                `radial-gradient(240px circle at ${x}% ${y}%, rgba(0,181,51,0.14), transparent 70%)`,
            ),
          }}
          aria-hidden
        />
      )}
      {!reduce && (
        <motion.span
          className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-white/5"
          style={{ x: shineX }}
          aria-hidden
        />
      )}
      <div className="relative">{children}</div>
    </motion.div>
  );
}

/* ───────────────────────── MagneticButton ───────────────────────── */

function MagneticButton({
  onClick,
  disabled,
  reduce,
  label,
  icon,
}: {
  onClick: () => void;
  disabled?: boolean;
  reduce: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 200, damping: 18 });
  const ySpring = useSpring(y, { stiffness: 200, damping: 18 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || disabled || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mx = e.clientX - (r.left + r.width / 2);
    const my = e.clientY - (r.top + r.height / 2);
    x.set(mx * 0.18);
    y.set(my * 0.25);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: xSpring, y: ySpring }}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={SPRING}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b533]/40 bg-[#00b533]/12 px-4 py-2 text-xs font-semibold text-[#26ae4d] transition-colors hover:bg-[#00b533]/18 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 disabled:pointer-events-none disabled:opacity-50 sm:text-sm"
    >
      {icon}
      {label}
    </motion.button>
  );
}

/* ───────────────────────── ActivityTimeline ───────────────────────── */

function ActivityTimeline({
  savedAt,
  reduce,
}: {
  savedAt: Date | null;
  reduce: boolean;
}) {
  const { t } = useTranslation("teacherSettings");

  const items = [
    {
      key: "login",
      label: t("timeline.login", "Tizimga kirdi"),
      time: t("timeline.today", "Bugun"),
      active: true,
    },
    {
      key: "save",
      label: t("timeline.save", "Profil saqlandi"),
      time: savedAt
        ? savedAt.toLocaleTimeString("uz-UZ", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : t("timeline.notYet", "Hali yo'q"),
      active: !!savedAt,
    },
    {
      key: "next",
      label: t("timeline.next", "Keyingi eslatma"),
      time: t("timeline.in5min", "5 daqiqadan so'ng"),
      active: false,
    },
  ];

  return (
    <div className="relative pl-5">
      <motion.span
        className="absolute left-1.5 top-1 bottom-1 w-0.5 rounded-full bg-[linear-gradient(180deg,#00b533,#26ae4d)]/40"
        style={{ transformOrigin: "top" }}
        initial={reduce ? { scaleY: 1 } : { scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE }}
        aria-hidden
      />
      <ul className="flex flex-col gap-3.5">
        {items.map((it, i) => (
          <motion.li
            key={it.key}
            initial={reduce ? false : { opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4, ease: EASE }}
            className="relative"
          >
            <span
              className={cn(
                "absolute -left-[14px] top-1.5 h-2 w-2 rounded-full border-2",
                it.active
                  ? "border-[#00b533] bg-[#00b533]"
                  : "border-[var(--border)] bg-[var(--card)]",
              )}
              aria-hidden
            />
            <p className="text-[11px] font-semibold text-[var(--foreground)]">
              {it.label}
            </p>
            <p className="text-[10px] text-[var(--muted-foreground)] tabular-nums">
              {it.time}
            </p>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────────────────── Field ───────────────────────── */

function Field({
  label,
  value,
  onChange,
  icon: Icon,
  invalid,
  errorHint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon?: typeof User;
  invalid?: boolean;
  errorHint?: string;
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
      <div className="group/field relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)] transition-all duration-300 group-focus-within/field:scale-110 group-focus-within/field:text-[#26ae4d] group-hover/field:rotate-3"
            aria-hidden
          />
        )}
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid && errorHint ? `${id}-err` : undefined}
          className={cn(
            "w-full rounded-xl border bg-[var(--background)]/50 py-2.5 text-xs font-medium text-[var(--foreground)] outline-none transition-all sm:text-sm",
            Icon ? "pl-9 pr-3" : "px-3.5",
            invalid
              ? "border-red-400/60 focus:border-red-400 focus:ring-2 focus:ring-red-400/20"
              : "border-[var(--border)] focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20",
          )}
        />
      </div>
      <AnimatePresence>
        {invalid && errorHint && (
          <motion.p
            id={`${id}-err`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="text-[10px] font-medium text-red-400"
            role="alert"
          >
            {errorHint}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
