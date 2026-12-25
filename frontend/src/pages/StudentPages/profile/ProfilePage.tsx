// i18nProfilePage.tsx
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import certificate from "../../../shared/assets/images/certificate.jpg";

import NumberFlow from "@number-flow/react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  Edit3,
  Camera,
  Briefcase,
  CheckCircle2,
  Lock,
  Eye,
  X,
  type LucideIcon,
  CreditCard,
  LogOut,
  Loader2,
  User2,
  Plus,
  Check,
  Pencil,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../../shared/ui/Button/Button";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../../features/auth/api/auth.api";
import { api } from "../../../shared/api/axiosInstance";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { useTranslation } from "react-i18next";

type LiveProfile = {
  name?: string;
  role_title?: string;
  email?: string;
  phone?: string;
  location?: string;
  city?: string;
  joined_date?: string;
  bio?: string;
  skills?: string[];
};

const STUDENT_DATA = {
  name: "",
  role: "",
  email: "",
  phone: "",
  location: "",
  joinedDate: "",
  bio: "",
  stats: { rank: 0, points: 0, courses: 0, certificates: 0 },
  skills: [] as string[],
  recentActivity: [] as Array<{
    id: number;
    text: string;
    date: string;
    icon: LucideIcon;
  }>,
};

const USER_BALANCE = 400000;

interface Certificate {
  id: number;
  title: string;
  progress: number;
}

const CERTIFICATES: Certificate[] = [
  { id: 1, title: "Foundation C++", progress: 100 },
  { id: 2, title: "Python Backend Course", progress: 0 },
];

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

