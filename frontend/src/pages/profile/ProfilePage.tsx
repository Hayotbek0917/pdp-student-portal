import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import certificate from "../../shared/assets/images/certificate.png";

import NumberFlow from "@number-flow/react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  BookOpen,
  Trophy,
  Edit3,
  Camera,
  Briefcase,
  CheckCircle2,
  Lock,
  Eye,
  X,
  type LucideIcon,
  GraduationCap,
  CalendarDays,
  ChevronRight,
  CreditCard,
  Download,
  LogOut,
  Loader2,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../features/auth/api/auth.api";

// ─── Ma'lumotlar ───
const STUDENT_DATA = {
  name: "Azizbek Karimov",
  role: "Frontend · Junior",
  email: "azizbek.karimov@pdp.uz",
  phone: "+998 90 123 45 67",
  location: "Toshkent, Chilonzor",
  joinedDate: "2024-yil, Sentabr",
  bio: "Bio",
  stats: { rank: 12, points: 12840, courses: 8, certificates: 1 },
  skills: ["React", "TypeScript", "Tailwind CSS", "Next.js", "Git"],
  recentActivity: [
    {
      id: 1,
      text: "React State Management darsini tugatdi",
      date: "2 soat oldin",
      icon: CheckCircle2,
    },
    {
      id: 2,
      text: "Yangi sertifikat oldi: Foundation C++",
      date: "Kecha",
      icon: Award,
    },
    {
      id: 3,
      text: "Amaliy topshiriqni topshirdi",
      date: "3 kun oldin",
      icon: Briefcase,
    },
  ],
};

const USER_BALANCE = 400000;

const MENU_ITEMS = [
  {
    id: 1,
    title: "Mening o'qituvchilarim",
    icon: GraduationCap,
    iconBg: "bg-blue-500",
    iconColor: "text-white",
  },
  {
    id: 2,
    title: "Imtihon natijalari va Sertifikatlar",
    icon: BookOpen,
    iconBg: "bg-pink-500",
    iconColor: "text-white",
  },
  {
    id: 3,
    title: "Yakuniy imtihon sanasi",
    icon: CalendarDays,
    iconBg: "bg-indigo-500",
    iconColor: "text-white",
    value: "...", // Qo'shimcha matn (rasmdagi kabi)
  },
];

// Namuna sertifikatlar: backenddan kelgan ma'lumot bilan almashtiring
interface Certificate {
  id: number;
  title: string;
  progress: number; // 100 = ochiq
}

const CERTIFICATES: Certificate[] = [
  { id: 1, title: "Foundation C++", progress: 100 },
  { id: 2, title: "Python Backend Course", progress: 0 },
];

const STATS: {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  color: string;
}[] = [
  {
    label: "Reyting",
    value: STUDENT_DATA.stats.rank,
    suffix: "-o'rin",
    icon: Trophy,
    color: "text-yellow-500",
  },
  {
    label: "Kurslar",
    value: STUDENT_DATA.stats.courses,
    icon: BookOpen,
    color: "text-blue-500",
  },
  {
    label: "Sertifikatlar",
    value: STUDENT_DATA.stats.certificates,
    icon: Award,
    color: "text-purple-500",
  },
];

