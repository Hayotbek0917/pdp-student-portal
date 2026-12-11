import { useState, useEffect, type PointerEvent } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useMotionValue,
  useSpring,
  useReducedMotion,
  type Variants,
} from "framer-motion";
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
  type LucideIcon,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── Ma'lumotlar ───
const STUDENT_DATA = {
  name: "Azizbek Karimov",
  role: "Frontend · Junior",
  email: "azizbek.karimov@pdp.uz",
  phone: "+998 90 123 45 67",
  location: "Toshkent, Chilonzor",
  joinedDate: "2024-yil, Sentabr",
  bio: "Bio",
  stats: {
    rank: 12,
    points: 12840,
    courses: 8,
    certificates: 3,
  },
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
      text: "Yangi sertifikat oldi: JavaScript Asoslari",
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

interface Stat {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  color: string;
}

const SECONDARY_STATS: Stat[] = [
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

// ─── Animatsiyalar ───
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

function Counter({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setShown(value), 250);
    return () => clearTimeout(timer);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

// ─── Skeleton ───
const ProfileSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-6">
      <div className="bg-[var(--settings-card)] rounded-3xl p-6 sm:p-8 border border-[var(--settings-border)]">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <Skeleton circle height={120} width={120} />
          <div className="w-full flex-1">
            <Skeleton height={32} width="60%" />
            <Skeleton height={20} width="35%" />
            <Skeleton count={2} />
          </div>
        </div>
        <Skeleton height={96} borderRadius={16} className="mt-8" />
      </div>
    </div>
  </SkeletonTheme>
);

// ─── Hero Karta ───
function HeroCard() {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 150, damping: 20 });
  const smoothY = useSpring(y, { stiffness: 150, damping: 20 });

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
  };

  return (
    <motion.section
      variants={rise}
      onPointerMove={handlePointerMove}
      className="group/hero relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6 sm:p-8 shadow-lg"
    >
      {/* ✨ Hover shine-эффект */}
      {!reduceMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover/hero:translate-x-[320%]
                     transition-transform duration-[900ms]
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#00b533]/10 blur-3xl" />
      {!reduceMotion && (
        <motion.div
          aria-hidden
          style={{ x: smoothX, y: smoothY }}
          className="pointer-events-none absolute -left-40 -top-40 size-80 rounded-full bg-[#00b533]/10 opacity-0 blur-3xl transition-opacity duration-300 group-hover/hero:opacity-100"
        />
      )}

      <motion.div
        variants={stagger}
        className="relative z-20 flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8"
      >
        <motion.div variants={rise} className="relative shrink-0">
          <div className="size-28 sm:size-32 rounded-full bg-gradient-to-br from-gray-200 to-gray-400 dark:from-gray-600 dark:to-gray-800 p-1 shadow-lg">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-[var(--settings-card)]">
              <User className="size-14 text-gray-400" />
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="absolute bottom-0 right-0 rounded-full bg-[#00b533] p-2.5 text-white shadow-lg transition-colors hover:bg-[#00992b] cursor-pointer"
          >
            <Camera className="size-4" />
          </motion.button>
        </motion.div>

        <motion.div
          variants={rise}
          className="min-w-0 flex-1 text-center sm:text-left"
        >
          <h2 className="break-words text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            {STUDENT_DATA.name}
          </h2>
          <p className="mt-1 font-semibold text-[#00b533]">
            {STUDENT_DATA.role}
          </p>
          <p className="mx-auto mt-4 max-w-lg break-words text-sm leading-relaxed text-[var(--settings-text-muted)] sm:mx-0">
            {STUDENT_DATA.bio}
          </p>
        </motion.div>

        <motion.div
          variants={rise}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          className="shrink-0"
        >
          <Button variant="secondary" className="gap-2 rounded-xl px-4 py-2.5">
            <Edit3 className="size-4" /> Tahrirlash
          </Button>
        </motion.div>
      </motion.div>

      {/* Statistika */}
      <motion.dl
        variants={rise}
        className="relative z-20 mt-8 grid grid-cols-3 gap-x-2 gap-y-5 border-t border-[var(--settings-border)] pt-6 tabular-nums md:grid-cols-[2fr_1fr_1fr_1fr] md:items-end md:gap-x-4"
      >
        <div className="col-span-3 flex flex-col-reverse items-center md:col-span-1 md:items-start">
          <dt className="flex items-center gap-2 text-sm text-[var(--settings-text-muted)]">
            <Award className="size-4 text-[#00b533]" /> Ballar
          </dt>
          <dd className="text-5xl font-extrabold tracking-tight text-[#00b533] sm:text-6xl">
            <Counter value={STUDENT_DATA.stats.points} />
          </dd>
        </div>

        {SECONDARY_STATS.map(({ label, value, suffix, icon: Icon, color }) => (
          <motion.div
            key={label}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            className="flex min-w-0 flex-col items-center border-l border-[var(--settings-border)] [&:nth-of-type(2)]:border-l-0 md:[&:nth-of-type(2)]:border-l"
          >
            <Icon className={`mb-1 size-5 ${color}`} />
            <dd className="order-2 whitespace-nowrap text-xl font-bold sm:text-2xl">
              <Counter value={value} suffix={suffix} />
            </dd>
            <dt className="order-3 text-xs text-[var(--settings-text-muted)]">
              {label}
            </dt>
          </motion.div>
        ))}
      </motion.dl>
    </motion.section>
  );
}

