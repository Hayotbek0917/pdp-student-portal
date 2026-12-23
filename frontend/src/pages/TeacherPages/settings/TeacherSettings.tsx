import { memo, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import {
  User,
  Shield,
  ChevronRight,
  KeyRound,
  Check,
  LogOut,
  Mail,
  Phone,
  MapPin,
  Briefcase,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

type Tab = "profile" | "security";

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE },
  },
};

/* Стеклянная карточка с conic-рамкой, spotlight, бликом и 3D-наклоном */
const GlassPanel = memo(function GlassPanel({
  children,
  reduce,
  className = "",
  glow = true,
}: {
  children: React.ReactNode;
  reduce: boolean;
  className?: string;
  glow?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      tiltY.set((x / r.width - 0.5) * 3);
      tiltX.set((0.5 - y / r.height) * 3);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      variants={itemVariants}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className={`group relative overflow-hidden rounded-[24px] p-px
                  [transform-style:preserve-3d] ${className}`}
    >
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center
                     opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        >
          <span
            className="block size-[180%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)]
                       animate-[spin_6s_linear_infinite]
                       [animation-play-state:paused] group-hover:[animation-play-state:running]
                       will-change-transform"
          />
        </span>
      )}

      <div
        className="relative overflow-hidden rounded-[23px]
                   border border-[var(--pdp-card-border)]
                   bg-[var(--pdp-card-bg)] p-5 sm:p-6
                   shadow-[var(--pdp-stat-shadow)]
                   transition-[border-color,box-shadow] duration-300
                   group-hover:border-[var(--pdp-card-hover-br)]
                   group-hover:shadow-[var(--pdp-card-hover-sh)]"
      >
        {glow && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full
                       blur-2xl opacity-45 transition-transform duration-700
                       group-hover:scale-125"
            style={{
              background:
                "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
            }}
          />
        )}

        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0
                       mix-blend-soft-light transition-opacity duration-500
                       group-hover:opacity-100"
            style={{ background: spotlight }}
          />
        )}

        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover:translate-x-[420%]
                       transition-transform duration-[1000ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px
                     bg-gradient-to-r from-transparent via-white/40 to-transparent
                     dark:via-white/15"
        />

        <div className="relative z-10">{children}</div>
      </div>
    </motion.div>
  );
});

/* Стеклянный инпут */
function GlassInput({
  label,
  icon,
  value,
  onChange,
  type = "text",
  placeholder,
  reduce,
}: {
  label?: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  reduce: boolean;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
          {label}
        </span>
      )}
      <span
        className={`relative flex items-center gap-2 rounded-[12px] border
                    bg-[var(--pdp-stat-bg)] px-3.5 py-2.5
                    ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                    transition-[border-color,box-shadow] duration-300
                    ${
                      focused
                        ? "border-[var(--pdp-lib-accent-fg)]/50 shadow-[0_0_0_3px_var(--pdp-lib-accent-soft)]"
                        : "border-[var(--pdp-card-border)]"
                    }`}
      >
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
}

