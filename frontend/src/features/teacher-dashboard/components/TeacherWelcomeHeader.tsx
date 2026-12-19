import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

interface TeacherWelcomeHeaderProps {
  teacher: { name: string; role: string };
}

export const TeacherWelcomeHeader = memo(function TeacherWelcomeHeader({
  teacher,
}: TeacherWelcomeHeaderProps) {
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.section
      initial={reduce ? false : { y: 18, scale: 0.97, opacity: 0 }}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      transition={{ duration: 0.65, ease: EASE }}
      className="relative flex h-full w-full flex-col justify-center overflow-hidden
                 rounded-[18px] border
                 px-5 py-5 sm:px-6 sm:py-6
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      style={{
        background: "var(--pdp-welcome-bg)",
        borderColor: "var(--pdp-welcome-border)",
      }}
    >
      <div className="relative z-10 flex flex-col gap-2.5">
        <span
          className="inline-flex w-fit items-center rounded-full px-3 py-0.5
                     text-[11px] font-semibold"
          style={{
            color: "var(--pdp-welcome-accent)",
            backgroundColor: "var(--pdp-welcome-badge-bg)",
            border: "1px solid var(--pdp-welcome-badge-border)",
          }}
        >
          Xush kelibsiz, Ustoz!
        </span>

        <h2
          className="font-heading font-bold leading-[1.15]
                     text-[20px] sm:text-[22px] lg:text-[24px]
                     truncate tracking-[-0.02em]"
          style={{ color: "var(--pdp-welcome-fg)" }}
        >
          Xayrli kun, {teacher.name}!
        </h2>

        <p
          className="text-[12px] sm:text-[13px] tracking-tight"
          style={{ color: "var(--pdp-welcome-muted)" }}
        >
          Bugun jadvalingizda{" "}
          <span style={{ color: "var(--pdp-welcome-accent)", fontWeight: 600 }}>
            2 ta dars
          </span>{" "}
          mavjud. Barcha guruhlarda muvaffaqiyat tilaymiz!
        </p>
      </div>
    </motion.section>
  );
});
