import { useState, useEffect, useRef, useMemo } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValue,
  useMotionTemplate,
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
  FileQuestion,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";

import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../../shared/ui/Button/Button";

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

type Question = {
  id: number;
  heading: string;
  subtitle?: string;
  body: string;
};

const MOCK_QUESTIONS: Question[] = [
  {
    id: 1,
    heading: "",
    subtitle: "",
    body: `Quyidagi modellarni yarat:

👤 User (custom user bo‘lsa yaxshi)
username
email
role (ADMIN, AUTHOR, READER)

📝 Post
title
content
author (FK → User)
category (FK → Category)
tags (ManyToMany → Tag)
is_published
views_count
created_at

🗂 Category
name

🏷 Tag
name

❤️ Like
user
post

👉 Constraint qo‘shing:
1 user 1 postga faqat 1 marta like bosishi mumkin

🔄 2. Serializer (advanced logic)
PostSerializer:
author read-only
likes_count (annotate yoki method field)
is_liked (request.user ga qarab)
tags nested yoki slug orqali

👉 Bonus:
create/update da taglarni avtomatik create qilsin

🔐 3. JWT Auth
djangorestframework-simplejwt

Qo‘shimcha:
Custom token ichiga role qo‘shing

🔑 4. Permission (murakkab)
Custom permission yoz:

Rules:
ADMIN → hamma narsani qila oladi
AUTHOR → faqat o‘z postini edit/delete
READER → faqat o‘qiydi

👉 Custom class yoz (IsAuthorOrAdmin kabi)

🔎 5. Advanced Filter/Search
django-filter

Filter:
category
tags (multi filter)
created_at range
views_count > X

Search:
title
content

Ordering:
created_at
views_count
likes_count

⚡️ 6. ViewSet (pro level)
PostViewSet:
CRUD
/like/ custom action
/unlike/ custom action
/popular/ → eng ko‘p ko‘rilgan postlar
/my-posts/ → user postlari

👉 views_count:
retrieve qilinganda +1 bo‘lsin

🛠 7. Admin panel (pro customization)
Admin’da:
Inline Like ko‘rsatish
list_display:
title, author, views_count, is_published
filter:
category, is_published
search:
title, content

👉 Bonus:
views_count ni readonly qiling

🧠 8. Performance (important)
select_related
prefetch_related
annotate bilan likes_count

📄 9. Default Settings
DEFAULT_PERMISSION → IsAuthenticated
Pagination (limit/offset)
Throttling qo‘shish (optional)`,
  },
  {
    id: 1,
    heading: "Model struktura",
    subtitle: "Murakkabroq — quyidagi modellarni yarat",
    body: `Quyidagi modellarni yarat:

👤 User (custom user bo‘lsa yaxshi)
username
email
role (ADMIN, AUTHOR, READER)

📝 Post
title
content
author (FK → User)
category (FK → Category)
tags (ManyToMany → Tag)
is_published
views_count
created_at

🗂 Category
name

🏷 Tag
name

❤️ Like
user
post

👉 Constraint qo‘shing:
1 user 1 postga faqat 1 marta like bosishi mumkin

🔄 2. Serializer (advanced logic)
PostSerializer:
author read-only
likes_count (annotate yoki method field)
is_liked (request.user ga qarab)
tags nested yoki slug orqali

👉 Bonus:
create/update da taglarni avtomatik create qilsin

🔐 3. JWT Auth
djangorestframework-simplejwt

Qo‘shimcha:
Custom token ichiga role qo‘shing

🔑 4. Permission (murakkab)
Custom permission yoz:

Rules:
ADMIN → hamma narsani qila oladi
AUTHOR → faqat o‘z postini edit/delete
READER → faqat o‘qiydi

👉 Custom class yoz (IsAuthorOrAdmin kabi)

🔎 5. Advanced Filter/Search
django-filter

Filter:
category
tags (multi filter)
created_at range
views_count > X

Search:
title
content

Ordering:
created_at
views_count
likes_count

⚡️ 6. ViewSet (pro level)
PostViewSet:
CRUD
/like/ custom action
/unlike/ custom action
/popular/ → eng ko‘p ko‘rilgan postlar
/my-posts/ → user postlari

👉 views_count:
retrieve qilinganda +1 bo‘lsin

🛠 7. Admin panel (pro customization)
Admin’da:
Inline Like ko‘rsatish
list_display:
title, author, views_count, is_published
filter:
category, is_published
search:
title, content

👉 Bonus:
views_count ni readonly qiling

🧠 8. Performance (important)
select_related
prefetch_related
annotate bilan likes_count

📄 9. Default Settings
DEFAULT_PERMISSION → IsAuthenticated
Pagination (limit/offset)
Throttling qo‘shish (optional)`,
  },
];

