import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Bookmark,
  Share2,
  Zap,
  BarChart3,
  Filter,
  Sparkles,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── Namuna ma'lumotlar ───
const USER_INFO = {
  role: "Frontend Developer (React / JavaScript)",
  level: "Junior → Middle",
  course: "Frontend N32",
  progress: 42,
  totalProgress: 140,
};

const STATS = {
  junior: { learned: 28, total: 45 },
  middle: { learned: 12, total: 65 },
  senior: { learned: 2, total: 30 },
};

const QUESTIONS = [
  {
    id: 1,
    title:
      "1. React-da Virtual DOM nima, u qanday ishlaydi va haqiqiy DOM-dan farqi nimada?",
    level: "Middle · React",
    stat: "Suhbatlarda uchrashi: 88% 🔥",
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
    stat: "Suhbatlarda uchrashi: 85% 🔥",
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
    stat: "Suhbatlarda uchrashi: 74%",
    shortAnswer:
      "RSC serverda render qilinadi va brauzerga faqat HTML yuboriladi (JS yuklanmaydi). Client Components esa brauzerda ishlaydi va interaktivlikni ta'minlaydi.",
    codeExample: null,
    tip: "Next.js App Router, bundle hajmi va initial load vaqtini tejash nuqtai nazaridan tushuntiring.",
    isLearned: false,
  },
];

const TrialExamSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div className="lg:col-span-2 space-y-4">
      <Skeleton
        height={100}
        borderRadius={16}
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
      {[1, 2, 3].map((i) => (
        <Skeleton
          key={i}
          height={80}
          borderRadius={16}
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
      ))}
    </div>
    <div className="space-y-4">
      <Skeleton
        height={200}
        borderRadius={16}
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
      <Skeleton
        height={120}
        borderRadius={16}
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
    </div>
  </div>
);

