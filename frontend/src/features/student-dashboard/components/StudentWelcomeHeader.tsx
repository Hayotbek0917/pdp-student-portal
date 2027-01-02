import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { Link } from "react-router-dom";
import { StudentProfile } from "../types/dashboard.types";

const EASE = [0.22, 1, 0.36, 1] as const;

function getInitials(name: string) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

interface StudentWelcomeHeaderProps {
  student: StudentProfile;
}

export const StudentWelcomeHeader = memo(function StudentWelcomeHeader({
  student,
}: StudentWelcomeHeaderProps) {
  const { t } = useLazyTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;

  return (
    <Link
      to="/profile"
      className="block h-full w-full rounded-[28px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/60"
    >
      <motion.section
      initial={reduce ? false : { y: 18, scale: 0.97 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.65, ease: EASE }}
      className={`@container relative group flex h-full w-full items-center rounded-[28px]
                 border border-[var(--pdp-card-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 bg-[var(--pdp-card-bg)]
                 px-3.5 py-4 @[280px]:px-5 sm:py-5
                 overflow-hidden
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]"}
                 transition-[border-color,box-shadow,transform] duration-300
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-6 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent`}
    >
      {!reduce && (
        <>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-52 rounded-full
                       blur-[64px] bg-[var(--pdp-card-glow-a)] opacity-60"
            animate={{ x: [0, -40, 0], y: [0, 26, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-48 rounded-full
                       blur-[72px] bg-[var(--pdp-card-glow-b)] opacity-55"
            animate={{ x: [0, 50, 0], y: [0, -18, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      )}

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover:translate-x-[340%]
                       transition-transform duration-[900ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
          />
        )}

        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      <div className="relative z-20 flex w-full min-w-0 items-center gap-3 @[300px]:gap-4">
        <div className="relative shrink-0 size-[58px] @[280px]:size-[66px] @[320px]:size-[74px] grid place-items-center">
          {!reduce && (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full opacity-80 group-hover:opacity-100 transition-opacity blur-[2px]"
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
            className="relative rounded-full overflow-hidden border-[3px] border-[var(--pdp-card-bg)]
                       bg-[var(--pdp-bg-elevated)] size-[50px] @[280px]:size-[58px] @[320px]:size-[66px]
                       shadow-[0_2px_8px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.25)]"
            whileHover={reduce ? undefined : { scale: 1.06 }}
            transition={{ type: "spring", stiffness: 400, damping: 26 }}
          >
            {student.avatarUrl ? (
              <img
                src={student.avatarUrl}
                alt={t("welcome.avatarAlt", { name: student.name })}
                width={64}
                height={64}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center bg-[#00b533]/15 text-lg font-bold text-[#00b533]">
                {getInitials(student.name)}
              </span>
            )}
          </motion.div>
        </div>

        <motion.div
          className="min-w-0 flex-1"
          initial={reduce ? false : { x: -12 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
        >
          <h2
            title={student.name}
            className="font-heading font-bold leading-[1.12]
                       text-[22px] @[270px]:text-[24px] @[310px]:text-[27px]
                       text-[var(--pdp-fg)] line-clamp-2 break-words tracking-[-0.02em]"
          >
            {student.name}
          </h2>
          <p className="mt-1.5 text-[14px] @[270px]:text-[15px] @[310px]:text-[16px] text-[var(--pdp-fg-muted)] truncate tracking-tight">
            {student.role}
          </p>
        </motion.div>
      </div>
      </motion.section>
    </Link>
  );
});
