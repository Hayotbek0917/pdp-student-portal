import { useState, useEffect, useRef } from "react";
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
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Lock,
  Play,
  X,
  Trash2,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

const MOCK_EXAMS = [
  { id: 1, title: "MODULE 1" },
  { id: 2, title: "MODULE 2" },
  { id: 3, title: "MODULE 3" },
  { id: 4, title: "MODULE 4" },
  { id: 5, title: "MODULE 5" },
  { id: 6, title: "MODULE 6" },
  { id: 7, title: "MODULE 7" },
  { id: 8, title: "MODULE 8" },
  { id: 9, title: "MODULE 9" },
  { id: 10, title: "MODULE 10" },
] as const;

type Exam = (typeof MOCK_EXAMS)[number];

const MOCK_QUESTIONS = [
  {
    id: 1,
    question:
      "Django ORM-da select_related va prefetch_related o'rtasidagi asosiy farq nimada va qachon qaysi biri ishlatiladi?",
    options: [
      {
        id: "a",
        text: "select_related (SQL JOIN) vs prefetch_related (Separate queries)",
      },
      {
        id: "b",
        text: "select_related bitta SQL JOIN qiladi (ForeignKey), prefetch_related esa alohida query orqali (ManyToMany)",
      },
      {
        id: "c",
        text: "Ikkalasi ham bir xil ishlaydi, hech qanday farqi yo'q",
      },
      {
        id: "d",
        text: "prefetch_related faqat cache uchun, select_related esa faqat bazadan o'qish uchun",
      },
    ],
  },
  {
    id: 2,
    question:
      "PostgreSQL'da indeks turlaridan qaysi biri matn bo'yicha qidiruvda eng samarali hisoblanadi?",
    options: [
      { id: "a", text: "B-tree" },
      { id: "b", text: "GIN" },
      { id: "c", text: "Hash" },
      { id: "d", text: "BRIN" },
    ],
  },
  {
    id: 3,
    question:
      "Django REST Framework'da autentifikatsiya uchun qaysi klass JWT tokenlarni tekshiradi?",
    options: [
      { id: "a", text: "TokenAuthentication" },
      { id: "b", text: "JWTAuthentication" },
      { id: "c", text: "SessionAuthentication" },
      { id: "d", text: "BasicAuthentication" },
    ],
  },
  {
    id: 4,
    question:
      "FastAPI'da async endpoint ichida sinxron blokirovka qiluvchi funksiyani chaqirish qanday muammo tug'diradi?",
    options: [
      { id: "a", text: "Hech qanday muammo yo'q" },
      { id: "b", text: "Event loop bloklanadi va boshqa so'rovlar kechikadi" },
      { id: "c", text: "Faqat xotira sarfi oshadi" },
      { id: "d", text: "Faqat log yozilmaydi" },
    ],
  },
  {
    id: 5,
    question:
      "Docker'da bir nechta konteynerni birgalikda boshqarish uchun qaysi vosita ishlatiladi?",
    options: [
      { id: "a", text: "Dockerfile" },
      { id: "b", text: "docker-compose" },
      { id: "c", text: "docker push" },
      { id: "d", text: "docker inspect" },
    ],
  },
] as const;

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
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
};
const optionVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 22 },
  },
};

const skeletonColors = {
  baseColor: "var(--settings-border)",
  highlightColor: "var(--settings-card)",
};

const MockSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
    <div className="space-y-3 lg:col-span-2">
      <Skeleton height={40} width="55%" borderRadius={12} {...skeletonColors} />
      <div className="max-h-[calc(100vh-220px)] space-y-3 overflow-hidden">
        {[1, 2, 3, 4, 5].map((j) => (
          <Skeleton key={j} height={84} borderRadius={18} {...skeletonColors} />
        ))}
      </div>
    </div>
    <div className="space-y-4 lg:col-span-3">
      <Skeleton height={36} width="45%" borderRadius={12} {...skeletonColors} />
      <Skeleton height={440} borderRadius={28} {...skeletonColors} />
    </div>
  </div>
);

/* ============================================================
   BACKGROUND INSIDE EACH MODULE CARD (MODULE 1–10)
   Uses ONLY existing palette: #00b533 + settings tokens.
   ============================================================ */
