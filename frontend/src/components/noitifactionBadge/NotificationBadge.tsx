// NotificationBadge.tsx
import { motion, AnimatePresence } from "framer-motion";
import { useUnreadNotificationsCount } from "../../shared/hooks/useUnreadNotificationsCount";

export function NotificationBadge({
  className = "",
  max = 99,
}: {
  className?: string;
  max?: number;
}) {
  const count = useUnreadNotificationsCount();
  const show = count > 0;

  return (
    <AnimatePresence>
      {show && (
        <motion.span
          key="badge"
          initial={{ scale: 0, opacity: 0, y: -4 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0, opacity: 0, y: -4 }}
          transition={{ type: "spring", stiffness: 520, damping: 22 }}
          className={`pointer-events-none absolute -right-1 -top-1 z-30
                      inline-flex items-center justify-center
                      rounded-full
                      ring-2 ring-[var(--background)]
                      bg-gradient-to-br from-[#ff5b5b] via-[#ef4444] to-[#dc2626]
                      text-white font-bold leading-none tabular-nums
                      shadow-[0_2px_6px_rgba(239,68,68,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]
                      ${count === 1 ? "size-2.5" : "min-w-[18px] h-[18px] px-1 text-[10px]"}
                      ${className}`}
        >
          {count === 1 ? (
            <>
              <span
                aria-hidden
                className="absolute inset-0 rounded-full bg-red-500 opacity-60
                           animate-ping [animation-duration:1.6s]"
              />
              <span className="sr-only">1 unread</span>
            </>
          ) : (
            <>
              <span
                aria-hidden
                className="absolute inset-0 rounded-full bg-red-500 opacity-40
                           animate-ping [animation-duration:1.8s]"
              />
              <span className="relative">
                {count > max ? `${max}+` : count}
              </span>
            </>
          )}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
