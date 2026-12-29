// ParentHeader.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import { Bell, Check, ChevronDown, Menu, User, X } from "lucide-react";
import { Link } from "react-router-dom";

import { LanguageSwitcher } from "../../../shared/ui/LanguageSwitcher";
import { ThemeToggle } from "../../../shared/ui/Theme/ThemeToggle";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 260, damping: 24 } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";

/* ------------------------------------------------------------------ */
/*  TYPES + MOCK                                                       */
/* ------------------------------------------------------------------ */

export interface ParentHeaderProps {
  onOpenMobileMenu?: () => void;
  isMobileOpen?: boolean;
}

interface Child {
  id: string;
  key: "first" | "second";
}

const MOCK_CHILDREN: Child[] = [
  { id: "1", key: "first" },
  { id: "2", key: "second" },
];

const WEEKDAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

const MONTH_KEYS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const;

/* ------------------------------------------------------------------ */
/*  VARIANTS                                                           */
/* ------------------------------------------------------------------ */

const stagger: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.045, delayChildren: 0.05 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: -8, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: SOFT_SPRING,
  },
};

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export function ParentHeader({
  onOpenMobileMenu,
  isMobileOpen,
}: ParentHeaderProps) {
  const { t, ready } = useLazyTranslation("parentHeader");
  const reduce = useReducedMotion() ?? false;

  const [children] = useState<Child[]>(MOCK_CHILDREN);
  const [activeChildId, setActiveChildId] = useState<string | null>(
    MOCK_CHILDREN[0]?.id ?? null,
  );
  const [childOpen, setChildOpen] = useState(false);
  const childRef = useRef<HTMLDivElement>(null);

  /* Закрытие dropdown */
  useEffect(() => {
    if (!childOpen) return;
    const onDown = (e: MouseEvent) => {
      if (childRef.current && !childRef.current.contains(e.target as Node)) {
        setChildOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setChildOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [childOpen]);

  const activeChild = useMemo(
    () => children.find((c) => c.id === activeChildId) ?? children[0] ?? null,
    [children, activeChildId],
  );

  /* Scroll-linked shadow */
  const { scrollY } = useScroll();
  const headerShadow = useTransform(
    scrollY,
    [0, 24],
    [
      "0 1px 0 rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.12)",
      "0 8px 24px -12px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.10)",
    ],
  );

  const now = new Date();
  const dateLabel = t("header.date", {
    weekday: t(`weekdays.${WEEKDAY_KEYS[now.getDay()]}`),
    day: now.getDate(),
    month: t(`months.${MONTH_KEYS[now.getMonth()]}`),
    year: now.getFullYear(),
  });

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={reduce ? false : { y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={SOFT_SPRING}
        style={{ boxShadow: reduce ? undefined : headerShadow }}
        className="sticky top-0 z-30 flex w-full items-center justify-between gap-3 border-b border-[var(--pdp-card-border)] bg-[var(--pdp-app-bg)]/80 px-4 py-3.5 backdrop-blur-xl backdrop-saturate-150 sm:gap-4 sm:px-6 lg:px-8"
      >
        {/* ── LEFT: burger + title + date ── */}
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
        >
          {onOpenMobileMenu && (
            <motion.button
              variants={item}
              type="button"
              onClick={onOpenMobileMenu}
              whileHover={reduce ? undefined : { scale: 1.05 }}
              whileTap={reduce ? undefined : { scale: 0.94 }}
              transition={SPRING}
              className={`${FOCUS} grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] transition-colors hover:border-[#00b533]/50 lg:hidden`}
              aria-label={
                isMobileOpen ? t("header.closeMenu") : t("header.openMenu")
              }
              aria-controls="app-sidebar"
              aria-expanded={isMobileOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isMobileOpen ? (
                  <motion.span
                    key="x"
                    initial={reduce ? false : { rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={reduce ? undefined : { rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex"
                  >
                    <X className="size-5" aria-hidden />
                  </motion.span>
                ) : (
                  <motion.span
                    key="m"
                    initial={reduce ? false : { rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={reduce ? undefined : { rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex"
                  >
                    <Menu className="size-5" aria-hidden />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )}

          <motion.div variants={item} className="min-w-0">
            <h1 className="truncate text-[20px] font-extrabold tracking-tight text-[var(--foreground)] sm:text-[22px]">
              {ready ? t("header.title") : "\u00A0"}
            </h1>
            <p className={`mt-0.5 truncate text-[12px] font-medium ${MUTED}`}>
              {ready ? dateLabel : "\u00A0"}
            </p>
          </motion.div>
        </motion.div>

        {/* ── RIGHT ── */}
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="flex shrink-0 items-center gap-1.5 sm:gap-2"
        >
          {/* Child selector pill */}
          <motion.div variants={item} ref={childRef} className="relative">
            <button
              type="button"
              onClick={() => setChildOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={childOpen}
              className={`${FOCUS} inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/50`}
            >
              <span className="grid size-5 place-items-center rounded-full bg-[#00b533]/15 text-[#00b533]">
                <User className="size-3" aria-hidden />
              </span>
              <span className="hidden max-w-[220px] truncate sm:inline">
                {activeChild ? t(`children.${activeChild.key}`) : "—"}
              </span>
              <span className="max-w-[120px] truncate sm:hidden">
                {activeChild
                  ? t(`children.${activeChild.key}`).split(" ")[0]
                  : "—"}
              </span>
              <motion.span
                animate={{ rotate: childOpen ? 180 : 0 }}
                transition={SPRING}
                className={MUTED}
              >
                <ChevronDown className="size-3.5" aria-hidden />
              </motion.span>
            </button>

            <AnimatePresence>
              {childOpen && (
                <motion.ul
                  role="listbox"
                  aria-label={t("header.childSelectorAria")}
                  initial={reduce ? false : { opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                  transition={GLIDE}
                  className="absolute right-0 z-50 mt-2 min-w-[240px] origin-top-right rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
                >
                  <LayoutGroup>
                    {children.map((child) => {
                      const active = child.id === activeChild?.id;
                      return (
                        <li key={child.id} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveChildId(child.id);
                              setChildOpen(false);
                            }}
                            className={`relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left text-[13px] transition-colors ${
                              active
                                ? "font-semibold text-[#00b533]"
                                : "text-[var(--foreground)] hover:bg-[var(--pdp-stat-bg)]"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="parent-child-active"
                                transition={SPRING}
                                className="absolute inset-0 rounded-[9px] bg-[#00b533]/12"
                              />
                            )}
                            <span className="relative z-10 truncate">
                              {t(`children.${child.key}`)}
                            </span>
                            {active && (
                              <Check
                                className="relative z-10 size-4 shrink-0"
                                aria-hidden
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </LayoutGroup>
                </motion.ul>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Separator */}
          <motion.span
            variants={item}
            aria-hidden
            className="mx-1 hidden h-6 w-px bg-[var(--pdp-card-border)] sm:block"
          />

          {/* Language + Theme */}
          <motion.div
            variants={item}
            className="hidden items-center gap-1.5 sm:flex"
          >
            <LanguageSwitcher />
            <ThemeToggle />
          </motion.div>

          {/* Separator */}
          <motion.span
            variants={item}
            aria-hidden
            className="mx-1 hidden h-6 w-px bg-[var(--pdp-card-border)] sm:block"
          />

          {/* Bell */}
          <motion.div variants={item}>
            <Link
              to="/parent/notifications"
              aria-label={t("header.notificationsAria")}
              className={`${FOCUS} relative inline-flex size-9 items-center justify-center rounded-xl border border-transparent text-[var(--pdp-stat-fg-muted)] transition-[border-color,background-color,color,box-shadow] duration-300 hover:border-[var(--pdp-card-border)] hover:bg-[var(--pdp-card-bg)] hover:text-[var(--foreground)]`}
            >
              <motion.span
                whileHover={reduce ? undefined : { rotate: -12 }}
                whileTap={reduce ? undefined : { rotate: 12, scale: 0.92 }}
                transition={SPRING}
                className="inline-flex"
              >
                <Bell className="size-4" aria-hidden />
              </motion.span>
              <motion.span
                aria-hidden
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ ...SPRING, delay: 0.25 }}
                className="absolute right-2 top-2 size-1.5 rounded-full bg-[#00b533] shadow-[0_0_6px_#00b533]"
              >
                {!reduce && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#00b533]/60 motion-reduce:animate-none" />
                )}
              </motion.span>
            </Link>
          </motion.div>

          {/* Profile */}
          <motion.div variants={item}>
            <Link
              to="/parent/profile"
              aria-label={t("header.profileAria")}
              className={`${FOCUS} ml-1 inline-flex items-center gap-2 rounded-[14px] bg-[#00b533]/10 py-1.5 pl-1.5 pr-2.5 ring-1 ring-inset ring-white/10 transition-colors hover:bg-[#00b533]/15 dark:ring-white/[0.06]`}
            >
              <span
                className="relative grid size-7 place-items-center rounded-full bg-[#00b533] text-[11px] font-bold leading-none text-white shadow-[0_0_10px_rgba(0,181,51,0.4)]"
                aria-hidden
              >
                {ready ? t("user.initials") : "—"}
                <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full border-2 border-[var(--pdp-card-bg)] bg-[#00b533]" />
              </span>
              <span className="hidden flex-col items-start leading-tight lg:flex">
                <span className="max-w-[140px] truncate text-[13px] font-semibold text-[var(--foreground)]">
                  {ready ? t("user.name") : "\u00A0"}
                </span>
                <span className="text-[10px] font-medium tracking-wide text-[#00b533]">
                  {ready ? t("roles.parent") : "\u00A0"}
                </span>
              </span>
            </Link>
          </motion.div>
        </motion.div>
      </motion.header>
    </MotionConfig>
  );
}

export default ParentHeader;