const CONTACTS: { label: string; value: string; icon: LucideIcon }[] = [
  { label: "Email", value: STUDENT_DATA.email, icon: Mail },
  { label: "Telefon", value: STUDENT_DATA.phone, icon: Phone },
  { label: "Manzil", value: STUDENT_DATA.location, icon: MapPin },
  { label: "Qo'shilgan sana", value: STUDENT_DATA.joinedDate, icon: Calendar },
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

// ─── Umumiy karta (hover shine bilan) ───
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
      className={`group relative min-w-0 overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-5 sm:p-6 ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent transition-transform duration-[900ms] group-hover:translate-x-[320%] motion-reduce:hidden"
      />
      <div className="relative">{children}</div>
    </motion.section>
  );
}

function Counter({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setShown(value), 250);
    return () => clearTimeout(timer);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

// ─── Billing bloki (HeroCard ichida ishlatiladi) ───
function BillingBlock() {
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setBalance(USER_BALANCE), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mt-6 border-t border-[var(--settings-border)] pt-6">
      <Link to="/payment">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <CreditCard className="size-5 text-[#00b533]" /> Balans
        </h3>

        <p className="mt-1 text-[clamp(1.5rem,7vw,3rem)] font-extrabold tabular-nums tracking-tight text-[#00b533]">
          <NumberFlow
            value={balance}
            format={{ style: "currency", currency: "UZS" }}
          />
        </p>
      </Link>
    </div>
  );
}

function HeroCard() {
  return (
    <Card className="shadow-lg">
      <div className="-mx-5 -mt-5 h-28 bg-gradient-to-br from-[#00b533]/30 via-[#00b533]/10 to-transparent sm:-mx-6 sm:-mt-6 sm:h-36" />

      <div className="-mt-14 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:text-left">
        <div className="relative shrink-0">
          <div className="flex size-28 items-center justify-center rounded-full border-4 border-[#00b533] bg-[var(--settings-card)] shadow-lg sm:size-32">
            <User className="size-14 text-gray-400" />
          </div>
          <motion.button
            type="button"
            aria-label="Rasmni o'zgartirish"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="absolute bottom-0 right-0 rounded-full bg-[#00b533] p-2.5 text-white shadow-lg hover:bg-[#00992b]"
          >
            <Camera className="size-4" />
          </motion.button>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
            {STUDENT_DATA.name}
          </h2>
          <p className="font-semibold text-[#00b533]">{STUDENT_DATA.role}</p>
        </div>
        <Button
          variant="secondary"
          className="shrink-0 gap-2 rounded-xl px-4 py-2.5"
        >
          <Edit3 className="size-4" /> Tahrirlash
        </Button>
      </div>

      <p className="mt-4 break-words text-center text-sm leading-relaxed text-[var(--settings-text-muted)] sm:text-left">
        {STUDENT_DATA.bio}
      </p>

      {/* ⬇️ Billing bloki — HeroCard ICHIDA, statistika ostida */}
      <BillingBlock />
    </Card>
  );
}

// ─── Sertifikatlar ───
function CertificatesSection() {
  const [selected, setSelected] = useState<Certificate | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // ⚠️ parametr nomi `cert` — import qilingan `certificate` bilan to'qnashmasligi uchun
  const open = (cert: Certificate) => {
    setSelected(cert);
    dialog.current?.showModal();
  };

  return (
    <Card>
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
        <Award className="size-5 text-[#00b533]" /> Sertifikatlar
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
                unlocked ? `${c.title}: ko'rish` : `${c.title}: yopiq`
              }
              whileHover={unlocked ? { y: -4 } : undefined}
              whileTap={
                unlocked ? { scale: 0.97 } : { x: [0, -6, 6, -4, 4, 0] }
              }
              className={`relative min-w-0 overflow-hidden rounded-2xl border-2 bg-[var(--settings-bg)] p-2 ${
                unlocked
                  ? "border-[#00b533]"
                  : "cursor-not-allowed border-[var(--settings-border)]"
              }`}
            >
              {/* Sertifikat rasmi */}
              <div className="relative flex h-full min-h-52 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[var(--settings-border)] bg-[var(--settings-card)] p-3">
                <img
                  src={certificate}
                  alt={c.title}
                  loading="lazy"
                  draggable={false}
                  className={`h-full max-h-44 w-full object-contain transition-all duration-500 ${
                    unlocked
                      ? "opacity-100"
                      : "select-none opacity-40 blur-[6px] grayscale"
                  }`}
                />

                {/* Yopiq holat: qulf va matn */}
                {!unlocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[var(--settings-card)]/40 p-4 text-center">
                    <span className="rounded-full border border-[var(--settings-border)] bg-[var(--settings-card)] p-3 shadow-lg">
                      <Lock className="size-5" />
                    </span>
                    <p className="break-words text-sm font-bold">{c.title}</p>
                    <p className="text-xs text-[var(--settings-text-muted)]">
                      Kursni tugatgach ochiladi
                    </p>
                  </div>
                )}

                {/* Ochiq holat: "Ko'rish" belgisi */}
                {unlocked && (
                  <span className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[var(--settings-card)]/90 px-3 py-1 text-xs font-semibold text-[#00b533] shadow">
                    <Eye className="size-3.5" /> Ko'rish
                  </span>
                )}
              </div>

              {/* Sertifikat nomi */}
              <p className="mt-2 truncate px-1 text-left text-sm font-bold">
                {c.title}
              </p>
            </motion.button>
          );
        })}
      </div>

      <dialog
        ref={dialog}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border-4 border-[#00b533] bg-[var(--settings-card)] p-6 text-center text-[var(--settings-text)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <button
          type="button"
          aria-label="Yopish"
          onClick={() => dialog.current?.close()}
          className="ml-auto block p-1"
        >
          <X className="size-5" />
        </button>
        <img
          src={certificate}
          alt={selected?.title ?? "Sertifikat"}
          className="mx-auto max-h-56 w-full object-contain"
        />
        <p className="mt-4 text-2xl font-extrabold">{selected?.title}</p>
        <p className="mt-2 text-[var(--settings-text-muted)]">
          {STUDENT_DATA.name}
        </p>
      </dialog>
    </Card>
  );
}

