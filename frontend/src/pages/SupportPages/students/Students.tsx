// pages/SupportPages/students/Students.tsx
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import { Check, Search, Send, Users, X } from "lucide-react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { useNavigate } from "react-router-dom";

import SendMssgt from "./ui/SendMssgt";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const ACCENT = "#10b981";
const MUTED = "text-[var(--pdp-stat-fg-muted)]";

type Student = { id: number; name: string; group: string; phone: string };

const student = (
  id: number,
  name: string,
  group: string,
  phone: string,
): Student => ({ id, name, group, phone });
const FE = "Frontend N32";
const PY = "Python Backend #12";
const WEB = "Web Dasturlash #08";

const MOCK_STUDENTS: Student[] = [
  student(1, "Azizbek Karimov", FE, "+998 90 123 45 67"),
  student(2, "Madina Tursunova", FE, "+998 90 234 56 78"),
  student(3, "Diyor Rustamov", FE, "+998 91 345 67 89"),
  student(4, "Javohir Aliyev", FE, "+998 93 456 78 90"),
  student(5, "Otabek Qodirov", PY, "+998 94 567 89 01"),
  student(6, "Nilufar Raximova", PY, "+998 99 678 90 12"),
  student(7, "Bekzod Umarov", PY, "+998 97 789 01 23"),
  student(8, "Kamola Nurmatova", WEB, "+998 90 890 12 34"),
  student(9, "Sardor Yo'ldoshev", WEB, "+998 91 901 23 45"),
  student(10, "Zilola Ahmedova", WEB, "+998 93 012 34 56"),
];

const initial = (name: string) => name.trim().charAt(0).toUpperCase();

const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={ariaLabel}
      className="size-[18px] shrink-0 cursor-pointer rounded-[5px] accent-[#10b981] outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/40"
    />
  );
}

