// pages/SupportPages/students/Students.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import SendMssgt from "./ui/SendMssgt";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

type Student = {
  id: number;
  name: string;
  group: string;
  phone: string;
};

const MOCK_STUDENTS: Student[] = [
  {
    id: 1,
    name: "Azizbek Karimov",
    group: "Frontend N32",
    phone: "+998 90 123 45 67",
  },
  {
    id: 2,
    name: "Madina Tursunova",
    group: "Frontend N32",
    phone: "+998 90 234 56 78",
  },
  {
    id: 3,
    name: "Diyor Rustamov",
    group: "Frontend N32",
    phone: "+998 91 345 67 89",
  },
  {
    id: 4,
    name: "Javohir Aliyev",
    group: "Frontend N32",
    phone: "+998 93 456 78 90",
  },
  {
    id: 5,
    name: "Otabek Qodirov",
    group: "Python Backend #12",
    phone: "+998 94 567 89 01",
  },
  {
    id: 6,
    name: "Nilufar Raximova",
    group: "Python Backend #12",
    phone: "+998 99 678 90 12",
  },
  {
    id: 7,
    name: "Bekzod Umarov",
    group: "Python Backend #12",
    phone: "+998 97 789 01 23",
  },
  {
    id: 8,
    name: "Kamola Nurmatova",
    group: "Web Dasturlash #08",
    phone: "+998 90 890 12 34",
  },
  {
    id: 9,
    name: "Sardor Yo'ldoshev",
    group: "Web Dasturlash #08",
    phone: "+998 91 901 23 45",
  },
  {
    id: 10,
    name: "Zilola Ahmedova",
    group: "Web Dasturlash #08",
    phone: "+998 93 012 34 56",
  },
];

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase();
}

/* --------------------------- CHECKBOX ------------------------------- */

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
      className="size-[18px] shrink-0 cursor-pointer rounded-[5px] accent-[#10b981]
                 outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]/40"
    />
  );
}

/* ------------------------------ ROW --------------------------------- */

function StudentRow({
  student,
  selected,
  onToggle,
  onWrite,
  reduce,
}: {
  student: Student;
  selected: boolean;
  onToggle: () => void;
  onWrite: () => void;
  reduce: boolean;
}) {
  return (
    <motion.li
      layout
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING}
      className={`group relative flex items-center gap-3 border-b border-[var(--pdp-card-border)]
                  px-4 py-3.5 transition-colors duration-200 sm:gap-4 sm:px-6 ${
                    selected ? "bg-[#10b981]/[0.06]" : "hover:bg-white/[0.02]"
                  }`}
    >
      <Checkbox
        checked={selected}
        onChange={onToggle}
        ariaLabel={`select ${student.name}`}
      />

      <span
        className="grid size-10 shrink-0 place-items-center rounded-full
                   bg-[#10b981]/12 text-sm font-bold text-[#10b981]
                   ring-1 ring-inset ring-[#10b981]/25"
      >
        {initials(student.name)}
      </span>

      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-bold text-[var(--foreground)] sm:text-base">
          {student.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm">
          {student.group} <span aria-hidden>•</span>{" "}
          <span className="tabular-nums">{student.phone}</span>
        </p>
      </div>

      <motion.button
        type="button"
        onClick={onWrite}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 350, damping: 24 }}
        className="shrink-0 cursor-pointer rounded-xl border border-[var(--pdp-card-border)]
                   bg-transparent px-3.5 py-2 text-xs font-semibold text-[var(--foreground)]
                   transition-colors hover:border-[#10b981]/50 hover:text-[#10b981]"
      >
        Yozish
      </motion.button>
    </motion.li>
  );
}

/* ------------------------------ PAGE -------------------------------- */

export default function Students() {
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;
  const navigate = useNavigate();

  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);

  const allSelected = selected.size === MOCK_STUDENTS.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleOne = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) =>
      prev.size === MOCK_STUDENTS.length
        ? new Set()
        : new Set(MOCK_STUDENTS.map((s) => s.id)),
    );
  };

  const selectedNames = useMemo(
    () => MOCK_STUDENTS.filter((s) => selected.has(s.id)).map((s) => s.name),
    [selected],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-clip tabular-nums">
        <div className="mx-auto max-w-[1600px] px-4 pt-6 sm:px-6 lg:px-8">
          {/* header */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="min-w-0">
              <h1 className="break-words text-2xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-3xl">
                {t("students.title")}
              </h1>
              <p className="mt-1 text-sm text-[var(--pdp-stat-fg-muted)] sm:text-base">
                {t("students.subtitle")}
              </p>
            </div>

            <AnimatePresence>
              {selected.size > 0 && (
                <motion.button
                  type="button"
                  key="send-selected"
                  initial={reduce ? false : { opacity: 0, y: 12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.94 }}
                  transition={SPRING}
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setModalOpen(true)}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2
                             rounded-2xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold
                             text-[var(--primary-foreground)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_-10px_rgba(16,185,129,0.6)]
                             transition-[filter] hover:brightness-105"
                >
                  <Send className="size-4" aria-hidden />
                  {t("students.writeSelected", { count: selected.size })}
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>

          {/* card */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...SPRING, delay: 0.05 }}
            className="relative mb-8 overflow-hidden rounded-3xl
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_12px_rgba(0,0,0,0.06)]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />

            {/* master row */}
            <div className="flex items-center gap-3 border-b border-[var(--pdp-card-border)] px-4 py-3.5 sm:gap-4 sm:px-6">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onChange={toggleAll}
                ariaLabel={t("students.selectAll")}
              />
              <span className="text-sm font-bold text-[var(--foreground)]">
                {t("students.selectAllWithCount", {
                  count: MOCK_STUDENTS.length,
                })}
              </span>
            </div>

            {/* list */}
            <ul>
              {MOCK_STUDENTS.map((student) => (
                <StudentRow
                  key={student.id}
                  student={student}
                  selected={selected.has(student.id)}
                  onToggle={() => toggleOne(student.id)}
                  onWrite={() => navigate("/support/chat")}
                  reduce={reduce}
                />
              ))}
            </ul>
          </motion.section>
        </div>
      </div>

      {/* modal */}
      <SendMssgt
        open={modalOpen}
        count={selected.size}
        onClose={() => setModalOpen(false)}
        onSend={(msg) => {
          console.log("send to:", selectedNames, "msg:", msg);
          setSelected(new Set());
        }}
      />
    </MotionConfig>
  );
}