function ModuleCardBackground({
  reduce,
  index,
}: {
  reduce: boolean;
  index: number;
}) {
  const variant = index % 4;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl"
    >
      {/* Soft green glow */}
      <div
        className="absolute -right-10 -top-10 size-32 rounded-full bg-[#00b533]/10 blur-2xl"
        style={
          reduce
            ? undefined
            : {
                animation: `floatSlow ${8 + variant}s ease-in-out infinite`,
              }
        }
      />
      <div
        className="absolute -bottom-12 -left-8 size-28 rounded-full bg-[#00b533]/[0.07] blur-2xl"
        style={
          reduce
            ? undefined
            : {
                animation: `floatSlow ${9 + variant}s ease-in-out infinite reverse`,
              }
        }
      />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--settings-border) 1px, transparent 1px), linear-gradient(to bottom, var(--settings-border) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          maskImage:
            "radial-gradient(ellipse at 70% 50%, black 30%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 70% 50%, black 30%, transparent 80%)",
        }}
      />

      {/* Decorative question marks */}
      <span className="absolute right-[14%] top-[10%] select-none text-2xl font-black text-[#00b533]/15 sm:text-3xl">
        ?
      </span>
      <span className="absolute left-[38%] top-[-6%] rotate-12 select-none text-xl font-black text-[#00b533]/10 sm:text-2xl">
        ?
      </span>
      <span className="absolute right-[4%] bottom-[8%] -rotate-12 select-none text-2xl font-black text-[#00b533]/12 sm:text-3xl">
        ?
      </span>
      <span className="absolute left-[52%] bottom-[-8%] rotate-6 select-none text-xl font-black text-[#00b533]/10 sm:text-2xl">
        ?
      </span>
      <span className="absolute left-[24%] top-[42%] select-none text-lg font-black text-[#00b533]/10 sm:text-xl">
        ?
      </span>

      {/* Thin ring */}
      <div className="absolute -right-6 top-1/2 size-20 -translate-y-1/2 rounded-full border border-[#00b533]/10" />
    </div>
  );
}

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
  return (
    <motion.li
      layout={!reduce}
      variants={itemVariants}
      exit="exit"
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={`group relative overflow-hidden rounded-2xl border px-5 py-4 transition-[border-color,box-shadow,background-color] duration-300 ${
        isActive
          ? "border-[#00b533]/70 bg-[#00b533]/[0.06] shadow-lg shadow-[#00b533]/10"
          : "border-[var(--settings-border)] bg-[var(--settings-card)] hover:border-[#00b533]/40 hover:shadow-md hover:shadow-black/5"
      }`}
    >
      {/* Background strictly inside each MODULE card */}
      <ModuleCardBackground reduce={reduce} index={index} />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold tabular-nums transition-colors duration-300 ${
              isActive
                ? "bg-[#00b533] text-white"
                : "bg-[var(--settings-bg)] text-[var(--settings-text-muted)] group-hover:bg-[#00b533]/10 group-hover:text-[#00b533]"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          <h3
            className={`min-w-0 truncate text-[15px] font-bold tracking-tight transition-colors sm:text-base ${
              isActive ? "text-[#00b533]" : "text-[var(--settings-text)]"
            }`}
          >
            {exam.title}
          </h3>
        </div>

        <Button
          variant="primary"
          onClick={onStart}
          className="shrink-0 gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-transform hover:scale-105 active:scale-95"
        >
          <Play className="size-3 fill-current" /> Boshlash
        </Button>
      </div>
    </motion.li>
  );
}

function LockedOverlay({ onUnlock }: { onUnlock: () => void }) {
  void onUnlock;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[var(--settings-card)]/60 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.1 }}
        className="flex flex-col items-center gap-4 px-6 text-center"
      >
        <div className="relative">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-[#00b533]/25 blur-xl"
          />
          <div className="relative grid size-16 place-items-center rounded-2xl bg-[#00b533]/10 text-[#00b533] ring-1 ring-[#00b533]/30">
            <Lock className="size-7" />
          </div>
        </div>
        <h3 className="text-lg font-bold tracking-tight text-[var(--settings-text)]">
          Savollar qulflangan
        </h3>
      </motion.div>
    </motion.div>
  );
}

