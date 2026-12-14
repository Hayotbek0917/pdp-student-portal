import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { StudentProfile } from "../types/dashboard.types";
import asd123 from "../../../shared/assets/images/asd123.png";

const EASE = [0.22, 1, 0.36, 1] as const;

interface StudentWelcomeHeaderProps {
  student: StudentProfile;
}

export const StudentWelcomeHeader = memo(function StudentWelcomeHeader({
  student,
}: StudentWelcomeHeaderProps) {
  const { t } = useTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.section
      initial={reduce ? false : { y: 16, scale: 0.98 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative group w-full rounded-2xl
                 border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)]
                 px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6
                 overflow-hidden
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]
                 transition-[border-color,box-shadow] duration-300"
    >
      {!reduce && (
        <>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full blur-3xl bg-[var(--pdp-card-glow-a)]"
            animate={{ x: [0, -40, 0], y: [0, 26, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 size-40 rounded-full blur-3xl bg-[var(--pdp-card-glow-b)]"
            animate={{ x: [0, 50, 0], y: [0, -18, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      )}

      {/* ✨ Hover shine-эффект */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover:translate-x-[320%]
                     transition-transform duration-[900ms] ease-out
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      <div className="relative z-20 flex items-center gap-3 sm:gap-4">
        <div className="relative shrink-0 size-[72px] sm:size-[80px] grid place-items-center">
          {!reduce && (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full opacity-80 group-hover:opacity-100 transition-opacity"
              style={{
                background:
                  "conic-gradient(from 0deg, var(--pdp-card-accent), transparent 55%, var(--pdp-card-accent))",
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
            />
          )}
          {reduce && (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-2 border-[var(--pdp-card-ring)]"
            />
          )}
          <motion.div
            className="relative rounded-full overflow-hidden border-[3px] border-[var(--pdp-card-bg)] bg-[var(--pdp-bg-elevated)] size-16 sm:size-[72px]"
            whileHover={reduce ? undefined : { scale: 1.06 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            <img
              src={asd123}
              alt={t("welcome.avatarAlt", { name: student.name })}
              width={64}
              height={64}
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="size-full object-cover"
            />
          </motion.div>
        </div>

        <motion.div
          className="min-w-0 flex-1"
          initial={reduce ? false : { x: -12 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <h2
              className="font-heading font-extrabold leading-tight
                         text-[20px] sm:text-[22px] lg:text-2xl text-[var(--pdp-fg)] truncate"
            >
              {student.name}
            </h2>
            <motion.span
              className="inline-grid shrink-0"
              initial={reduce ? false : { scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 14,
                delay: 0.5,
              }}
            >
              <motion.span
                className="inline-grid"
                animate={
                  reduce
                    ? undefined
                    : { rotate: [0, 14, -10, 0], scale: [1, 1.15, 1] }
                }
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  repeatDelay: 3.5,
                  ease: "easeInOut",
                }}
              >
                <CheckCircle2
                  className="size-4 sm:size-5 text-[var(--pdp-card-accent)]"
                  aria-label={t("welcome.verified")}
                  role="img"
                />
              </motion.span>
            </motion.span>
          </div>
          <p className="mt-0.5 text-[12px] sm:text-[13px] text-[var(--pdp-fg-muted)] truncate">
            {student.role}
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
});