function ActivitySection() {
  return (
    <div className="bg-[var(--settings-card)] rounded-3xl border border-[var(--settings-border)] overflow-hidden">
      <ul className="flex flex-col">
        {MENU_ITEMS.map((item, index) => {
          const Icon = item.icon;

          return (
            <li key={item.id}>
              <button
                type="button"
                className="group relative overflow-hidden flex w-full items-center justify-between p-4 sm:px-6 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                {/* ✨ Hover shine-эффект */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                             -translate-x-full group-hover:translate-x-[320%]
                             transition-transform duration-[900ms]
                             bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                             z-10"
                />

                <div className="relative z-20 flex items-center gap-4">
                  {/* Rangli Ikonka */}
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor} shadow-sm group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="size-5" />
                  </div>

                  {/* Matn */}
                  <span className="text-sm sm:text-base font-semibold text-[var(--settings-text)]">
                    {item.title}
                  </span>
                </div>

                {/* O'ng tomon (Strelka yoki qo'shimcha matn) */}
                <div className="relative z-20 flex items-center gap-2 text-[var(--settings-text-muted)]">
                  {item.value && (
                    <span className="text-sm font-medium">{item.value}</span>
                  )}
                  <ChevronRight className="size-5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>

              {/* Qatorlar orasidagi ajratuvchi chiziq (oxirgisidan tashqari) */}
              {index !== MENU_ITEMS.length - 1 && (
                <div className="mx-4 sm:mx-6 border-b border-[var(--settings-border)]" />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SkillsSection() {
  return (
    <Card>
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
        <Briefcase className="size-5 text-[#00b533]" /> Ko'nikmalar
      </h3>
      <div className="flex flex-wrap gap-2">
        {STUDENT_DATA.skills.map((skill) => (
          <motion.span
            key={skill}
            whileHover={{ y: -3 }}
            className="rounded-lg border border-[var(--settings-border)] bg-[var(--settings-bg)] px-3 py-1.5 text-sm font-medium"
          >
            {skill}
          </motion.span>
        ))}
      </div>
    </Card>
  );
}

function ContactSection() {
  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold">Aloqa ma'lumotlari</h3>
      <ul className="space-y-2">
        {CONTACTS.map(({ label, value, icon: Icon }) => (
          <li
            key={label}
            className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--settings-bg)]"
          >
            <span className="shrink-0 rounded-lg border border-[var(--settings-border)] bg-[var(--settings-bg)] p-2.5 text-[var(--settings-text-muted)]">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--settings-text-muted)]">
                {label}
              </p>
              <p className="text-sm font-semibold [overflow-wrap:anywhere]">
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
        className="flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-red-500/60 bg-[var(--settings-card)] px-5 py-4 text-sm font-bold text-red-500 transition-colors hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loggingOut ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4" />
        )}
        <span>{loggingOut ? "Chiqilmoqda..." : "Chiqish"}</span>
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
        <Skeleton height={360} borderRadius={24} />
        <Skeleton height={240} borderRadius={24} />
      </div>
      <Skeleton height={320} borderRadius={24} />
    </div>
  </SkeletonTheme>
);

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Profil
          </h1>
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
                  <HeroCard />
                  <CertificatesSection />
                  <ActivitySection />
                </div>
                <div className="grid min-w-0 grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-1">
                  <SkillsSection />
                  <ContactSection />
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
