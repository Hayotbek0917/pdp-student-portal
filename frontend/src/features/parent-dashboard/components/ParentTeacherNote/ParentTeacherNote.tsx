// src/features/parent-dashboard/components/ParentTeacherNote/ParentTeacherNote.tsx
import type { PointerEvent } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { CalendarDays, GraduationCap, MessageSquare } from "lucide-react";

import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.025 } },
};

const wordVariants: Variants = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: SPRING,
  },
};

/* ------------------------------------------------------------------ */
/*  POINTER GLOW                                                       */
/* ------------------------------------------------------------------ */

const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

/* ------------------------------------------------------------------ */
/*  META CHIP                                                          */
/* ------------------------------------------------------------------ */

function MetaChip({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2.5 py-1 text-[11px] font-semibold ${MUTED}`}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span className="opacity-80">{label}:</span>
      <span className="text-[var(--foreground)]">{value}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function ParentTeacherNote() {
  const { t } = useLazyTranslation("parentTeacherNote");
  const reduce = useReducedMotion() ?? false;

  const quote = t("quote");
  const words = quote.split(" ");

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 20, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={SPRING}
        whileHover={reduce ? undefined : { y: -3 }}
        onPointerMove={trackPointer}
        className={`${CARD} group relative flex flex-1 flex-col overflow-hidden rounded-2xl p-5 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/45 hover:shadow-[0_18px_40px_-22px_rgba(0,181,51,0.55)] sm:p-6`}
      >
        {/* pointer glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.08]"
        />

        {/* soft halo */}
        {!reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full opacity-25 blur-3xl"
            style={{
              background:
                "radial-gradient(closest-side, var(--pdp-lib-accent-fg), transparent)",
            }}
            animate={{ opacity: [0.18, 0.3, 0.18] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        {/* Header */}
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl border ${ACCENT}`}
            >
              <MessageSquare className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold tracking-[-0.01em] text-[var(--foreground)] sm:text-lg">
                {t("title")}
              </h2>
              <p className={`mt-0.5 text-[12px] ${MUTED}`}>{t("subtitle")}</p>
            </div>
          </div>

          {/* new badge */}
          <motion.span
            initial={reduce ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, ...SPRING }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-400"
          >
            <span
              className={`size-1.5 rounded-full bg-amber-400 ${
                reduce ? "" : "animate-pulse motion-reduce:animate-none"
              }`}
            />
            {t("badges.new")}
          </motion.span>
        </div>

        {/* Quote */}
        <blockquote className="relative mt-5 flex-1">
          <span
            aria-hidden
            className="pointer-events-none absolute -left-1 -top-3 font-serif text-5xl leading-none text-[#00b533]/25 select-none"
          >
            &ldquo;
          </span>

          <motion.p
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="relative pl-5 text-sm leading-relaxed text-[var(--foreground)]/90 sm:text-[15px]"
          >
            {words.map((word, i) => (
              <motion.span
                key={`${word}-${i}`}
                variants={wordVariants}
                className="inline-block"
              >
                {word}
                {i < words.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
          </motion.p>

          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-4 right-0 font-serif text-5xl leading-none text-[#00b533]/25 select-none"
          >
            &rdquo;
          </span>
        </blockquote>

        {/* Meta chips */}
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="relative mt-5 flex flex-wrap gap-2"
        >
          <motion.div variants={wordVariants}>
            <MetaChip
              icon={GraduationCap}
              label={t("meta.subject")}
              value={t("meta.subjectValue")}
            />
          </motion.div>
          <motion.div variants={wordVariants}>
            <MetaChip
              icon={CalendarDays}
              label={t("meta.date")}
              value={t("meta.dateValue")}
            />
          </motion.div>
        </motion.div>

        {/* Author */}
        <div className="relative mt-auto pt-6">
          <div className="h-px w-full bg-[var(--pdp-card-border)]" />
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, ...SPRING }}
            className="mt-3 flex items-center gap-2.5"
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full border text-[10px] font-extrabold ${ACCENT}`}
            >
              {t("author.initials")}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold text-[var(--foreground)]">
                {t("author.name")}
              </p>
              <p className={`truncate text-[11px] ${MUTED}`}>
                {t("author.role")}
              </p>
            </div>
          </motion.div>
        </div>
      </motion.section>
    </MotionConfig>
  );
}