const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const SPRING_UI = { type: "spring", stiffness: 400, damping: 26 } as const;

const pageVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

const mainVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 180,
      damping: 20,
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
};

const riseVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: spring },
};

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.3 } },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: spring },
};

const skeletonColors = {
  baseColor: "var(--settings-border)",
  highlightColor: "var(--settings-card)",
};

const MockSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
    <div className="space-y-3 lg:col-span-2">
      <Skeleton height={40} width="55%" borderRadius={12} {...skeletonColors} />
      <div className="space-y-3">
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

function ExamRow({
  exam,
  index,
  isActive,
  onStart,
}: {
  exam: Exam;
  index: number;
  isActive: boolean;
  onStart: () => void;
}) {
  // детерминированный «рандом» — стабильный между рендерами

  // внутри ExamRow, вместо const marks = Array.from(...):
  const marks = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: `${Math.round(Math.random() * 96)}%`,
        top: `${Math.round(Math.random() * 86)}%`,
        size: [14, 18, 22, 26, 32, 40][Math.floor(Math.random() * 6)],
        opacity: [0.06, 0.1, 0.14, 0.18, 0.24][Math.floor(Math.random() * 5)],
        rotate: Math.round(Math.random() * 40 - 20),
      })),
    [index], // пересчитывается при смене строки
  );

  return (
    <motion.div
      variants={rowVariants}
      className={`relative overflow-hidden rounded-[18px]
                  border border-[var(--settings-border)]
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  bg-[var(--settings-card)]
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                  transition-[border-color,box-shadow] duration-300
                  ${isActive ? "border-[#00b533]/40 shadow-[var(--pdp-card-hover-sh)]" : ""}`}
    >
      {/* россыпь «?» по всей строке */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {marks.map((m) => (
          <span
            key={m.id}
            style={{
              left: m.left,
              top: m.top,
              fontSize: m.size,
              opacity: m.opacity,
              transform: `rotate(${m.rotate}deg)`,
            }}
            className="pointer-events-none select-none absolute font-black leading-none
                       text-[#00b533] drop-shadow-[0_0_12px_rgba(0,181,51,0.25)]"
          >
            ?
          </span>
        ))}
      </div>

      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 transition-colors duration-300 ${
          isActive ? "bg-[#00b533]" : "bg-[#00b533]/40"
        }`}
      />

      {isActive && (
        <motion.span
          layoutId="exam-active-indicator"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="absolute inset-0 z-0 bg-[#00b533]/[0.07]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
        />
      )}

      <div
        className="relative z-10 flex items-center justify-between gap-4
                      px-4 py-3.5 pl-5 transition-colors
                      hover:bg-[var(--settings-bg)]/60 sm:px-5 sm:pl-6"
      >
        <div className="flex min-w-0 items-center gap-4">
          <span
            className={`w-7 shrink-0 text-sm font-bold tabular-nums transition-colors duration-300 ${
              isActive ? "text-[#00b533]" : "text-[var(--settings-text-muted)]"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3
            className={`min-w-0 truncate text-[15px] font-semibold tracking-[-0.01em] transition-colors ${
              isActive ? "text-[#00b533]" : "text-[var(--settings-text)]"
            }`}
          >
            {exam.title}
          </h3>
        </div>

        <Button
          variant={isActive ? "primary" : "secondary"}
          onClick={onStart}
          className="shrink-0 gap-1.5 rounded-[14px] px-3.5 py-2 text-xs font-bold
                     transition-transform hover:scale-105 active:scale-95
                     motion-reduce:transform-none motion-reduce:transition-none"
        >
          <Play className="size-3 fill-current" /> Boshlash
        </Button>
      </div>
    </motion.div>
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
      className="absolute inset-0 z-20 flex flex-col items-center justify-center
                 bg-[var(--settings-card)]/60 backdrop-blur-xl"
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
          <div
            className="relative grid size-16 place-items-center rounded-[20px]
                          bg-[#00b533]/10 text-[#00b533]
                          ring-1 ring-[#00b533]/30
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          >
            <Lock className="size-7" />
          </div>
        </div>
        <h3 className="text-lg font-bold tracking-[-0.01em] text-[var(--settings-text)]">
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
            className="relative z-10 w-full max-w-sm rounded-[28px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-card)] p-7
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_60px_rgba(0,0,0,0.35)]"
          >
            <button
              type="button"
              onClick={onCancel}
              aria-label="Yopish"
              className="absolute right-4 top-4 grid size-8 place-items-center rounded-full
                         text-[var(--settings-text-muted)] transition-colors
                         hover:bg-[var(--settings-bg)] hover:text-[var(--settings-text)]
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
            >
              <X className="size-4" />
            </button>

            <h3 className="text-xl font-bold tracking-[-0.01em] text-[var(--settings-text)]">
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
                className="rounded-[14px] px-4 py-2.5 text-sm font-bold
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]"
              >
                Bekor qilish
              </Button>
              <motion.button
                onClick={onConfirm}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_UI}
                className="rounded-[14px] bg-red-600 px-4 py-2.5 text-sm font-bold text-white
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]
                           hover:bg-red-700"
              >
                Ha, tugatish
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function QuestionText({ body }: { body: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: ref });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="relative mb-6">
      <div
        ref={ref}
        className="max-h-[52vh] overflow-y-auto rounded-[20px]
                   border border-[var(--settings-border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   bg-[var(--settings-bg)]/50 p-5 pr-7
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.06)]
                   sm:p-6 sm:pr-8"
        style={{
          scrollbarWidth: "none",
          scrollBehavior: "smooth",
        }}
      >
        <p
          className="whitespace-pre-line break-words text-[15px] leading-relaxed
                      text-[var(--settings-text)] sm:text-base"
        >
          {body}
        </p>
      </div>

      <div
        aria-hidden="true"
        className="absolute bottom-4 right-2.5 top-4 w-0.5 overflow-hidden rounded-full
                   bg-[var(--settings-border)]
                   shadow-[inset_0_1px_1px_rgba(0,0,0,0.15)]"
      >
        <motion.div
          style={{ scaleY }}
          className="h-full origin-top rounded-full bg-[#00b533]
                     shadow-[0_0_6px_#00b533]"
        />
      </div>
    </div>
  );
}
function QuestionCard({
  reduce,
  currentIndex,
  total,
  onNext,
  onPrev,
  onFinish,
  isLocked,
  onUnlock,
  isFinished,
  onRestart,
}: {
  reduce: boolean;
  currentIndex: number;
  total: number;
  onNext: () => void;
  onPrev: () => void;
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

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(0,181,51,0.10), transparent 70%)`;

  useEffect(() => {
    const t = setTimeout(() => setShownPct(progressPct), 200);
    return () => clearTimeout(t);
  }, [progressPct]);

  return (
    <div
      onPointerMove={(e) => {
        if (reduce) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - rect.left);
        my.set(e.clientY - rect.top);
      }}
      className="group relative overflow-hidden rounded-[28px]
                 border border-[#00b533]/25 bg-[var(--settings-card)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_20px_60px_-12px_rgba(0,181,51,0.18)]"
    >
      {!reduce && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 z-0 opacity-0
                     transition-opacity duration-300 group-hover:opacity-100"
        />
      )}

      <AnimatePresence>
        {isLocked && <LockedOverlay onUnlock={onUnlock} />}
      </AnimatePresence>

      <div
        className={`relative z-10 transition-[filter] duration-500 ease-out ${
          isLocked ? "pointer-events-none select-none blur-[12px]" : "blur-0"
        }`}
      >
        <div className="border-b border-[var(--settings-border)] px-6 pb-5 pt-6 sm:px-8 sm:pt-8">
          <motion.div
            variants={riseVariants}
            className="mb-7 flex items-center gap-3.5"
          >
            <span
              className="grid size-11 shrink-0 place-items-center rounded-[14px]
                             bg-purple-500/10 text-purple-500 ring-1 ring-purple-500/20
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
            >
              <HelpCircle className="size-5" />
            </span>
            <p className="text-3xl font-bold tracking-[-0.02em] text-[var(--settings-text)] sm:text-4xl">
              Savollar
            </p>
          </motion.div>

          <motion.div variants={riseVariants}>
            <div className="mb-3 flex items-end justify-between gap-4">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold uppercase tracking-wider text-[var(--settings-text-muted)]">
                  Savol
                </span>
                <span className="text-3xl font-extrabold tabular-nums leading-none text-[var(--settings-text)] sm:text-4xl">
                  <NumberFlow value={current} />
                </span>
                <span className="text-lg font-bold text-[var(--settings-text-muted)] sm:text-xl">
                  / {total}
                </span>
              </div>
              <span
                className="text-2xl font-bold tabular-nums text-[#00b533]
                               [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]
                               sm:text-3xl"
              >
                <NumberFlow value={shownPct} suffix="%" />
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-[var(--settings-border)]
                            shadow-[inset_0_1px_2px_rgba(0,0,0,0.25),inset_0_-1px_0_rgba(255,255,255,0.08)]"
            >
              <motion.div
                className="h-full origin-left rounded-full bg-gradient-to-r from-[#00b533] to-emerald-400
                           shadow-[0_0_12px_#00b533,inset_0_1px_0_rgba(255,255,255,0.35)]"
                initial={false}
                animate={{ scaleX: progressPct / 100 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        </div>

        <motion.div
          variants={riseVariants}
          className="flex flex-col px-6 py-6 sm:px-8 sm:py-8"
        >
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
                <motion.span
                  initial={{ scale: 0.6, rotate: -12 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 14,
                    delay: 0.1,
                  }}
                  className="grid size-16 place-items-center rounded-[20px]
                             bg-[#00b533]/10 text-[#00b533] ring-1 ring-[#00b533]/30
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                >
                  <ShieldCheck className="size-8" />
                </motion.span>
                <h3 className="text-2xl font-bold tracking-[-0.02em] text-[var(--settings-text)]">
                  Imtihon yakunlandi
                </h3>
                <p className="max-w-sm text-sm leading-relaxed text-[var(--settings-text-muted)]">
                  Barcha savollarni ko'rib chiqdingiz. Qaytadan boshlash uchun
                  quyidagi tugmani bosing.
                </p>
                <Button
                  variant="primary"
                  onClick={onRestart}
                  className="mt-3 rounded-[16px] px-7 py-3 text-sm font-bold
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]
                             transition-transform hover:scale-105 active:scale-95
                             motion-reduce:transform-none"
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
                <div className="mb-5">
                  <h3 className="text-3xl font-bold tracking-[-0.02em] text-[var(--settings-text)] sm:text-4xl">
                    {question.heading}
                  </h3>
                  {question.subtitle && (
                    <p className="mt-2 text-sm font-medium text-[var(--settings-text-muted)]">
                      {question.subtitle}
                    </p>
                  )}
                </div>

                <QuestionText body={question.body} />

                <div
                  className="flex flex-col items-stretch justify-between gap-3
                                border-t border-[var(--settings-border)] pt-6
                                sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      onClick={onPrev}
                      disabled={currentIndex === 0}
                      className="gap-1.5 rounded-[14px] px-4 py-2.5 text-sm font-bold
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]
                                 transition-transform active:scale-95 disabled:opacity-40
                                 motion-reduce:transform-none"
                    >
                      <ChevronLeft className="size-4" /> Orqaga
                    </Button>
                    <Button
                      variant="primary"
                      disabled={isLast}
                      onClick={onNext}
                      className="gap-2 rounded-[14px] px-6 py-2.5 text-sm font-bold
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]
                                 transition-transform hover:scale-105 active:scale-95
                                 motion-reduce:transform-none"
                    >
                      Keyingi savol <ChevronRight className="size-4" />
                    </Button>
                  </div>
                  <motion.button
                    disabled={!isLast}
                    onClick={onFinish}
                    whileHover={isLast ? { scale: 1.03, y: -1 } : undefined}
                    whileTap={isLast ? { scale: 0.97 } : undefined}
                    transition={SPRING_UI}
                    className="rounded-[14px] bg-red-600 px-4 py-2.5 text-sm font-bold text-white
                               shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]
                               transition-transform hover:bg-red-700 active:scale-95
                               disabled:opacity-40 motion-reduce:transform-none"
                  >
                    Tugatish
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

export default function MockPage() {
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(true);
  const [activeExam, setActiveExam] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleStart = (examId: number) => {
    setActiveExam(examId);
    setIsLocked(false);
    setCurrentIndex(0);
    setIsFinished(false);
    setConfirmOpen(false);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= MOCK_QUESTIONS.length) return;
    setCurrentIndex((i) => i + 1);
  };

  const handlePrev = () => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  };

  const handleFinish = () => setConfirmOpen(true);

  const confirmFinish = () => {
    setConfirmOpen(false);
    setCurrentIndex(0);
    setIsFinished(true);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsFinished(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen overflow-x-hidden bg-[var(--settings-bg)] p-4
                      text-[var(--settings-text)] transition-colors duration-300
                      sm:p-8 lg:p-10"
      >
        <div className="mx-auto max-w-7xl">
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8 sm:mb-12"
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 items-center justify-center rounded-[14px]
                           bg-[#00b533]/10 text-[#00b533]
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <FileQuestion className="size-5" />
              </span>
              <h1 className="break-words bg-gradient-to-r from-[var(--settings-text)] via-[var(--settings-text)] to-[#00b533] bg-clip-text text-4xl font-bold tracking-[-0.02em] text-transparent sm:text-5xl lg:text-6xl">
                Mock imtihoni
              </h1>
            </div>

            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--settings-text-muted)]">
              Ustoz tomonidan tuzilgan sinov imtihonlari va savollar ro'yxati.
            </p>

            <div className="mt-10 border-t border-white/15 pt-6 sm:mt-14"></div>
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
                variants={pageVariants}
                className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-5 lg:gap-8"
              >
                <motion.section
                  variants={mainVariants}
                  className="order-1 min-w-0 lg:order-2 lg:col-span-3"
                >
                  <QuestionCard
                    reduce={reduce}
                    currentIndex={currentIndex}
                    total={MOCK_QUESTIONS.length}
                    onNext={handleNext}
                    onPrev={handlePrev}
                    onFinish={handleFinish}
                    isLocked={isLocked}
                    onUnlock={() => setIsLocked(false)}
                    isFinished={isFinished}
                    onRestart={handleRestart}
                  />
                </motion.section>

                <aside className="order-2 min-w-0 lg:order-1 lg:col-span-2 lg:border-r lg:border-white/15 lg:pr-8">
                  <motion.div
                    variants={listVariants}
                    className="flex flex-col gap-2.5"
                  >
                    {MOCK_EXAMS.map((exam, index) => (
                      <ExamRow
                        key={exam.id}
                        exam={exam}
                        index={index}
                        isActive={activeExam === exam.id}
                        onStart={() => handleStart(exam.id)}
                      />
                    ))}
                  </motion.div>
                </aside>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 border-t border-white/15 pt-6 sm:mt-14"></div>
          <p className="text-center text-sm leading-relaxed text-[var(--settings-text-muted)]">
            Ustoz tomonidan tuzilgan sinov imtihonlari va savollar ro'yxati.
          </p>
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