export default function TrialExam() {
  const [isLoading, setIsLoading] = useState(true);
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(1);
  const [learnedQuestions, setLearnedQuestions] = useState<
    Record<number, boolean>
  >({
    2: true, // Namuna uchun 2-savol o'rganilgan
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const toggleLearn = (id: number) => {
    setLearnedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Sarlavha */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Sinov suhbati
          </h1>
          <p className="text-sm text-[var(--settings-text-muted)] mt-1">
            O'qiyotgan yo'nalishingiz bo'yicha intervyu savollari va tayyor
            namunaviy javoblar
          </p>
        </div>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <TrialExamSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="space-y-6"
            >
              {/* ─── 1. YUQORI KARTA (INFO VA AI TUGMA) ─── */}
              <div className="bg-[var(--settings-card)] rounded-3xl p-5 sm:p-6 border border-[var(--settings-border)] shadow-sm flex flex-col md:flex-row justify-between gap-6">
                <div>
                  <p className="text-sm font-medium text-[var(--settings-text-muted)] mb-1">
                    Sizning yo'nalishingiz:
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold mb-2">
                    {USER_INFO.role}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm font-medium text-[var(--settings-text-muted)]">
                    <span className="px-2 py-1 rounded bg-[var(--settings-bg)]">
                      {USER_INFO.level}
                    </span>
                    <span>O'quv kursi: {USER_INFO.course}</span>
                    <span>
                      Progress: {USER_INFO.progress} / {USER_INFO.totalProgress}{" "}
                      savol o'rganildi (30%)
                    </span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                  <Button className="w-full sm:w-auto bg-[#00b533] hover:bg-[#00992b] gap-2">
                    <Zap className="size-4" /> AI bilan sinov suhbati boshlash
                  </Button>
                  <Button variant="secondary" className="w-full sm:w-auto">
                    Mavzuni o'zgartirish
                  </Button>
                </div>
              </div>

              {/* ─── 2. FILTER VA QIDIRUV ─── */}
              <div className="flex flex-col xl:flex-row items-center justify-between gap-4">
                <div className="relative w-full xl:w-96 group">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400 group-focus-within:text-[#00b533] transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Savollarni qidirish..."
                    className="w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] py-2.5 pl-10 pr-4 text-sm text-[var(--settings-text)] focus:border-[#00b533] outline-none transition-colors"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
                  {[
                    "Daraja: Barchasi",
                    "Mavzu: Barchasi",
                    "Holat: O'rganilmagan",
                  ].map((filter, idx) => (
                    <button
                      key={idx}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--settings-card)] border border-[var(--settings-border)] text-xs font-semibold hover:bg-[var(--settings-bg)] transition-colors"
                    >
                      {filter}{" "}
                      <ChevronDown className="size-3.5 text-[var(--settings-text-muted)]" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Kategoriya tablari (scroll) */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-[var(--settings-border)]">
                {[
                  "Barchasi (140)",
                  "JavaScript Core (45)",
                  "React & State Management (38)",
                  "Web Performance & API (22)",
                  "HTML & CSS (20)",
                  "Algoritmlar (15)",
                ].map((tab, idx) => (
                  <button
                    key={idx}
                    className={`pb-3 px-1 text-sm font-semibold whitespace-nowrap transition-colors ${idx === 0 ? "text-[#00b533] border-b-2 border-[#00b533]" : "text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* ─── 3. ASOSIY KONTENT (CHAP VA O'NG) ─── */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* CHAP USTUN: SAVOLLAR */}
                <div className="lg:col-span-2 space-y-4">
                  {QUESTIONS.map((q) => {
                    const isOpen = expandedQuestion === q.id;
                    const isLearned = learnedQuestions[q.id];

                    return (
                      <motion.div
                        key={q.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-[var(--settings-card)] rounded-2xl border transition-colors duration-300 overflow-hidden ${
                          isOpen
                            ? "border-[#00b533]/50 shadow-lg"
                            : "border-[var(--settings-border)] hover:border-[#00b533]/30"
                        }`}
                      >
                        {/* Savol sarlavhasi (Bosiladigan) */}
                        <button
                          onClick={() =>
                            setExpandedQuestion(isOpen ? null : q.id)
                          }
                          className="w-full flex items-start justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--settings-text-muted)] bg-[var(--settings-bg)] px-2 py-1 rounded-md">
                                {q.level}
                              </span>
                              <span className="text-[11px] font-bold text-orange-500">
                                {q.stat}
                              </span>
                            </div>
                            <h3
                              className={`text-sm sm:text-base font-bold leading-snug transition-colors ${isOpen ? "text-[#00b533]" : "text-[var(--settings-text)]"}`}
                            >
                              {q.title}
                            </h3>
                          </div>
                          <div className="shrink-0 mt-1">
                            {isOpen ? (
                              <ChevronUp className="size-5 text-[#00b533]" />
                            ) : (
                              <ChevronDown className="size-5 text-[var(--settings-text-muted)]" />
                            )}
                          </div>
                        </button>

                        {/* Savol javobi (Ochiladigan qism) */}
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 sm:p-5 pt-0 border-t border-[var(--settings-border)]">
                                <div className="mt-4 space-y-4">
                                  {/* Qisqa javob */}
                                  <div>
                                    <h4 className="text-xs font-bold text-[var(--settings-text-muted)] mb-1.5 uppercase">
                                      Namunaviy javob (Suhbat uchun):
                                    </h4>
                                    <p className="text-sm leading-relaxed text-[var(--settings-text)]">
                                      {q.shortAnswer}
                                    </p>
                                  </div>

                                  {/* Kod misoli */}
                                  {q.codeExample && (
                                    <div className="bg-[#1e1e1e] rounded-xl p-4 overflow-x-auto border border-white/10">
                                      <pre className="text-xs text-green-400 font-mono leading-relaxed">
                                        {q.codeExample}
                                      </pre>
                                    </div>
                                  )}

                                  {/* Pro Tip */}
                                  <div className="bg-[var(--settings-bg)] rounded-xl p-3 border border-[var(--settings-border)]">
                                    <h4 className="text-xs font-bold text-[var(--settings-text)] mb-1 flex items-center gap-1.5">
                                      <Sparkles className="size-3.5 text-yellow-500" />{" "}
                                      Suhbat uchun tavsiya (Pro Tip):
                                    </h4>
                                    <p className="text-xs text-[var(--settings-text-muted)] leading-relaxed">
                                      {q.tip}
                                    </p>
                                  </div>

                                  {/* Pastki tugmalar */}
                                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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
                                    <div className="flex items-center gap-3">
                                      <button className="text-xs font-semibold text-[var(--settings-text-muted)] hover:text-[var(--settings-text)] flex items-center gap-1.5 transition-colors">
                                        <Share2 className="size-3.5" />{" "}
                                        Do'stlarga ulash
                                      </button>
                                      <button className="text-[var(--settings-text-muted)] hover:text-[#00b533] transition-colors">
                                        <Bookmark className="size-4" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>

                {/* O'NG USTUN: STATISTIKA VA AI */}
                <div className="space-y-6">
                  {/* Suhbat statistikasi */}
                  <div className="bg-[var(--settings-card)] rounded-3xl p-5 sm:p-6 border border-[var(--settings-border)] shadow-sm">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <BarChart3 className="size-5 text-blue-500" /> Suhbat
                      statistikasi
                    </h3>

                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className="text-[#00b533]">30% tugatildi</span>
                      <span className="text-[var(--settings-text-muted)]">
                        {USER_INFO.progress} / {USER_INFO.totalProgress}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[var(--settings-bg)] rounded-full overflow-hidden mb-6">
                      <motion.div
                        className="h-full bg-[#00b533] rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: "30%" }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                      />
                    </div>

                    <div className="space-y-3">
                      {[
                        { label: "Junior", data: STATS.junior },
                        { label: "Middle", data: STATS.middle },
                        { label: "Senior", data: STATS.senior },
                      ].map((level) => (
                        <div
                          key={level.label}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-[var(--settings-text-muted)] font-medium">
                            {level.label}
                          </span>
                          <div className="flex-1 mx-4 h-1.5 bg-[var(--settings-bg)] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[var(--settings-text)] opacity-70 rounded-full"
                              style={{
                                width: `${(level.data.learned / level.data.total) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="font-semibold">
                            {level.data.learned}/{level.data.total}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Simulyator */}
                  <div className="bg-gradient-to-br from-[#1a2235] to-[#0f172a] dark:from-[#00b533]/10 dark:to-[#00b533]/5 rounded-3xl p-5 sm:p-6 border border-[var(--settings-border)] shadow-sm text-white">
                    <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                      <Zap className="size-5 text-yellow-500" /> Tezkor AI
                      Simulyator
                    </h3>
                    <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                      AI bilan real vaqtda audio/matnli sinov suhbatidan o'ting
                      va xatolaringizni tahlil qiling.
                    </p>
                    <Button className="w-full bg-[#00b533] hover:bg-[#00992b] text-white font-bold py-3 gap-2">
                      <Sparkles className="size-4" /> AI Suhbatni boshlash
                    </Button>
                  </div>

                  {/* Eng ko'p tushadigan mavzular */}
                  <div className="bg-[var(--settings-card)] rounded-3xl p-5 sm:p-6 border border-[var(--settings-border)] shadow-sm">
                    <h3 className="text-sm font-bold text-[var(--settings-text)] mb-4">
                      Eng ko'p tushadigan mavzular
                    </h3>
                    <div className="space-y-3">
                      {[
                        {
                          id: 1,
                          name: "JavaScript Scope & Closures",
                          percent: "92%",
                        },
                        {
                          id: 2,
                          name: "React Lifecycle & Hooks",
                          percent: "88%",
                        },
                        {
                          id: 3,
                          name: "State Management: Redux/Zustand",
                          percent: "76%",
                        },
                      ].map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-[var(--settings-text-muted)] truncate pr-2">
                            <span className="opacity-50 mr-1">#{item.id}</span>{" "}
                            {item.name}
                          </span>
                          <span className="font-bold text-red-500 shrink-0">
                            {item.percent}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