const TeacherSettings = () => {
  const reduce = useReducedMotion() ?? false;
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  // Profile state
  const [fullName, setFullName] = useState("Sardorbek Alimov");
  const [role, setRole] = useState("Senior Frontend & Backend Mentor");
  const [city, setCity] = useState("Toshkent, Chilonzor");
  const [phone, setPhone] = useState("+998 90 987 65 43");
  const [email, setEmail] = useState("sardorbek.alimov@pdp.uz");
  const [saved, setSaved] = useState(false);

  // Password state
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs: { id: Tab; label: string; Icon: typeof User }[] = [
    { id: "profile", label: "Shaxsiy ma'lumotlar", Icon: User },
    { id: "security", label: "Xavfsizlik", Icon: Shield },
  ];

  return (
    <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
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
            className={`absolute size-[540px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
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

      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5 sm:gap-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
          {/* LEFT: Sidebar */}
          <div className="flex flex-col gap-4">
            <motion.h1
              initial={reduce ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="font-heading text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[var(--foreground)]"
            >
              Sozlamalar
            </motion.h1>

            <nav className="flex flex-col gap-2">
              {tabs.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <motion.button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    whileHover={reduce ? undefined : { y: -1 }}
                    whileTap={reduce ? undefined : { scale: 0.98 }}
                    transition={SPRING}
                    aria-pressed={active}
                    className={`pdp-focus relative flex items-center justify-between gap-2
                                overflow-hidden rounded-[14px] border px-3.5 py-2.5
                                text-[12px] font-semibold
                                transition-[border-color,color,background-color] duration-300
                                focus-visible:outline-2 focus-visible:outline-offset-2
                                focus-visible:outline-[var(--pdp-card-ring)]
                                ${
                                  active
                                    ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
                                    : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg-muted)] hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)]"
                                }`}
                  >
                    {active && !reduce && (
                      <motion.span
                        layoutId="settingsTab"
                        transition={SPRING}
                        className="pointer-events-none absolute inset-0 -z-10 rounded-[14px] bg-[var(--pdp-lib-accent-soft)]"
                      />
                    )}
                    <span className="relative inline-flex items-center gap-2">
                      <Icon className="size-4" aria-hidden="true" />
                      {label}
                    </span>
                    {active && (
                      <ChevronRight
                        className="relative size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    )}
                  </motion.button>
                );
              })}
            </nav>
          </div>

          {/* RIGHT: Content */}
          <motion.div
            key={activeTab}
            variants={listVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="flex flex-col gap-4 sm:gap-5"
          >
            {activeTab === "profile" ? (
              <>
                {/* Profile Card */}
                <GlassPanel reduce={reduce}>
                  <div className="flex items-center gap-3.5">
                    <motion.span
                      whileHover={
                        reduce ? undefined : { scale: 1.08, rotate: -6 }
                      }
                      transition={SPRING}
                      className="grid size-14 shrink-0 place-items-center rounded-full border
                                 border-[var(--pdp-lib-accent-fg)]/40
                                 bg-[var(--pdp-lib-accent-soft)]
                                 text-[15px] font-bold text-[var(--pdp-lib-accent-fg)]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
                    >
                      SA
                    </motion.span>
                    <div>
                      <h2 className="font-heading text-[17px] sm:text-[19px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                        Sardorbek Alimov
                      </h2>
                      <p className="text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
                        Shaxsiy hisob ma'lumotlari
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    <GlassInput
                      label="F.I.SH"
                      icon={<User className="size-4" aria-hidden="true" />}
                      value={fullName}
                      onChange={setFullName}
                      reduce={reduce}
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <GlassInput
                        label="Lavozim"
                        icon={
                          <Briefcase className="size-4" aria-hidden="true" />
                        }
                        value={role}
                        onChange={setRole}
                        reduce={reduce}
                      />
                      <GlassInput
                        label="Shahar"
                        icon={<MapPin className="size-4" aria-hidden="true" />}
                        value={city}
                        onChange={setCity}
                        reduce={reduce}
                      />
                    </div>
                  </div>
                </GlassPanel>

                {/* Contact Card */}
                <GlassPanel reduce={reduce}>
                  <h3 className="font-heading text-[15px] sm:text-[16px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                    Kontakt ma'lumotlari
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <GlassInput
                      label="Telefon raqam"
                      icon={<Phone className="size-4" aria-hidden="true" />}
                      value={phone}
                      onChange={setPhone}
                      reduce={reduce}
                    />
                    <GlassInput
                      label="Email"
                      type="email"
                      icon={<Mail className="size-4" aria-hidden="true" />}
                      value={email}
                      onChange={setEmail}
                      reduce={reduce}
                    />
                  </div>

                  <div className="mt-5 flex justify-end">
                    <motion.button
                      type="button"
                      onClick={handleSave}
                      whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
                      whileTap={reduce ? undefined : { scale: 0.97 }}
                      transition={SPRING}
                      className="pdp-focus inline-flex items-center gap-1.5 rounded-[12px]
                                 border border-[var(--pdp-lib-accent-fg)]/40
                                 bg-[var(--pdp-lib-accent-soft)] px-4 py-2
                                 text-[12px] font-semibold text-[var(--pdp-lib-accent-fg)]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]
                                 transition-[border-color,background-color] duration-300
                                 hover:border-[var(--pdp-card-hover-br)]
                                 focus-visible:outline-2 focus-visible:outline-offset-2
                                 focus-visible:outline-[var(--pdp-card-ring)]"
                    >
                      {saved ? (
                        <>
                          <Check className="size-3.5" aria-hidden="true" />
                          Saqlandi
                        </>
                      ) : (
                        "Saqlash"
                      )}
                    </motion.button>
                  </div>
                </GlassPanel>
              </>
            ) : (
              <>
                {/* Password Card */}
                <GlassPanel reduce={reduce}>
                  <div className="flex items-center gap-2">
                    <span
                      className="grid size-9 place-items-center rounded-[10px] border
                                 border-[var(--pdp-lib-accent-fg)]/30
                                 bg-[var(--pdp-lib-accent-soft)]
                                 text-[var(--pdp-lib-accent-fg)]"
                    >
                      <KeyRound className="size-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-heading text-[15px] sm:text-[16px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                      Parolni o'zgartirish
                    </h3>
                  </div>

                  <div className="mt-4 space-y-3">
                    <GlassInput
                      type="password"
                      value={currentPwd}
                      onChange={setCurrentPwd}
                      placeholder="Joriy parol"
                      reduce={reduce}
                    />
                    <GlassInput
                      type="password"
                      value={newPwd}
                      onChange={setNewPwd}
                      placeholder="Yangi parol (Kamida 8 ta belgi)"
                      reduce={reduce}
                    />
                    <GlassInput
                      type="password"
                      value={confirmPwd}
                      onChange={setConfirmPwd}
                      placeholder="Yangi parolni tasdiqlash"
                      reduce={reduce}
                    />

                    <motion.button
                      type="button"
                      whileHover={reduce ? undefined : { y: -1, scale: 1.02 }}
                      whileTap={reduce ? undefined : { scale: 0.98 }}
                      transition={SPRING}
                      className="pdp-focus w-full rounded-[12px]
                                 border border-[var(--pdp-lib-accent-fg)]/40
                                 bg-[var(--pdp-lib-accent-soft)] px-4 py-2.5
                                 text-[12px] font-semibold text-[var(--pdp-lib-accent-fg)]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]
                                 transition-[border-color,background-color] duration-300
                                 hover:border-[var(--pdp-card-hover-br)]
                                 focus-visible:outline-2 focus-visible:outline-offset-2
                                 focus-visible:outline-[var(--pdp-card-ring)]"
                    >
                      Parolni yangilash
                    </motion.button>
                  </div>
                </GlassPanel>

                {/* Active Sessions */}
                <GlassPanel reduce={reduce} glow={false}>
                  <h3 className="font-heading text-[15px] sm:text-[16px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                    Faol seanslar
                  </h3>

                  <div className="mt-4 space-y-4">
                    {/* Session 1 */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-semibold text-[var(--foreground)]">
                            Chrome • macOS
                          </p>
                          <span
                            className="relative inline-flex items-center gap-1 rounded-full px-2 py-0.5
                                       text-[9px] font-bold uppercase tracking-wide
                                       border border-[var(--pdp-lib-accent-fg)]/30
                                       bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                          >
                            {!reduce && (
                              <span className="relative flex size-1.5">
                                <span className="absolute inset-0 rounded-full bg-current opacity-60 animate-ping" />
                                <span className="relative size-1.5 rounded-full bg-current" />
                              </span>
                            )}
                            Joriy
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[var(--pdp-stat-fg-muted)]">
                          Toshkent, UZ • Hozir
                        </p>
                      </div>
                    </div>

                    <div className="h-px w-full bg-[var(--pdp-card-border)]" />

                    {/* Session 2 */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[13px] font-semibold text-[var(--foreground)]">
                          Chrome • macOS
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--pdp-stat-fg-muted)]">
                          Toshkent, UZ • 2026-12-16 23:21
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        transition={SPRING}
                        className="pdp-focus inline-flex items-center gap-1 rounded-[10px]
                                   border border-red-500/30 bg-red-500/10 px-2.5 py-1.5
                                   text-[11px] font-semibold text-red-500
                                   transition-[border-color,background-color] duration-300
                                   hover:border-red-500/50 hover:bg-red-500/15
                                   focus-visible:outline-2 focus-visible:outline-offset-2
                                   focus-visible:outline-red-500/50"
                      >
                        <LogOut className="size-3.5" aria-hidden="true" />
                        Chiqish
                      </motion.button>
                    </div>
                  </div>
                </GlassPanel>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </main>
  );
};

export default TeacherSettings;
