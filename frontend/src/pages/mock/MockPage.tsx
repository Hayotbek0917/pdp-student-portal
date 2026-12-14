import { useState, useEffect, useMemo, useRef } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  useScroll,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  FileQuestion,
  Clock,
  CheckCircle2,
  HelpCircle,
  ChevronRight,
  BookOpen,
  ShieldCheck,
  Lock,
  Play,
  TrendingUp,
  Award,
  Zap,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── Ma'lumotlar (10 ta imtihon) ───
const MOCK_EXAMS = [
  {
    id: 1,
    title: "Python Backend: Modul 3 Mock imtihoni",
    teacher: "Sardorbek Xamidov",
    details: "25 ta savol · 45 daqiqa",
    status: "open",
    statusText: "Ochiq",
    score: null,
    difficulty: "O'rta",
    color: "emerald",
  },
  {
    id: 2,
    title: "PostgreSQL & SQL optimizatsiya Mock",
    teacher: "Sardorbek Xamidov",
    details: "20 ta savol · 30 daqiqa",
    status: "open",
    statusText: "Muddat: 16-dek",
    score: null,
    difficulty: "Qiyin",
    color: "amber",
  },
  {
    id: 3,
    title: "Django REST Framework: API & Auth Mock",
    teacher: "Sardorbek Xamidov",
    details: "30 ta savol · 60 daqiqa",
    status: "checked",
    statusText: "Tekshirildi",
    score: "88/100 ball",
    difficulty: "O'rta",
    color: "violet",
  },
  {
    id: 4,
    title: "FastAPI: Async & WebSocket Mock",
    teacher: "Sardorbek Xamidov",
    details: "22 ta savol · 40 daqiqa",
    status: "open",
    statusText: "Ochiq",
    score: null,
    difficulty: "Oson",
    color: "blue",
  },
  {
    id: 5,
    title: "Docker & Kubernetes asoslari Mock",
    teacher: "Sardorbek Xamidov",
    details: "18 ta savol · 35 daqiqa",
    status: "open",
    statusText: "Muddat: 18-dek",
    score: null,
    difficulty: "Qiyin",
    color: "rose",
  },
  {
    id: 6,
    title: "Redis & Caching strategiyalari Mock",
    teacher: "Sardorbek Xamidov",
    details: "15 ta savol · 25 daqiqa",
    status: "checked",
    statusText: "Tekshirildi",
    score: "92/100 ball",
    difficulty: "O'rta",
    color: "cyan",
  },
  {
    id: 7,
    title: "Git & CI/CD pipeline Mock",
    teacher: "Sardorbek Xamidov",
    details: "20 ta savol · 30 daqiqa",
    status: "open",
    statusText: "Ochiq",
    score: null,
    difficulty: "Oson",
    color: "teal",
  },
  {
    id: 8,
    title: "System Design: Scalability Mock",
    teacher: "Sardorbek Xamidov",
    details: "12 ta savol · 50 daqiqa",
    status: "open",
    statusText: "Muddat: 20-dek",
    score: null,
    difficulty: "Qiyin",
    color: "orange",
  },
  {
    id: 9,
    title: "Python: Advanced Patterns Mock",
    teacher: "Sardorbek Xamidov",
    details: "28 ta savol · 55 daqiqa",
    status: "checked",
    statusText: "Tekshirildi",
    score: "95/100 ball",
    difficulty: "O'rta",
    color: "indigo",
  },
  {
    id: 10,
    title: "Testing: Pytest & Coverage Mock",
    teacher: "Sardorbek Xamidov",
    details: "24 ta savol · 40 daqiqa",
    status: "open",
    statusText: "Ochiq",
    score: null,
    difficulty: "Oson",
    color: "lime",
  },
] as const;

type Exam = (typeof MOCK_EXAMS)[number];
type Filter = "all" | "open" | "checked";

