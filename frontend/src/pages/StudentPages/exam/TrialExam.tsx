import { useState, useEffect, type PointerEvent } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  useScroll,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import { ChevronDown, CheckCircle2, BarChart3, FileText } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../../shared/ui/Button/Button";

// ─── Namuna ma'lumotlar ───
const USER_INFO = {
  course: "Frontend N32",
  progress: 42,
  totalProgress: 140,
};

const STATS = {
  junior: { learned: 28, total: 45 },
  middle: { learned: 12, total: 65 },
  senior: { learned: 2, total: 30 },
};
type Question = {
  id: number;
  title: string;
  level: string;
  stat?: string;
  shortAnswer: string;
  codeExample: string | null;
  tip: string;
  isLearned: boolean;
  tier: "junior" | "middle" | "senior";
};
const QUESTIONS: Question[] = [
  {
    id: 1,
    title:
      "1. React-da Virtual DOM nima, u qanday ishlaydi va haqiqiy DOM-dan farqi nimada?",
    level: "Middle · React",
    tier: "middle",
    shortAnswer:
      "Virtual DOM — haqiqiy DOM-ning xotiradagi (in-memory) yengil JavaScript nusxasi (copy). React har safar state o'zgarganda Virtual DOM-ni yangilaydi va eski Virtual DOM bilan solishtiradi (Diffing algoritmi).",
    codeExample:
      "// Render qilinishi va diffing:\nconst element = <h1>Salom, Virtual DOM!</h1>;\nReactDOM.createRoot(root).render(element);",
    tip: "Reconciliation, batching va key propping ahamiyatini alohida to'kidlang. Bu suhbatda ko'p so'raladi.",
    isLearned: false,
  },
  {
    id: 2,
    title:
      "2. Closure (Yopiq muhit) nima va JavaScript-da qachon qo'llaniladi?",
    level: "Junior / Middle · JavaScript Core",
    tier: "junior",
    shortAnswer:
      "Closure — funksiya o'zining tashqi muhitidagi o'zgaruvchilarga murojaat qila olishidir. U funksiya yaratilgan paytda hosil bo'ladi va funksiya tugagandan keyin ham saqlanib qoladi.",
    codeExample:
      "function makeCounter() {\n  let count = 0;\n  return function() {\n    return ++count;\n  };\n}",
    tip: "Private o'zgaruvchilarni yaratish, event handlerlar va currying kabi holatlarda qo'llanilishini misol keltiring.",
    isLearned: true,
  },
  {
    id: 3,
    title:
      "3. React Server Components (RSC) va Client Components o'rtasidagi farqlar?",
    level: "Middle / Senior · React",
    tier: "middle",
    shortAnswer:
      "RSC serverda render qilinadi va brauzerga faqat HTML yuboriladi (JS yuklanmaydi). Client Components esa brauzerda ishlaydi va interaktivlikni ta'minlaydi.",
    codeExample: null,
    tip: "Next.js App Router, bundle hajmi va initial load vaqtini tejash nuqtai nazaridan tushuntiring.",
    isLearned: false,
  },
  {
    id: 4,
    title:
      "4. React Server Components (RSC) va Client Components o'rtasidagi farqlar?",
    level: "Middle / Senior · React",
    tier: "senior",
    shortAnswer:
      "RSC serverda render qilinadi va brauzerga faqat HTML yuboriladi (JS yuklanmaydi). Client Components esa brauzerda ishlaydi va interaktivlikni ta'minlaydi.",
    codeExample: null,
    tip: "Next.js App Router, bundle hajmi va initial load vaqtini tejash nuqtai nazaridan tushuntiring.",
    isLearned: false,
  },
  {
    id: 5,
    title:
      "5. React Server Components (RSC) va Client Components o'rtasidagi farqlar?",
    level: "Middle / Senior · React",
    tier: "senior",
    shortAnswer:
      "RSC serverda render qilinadi va brauzerga faqat HTML yuboriladi (JS yuklanmaydi). Client Components esa brauzerda ishlaydi va interaktivlikni ta'minlaydi.",
    codeExample: null,
    tip: "Next.js App Router, bundle hajmi va initial load vaqtini tejash nuqtai nazaridan tushuntiring.",
    isLearned: false,
  },
  {
    id: 6,
    title:
      "6. React Server Components (RSC) va Client Components o'rtasidagi farqlar?",
    level: "Middle / Senior · React",
    tier: "junior",
    shortAnswer:
      "RSC serverda render qilinadi va brauzerga faqat HTML yuboriladi (JS yuklanmaydi). Client Components esa brauzerda ishlaydi va interaktivlikni ta'minlaydi.",
    codeExample: null,
    tip: "Next.js App Router, bundle hajmi va initial load vaqtini tejash nuqtai nazaridan tushuntiring.",
    isLearned: false,
  },
  {
    id: 7,
    title:
      "7. React Server Components (RSC) va Client Components o'rtasidagi farqlar?",
    level: "Middle / Senior · React",
    tier: "middle",
    shortAnswer:
      "RSC serverda render qilinadi va brauzerga faqat HTML yuboriladi (JS yuklanmaydi). Client Components esa brauzerda ishlaydi va interaktivlikni ta'minlaydi.",
    codeExample: null,
    tip: "Next.js App Router, bundle hajmi va initial load vaqtini tejash nuqtai nazaridan tushuntiring.",
    isLearned: false,
  },
  {
    id: 8,
    title:
      "8. React Server Components (RSC) va Client Components o'rtasidagi farqlar?",
    level: "Middle / Senior · React",
    tier: "junior",
    shortAnswer:
      "RSC serverda render qilinadi va brauzerga faqat HTML yuboriladi (JS yuklanmaydi). Client Components esa brauzerda ishlaydi va interaktivlikni ta'minlaydi.",
    codeExample: null,
    tip: "Next.js App Router, bundle hajmi va initial load vaqtini tejash nuqtai nazaridan tushuntiring.",
    isLearned: false,
  },
  // ─── Qo'shimcha Junior savollar (7/8) ───
  {
    id: 9,
    title: "9. `var`, `let` va `const` o'rtasidagi farq nima?",
    level: "Junior · JavaScript Core",
    tier: "junior",
    shortAnswer:
      "`var` — function scope, hoisting bilan, qayta e'lon qilish mumkin. `let` va `const` — block scope, hoisting bor lekin TDZ (Temporal Dead Zone) tufayli ishlatishdan oldin murojaat xato beradi. `const` qayta tayinlanmaydi, lekin obyekt/array ichidagi qiymatlar o'zgarishi mumkin.",
    codeExample:
      "var a = 1; // function scope\nlet b = 2; // block scope\nconst c = 3; // block scope, re-assign yo'q",
    tip: "TDZ va hoisting farqini alohida ta'kidlang.",
    isLearned: false,
  },
  {
    id: 10,
    title: "10. `==` va `===` operatorlari farqi nimada?",
    level: "Junior · JavaScript Core",
    tier: "junior",
    shortAnswer:
      "`==` — loose equality, turini o'zgartirib (type coercion) solishtiradi. `===` — strict equality, turi va qiymati bir xil bo'lishi shart. Har doim `===` ishlatish tavsiya etiladi.",
    codeExample: "1 == '1' // true\n1 === '1' // false",
    tip: "`null == undefined` true ekanligini misol qilib keltiring.",
    isLearned: false,
  },
  {
    id: 11,
    title: "11. Array metodlari: `map`, `filter`, `forEach` farqi?",
    level: "Junior · JavaScript Core",
    tier: "junior",
    shortAnswer:
      "`map` — har bir elementni o'zgartirib yangi array qaytaradi. `filter` — shartga mos elementlardan yangi array qaytaradi. `forEach` — shunchaki iteratsiya qiladi, qiymat qaytarmaydi (undefined).",
    codeExample:
      "[1,2,3].map(x => x*2); // [2,4,6]\n[1,2,3].filter(x => x>1); // [2,3]\n[1,2,3].forEach(x => console.log(x));",
    tip: "`map` va `forEach` farqini ko'rsating — `map` return qiladi.",
    isLearned: false,
  },
  {
    id: 12,
    title: "12. React-da `useState` hook qanday ishlaydi?",
    level: "Junior · React",
    tier: "junior",
    shortAnswer:
      "`useState` funksional komponentga state qo'shadi. U massiv qaytaradi: `[value, setValue]`. `setValue` chaqirilganda komponent qayta render bo'ladi. Initial qiymat faqat birinchi renderda hisoblanadi.",
    codeExample:
      "const [count, setCount] = useState(0);\nsetCount(count + 1);\n// yoki funksional:\nsetCount(prev => prev + 1);",
    tip: "Funksional update (`prev => prev + 1`) qachon kerakligini tushuntiring.",
    isLearned: false,
  },
  {
    id: 13,
    title: "13. JSX nima va u qanday kompilyatsiya qilinadi?",
    level: "Junior · React",
    tier: "junior",
    shortAnswer:
      "JSX — JavaScript ichida HTML-ga o'xshash sintaksis. Babel yoki TypeScript kompilyatori uni `React.createElement` (yoki yangi JSX transform) chaqiruvlariga aylantiradi.",
    codeExample:
      "const el = <h1>Salom</h1>;\n// kompilyatsiya:\nconst el = React.createElement('h1', null, 'Salom');",
    tip: "JSX ichida `{}` bilan JS ifodalari ishlatilishini ko'rsating.",
    isLearned: false,
  },
  {
    id: 14,
    title: "14. Event bubbling va capturing nima?",
    level: "Junior · JavaScript Core",
    tier: "junior",
    shortAnswer:
      "Event capturing — event eng tashqi elementdan ichkariga qarab tarqaladi. Event bubbling — ichki elementdan tashqariga qarab tarqaladi. `addEventListener` da uchinchi argument (`true`) capturing uchun.",
    codeExample:
      "element.addEventListener('click', handler, true); // capturing\n// stopPropagation() bilan to'xtatish mumkin",
    tip: "`stopPropagation` va `preventDefault` farqini ayting.",
    isLearned: false,
  },
  {
    id: 15,
    title: "15. Promise nima va `async/await` qanday ishlaydi?",
    level: "Junior · JavaScript Core",
    tier: "junior",
    shortAnswer:
      "Promise — asinxron operatsiya natijasini ifodalovchi obyekt (pending, fulfilled, rejected). `async/await` — Promise ustida ishlashning sintaktik qulayligi; `await` Promise tugashini kutadi va kodni sinxron ko'rinishda yozish imkonini beradi.",
    codeExample:
      "async function fetchData() {\n  const res = await fetch('/api');\n  return res.json();\n}",
    tip: "`try/catch` bilan xatolarni ushlashni ko'rsating.",
    isLearned: false,
  },
];