function FinishModal({
  open,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="finish-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-md"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="relative z-10 w-full max-w-sm rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Yopish"
              className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-[var(--settings-text-muted)] transition-colors hover:bg-[var(--settings-bg)] hover:text-[var(--settings-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
            >
              <X className="size-4" />
            </button>

            <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-[#00b533]/10 text-[#00b533] ring-1 ring-[#00b533]/25">
              <Trash2 className="size-5" />
            </div>

            <h3 className="text-xl font-bold tracking-tight text-[var(--settings-text)]">
              Imtihonni tugatish?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--settings-text-muted)]">
              Barcha javoblaringiz o'chiriladi va natija saqlanmaydi. Davom
              etasizmi?
            </p>

            <div className="mt-7 flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                onClick={onCancel}
                className="rounded-xl px-4 py-2.5 text-sm font-bold"
              >
                Bekor qilish
              </Button>
              <Button
                variant="primary"
                onClick={onConfirm}
                className="rounded-xl px-4 py-2.5 text-sm font-bold"
              >
                Ha, tugatish
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function QuestionCard({
  reduce,
  currentIndex,
  total,
  selectedOption,
  answers,
  onSelect,
  onNext,
  onPrev,
  onGoTo,
  onFinish,
  isLocked,
  onUnlock,
  isFinished,
  onRestart,
}: {
  reduce: boolean;
  currentIndex: number;
  total: number;
  selectedOption: string | null;
  answers: Record<number, string>;
  onSelect: (id: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onGoTo: (index: number) => void;
  onFinish: () => void;
  isLocked: boolean;
  onUnlock: () => void;
  isFinished: boolean;
  onRestart: () => void;
}) {
  const question = MOCK_QUESTIONS[currentIndex];
  const current = currentIndex + 1;
  const progressPct = Math.round((current / total) * 100);
  const [shownPct, setShownPct] = useState(reduce ? progressPct : 0);
  const isLast = currentIndex + 1 === total;

  useEffect(() => {
    const t = setTimeout(() => setShownPct(progressPct), 200);
    return () => clearTimeout(t);
  }, [progressPct]);

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[var(--settings-border)] bg-[var(--settings-card)] shadow-xl shadow-black/[0.04]">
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
        <div className="border-b border-[var(--settings-border)] px-6 pb-5 pt-6 sm:px-8 sm:pt-7">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-purple-500/10 text-purple-500 ring-1 ring-purple-500/20">
              <HelpCircle className="size-5" />
            </span>
            <p className="text-2xl font-bold tracking-tight text-[var(--settings-text)] sm:text-3xl">
              Savollar
            </p>
          </div>

          <div className="mb-2.5 flex items-baseline justify-between text-sm font-semibold text-[var(--settings-text-muted)]">
            <span className="tabular-nums">
              Savol {current} / {total}
            </span>
            <span className="text-lg font-extrabold tabular-nums text-[#00b533]">
              <NumberFlow value={shownPct} suffix="%" />
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--settings-border)]">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-[#00b533] to-emerald-400"
              initial={false}
              animate={{ scaleX: progressPct / 100 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col px-6 py-6 sm:px-8 sm:py-8">
          <AnimatePresence mode="wait">
            {isFinished ? (
              <motion.div
                key="finished"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="flex flex-col items-center gap-4 py-12 text-center"
              >
                <span className="grid size-16 place-items-center rounded-3xl bg-[#00b533]/10 text-[#00b533] ring-1 ring-[#00b533]/30">
                  <ShieldCheck className="size-8" />
                </span>
                <h3 className="text-2xl font-extrabold tracking-tight text-[var(--settings-text)]">
                  Imtihon yakunlandi
                </h3>
                <p className="max-w-sm text-sm leading-relaxed text-[var(--settings-text-muted)]">
                  Barcha savollarga javob berdingiz. Natijani tekshirish uchun
                  quyidagi tugmani bosing.
                </p>
                <Button
                  variant="primary"
                  onClick={onRestart}
                  className="mt-3 rounded-xl px-7 py-3 text-sm font-bold"
                >
                  Qaytadan boshlash
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <h3 className="mb-7 max-w-3xl break-words text-xl font-extrabold leading-snug tracking-tight text-[var(--settings-text)] sm:text-2xl">
                  {question.question}
                </h3>

                <motion.div
                  variants={optionsVariants}
                  initial="hidden"
                  animate="show"
                  className="space-y-3"
                >
                  {question.options.map((opt) => {
                    const active = selectedOption === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        variants={optionVariants}
                        whileHover={reduce ? undefined : { x: 3 }}
                        whileTap={reduce ? undefined : { scale: 0.99 }}
                        type="button"
                        onClick={() => onSelect(opt.id)}
                        aria-pressed={active}
                        className={`relative flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40 ${
                          active
                            ? "border-[#00b533] bg-[#00b533]/[0.07] shadow-md shadow-[#00b533]/10"
                            : "border-[var(--settings-border)] bg-[var(--settings-bg)] hover:border-[#00b533]/40 hover:bg-[#00b533]/[0.04]"
                        }`}
                      >
                        <span
                          className={`grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                            active
                              ? "border-[#00b533]"
                              : "border-[var(--settings-text-muted)]/50"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="option-dot"
                              className="size-3 rounded-full bg-[#00b533]"
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 28,
                              }}
                            />
                          )}
                        </span>
                        <span
                          className={`break-words text-[15px] font-medium leading-relaxed transition-colors ${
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

                <div className="mt-8 flex flex-col items-stretch justify-between gap-3 border-t border-[var(--settings-border)] pt-6 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      onClick={onPrev}
                      disabled={currentIndex === 0}
                      className="gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
                    >
                      <ChevronLeft className="size-4" /> Orqaga
                    </Button>
                    <Button
                      variant="primary"
                      disabled={!selectedOption}
                      onClick={onNext}
                      className="gap-2 rounded-xl px-6 py-2.5 text-sm font-bold"
                    >
                      Keyingi savol <ChevronRight className="size-4" />
                    </Button>
                  </div>

                  <Button
                    variant="secondary"
                    disabled={!isLast}
                    onClick={onFinish}
                    className="rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
                  >
                    Tugatish
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

export default function MockPage() {
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isLocked, setIsLocked] = useState(true);
  const [activeExam, setActiveExam] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: listRef });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const selectedOption = answers[currentIndex] ?? null;

  const handleStart = (examId: number) => {
    setActiveExam(examId);
    setIsLocked(false);
    setAnswers({});
    setCurrentIndex(0);
    setIsFinished(false);
    setConfirmOpen(false);
  };

  const handleSelect = (id: string) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: id }));
  };

  const handleNext = () => {
    if (currentIndex + 1 >= MOCK_QUESTIONS.length) return;
    setCurrentIndex((i) => i + 1);
  };

  const handlePrev = () => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  };

  const handleGoTo = (index: number) => {
    setCurrentIndex(index);
  };

  const handleFinish = () => setConfirmOpen(true);

  const confirmFinish = () => {
    setConfirmOpen(false);
    setAnswers({});
    setCurrentIndex(0);
    setIsFinished(true);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers({});
    setIsFinished(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, -14px, 0) scale(1.08); }
        }
      `}</style>
      <div className="min-h-screen overflow-x-hidden bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-7xl">
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8 sm:mb-12"
          >
            <h1 className="bg-gradient-to-r from-[var(--settings-text)] via-[var(--settings-text)] to-[#00b533] bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl">
              Mock imtihoni
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--settings-text-muted)]">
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
                className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5 lg:gap-8"
              >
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
                  <div className="mb-3 flex h-7 items-center justify-between">
                    {!isLocked && !isFinished && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-2 rounded-full bg-[#00b533]/10 px-3 py-1 text-xs font-bold text-[#00b533] ring-1 ring-[#00b533]/20"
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
                    currentIndex={currentIndex}
                    total={MOCK_QUESTIONS.length}
                    selectedOption={selectedOption}
                    answers={answers}
                    onSelect={handleSelect}
                    onNext={handleNext}
                    onPrev={handlePrev}
                    onGoTo={handleGoTo}
                    onFinish={handleFinish}
                    isLocked={isLocked}
                    onUnlock={() => setIsLocked(false)}
                    isFinished={isFinished}
                    onRestart={handleRestart}
                  />
                </motion.section>

                <aside className="order-2 min-w-0 lg:order-1 lg:col-span-2">
                  <div className="mb-3 h-0.5 w-full overflow-hidden rounded-full bg-[var(--settings-border)]">
                    <motion.div
                      style={{ scaleX: scrollYProgress }}
                      className="h-full origin-left rounded-full bg-gradient-to-r from-[#00b533] to-emerald-400"
                    />
                  </div>

                  <div
                    ref={listRef}
                    className="max-h-[calc(100vh-200px)] overflow-y-auto pr-2"
                    style={{
                      scrollbarWidth: "thin",
                      scrollbarColor: "var(--settings-border) transparent",
                      scrollBehavior: "smooth",
                    }}
                  >
                    <ul className="space-y-3 pb-2">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {MOCK_EXAMS.map((exam) => (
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

      <FinishModal
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmFinish}
      />
    </MotionConfig>
  );
}
