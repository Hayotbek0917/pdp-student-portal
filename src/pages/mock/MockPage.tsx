import { useState, useEffect, useMemo } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  FileQuestion,
  Clock,
  CheckCircle2,
  HelpCircle,
  ChevronRight,
  BookOpen,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── Ma'lumotlar (o'zgartirilmagan) ───
const MOCK_EXAMS = [
  {
    id: 1,
    title: "1. Python Backend: Modul 3 Mock imtihoni",
    teacher: "Sardorbek Xamidov",
    details: "25 ta savol · 45 daqiqa",
    status: "open",
    statusText: "Ochiq",
    score: null,
  },
  {
    id: 2,
    title: "2. PostgreSQL & SQL optimizatsiya Mock",
    teacher: "Sardorbek Xamidov",
    details: "20 ta savol · 30 daqiqa",
    status: "open",
    statusText: "Muddat: 16-dek",
    score: null,
  },
  {
    id: 3,
    title: "3. Django REST Framework: API & Auth Mock",
    teacher: "Sardorbek Xamidov",
    details: "30 ta savol · 60 daqiqa",
    status: "checked",
    statusText: "Tekshirildi",
    score: "88/100 ball",
  },
] as const;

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

// ─── Variants ───
const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 26 },
  },
};

// ─── Skeleton ───
const MockSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
    <div className="space-y-3 lg:col-span-2">
      <Skeleton
        height={40}
        width="60%"
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
      {[1, 2, 3].map((j) => (
        <Skeleton
          key={j}
          height={120}
          borderRadius={20}
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
      ))}
    </div>
    <div className="space-y-4 lg:col-span-3">
      <Skeleton
        height={32}
        width="50%"
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
      <Skeleton
        height={24}
        width="80%"
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
      {[1, 2, 3, 4].map((j) => (
        <Skeleton
          key={j}
          height={64}
          borderRadius={16}
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
      ))}
    </div>
  </div>
);

// ─── Exam card ───
function ExamCard({
  exam,
  index,
  reduce,
}: {
  exam: (typeof MOCK_EXAMS)[number];
  index: number;
  reduce: boolean;
}) {
  const isChecked = exam.status === "checked";

  return (
    <motion.li
      variants={itemVariants}
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={`group relative rounded-2xl border bg-[var(--settings-card)] p-4 transition-colors duration-300 ${
        isChecked
          ? "border-[var(--settings-border)]"
          : "border-[var(--settings-border)] hover:border-[#00b533]/40"
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[var(--settings-text)] group-hover:text-[#00b533] transition-colors sm:text-base">
          {exam.title}
        </h3>
        <span className="shrink-0 text-[11px] font-bold tabular-nums text-[var(--settings-text-muted)]">
          #{String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <p className="mb-4 text-xs text-[var(--settings-text-muted)]">
        {exam.teacher} · {exam.details}
      </p>

      <div className="flex items-center justify-between gap-3">
        <div
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
            isChecked
              ? "bg-[#00b533]/10 text-[#00b533]"
              : "bg-blue-500/10 text-blue-500"
          }`}
        >
          {isChecked ? (
            <CheckCircle2 className="size-3.5" />
          ) : (
            <Clock className="size-3.5" />
          )}
          {isChecked ? `${exam.score}` : exam.statusText}
        </div>

        <Button
          variant={isChecked ? "secondary" : "primary"}
          className="shrink-0 rounded-lg px-3 py-1.5 text-xs"
        >
          {isChecked ? "Natija" : "Boshlash"}
        </Button>
      </div>
    </motion.li>
  );
}

// ─── Question card ───
function QuestionCard({
  reduce,
  selectedOption,
  onSelect,
}: {
  reduce: boolean;
  selectedOption: string | null;
  onSelect: (id: string) => void;
}) {
  const progressPct = Math.round(
    (MOCK_QUESTION.current / MOCK_QUESTION.total) * 100,
  );

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)]">
      {/* Header */}
      <div className="border-b border-[var(--settings-border)] p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
              <HelpCircle className="size-4" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
                Mock savol
              </p>
              <p className="text-sm font-bold text-[var(--settings-text)]">
                {MOCK_QUESTION.topic}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[var(--settings-border)] bg-[var(--settings-bg)] px-2.5 py-1 text-[10px] font-bold text-[var(--settings-text-muted)]">
            {MOCK_QUESTION.difficulty}
          </span>
        </div>

        {/* Progress */}
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[var(--settings-text-muted)]">
          <span>
            Savol {MOCK_QUESTION.current} / {MOCK_QUESTION.total}
          </span>
          <span className="text-[#00b533] tabular-nums">{progressPct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--settings-border)]">
          <motion.div
            className="h-full rounded-full bg-[#00b533]"
            initial={{ width: reduce ? `${progressPct}%` : 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          />
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="mb-5 text-base font-bold leading-relaxed text-[var(--settings-text)] sm:text-lg">
          {MOCK_QUESTION.question}
        </h3>

        <div className="space-y-2.5">
          {MOCK_QUESTION.options.map((opt) => {
            const active = selectedOption === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelect(opt.id)}
                aria-pressed={active}
                className={`relative flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40 ${
                  active
                    ? "border-[#00b533] bg-[#00b533]/5"
                    : "border-[var(--settings-border)] bg-[var(--settings-bg)] hover:border-[#00b533]/40"
                }`}
              >
                {/* Radio */}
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
                  className={`text-sm font-medium leading-relaxed ${
                    active
                      ? "text-[var(--settings-text)]"
                      : "text-[var(--settings-text-muted)]"
                  }`}
                >
                  {opt.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-auto flex flex-col items-stretch justify-between gap-3 pt-6 sm:flex-row sm:items-center">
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
    </div>
  );
}

// ─── Page ───
export default function MockPage() {
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const totalExams = useMemo(() => MOCK_EXAMS.length, []);
  const openExams = useMemo(
    () => MOCK_EXAMS.filter((e) => e.status === "open").length,
    [],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          {/* ── Header ── */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8"
          >
            <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
              <Sparkles className="size-3.5 text-[#00b533]" />
              Sinov muddati
            </p>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Mock imtihon
              </h1>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00b533]/10 px-3 py-1 text-xs font-bold text-[#00b533]">
                  <Clock className="size-3.5" /> {openExams} ochiq
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-1 text-xs font-bold text-[var(--settings-text-muted)]">
                  <BookOpen className="size-3.5" /> {totalExams} jami
                </span>
              </div>
            </div>
            <p className="mt-2 max-w-xl text-sm text-[var(--settings-text-muted)]">
              Ustoz tomonidan tuzilgan sinov imtihonlari va savollar ro'yxati.
            </p>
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
                {/* ── LEFT: exam list ── */}
                <aside className="lg:col-span-2">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
                      <FileQuestion className="size-4 text-[#00b533]" />
                      Faol imtihonlar
                    </h2>
                  </div>
                  <ul className="space-y-3">
                    {MOCK_EXAMS.map((exam, i) => (
                      <ExamCard
                        key={exam.id}
                        exam={exam}
                        index={i}
                        reduce={reduce}
                      />
                    ))}
                  </ul>
                </aside>

                {/* ── RIGHT: question ── */}
                <section className="lg:col-span-3">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
                      <ShieldCheck className="size-4 text-purple-500" />
                      Jonli preview
                    </h2>
                  </div>
                  <QuestionCard
                    reduce={reduce}
                    selectedOption={selectedOption}
                    onSelect={setSelectedOption}
                  />
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