const LEVELS = [
  { label: "Junior", key: "junior" as const, data: STATS.junior },
  { label: "Middle", key: "middle" as const, data: STATS.middle },
  { label: "Senior", key: "senior" as const, data: STATS.senior },
];

const PERCENT = Math.round(
  (USER_INFO.progress / USER_INFO.totalProgress) * 100,
);

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const enter = (order: number) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { ...SPRING, delay: order * 0.08 },
});

// 0 dan qiymatgacha sanaydi
function Count({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setShown(value), 300);
    return () => clearTimeout(timer);
  }, [value]);

  return <NumberFlow value={shown} suffix={suffix} />;
}

// Faqat transform animatsiya qilinadi
function Bar({ percent, className }: { percent: number; className: string }) {
  return (
    <motion.div
      className={`h-full w-full rounded-full ${className}`}
      initial={{ x: "-100%" }}
      animate={{ x: `${percent - 100}%` }}
      transition={{ type: "spring", stiffness: 60, damping: 20, delay: 0.3 }}
    />
  );
}

const trackPointer = (e: PointerEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

const celebrate = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  confetti({
    particleCount: 60,
    spread: 60,
    startVelocity: 28,
    colors: ["#00b533", "#ffffff"],
    origin: {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    },
    disableForReducedMotion: true,
  });
};