const MOCK_QUESTION = {
  id: 1,
  current: 1,
  total: 25,
  topic: "Python & Django",
  difficulty: "Oson / O'rta",
  question:
    "Django ORM-da select_related va prefetch_related o'rtasidagi asosiy farq nimada va qachon qaysi biri ishlatiladi?",
  options: [
    {
      id: "a",
      text: "select_related (SQL JOIN) vs prefetch_related (Separate queries)",
      isCorrect: true,
    },
    {
      id: "b",
      text: "select_related bitta SQL JOIN qiladi (ForeignKey), prefetch_related esa alohida query orqali (ManyToMany)",
      isCorrect: false,
    },
    {
      id: "c",
      text: "Ikkalasi ham bir xil ishlaydi, hech qanday farqi yo'q",
      isCorrect: false,
    },
    {
      id: "d",
      text: "prefetch_related faqat cache uchun, select_related esa faqat bazadan o'qish uchun",
      isCorrect: false,
    },
  ],
} as const;

// ─── Color map ───
const colorMap: Record<
  string,
  { bg: string; text: string; border: string; glow: string; gradient: string }
> = {
  emerald: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-500",
    border: "border-emerald-500/30",
    glow: "shadow-emerald-500/20",
    gradient: "from-emerald-500 to-teal-500",
  },
  amber: {
    bg: "bg-amber-500/10",
    text: "text-amber-500",
    border: "border-amber-500/30",
    glow: "shadow-amber-500/20",
    gradient: "from-amber-500 to-orange-500",
  },
  violet: {
    bg: "bg-violet-500/10",
    text: "text-violet-500",
    border: "border-violet-500/30",
    glow: "shadow-violet-500/20",
    gradient: "from-violet-500 to-purple-500",
  },
  blue: {
    bg: "bg-blue-500/10",
    text: "text-blue-500",
    border: "border-blue-500/30",
    glow: "shadow-blue-500/20",
    gradient: "from-blue-500 to-cyan-500",
  },
  rose: {
    bg: "bg-rose-500/10",
    text: "text-rose-500",
    border: "border-rose-500/30",
    glow: "shadow-rose-500/20",
    gradient: "from-rose-500 to-pink-500",
  },
  cyan: {
    bg: "bg-cyan-500/10",
    text: "text-cyan-500",
    border: "border-cyan-500/30",
    glow: "shadow-cyan-500/20",
    gradient: "from-cyan-500 to-blue-500",
  },
  teal: {
    bg: "bg-teal-500/10",
    text: "text-teal-500",
    border: "border-teal-500/30",
    glow: "shadow-teal-500/20",
    gradient: "from-teal-500 to-emerald-500",
  },
  orange: {
    bg: "bg-orange-500/10",
    text: "text-orange-500",
    border: "border-orange-500/30",
    glow: "shadow-orange-500/20",
    gradient: "from-orange-500 to-amber-500",
  },
  indigo: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-500",
    border: "border-indigo-500/30",
    glow: "shadow-indigo-500/20",
    gradient: "from-indigo-500 to-violet-500",
  },
  lime: {
    bg: "bg-lime-500/10",
    text: "text-lime-500",
    border: "border-lime-500/30",
    glow: "shadow-lime-500/20",
    gradient: "from-lime-500 to-green-500",
  },
};

// ─── Variants ───
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: spring },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.15 } },
};
const optionsVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
const optionVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 22 },
  },
};

// ─── Count-up (NumberFlow animates on value change, so start from 0) ───
function Count({ value, suffix }: { value: number; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(value), 150);
    return () => clearTimeout(t);
  }, [value]);
  return <NumberFlow value={v} suffix={suffix} />;
}

// ─── Skeleton ───
const MockSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
    <div className="space-y-3 lg:col-span-2">
      <Skeleton
        height={44}
        width="60%"
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
      <div className="max-h-[calc(100vh-220px)] space-y-3 overflow-hidden">
        {[1, 2, 3, 4, 5].map((j) => (
          <Skeleton
            key={j}
            height={130}
            borderRadius={20}
            baseColor="var(--settings-border)"
            highlightColor="var(--settings-card)"
          />
        ))}
      </div>
    </div>
    <div className="space-y-4 lg:col-span-3">
      <Skeleton
        height={40}
        width="50%"
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
      <Skeleton
        height={420}
        borderRadius={24}
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
    </div>
  </div>
);