// ─── Umumiy karta (Apple glass) ───
function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={rise}
      className={`group relative min-w-0 overflow-hidden rounded-[28px]
                  border border-[var(--settings-border)]
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  bg-[var(--settings-card)] p-5 sm:p-6
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                  before:pointer-events-none before:absolute before:inset-0
                  before:rounded-[inherit]
                  before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                  after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                  after:h-px after:bg-gradient-to-r after:from-transparent
                  after:via-white/25 after:to-transparent
                  ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span
          className="absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[900ms] ease-out
                     group-hover:translate-x-[340%] motion-reduce:hidden"
        />
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>
      <div className="relative z-20">{children}</div>
    </motion.section>
  );
}

function BillingBlock() {
  const { t } = useTranslation("studentProfile");
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setBalance(USER_BALANCE), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mt-6 border-t border-[var(--settings-border)] pt-6">
      <Link to="/payment">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
          <CreditCard className="size-5 text-[#00b533]" /> {t("billing.title")}
        </h3>

        <p
          className="mt-1 text-[clamp(1.5rem,7vw,3rem)] font-bold tabular-nums
                      tracking-[-0.03em] text-[#00b533]
                      [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_6px_18px_rgba(0,0,0,0.16)]"
        >
          <NumberFlow
            value={balance}
            format={{ style: "currency", currency: "UZS" }}
          />
        </p>
      </Link>
    </div>
  );
}

function HeroCard({ profile }: { profile: LiveProfile | null }) {
  const { t } = useTranslation("studentProfile");
  const authUser = useAuthStore((s) => s.user);
  const displayName = profile?.name || authUser?.full_name || "";
  const displayRole = profile?.role_title || "";
  const displayBio = profile?.bio || "";

  return (
    <Card className="shadow-lg">
      <div
        className="-mx-5 -mt-5 h-28 bg-gradient-to-br from-[#00b533]/30 via-[#00b533]/10 to-transparent
                      sm:-mx-6 sm:-mt-6 sm:h-36"
      />

      <div className="-mt-14 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:text-left">
        <div className="relative shrink-0">
          <div
            className="flex size-28 items-center justify-center rounded-full
                          border-4 border-[#00b533] bg-[var(--settings-card)]
                          ring-1 ring-white/20 dark:ring-white/10
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_14px_rgba(0,0,0,0.18)]
                          sm:size-32"
          >
            <User className="size-14 text-gray-400" />
          </div>
          <motion.button
            type="button"
            aria-label={t("hero.changeAvatarAria")}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={SPRING}
            className="absolute bottom-0 right-0 rounded-full bg-[#00b533] p-2.5 text-white
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.22)]
                       hover:bg-[#00992b]"
          >
            <Camera className="size-4" />
          </motion.button>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
            {displayName}
          </h2>
          <p className="font-semibold text-[#00b533]">{displayRole}</p>
        </div>
        <Button
          variant="secondary"
          className="shrink-0 gap-2 rounded-[14px] px-4 py-2.5
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]"
        >
          <Edit3 className="size-4" /> {t("hero.edit")}
        </Button>
      </div>

      <p
        className="mt-4 break-words text-center text-sm leading-relaxed
                    text-[var(--settings-text-muted)] sm:text-left"
      >
        {displayBio}
      </p>

      <BillingBlock />
    </Card>
  );
}

function CertificatesSection({ studentName }: { studentName: string }) {
  const { t } = useTranslation("studentProfile");
  const [selected, setSelected] = useState<Certificate | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const open = (cert: Certificate) => {
    setSelected(cert);
    dialog.current?.showModal();
  };

  return (
    <Card>
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
        <Award className="size-5 text-[#00b533]" /> {t("certificates.title")}
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {CERTIFICATES.map((c) => {
          const unlocked = c.progress === 100;
          return (
            <motion.button
              key={c.id}
              type="button"
              onClick={unlocked ? () => open(c) : undefined}
              aria-disabled={!unlocked}
              aria-label={
                unlocked
                  ? t("certificates.openAria", { title: c.title })
                  : t("certificates.lockedAria", { title: c.title })
              }
              whileHover={unlocked ? { y: -4 } : undefined}
              whileTap={
                unlocked ? { scale: 0.97 } : { x: [0, -6, 6, -4, 4, 0] }
              }
              transition={SPRING}
              className={`relative min-w-0 overflow-hidden rounded-[20px] border-2
                          bg-[var(--settings-bg)] p-2
                          ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.08)]
                          ${
                            unlocked
                              ? "border-[#00b533]"
                              : "cursor-not-allowed border-[var(--settings-border)]"
                          }`}
            >
              <div
                className="relative flex h-full min-h-52 items-center justify-center
                              overflow-hidden rounded-[14px]
                              border border-dashed border-[var(--settings-border)]
                              bg-[var(--settings-card)] p-3"
              >
                <img
                  src={certificate}
                  alt={c.title}
                  loading="lazy"
                  draggable={false}
                  className={`h-full max-h-44 w-full object-contain transition-all duration-500
                    ${
                      unlocked
                        ? "opacity-100 drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
                        : "select-none opacity-40 blur-[6px] grayscale"
                    }`}
                />

                {!unlocked && (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2
                                  bg-[var(--settings-card)]/40 p-4 text-center"
                  >
                    <span
                      className="rounded-full border border-[var(--settings-border)]
                                     bg-[var(--settings-card)] p-3
                                     ring-1 ring-white/10 dark:ring-white/[0.06]
                                     shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.16)]"
                    >
                      <Lock className="size-5" />
                    </span>
                    <p className="break-words text-sm font-bold">{c.title}</p>
                    <p className="text-xs text-[var(--settings-text-muted)]">
                      {t("certificates.lockedHint")}
                    </p>
                  </div>
                )}

                {unlocked && (
                  <span
                    className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2
                                   items-center gap-1.5 rounded-full
                                   bg-[var(--settings-card)]/90 px-3 py-1
                                   text-xs font-semibold text-[#00b533]
                                   ring-1 ring-white/20 backdrop-blur-md
                                   shadow-[0_2px_8px_rgba(0,0,0,0.16)]"
                  >
                    <Eye className="size-3.5" /> {t("certificates.view")}
                  </span>
                )}
              </div>

              <p className="mt-2 truncate px-1 text-left text-sm font-bold tracking-[-0.01em]">
                {c.title}
              </p>
            </motion.button>
          );
        })}
      </div>

      <dialog
        ref={dialog}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[28px]
                   border-4 border-[#00b533] bg-[var(--settings-card)] p-6
                   text-center text-[var(--settings-text)]
                   ring-1 ring-inset ring-white/20
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_20px_60px_rgba(0,0,0,0.35)]
                   backdrop:bg-black/60 backdrop:backdrop-blur-md"
      >
        <button
          type="button"
          aria-label={t("certificates.close")}
          onClick={() => dialog.current?.close()}
          className="ml-auto block p-1"
        >
          <X className="size-5" />
        </button>
        <img
          src={certificate}
          alt={selected?.title ?? t("certificates.certificateAlt")}
          className="mx-auto max-h-56 w-full object-contain
                     drop-shadow-[0_8px_20px_rgba(0,0,0,0.22)]"
        />
        <p className="mt-4 text-2xl font-bold tracking-[-0.02em]">
          {selected?.title}
        </p>
        <p className="mt-2 text-[var(--settings-text-muted)]">
          {studentName}
        </p>
      </dialog>
    </Card>
  );
}

function SkillsSection() {
  const { t } = useTranslation("studentProfile");
  const [skills, setSkills] = useState<string[]>(STUDENT_DATA.skills);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const addSkill = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (skills.includes(trimmed)) {
      setDraft("");
      return;
    }
    setSkills((prev) => [...prev, trimmed]);
    setDraft("");
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
    if (e.key === "Backspace" && draft === "" && skills.length > 0) {
      removeSkill(skills[skills.length - 1]);
    }
  };

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
          <Briefcase className="size-5 text-[#00b533]" /> {t("skills.title")}
        </h3>
        <motion.button
          type="button"
          onClick={() => {
            setEditing((v) => !v);
            setDraft("");
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          transition={SPRING}
          aria-label={editing ? t("skills.editClose") : t("skills.editOpen")}
          aria-pressed={editing}
          className={`inline-flex size-8 items-center justify-center rounded-[10px]
                      border border-[var(--settings-border)]
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      transition-colors
                      ${
                        editing
                          ? "bg-[#00b533] text-white hover:bg-[#00992b]"
                          : "bg-[var(--settings-bg)] text-[var(--settings-text-muted)] hover:text-[#00b533] hover:border-[#00b533]/40"
                      }
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40`}
        >
          {editing ? (
            <Check className="size-4" />
          ) : (
            <Pencil className="size-4" />
          )}
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <motion.span
            key={skill}
            layout
            whileHover={{ y: -3 }}
            transition={SPRING}
            className="group inline-flex items-center gap-1.5 rounded-[12px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-bg)] px-3 py-1.5 text-sm font-medium
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.08)]"
          >
            {skill}
            {editing && (
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={t("skills.removeAria", { skill })}
                className="rounded-full p-0.5 text-[var(--settings-text-muted)]
                           transition-colors hover:bg-red-500/10 hover:text-red-500"
              >
                <X className="size-3" />
              </button>
            )}
          </motion.span>
        ))}

        {skills.length === 0 && !editing && (
          <span className="text-sm text-[var(--settings-text-muted)]">
            {t("skills.empty")}
          </span>
        )}
      </div>

      {editing && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("skills.placeholder")}
            aria-label={t("skills.inputAria")}
            className="min-w-0 flex-1 rounded-[12px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-bg)] px-3 py-2 text-sm
                       outline-none transition-all
                       focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20"
          />
          <motion.button
            type="button"
            onClick={addSkill}
            disabled={!draft.trim()}
            whileTap={{ scale: 0.92 }}
            transition={SPRING}
            aria-label={t("skills.addAria")}
            className="inline-flex size-9 shrink-0 items-center justify-center
                       rounded-[12px] bg-[#00b533] text-white
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.28)]
                       transition-colors hover:bg-[#00992b]
                       disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-4" />
          </motion.button>
        </motion.div>
      )}
    </Card>
  );
}

function ContactSection({ profile }: { profile: LiveProfile | null }) {
  const { t } = useTranslation("studentProfile");
  const authUser = useAuthStore((s) => s.user);

  const contacts: { label: string; value: string; icon: LucideIcon }[] = [
    {
      label: t("contacts.labels.email"),
      value: profile?.email || "—",
      icon: Mail,
    },
    {
      label: t("contacts.labels.phone"),
      value: profile?.phone || authUser?.phone || "—",
      icon: Phone,
    },
    {
      label: t("contacts.labels.location"),
      value: profile?.location || profile?.city || "—",
      icon: MapPin,
    },
    {
      label: t("contacts.labels.joined"),
      value: profile?.joined_date || "—",
      icon: Calendar,
    },
  ];

  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold tracking-[-0.01em]">
        {t("contacts.title")}
      </h3>
      <ul className="space-y-2">
        {contacts.map(({ label, value, icon: Icon }) => (
          <li
            key={label}
            className="flex items-center gap-3 rounded-[14px] p-2
                       transition-colors hover:bg-[var(--settings-bg)]"
          >
            <span
              className="shrink-0 rounded-[12px] border border-[var(--settings-border)]
                             bg-[var(--settings-bg)] p-2.5 text-[var(--settings-text-muted)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.12em]
                            text-[var(--settings-text-muted)]"
              >
                {label}
              </p>
              <p className="text-sm font-semibold [overflow-wrap:anywhere] tracking-[-0.01em]">
                {value}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function LogoutSection() {
  const { t } = useTranslation("studentProfile");
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      setLoggingOut(false);
      navigate("/auth", { replace: true });
    }
  };

  return (
    <motion.div variants={rise} className="md:col-span-2 lg:col-span-1">
      <motion.button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRING}
        className="flex w-full items-center justify-center gap-2.5 rounded-[20px]
                   border-2 border-red-500/60 bg-[var(--settings-card)] px-5 py-4
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                   text-sm font-bold text-red-500 transition-colors
                   hover:border-red-500 hover:bg-red-500/10
                   disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loggingOut ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4" />
        )}
        <span>{loggingOut ? t("logout.loading") : t("logout.button")}</span>
      </motion.button>
    </motion.div>
  );
}

const ProfileSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Skeleton height={360} borderRadius={28} />
        <Skeleton height={240} borderRadius={28} />
      </div>
      <Skeleton height={320} borderRadius={28} />
    </div>
  </SkeletonTheme>
);

export default function ProfilePage() {
  const { t } = useTranslation("studentProfile");
  const authUser = useAuthStore((s) => s.user);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<LiveProfile | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<LiveProfile>("/profile/")
      .then((res) => {
        if (!cancelled) setProfile(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authUser?.phone]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full bg-[var(--settings-bg)] p-4
                      text-[var(--settings-text)] transition-colors duration-300 sm:p-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-center gap-3 border-b border-white/20 pb-4">
            <span
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
            >
              <User2 className="size-5" />
            </span>
            <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
              {t("page.title")}
            </h1>
          </div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="skeleton" exit={{ opacity: 0 }}>
                <ProfileSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3"
              >
                <div className="min-w-0 space-y-6 lg:col-span-2">
                  <HeroCard profile={profile} />
                  <CertificatesSection
                    studentName={profile?.name || authUser?.full_name || ""}
                  />
                </div>
                <div className="grid min-w-0 grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-1">
                  <SkillsSection />
                  <ContactSection profile={profile} />
                  <LogoutSection />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
