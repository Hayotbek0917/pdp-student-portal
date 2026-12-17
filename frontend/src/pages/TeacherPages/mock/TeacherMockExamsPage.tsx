import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { CircleHelp, HelpCircle, Play, Plus, Terminal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, (v) => `${Math.round(Number(v))}`);
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return <motion.span ref={ref}>{text}</motion.span>;
}

interface ExamModule {
  id: string;
  index: string;
  code?: string;
  questionsCount?: number;
}

const MODULES: ExamModule[] = [
  {
    id: "m1",
    index: "01",
    code: `email
role (ADMIN, AUTHOR, READER)

📝 Post
title
content
author (FK → User)
category (FK → Category)
tags (ManyToMany → Tag)
is_published
views_count
created_at`,
  },
  {
    id: "m2",
    index: "02",
    code: `POST /api/auth/login/  -> { access, refresh }
POST /api/auth/refresh/ -> { access }
Authorization: Bearer <access>`,
  },
  {
    id: "m3",
    index: "03",
    code: `useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id); // cleanup
}, []);`,
  },
  {
    id: "m4",
    index: "04",
    code: `SELECT * FROM orders
WHERE user_id = 42
  AND status = 'paid'
ORDER BY created_at DESC
LIMIT 20;`,
  },
  {
    id: "m5",
    index: "05",
    code: `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);
// output: ?`,
  },
  {
    id: "m6",
    index: "06",
    code: `services:
  web:
    build: .
    ports: ["8000:8000"]
    depends_on: [db]
  db:
    image: postgres:16`,
  },
  {
    id: "m7",
    index: "07",
    code: `SET product:42 "{...}" EX 300
GET product:42
// cache-aside: miss -> DB -> SET`,
  },
];

const TeacherMockExamsPage = () => {
  const { t } = useTranslation("teacherMock");
  const reduce = useReducedMotion() ?? false;

  const [activeId, setActiveId] = useState<string>(MODULES[0].id);
  const active = useMemo(
    () => MODULES.find((m) => m.id === activeId) ?? MODULES[0],
    [activeId],
  );

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.05,
        delayChildren: reduce ? 0 : 0.03,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 14, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-4
                 sm:gap-6 sm:px-6 lg:px-8"
    >
      {/* HEADER */}
      <motion.header
        variants={fadeUp}
        className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
            <CircleHelp className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              {t("titleBefore")}{" "}
              <span className="text-[#26ae4d]">{t("titleAccent")}</span>
            </h1>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
              {t("subtitle")}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[#26ae4d] px-3.5 py-2.5 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98] sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          {t("addQuestion")}
        </button>
      </motion.header>

      {/* MAIN TWO-COLUMN */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(300px,420px)_1fr]">
        {/* MODULE LIST */}
        <motion.ul
          variants={fadeUp}
          className="flex flex-col gap-2.5"
          aria-label={t("modulesLabel")}
        >
          {MODULES.map((m, i) => {
            const isActive = m.id === activeId;
            return (
              <motion.li
                key={m.id}
                layout
                variants={fadeUp}
                transition={{ ...SOFT_SPRING, delay: reduce ? 0 : i * 0.03 }}
              >
                <motion.button
                  type="button"
                  onClick={() => setActiveId(m.id)}
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.995 }}
                  transition={SPRING}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border p-3.5 text-left transition-colors sm:p-4",
                    isActive
                      ? "border-[#26ae4d]/50 bg-[linear-gradient(90deg,rgba(0,181,51,0.14),rgba(0,181,51,0.04))]"
                      : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[#00b533]/35",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mock-active-module"
                      transition={SPRING}
                      className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#26ae4d]/50"
                    />
                  )}

                  <span
                    className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-sm font-bold tabular-nums",
                      isActive
                        ? "border-[#26ae4d]/40 bg-[#00b533]/12 text-[#26ae4d]"
                        : "border-[var(--border)] bg-[var(--background)]/50 text-[var(--muted-foreground)]",
                    )}
                  >
                    {m.index}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-[11px] font-bold uppercase tracking-wider",
                        isActive
                          ? "text-[#26ae4d]"
                          : "text-[var(--foreground)]",
                      )}
                    >
                      {t("moduleLabel", { index: m.index })}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-[var(--muted-foreground)] sm:text-xs">
                      {t(`modules.${m.id}.subtitle`)}
                    </span>
                  </span>

                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold",
                      isActive
                        ? "border-[#00b533]/40 bg-[#00b533]/15 text-[#26ae4d]"
                        : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]",
                    )}
                  >
                    <Play className="h-3 w-3" />
                    {t("start")}
                  </span>
                </motion.button>
              </motion.li>
            );
          })}
        </motion.ul>

        {/* QUESTIONS PANEL */}
        <motion.section
          variants={fadeUp}
          className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
                <HelpCircle className="h-4 w-4" />
              </span>
              <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
                {t("questionsTitle")}
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-[#26ae4d] sm:text-xs">
              {t("questionsCount", { count: active.questionsCount ?? 1 })}
            </span>
          </div>

          <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-[var(--muted)]">
            <motion.div
              key={active.id}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={reduce ? { duration: 0 } : SOFT_SPRING}
              style={{ transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-[#26ae4d]"
            />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={SOFT_SPRING}
              className="flex flex-col gap-4"
            >
              <p className="text-xs leading-relaxed text-[var(--foreground)] sm:text-[13px]">
                {t(`modules.${active.id}.q1`)}
              </p>

              {active.code && (
                <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[#0b0f14] pl-4 pr-3.5 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <span
                    aria-hidden
                    className="absolute left-0 top-0 h-full w-1 rounded-r bg-[#26ae4d]"
                  />
                  <div className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                    <Terminal className="h-3 w-3" />
                    {t("codeLabel")}
                  </div>
                  <pre className="overflow-x-auto whitespace-pre text-[11px] leading-relaxed text-[#d6e6dc] sm:text-xs">
                    <code>{active.code}</code>
                  </pre>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.section>
      </div>
    </motion.div>
  );
};

export default TeacherMockExamsPage;
