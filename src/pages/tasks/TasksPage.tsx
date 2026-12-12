import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Clock,
  Paperclip,
  ExternalLink,
  CheckCircle2,
  Code2,
  ArrowUpRight,
  ClipboardList,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button"; // Yo'lni tekshiring

// ─── Namuna ma'lumotlar ───
const HOMEWORKS = [
  {
    id: 1,
    title: "1. REST API auth endpointlar yaratish",
    description:
      "JWT authentication va foydalanuvchi rollari (Admin, Student, Teacher)",
    deadline: "15-dekabr, 23:59",
    status: "pending", // pending | checked
    file: { name: "vazifa_talablari.pdf", size: "1.4 MB" },
    score: null,
  },
  {
    id: 2,
    title: "2. PostgreSQL indeks qo'shish va tekshirish",
    description:
      "EXPLAIN ANALYZE yordamida so'rovlarni tahlil qilish va indekslarni sozlash",
    deadline: "15-dekabr, 23:59",
    status: "checked",
    file: null,
    score: "95/100 ball",
  },
  {
    id: 3,
    title: "3. Docker compose bilan loyihani ishga tushirish",
    description:
      "Django, PostgreSQL va Redis containerlarini bitta tarmoqda ulash",
    deadline: "18-dekabr",
    status: "pending",
    file: null,
    score: null,
  },
];

const EXTERNAL_TASKS = [
  {
    id: 1,
    title: "Two Sum & Hash Map optimizatsiyasi",
    platform: "LeetCode",
    difficulty: "Medium",
    link: "leetcode.com/problems/two-sum/",
    action: "LeetCode-da ochish",
  },
  {
    id: 2,
    title: "Massivlar va ikkilik qidiruv (Binary Search)",
    platform: "KEP.uz",
    difficulty: "Algoritmlar",
    link: "kep.uz/practice/problems/142",
    action: "KEP.uz-da ochish",
  },
  {
    id: 3,
    title: "Reverse Linked List",
    platform: "LeetCode",
    difficulty: "Easy",
    link: "leetcode.com/problems/reverse-linked-list/",
    action: "LeetCode-da ochish",
  },
  {
    id: 4,
    title: "Eng katta umumiy bo'luvchi (GCD)",
    platform: "KEP.uz",
    difficulty: "Matematika",
    link: "kep.uz/practice/problems/54",
    action: "KEP.uz-da ochish",
  },
];

const TasksSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {[1, 2].map((i) => (
      <div key={i} className="space-y-4">
        <Skeleton
          height={40}
          width={200}
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        {[1, 2, 3].map((j) => (
          <Skeleton
            key={j}
            height={160}
            borderRadius={16}
            baseColor="var(--settings-border)"
            highlightColor="var(--settings-card)"
          />
        ))}
      </div>
    ))}
  </div>
);

export default function TasksPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Sarlavha */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Vazifalar
          </h1>
          <p className="text-sm text-[var(--settings-text-muted)] mt-1">
            Ustoz qo'shgan vazifalar va LeetCode / KEP.uz masalalari havolalari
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
              <TasksSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"
            >
              {/* ─── CHAP USTUN: UYGA VAZIFALAR ─── */}
              <div className="bg-[var(--settings-card)] rounded-3xl border border-[var(--settings-border)] overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-[var(--settings-border)] flex items-center gap-2">
                  <ClipboardList className="size-5 text-[#00b533]" />
                  <h2 className="text-lg font-bold">Uyga vazifalar</h2>
                </div>

                <div className="divide-y divide-[var(--settings-border)]">
                  {HOMEWORKS.map((task, index) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-5 sm:p-6 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className={`mt-1 size-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                            task.status === "checked"
                              ? "bg-[#00b533] border-[#00b533] text-white"
                              : "border-[var(--settings-text-muted)]"
                          }`}
                        >
                          {task.status === "checked" && (
                            <CheckCircle2 className="size-3.5" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm sm:text-base font-bold leading-snug mb-1">
                            {task.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[var(--settings-text-muted)] leading-relaxed">
                            {task.description}
                          </p>
                        </div>
                      </div>

                      {/* Fayl biriktirilgan bo'lsa */}
                      {task.file && (
                        <div className="ml-8 mb-4">
                          <button className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--settings-bg)] border border-[var(--settings-border)] text-xs font-medium hover:border-[#00b533]/50 transition-colors">
                            <FileText className="size-4 text-red-500" />
                            {task.file.name}
                            <span className="text-[var(--settings-text-muted)]">
                              ({task.file.size})
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Pastki qator: Muddat va Tugma */}
                      <div className="ml-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4">
                        <div className="flex items-center gap-1.5 text-xs text-[var(--settings-text-muted)] font-medium">
                          {task.status === "checked" ? (
                            <>
                              <CheckCircle2 className="size-4 text-[#00b533]" />
                              Tekshirildi · {task.score}
                            </>
                          ) : (
                            <>
                              <Clock className="size-4" />
                              Muddati: {task.deadline}
                            </>
                          )}
                        </div>

                        {task.status === "checked" ? (
                          <Button
                            variant="secondary"
                            className="px-4 py-2 text-xs rounded-lg shrink-0"
                          >
                            Natijani ko'rish
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            className="px-4 py-2 text-xs rounded-lg shrink-0"
                          >
                            Vazifani topshirish
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* ─── O'NG USTUN: LEETCODE VA KEP.UZ ─── */}
              <div className="bg-[var(--settings-card)] rounded-3xl border border-[var(--settings-border)] overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-[var(--settings-border)] flex items-center gap-2">
                  <Code2 className="size-5 text-blue-500" />
                  <h2 className="text-lg font-bold">
                    LeetCode & KEP.uz masalalari
                  </h2>
                </div>

                <div className="divide-y divide-[var(--settings-border)]">
                  {EXTERNAL_TASKS.map((task, index) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-5 sm:p-6 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <h3 className="text-sm sm:text-base font-bold mb-1">
                        {task.title}
                      </h3>
                      <p className="text-xs text-[var(--settings-text-muted)] mb-4">
                        {task.platform} · {task.difficulty}
                      </p>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Havola */}
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--settings-bg)] border border-[var(--settings-border)] text-xs font-medium text-[var(--settings-text-muted)] flex-1 min-w-0">
                          <Paperclip className="size-4 shrink-0" />
                          <span className="truncate">{task.link}</span>
                          <ExternalLink className="size-3.5 shrink-0 ml-auto" />
                        </div>

                        {/* Tugma */}
                        <Button
                          variant="secondary"
                          className="px-4 py-2 text-xs rounded-lg shrink-0 gap-1.5 border-[var(--settings-border)] hover:border-[#00b533]/50"
                        >
                          {task.action} <ArrowUpRight className="size-3.5" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