// ─── Ko'nikmalar ───
function SkillsSection() {
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={rise}
      className="group relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6"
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

      <div className="relative z-20">
        <h3 className="mb-4 text-lg font-bold flex items-center gap-2">
          <Briefcase className="size-5 text-[#00b533]" /> Ko'nikmalar
        </h3>
        <div className="flex flex-wrap gap-2">
          {STUDENT_DATA.skills.map((skill, i) => (
            <motion.span
              key={skill}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="px-3 py-1.5 rounded-lg bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm font-medium"
            >
              {skill}
            </motion.span>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

// ─── So'nggi faoliyat ───
function ActivitySection() {
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={rise}
      className="group relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6 sm:p-8"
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

      <div className="relative z-20">
        <h3 className="mb-4 text-lg font-bold">So'nggi faoliyat</h3>
        <div className="relative border-l border-[var(--settings-border)] ml-3 space-y-6 pb-2">
          {STUDENT_DATA.recentActivity.map((activity, i) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative pl-6"
            >
              <span className="absolute -left-[9px] top-1 size-4 rounded-full bg-[var(--settings-card)] border-2 border-[#00b533]" />
              <p className="text-sm font-medium">{activity.text}</p>
              <span className="text-xs text-[var(--settings-text-muted)]">
                {activity.date}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

// ─── Aloqa ma'lumotlari ───
function ContactSection() {
  const [active, setActive] = useState<string | null>(null);
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={rise}
      className="group relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6"
    >
      {/* ✨ Hover shine-эффект на карточке */}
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

      <div className="relative z-20">
        <h3 className="mb-4 text-lg font-bold">Aloqa ma'lumotlari</h3>
        <ul
          onPointerLeave={() => setActive(null)}
          className="grid grid-cols-1 gap-3"
        >
          {CONTACTS.map(({ label, value, icon: Icon }) => (
            <motion.li
              key={label}
              onPointerEnter={() => setActive(label)}
              whileTap={{ scale: 0.98 }}
              className="group/item relative overflow-hidden flex items-start gap-3 p-3 rounded-xl cursor-pointer hover:bg-[var(--settings-bg)] transition-colors"
            >
              {/* ✨ Hover shine-эффект на строке */}
              {!reduce && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                             -translate-x-full group-hover/item:translate-x-[320%]
                             transition-transform duration-[900ms]
                             bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                             z-10"
                />
              )}

              <span className="relative z-20 shrink-0 rounded-lg bg-[var(--settings-bg)] border border-[var(--settings-border)] p-2.5 text-[var(--settings-text-muted)]">
                <Icon className="size-4" />
              </span>
              <div className="relative z-20 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[var(--settings-text-muted)] uppercase tracking-wider">
                  {label}
                </p>
                <p className="text-sm font-semibold break-all mt-0.5">
                  {value}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.section>
  );
}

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
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ProfileSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {/* Chap ustun */}
                <div className="lg:col-span-2 space-y-6">
                  <HeroCard />
                  <ActivitySection />
                </div>

                {/* O'ng ustun */}
                <div className="space-y-6">
                  <SkillsSection />
                  <ContactSection />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