// ─── Exam row: open = rich card, checked = quiet row ───
function ExamCard({
  exam,
  index,
  reduce,
  isActive,
  onStart,
}: {
  exam: Exam;
  index: number;
  reduce: boolean;
  isActive: boolean;
  onStart: () => void;
}) {
  const isChecked = exam.status === "checked";
  const colors = colorMap[exam.color] ?? colorMap.emerald;

  const surface = isActive
    ? "border-[#00b533] bg-[var(--settings-card)] shadow-lg shadow-[#00b533]/10"
    : isChecked
      ? "border-transparent bg-transparent hover:bg-[var(--settings-card)]"
      : "border-[var(--settings-border)] bg-[var(--settings-card)] hover:border-[#00b533]/40";

  return (
    <motion.li
      layout={!reduce}
      variants={itemVariants}
      exit="exit"
      whileHover={reduce ? undefined : { y: -3 }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={`group relative overflow-hidden rounded-2xl border transition-colors duration-300 ${
        isChecked ? "p-3.5" : "p-4"
      } ${surface}`}
    >
      {!isChecked && (
        <div
          className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${colors.gradient}`}
        />
      )}

      {isActive && (
        <motion.div
          layoutId="active-glow"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-[#00b533]/40"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}

      <div className="relative flex items-start gap-3">
        <span
          className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl ${colors.bg} ${colors.text}`}
        >
          {isChecked ? (
            <Award className="size-4" />
          ) : (
            <Zap className="size-4" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3
              className={`line-clamp-2 break-words leading-snug transition-colors group-hover:text-[#00b533] ${
                isChecked
                  ? "text-sm font-semibold text-[var(--settings-text-muted)]"
                  : "text-[15px] font-bold text-[var(--settings-text)] sm:text-base"
              }`}
            >
              {exam.title}
            </h3>
            <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[var(--settings-text-muted)]">
              #{String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <p className="mt-1 break-words text-xs text-[var(--settings-text-muted)]">
            {exam.teacher} · {exam.details}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold tabular-nums ${
                  isChecked
                    ? "bg-[#00b533]/10 text-[#00b533]"
                    : "bg-blue-500/10 text-blue-500"
                }`}
              >
                {isChecked ? (
                  <CheckCircle2 className="size-3" />
                ) : (
                  <Clock className="size-3" />
                )}
                {isChecked ? exam.score : exam.statusText}
              </span>
              <span className="rounded-lg bg-[var(--settings-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--settings-text-muted)]">
                {exam.difficulty}
              </span>
            </div>

            <Button
              variant={isChecked ? "secondary" : "primary"}
              onClick={onStart}
              className="shrink-0 gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold"
            >
              {isChecked ? (
                "Natija"
              ) : (
                <>
                  <Play className="size-3" /> Boshlash
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

// ─── Locked overlay ───
function LockedOverlay({ onUnlock }: { onUnlock: () => void }) {
  void onUnlock;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-[var(--settings-card)]/60 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.1 }}
        className="flex flex-col items-center gap-4 px-6 text-center"
      >
        <div className="relative">
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-[#00b533]/20 blur-xl"
          />
          <div className="relative flex size-16 items-center justify-center rounded-2xl bg-[#00b533]/10 text-[#00b533] ring-1 ring-[#00b533]/30">
            <Lock className="size-7" />
          </div>
        </div>
        <h3 className="text-lg font-extrabold text-[var(--settings-text)]">
          Savollar qulflangan
        </h3>
      </motion.div>
    </motion.div>
  );
}

// ─── Question card (hero) ───
function QuestionCard({
  reduce,
  selectedOption,
  onSelect,
  isLocked,
  onUnlock,
}: {
  reduce: boolean;
  selectedOption: string | null;
  onSelect: (id: string) => void;
  isLocked: boolean;
  onUnlock: () => void;
}) {
  const progressPct = Math.round(
    (MOCK_QUESTION.current / MOCK_QUESTION.total) * 100,
  );
  const [shownPct, setShownPct] = useState(reduce ? progressPct : 0);

  useEffect(() => {
    const t = setTimeout(() => setShownPct(progressPct), 300);
    return () => clearTimeout(t);
  }, [progressPct]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] shadow-xl shadow-[#00b533]/5">
      <AnimatePresence>
        {isLocked && <LockedOverlay onUnlock={onUnlock} />}
      </AnimatePresence>

      <motion.div
        initial={false}
        animate={{ filter: isLocked ? "blur(12px)" : "blur(0px)" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={isLocked ? "pointer-events-none select-none" : ""}
      >
        {/* Header */}
        <div className="border-b border-[var(--settings-border)] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                <HelpCircle className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--settings-text-muted)]">
                  Mock savol
                </p>
                <p className="truncate text-sm font-bold text-[var(--settings-text)]">
                  {MOCK_QUESTION.topic}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-[var(--settings-border)] bg-[var(--settings-bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--settings-text-muted)]">
              {MOCK_QUESTION.difficulty}
            </span>
          </div>

          <div className="mb-2 flex items-baseline justify-between text-xs font-semibold text-[var(--settings-text-muted)]">
            <span className="tabular-nums">
              Savol {MOCK_QUESTION.current} / {MOCK_QUESTION.total}
            </span>
            <span className="text-base font-extrabold text-[#00b533]">
              <NumberFlow value={shownPct} suffix="%" />
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--settings-border)]">
            <motion.div
              className="h-full origin-left rounded-full bg-[#00b533]"
              initial={{ scaleX: reduce ? progressPct / 100 : 0 }}
              animate={{ scaleX: progressPct / 100 }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col p-5 sm:p-6">
          <h3 className="mb-6 break-words text-lg font-extrabold leading-snug tracking-tight text-[var(--settings-text)] sm:text-xl lg:text-2xl">
            {MOCK_QUESTION.question}
          </h3>

          <motion.div
            variants={optionsVariants}
            initial="hidden"
            animate={isLocked ? "hidden" : "show"}
            className="space-y-2.5"
          >
            {MOCK_QUESTION.options.map((opt) => {
              const active = selectedOption === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  variants={optionVariants}
                  whileHover={reduce ? undefined : { x: 4 }}
                  whileTap={reduce ? undefined : { scale: 0.985 }}
                  type="button"
                  onClick={() => onSelect(opt.id)}
                  aria-pressed={active}
                  className={`relative flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40 ${
                    active
                      ? "border-[#00b533] bg-[#00b533]/5"
                      : "border-[var(--settings-border)] bg-[var(--settings-bg)] hover:border-[#00b533]/40"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      active
                        ? "border-[#00b533]"
                        : "border-[var(--settings-text-muted)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="option-dot"
                        className="size-2.5 rounded-full bg-[#00b533]"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 28,
                        }}
                      />
                    )}
                  </span>
                  <span
                    className={`break-words text-sm font-medium leading-relaxed ${
                      active
                        ? "text-[var(--settings-text)]"
                        : "text-[var(--settings-text-muted)]"
                    }`}
                  >
                    {opt.text}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>

          <div className="mt-6 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
            <Button
              variant="primary"
              disabled={!selectedOption}
              className="w-full gap-2 rounded-xl px-6 py-2.5 text-sm font-bold sm:w-auto"
            >
              Keyingi savol <ChevronRight className="size-4" />
            </Button>
            <button
              type="button"
              className="text-xs font-semibold text-[var(--settings-text-muted)] transition-colors hover:text-[var(--settings-text)]"
            >
              Bajarildi deb belgilash
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Page ───
export default function MockPage() {
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(true);
  const [activeExam, setActiveExam] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: listRef });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const totalExams = useMemo(() => MOCK_EXAMS.length, []);
  const openExams = useMemo(
    () => MOCK_EXAMS.filter((e) => e.status === "open").length,
    [],
  );
  const checkedExams = totalExams - openExams;

  const visibleExams = useMemo(
    () =>
      filter === "all"
        ? MOCK_EXAMS
        : MOCK_EXAMS.filter((e) => e.status === filter),
    [filter],
  );

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "Jami", count: totalExams },
    { id: "open", label: "Ochiq", count: openExams },
    { id: "checked", label: "Tekshirildi", count: checkedExams },
  ];

  const handleStart = (examId: number) => {
    setActiveExam(examId);
    setIsLocked(false);
    setSelectedOption(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          {/* ── Header ── */}
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8 sm:mb-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                  Mock imtihon
                </h1>
                <p className="mt-2 max-w-xl text-sm text-[var(--settings-text-muted)]">
                  Ustoz tomonidan tuzilgan sinov imtihonlari va savollar
                  ro'yxati.
                </p>
              </div>

              <dl className="flex items-end gap-6 sm:gap-8">
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#00b533]">
                    <Clock className="size-3.5" /> ochiq
                  </dt>
                  <dd className="text-3xl font-extrabold tabular-nums text-[#00b533]">
                    <Count value={openExams} />
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--settings-text-muted)]">
                    <BookOpen className="size-3.5" /> jami
                  </dt>
                  <dd className="text-3xl font-extrabold tabular-nums">
                    <Count value={totalExams} />
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--settings-text-muted)]">
                    <TrendingUp className="size-3.5" /> o'rtacha
                  </dt>
                  <dd className="text-3xl font-extrabold tabular-nums">
                    <Count value={82} suffix="%" />
                  </dd>
                </div>
              </dl>
            </div>
          </motion.header>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <MockSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial="hidden"
                animate="show"
                variants={listVariants}
                className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5"
              >
                {/* ── Hero first on mobile: question ── */}
                <motion.section
                  variants={{
                    hidden: { opacity: 0, y: 28, scale: 0.97 },
                    show: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: {
                        type: "spring",
                        stiffness: 180,
                        damping: 20,
                      },
                    },
                  }}
                  className="order-1 lg:order-2 lg:sticky lg:top-8 lg:col-span-3"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-base font-bold text-[var(--settings-text)]">
                      <ShieldCheck className="size-4 text-purple-500" />
                      Jonli preview
                    </h2>
                    {!isLocked && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#00b533]/10 px-2.5 py-1 text-[11px] font-bold text-[#00b533]"
                      >
                        <span className="relative flex size-1.5">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#00b533] opacity-75" />
                          <span className="relative inline-flex size-1.5 rounded-full bg-[#00b533]" />
                        </span>
                        Faol
                      </motion.span>
                    )}
                  </div>
                  <QuestionCard
                    reduce={reduce}
                    selectedOption={selectedOption}
                    onSelect={setSelectedOption}
                    isLocked={isLocked}
                    onUnlock={() => setIsLocked(false)}
                  />
                </motion.section>

                {/* ── Exam list (calmer) ── */}
                <aside className="order-2 min-w-0 lg:order-1 lg:col-span-2">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--settings-text-muted)]">
                      <FileQuestion className="size-4 text-[#00b533]" />
                      Faol imtihonlar
                      <span className="rounded-full bg-[#00b533]/10 px-2 py-0.5 text-[11px] tabular-nums text-[#00b533]">
                        {totalExams}
                      </span>
                    </h2>
                  </div>

                  {/* Tabs with sliding indicator */}
                  <div
                    role="tablist"
                    className="relative mb-2 flex w-full gap-1 rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-1"
                  >
                    {tabs.map((t) => {
                      const on = filter === t.id;
                      return (
                        <button
                          key={t.id}
                          role="tab"
                          aria-selected={on}
                          type="button"
                          onClick={() => setFilter(t.id)}
                          className={`relative flex-1 rounded-lg px-2 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40 ${
                            on
                              ? "text-[#00b533]"
                              : "text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"
                          }`}
                        >
                          {on && (
                            <motion.span
                              layoutId="exam-tab"
                              className="absolute inset-0 rounded-lg bg-[#00b533]/10 ring-1 ring-[#00b533]/30"
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 32,
                              }}
                            />
                          )}
                          <span className="relative inline-flex items-center gap-1.5">
                            {t.label}
                            <span className="tabular-nums opacity-70">
                              {t.count}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Scroll progress of the list */}
                  <div className="mb-2 h-px w-full bg-[var(--settings-border)]">
                    <motion.div
                      style={{ scaleX: scrollYProgress }}
                      className="h-px origin-left bg-[#00b533]"
                    />
                  </div>

                  <div
                    ref={listRef}
                    className="max-h-[calc(100vh-200px)] overflow-y-auto pr-1.5"
                    style={{
                      scrollbarWidth: "thin",
                      scrollbarColor: "var(--settings-border) transparent",
                      scrollBehavior: "smooth",
                    }}
                  >
                    <ul className="space-y-3 pb-2">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {visibleExams.map((exam) => (
                          <ExamCard
                            key={exam.id}
                            exam={exam}
                            index={MOCK_EXAMS.findIndex(
                              (e) => e.id === exam.id,
                            )}
                            reduce={reduce}
                            isActive={activeExam === exam.id}
                            onStart={() => handleStart(exam.id)}
                          />
                        ))}
                      </AnimatePresence>
                    </ul>
                  </div>
                </aside>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
