import { motion } from "motion/react";
import logo from "../../../shared/assets/logos/logo.png";

const EASE = [0.22, 1, 0.36, 1] as const;

export function AnimatedLogo({
  src = logo,
  alt = "",
  size = 32,
  reduce,
}: {
  src?: string;
  alt?: string;
  size?: number;
  reduce: boolean;
}) {
  return (
    <motion.div
      whileHover={reduce ? undefined : { scale: 1.1, rotate: -6 }}
      whileTap={reduce ? undefined : { scale: 0.94 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="relative grid place-items-center shrink-0 rounded-full"
      style={{ width: size, height: size }}
      aria-hidden={alt === "" ? true : undefined}
    >
      {!reduce && (
        <>
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full border border-[var(--pdp-logo-ring)]"
            animate={{ scale: [1, 1.35], opacity: [0.35, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-[-15%] rounded-full opacity-60
                       bg-[conic-gradient(from_0deg,transparent_0deg,transparent_300deg,var(--pdp-logo-glow)_360deg)]"
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />
        </>
      )}
      <motion.div
        className="relative z-10 grid place-items-center w-full h-full"
        animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src={src}
          alt={alt}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="rounded-full object-cover select-none w-full h-full
                     transition-transform duration-300 ease-out
                     group-hover:scale-110 group-hover:-rotate-6"
        />
      </motion.div>
      {!reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-md bg-[var(--pdp-logo-glow)]"
        />
      )}
    </motion.div>
  );
}