export default function Students() {
  const { t } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;
  const navigate = useNavigate();

  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredStudents = useMemo(() => {
    if (!normalizedQuery) return MOCK_STUDENTS;
    return MOCK_STUDENTS.filter((s) => {
      const haystack = `${s.name} ${s.group} ${s.phone}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const allSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((s) => selected.has(s.id));
  const someSelected =
    filteredStudents.some((s) => selected.has(s.id)) && !allSelected;
  const picked = MOCK_STUDENTS.filter((s) => selected.has(s.id));

  const toggleOne = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const toggleAll = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        filteredStudents.forEach((s) => next.delete(s.id));
      } else {
        filteredStudents.forEach((s) => next.add(s.id));
      }
      return next;
    });

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-clip tabular-nums">
        <div className="mx-auto max-w-[1600px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
          <header className="mb-6 flex items-center gap-4">
            <motion.span
              initial={reduce ? false : { scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={SPRING}
              className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-[#10b981]/10 text-[#10b981]"
            >
              {!reduce && (
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.45], opacity: [0.7, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="absolute inset-0 rounded-2xl border-2 border-[#10b981]"
                />
              )}
              <Users className="size-7" aria-hidden />
            </motion.span>
            <motion.div
              initial={
                reduce ? false : { opacity: 0, y: 24, filter: "blur(10px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6 }}
              className="min-w-0"
            >
              <h1 className="break-words text-3xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-4xl">
                {t("students.title")}
              </h1>
              <p className={`mt-1 text-sm sm:text-base ${MUTED}`}>
                {t("students.subtitle")}
              </p>
            </motion.div>
          </header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          <motion.section
            initial={reduce ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING, delay: 0.1 }}
            className="relative overflow-hidden rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_12px_rgba(0,0,0,0.06)] dark:ring-white/[0.06]"
          >
            {/* Search bar */}
            <div className="relative border-b border-[var(--pdp-card-border)] px-4 py-4 sm:px-6">
              <div className="relative flex items-center">
                <Search
                  className={`pointer-events-none absolute left-3.5 size-4 ${MUTED}`}
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("students.searchPlaceholder", {
                    defaultValue: "Qidirish: ism, guruh yoki telefon...",
                  })}
                  aria-label={t("students.searchLabel", {
                    defaultValue: "Talabalarni qidirish",
                  })}
                  className="pdp-focus w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent py-2.5 pl-10 pr-10 text-sm font-medium text-[var(--foreground)] placeholder:text-[var(--pdp-stat-fg-muted)] outline-none transition-colors focus:border-[#10b981]/60"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label={t("students.clearSearch", {
                      defaultValue: "Qidiruvni tozalash",
                    })}
                    className="pdp-focus absolute right-2.5 grid size-7 cursor-pointer place-items-center rounded-lg text-[var(--pdp-stat-fg-muted)] transition-colors hover:bg-[#10b981]/10 hover:text-[#10b981]"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                )}
              </div>
            </div>

            <div className="relative flex items-center gap-3 border-b border-[var(--pdp-card-border)] px-4 py-4 sm:px-6">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onChange={toggleAll}
                ariaLabel={t("students.selectAll")}
              />
              <span className="flex-1 text-sm font-bold text-[var(--foreground)]">
                {t("students.selectAllWithCount", {
                  count: filteredStudents.length,
                })}
              </span>
              <span className="text-sm font-extrabold text-[#10b981]">
                <NumberFlow value={selected.size} /> / {MOCK_STUDENTS.length}
              </span>
              <motion.span
                aria-hidden
                initial={false}
                animate={{
                  scaleX: selected.size / MOCK_STUDENTS.length,
                }}
                transition={SPRING}
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#10b981]"
              />
            </div>

            {filteredStudents.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-16 text-center">
                <Search className={`size-8 ${MUTED}`} aria-hidden />
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  {t("students.emptyTitle", {
                    defaultValue: "Hech narsa topilmadi",
                  })}
                </p>
                <p className={`text-xs ${MUTED}`}>
                  {t("students.emptyHint", {
                    defaultValue: "Boshqa kalit so'z bilan urinib ko'ring",
                  })}
                </p>
              </div>
            ) : (
              <ul className="grid gap-3 p-4 sm:p-6 lg:grid-cols-2">
                {filteredStudents.map((s, i) => {
                  const active = selected.has(s.id);
                  return (
                    <motion.li
                      key={s.id}
                      layout
                      initial={
                        reduce ? false : { opacity: 0, y: 24, scale: 0.95 }
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        transition: { ...SPRING, delay: 0.15 + i * 0.05 },
                      }}
                      whileHover={
                        reduce ? undefined : { y: -4, transition: SPRING }
                      }
                      onPointerMove={trackPointer}
                      className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-4 transition-[border-color,background-color,box-shadow] duration-300 hover:shadow-[0_18px_40px_-22px_rgba(16,185,129,0.6)] ${
                        active
                          ? "border-[#10b981]/60 bg-[#10b981]/[0.08]"
                          : "border-[var(--pdp-card-border)] hover:border-[#10b981]/40"
                      }`}
                    >
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(240px_circle_at_var(--x)_var(--y),#10b981,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.1]"
                      />
                      <span className="relative grid place-items-center">
                        <Checkbox
                          checked={active}
                          onChange={() => toggleOne(s.id)}
                          ariaLabel={`select ${s.name}`}
                        />
                      </span>

                      <motion.span
                        aria-hidden
                        animate={{ rotateY: active ? 360 : 0 }}
                        transition={{ duration: 0.5 }}
                        className={`relative grid size-12 shrink-0 place-items-center rounded-full text-sm font-extrabold ring-2 ring-offset-2 ring-offset-[var(--pdp-card-bg)] transition-colors ${
                          active
                            ? "bg-[#10b981] text-white ring-[#10b981]"
                            : "bg-[#10b981]/12 text-[#10b981] ring-[#10b981]/30"
                        }`}
                      >
                        {active ? (
                          <Check className="size-5" />
                        ) : (
                          initial(s.name)
                        )}
                      </motion.span>

                      <div className="relative min-w-0 flex-1">
                        <p className="break-words text-sm font-bold text-[var(--foreground)] sm:text-base">
                          {s.name}
                        </p>
                        <p className={`mt-0.5 text-xs sm:text-sm ${MUTED}`}>
                          {s.group}
                        </p>
                        <p className={`text-xs ${MUTED}`}>{s.phone}</p>
                      </div>

                      <motion.button
                        type="button"
                        onClick={() => navigate("/support/chat")}
                        whileHover={reduce ? undefined : { scale: 1.06 }}
                        whileTap={{ scale: 0.93 }}
                        className="pdp-focus relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--pdp-card-border)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#10b981]/50 hover:text-[#10b981]"
                      >
                        <Send className="size-3.5" aria-hidden />
                        {t("students.write", { defaultValue: "Yozish" })}
                      </motion.button>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </motion.section>

          {/* плавающая панель выбранных */}
          <AnimatePresence>
            {selected.size > 0 && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 80, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 80, scale: 0.9 }}
                transition={SPRING}
                className="sticky bottom-4 z-20 mx-auto mt-4 flex w-fit max-w-full items-center gap-4 rounded-full border border-[#10b981]/30 bg-[var(--pdp-card-bg)] p-2 pl-3 shadow-[0_18px_50px_-18px_rgba(16,185,129,0.7)] backdrop-blur-xl"
              >
                <div className="flex -space-x-2" aria-hidden>
                  <AnimatePresence mode="popLayout">
                    {picked.slice(0, 4).map((s) => (
                      <motion.span
                        key={s.id}
                        layout
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="grid size-8 place-items-center rounded-full bg-[#10b981] text-xs font-bold text-white ring-2 ring-[var(--pdp-card-bg)]"
                      >
                        {initial(s.name)}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>
                <motion.button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  whileHover={reduce ? undefined : { scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  className="pdp-focus inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]"
                >
                  <Send className="size-4" aria-hidden />
                  {t("students.writeSelected", { count: selected.size })}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <SendMssgt
        open={modalOpen}
        count={selected.size}
        onClose={() => setModalOpen(false)}
        onSend={(msg) => {
          console.log(
            "send to:",
            picked.map((s) => s.name),
            "msg:",
            msg,
          );
          confetti({
            particleCount: 90,
            spread: 80,
            origin: { y: 0.8 },
            colors: [ACCENT, "#ffffff"],
            disableForReducedMotion: true,
          });
          setSelected(new Set());
        }}
      />
    </MotionConfig>
  );
}