const TrialExamSkeleton = () => {
  const colors = {
    borderRadius: 16,
    baseColor: "var(--settings-border)",
    highlightColor: "var(--settings-card)",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <Skeleton height={100} {...colors} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={80} {...colors} />
        ))}
      </div>
      <div className="space-y-4">
        <Skeleton height={200} {...colors} />
        <Skeleton height={120} {...colors} />
      </div>
    </div>
  );
};

export default function TrialExam() {
  const [isLoading, setIsLoading] = useState(true);
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(1);
  const [activeLevel, setActiveLevel] = useState<
    "junior" | "middle" | "senior"
  >("junior");
  const [learnedQuestions, setLearnedQuestions] = useState<
    Record<number, boolean>
  >({
    2: true,
  });
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const toggleLearn = (id: number) => {
    setLearnedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredQuestions = QUESTIONS.filter((q) => q.tier === activeLevel);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
        {/* Scroll ko'rsatkichi */}
        <motion.div />

        <div className="max-w-7xl mx-auto">
          <motion.header {...enter(0)} className="mb-6">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <FileText className="size-5" />
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                Sinov suhbati
              </h1>
            </div>

            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[var(--settings-text-muted)]">
              O'qiyotgan yo'nalishingiz bo'yicha intervyu savollari va tayyor
              namunaviy javoblar
            </p>
          </motion.header>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="skeleton" exit={{ opacity: 0 }}>
                <TrialExamSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Yo'nalish tanlash — круглые карточки */}
                <motion.section
                  {...enter(1)}
                  className="border-y border-[var(--settings-border)] p-5 sm:p-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {LEVELS.map(({ label, key, data }) => {
                      const isActive = activeLevel === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setActiveLevel(key);
                            setExpandedQuestion(null);
                          }}
                          className={`rounded-[40px] sm:rounded-[60px] border p-4 sm:p-5 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                            isActive
                              ? "border-[#00b533] bg-[#00b533]/10"
                              : "border-[var(--settings-border)] hover:border-[#00b533]/40"
                          }`}
                        >
                          <span
                            className={`text-base sm:text-lg font-semibold break-words ${
                              isActive ? "text-[#00b533]" : ""
                            }`}
                          >
                            {label}
                          </span>
                          <span className="text-xs text-[var(--settings-text-muted)] mt-1 tabular-nums">
                            {data.learned}/{data.total}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  {/* Asosiy element: savollar */}
                  <div className="min-w-0 lg:col-span-2 space-y-4">
                    {filteredQuestions.length === 0 ? (
                      <motion.div
                        {...enter(2)}
                        className="rounded-2xl border border-[var(--settings-border)] p-8 text-center text-sm text-[var(--settings-text-muted)]"
                      >
                        Bu daraja uchun savollar topilmadi
                      </motion.div>
                    ) : (
                      filteredQuestions.map((q, index) => {
                        const isOpen = expandedQuestion === q.id;
                        const isLearned = learnedQuestions[q.id];

                        return (
                          <motion.div
                            key={q.id}
                            {...enter(index + 2)}
                            className="relative"
                          >
                            {isOpen && (
                              <motion.span
                                layoutId="active-question"
                                transition={SPRING}
                                className="absolute -left-2 top-4 bottom-4 w-1 rounded-full bg-[#00b533]"
                              />
                            )}
                            <div
                              onPointerMove={trackPointer}
                              className={`group relative overflow-hidden rounded-2xl border transition-colors duration-300 ${
                                isOpen
                                  ? "bg-[var(--settings-card)] border-[#00b533]/50 shadow-lg"
                                  : "border-[var(--settings-border)] hover:border-[#00b533]/30"
                              }`}
                            >
                              <div
                                aria-hidden
                                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-10 bg-[radial-gradient(280px_circle_at_var(--x)_var(--y),#00b533,transparent)]"
                              />
                              <motion.button
                                type="button"
                                aria-expanded={isOpen}
                                whileTap={{ scale: 0.99 }}
                                onClick={() =>
                                  setExpandedQuestion(isOpen ? null : q.id)
                                }
                                className="relative w-full flex items-start justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                                    <span className="text-[11px] font-semibold text-[var(--settings-text-muted)]">
                                      {q.level}
                                    </span>
                                    {q.stat && (
                                      <span className="text-[11px] font-bold text-orange-500 tabular-nums">
                                        {q.stat}
                                      </span>
                                    )}
                                    {isLearned && (
                                      <CheckCircle2 className="size-3.5 text-[#00b533]" />
                                    )}
                                  </div>
                                  <h3
                                    className={`font-bold leading-snug break-words ${
                                      isOpen
                                        ? "text-lg sm:text-xl text-[#00b533]"
                                        : "text-sm sm:text-base"
                                    }`}
                                  >
                                    {q.title}
                                  </h3>
                                </div>
                                <motion.span
                                  animate={{ rotate: isOpen ? 180 : 0 }}
                                  transition={SPRING}
                                  className="shrink-0 mt-1"
                                >
                                  <ChevronDown
                                    className={`size-5 ${isOpen ? "text-[#00b533]" : "text-[var(--settings-text-muted)]"}`}
                                  />
                                </motion.span>
                              </motion.button>

                              <AnimatePresence initial={false}>
                                {isOpen && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{
                                      duration: reduceMotion ? 0 : 0.3,
                                    }}
                                    className="relative overflow-hidden"
                                  >
                                    <div className="space-y-5 border-t border-[var(--settings-border)] p-4 sm:p-5">
                                      <div>
                                        <h4 className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5">
                                          Namunaviy javob (Suhbat uchun):
                                        </h4>
                                        <p className="max-w-prose text-sm sm:text-base leading-relaxed break-words">
                                          {q.shortAnswer}
                                        </p>
                                      </div>

                                      {q.codeExample && (
                                        <div className="bg-[#1e1e1e] rounded-xl p-4 overflow-x-auto border border-white/10">
                                          <pre className="text-xs text-green-400 font-mono leading-relaxed">
                                            {q.codeExample}
                                          </pre>
                                        </div>
                                      )}

                                      <div className="flex flex-wrap items-center justify-between gap-3">
                                        <motion.div
                                          whileHover={{ scale: 1.03 }}
                                          whileTap={{ scale: 0.95 }}
                                          onClick={(e) => {
                                            if (!isLearned)
                                              celebrate(e.currentTarget);
                                          }}
                                        >
                                          <Button
                                            onClick={() => toggleLearn(q.id)}
                                            className={`gap-2 px-4 py-2 text-xs rounded-lg ${
                                              isLearned
                                                ? "bg-[#00b533] text-white"
                                                : "bg-[#00b533]/10 text-[#00b533] hover:bg-[#00b533]/20"
                                            }`}
                                          >
                                            <CheckCircle2 className="size-4" />{" "}
                                            {isLearned
                                              ? "O'zlashtirildi ✓"
                                              : "O'zlashtirildi"}
                                          </Button>
                                        </motion.div>
                                        <div className="flex items-center gap-3"></div>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>

                  {/* Statistika: ikkinchi darajali — sticky scroll */}
                  <motion.aside
                    {...enter(3)}
                    className="min-w-0 lg:sticky lg:top-6 lg:self-start rounded-3xl p-5 sm:p-6 border border-[var(--settings-border)]"
                  >
                    <h3 className="text-base font-bold mb-4 flex items-center gap-2">
                      <BarChart3 className="size-5 text-blue-500" /> Suhbat
                      statistikasi
                    </h3>

                    <div className="flex items-end justify-between gap-3 mb-2 tabular-nums">
                      <span className="text-[#00b533] text-sm font-medium">
                        <span className="text-4xl font-extrabold">
                          <Count value={PERCENT} suffix="%" />
                        </span>{" "}
                        tugatildi
                      </span>
                      <span className="text-sm text-[var(--settings-text-muted)]">
                        {USER_INFO.progress} / {USER_INFO.totalProgress}
                      </span>
                    </div>
                    <div className="h-2 bg-[var(--settings-card)] rounded-full overflow-hidden mb-6">
                      <Bar percent={PERCENT} className="bg-[#00b533]" />
                    </div>

                    <div className="space-y-3">
                      {LEVELS.map(({ label, data }) => (
                        <div
                          key={label}
                          className="grid grid-cols-[4rem_1fr_3.5rem] items-center gap-3 text-sm tabular-nums"
                        >
                          <span className="text-[var(--settings-text-muted)] font-medium">
                            {label}
                          </span>
                          <div className="h-1.5 bg-[var(--settings-card)] rounded-full overflow-hidden">
                            <Bar
                              percent={(data.learned / data.total) * 100}
                              className="bg-[var(--settings-text)] opacity-70"
                            />
                          </div>
                          <span className="text-right font-semibold">
                            <Count value={data.learned} />/{data.total}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.aside>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
