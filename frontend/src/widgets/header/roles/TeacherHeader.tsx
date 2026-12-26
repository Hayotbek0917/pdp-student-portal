import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Menu, Search, Bell, X, ChevronDown, Check, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { LanguageSwitcher } from "../../../shared/ui/LanguageSwitcher";
import { ThemeToggle } from "../../../shared/ui/Theme/ThemeToggle";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import {
  useTeacherGroups,
  useTeacherProfileQuery,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";
import { cn } from "../../../shared/utils/cn";

export interface TeacherHeaderProps {
  onOpenMobileMenu: () => void;
  isMobileOpen: boolean;
}

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 260, damping: 24 } as const;

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function TeacherHeader({
  onOpenMobileMenu,
  isMobileOpen,
}: TeacherHeaderProps) {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const [groupOpen, setGroupOpen] = useState(false);
  const { data: apiGroups } = useTeacherGroups();
  const groups = useMemo(
    () => (apiGroups ?? []).map((g) => g.name),
    [apiGroups],
  );
  const [selectedGroup, setActiveGroup] = useState<string>("");
  const activeGroup =
    selectedGroup && groups.includes(selectedGroup)
      ? selectedGroup
      : (groups[0] ?? "");
  const groupRef = useRef<HTMLDivElement>(null);
  const authFullName = useAuthStore((s) => s.user?.full_name) ?? "";
  const { data: teacherProfile } = useTeacherProfileQuery();
  const userName = teacherProfile?.full_name || authFullName;
  const roleTitle = teacherProfile?.role_title || "Mentor";

  const initials = useMemo(() => getInitials(userName), [userName]);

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

  /* ⌘K / Ctrl+K */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Закрытие dropdown */
  useEffect(() => {
    if (!groupOpen) return;
    const onDown = (e: MouseEvent) => {
      if (groupRef.current && !groupRef.current.contains(e.target as Node)) {
        setGroupOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGroupOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [groupOpen]);

  const stagger = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.045,
        delayChildren: reduce ? 0 : 0.05,
      },
    },
  };

  const item = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: -8, filter: "blur(4px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: SOFT_SPRING,
    },
  };

  return (
    <motion.header
      initial={reduce ? false : { y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={SOFT_SPRING}
      style={{ boxShadow: reduce ? undefined : headerShadow }}
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center justify-between gap-3",
        "border-b border-[var(--border)]",
        "bg-[var(--background)]/80",
        "backdrop-blur-xl backdrop-saturate-150",
        "px-4 sm:gap-4 sm:px-6 lg:px-8",
      )}
    >
      {/* ── LEFT: burger + search ── */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
      >
        {/* Mobile burger */}
        <motion.button
          variants={item}
          type="button"
          onClick={onOpenMobileMenu}
          whileHover={reduce ? undefined : { scale: 1.05 }}
          whileTap={reduce ? undefined : { scale: 0.94 }}
          transition={SPRING}
          className={cn(
            "lg:hidden inline-flex items-center justify-center rounded-[12px] p-2",
            "border border-[var(--border)] bg-[var(--card)]",
            "ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]",
            "shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.10)]",
            "text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]",
          )}
          aria-label={t("common.openMenu", "Открыть меню")}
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
                <X className="h-5 w-5" />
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
                <Menu className="h-5 w-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* ── ГЛАВНЫЙ ЭЛЕМЕНТ: Поиск ── */}
        <motion.div
          variants={item}
          className="group relative min-w-0 flex-1 max-w-md"
        >
          {/* Glow под полем при фокусе */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -inset-px rounded-[15px] opacity-0
                       transition-opacity duration-300 group-focus-within:opacity-100"
            style={{
              background:
                "radial-gradient(60% 120% at 50% 50%, color-mix(in srgb, #00B533 22%, transparent), transparent 70%)",
            }}
          />

          <Search
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2",
              "text-[var(--muted-foreground)] transition-colors",
              "group-focus-within:text-[#00B533]",
            )}
          />

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("common.search", "Qidirish...")}
            aria-label={t("common.search", "Поиск")}
            className={cn(
              "w-full rounded-[14px] py-2 pl-10 pr-16 text-xs sm:text-sm",
              "border border-[var(--border)] bg-[var(--card)]/80",
              "ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
              "backdrop-blur-xl outline-none transition-all duration-200",
              "focus:border-[#00B533] focus:ring-2 focus:ring-[#00B533]/20",
              "placeholder:text-[var(--muted-foreground)]",
            )}
          />

          <div className="absolute inset-y-0 right-2 flex items-center gap-1">
            <AnimatePresence mode="wait" initial={false}>
              {query ? (
                <motion.button
                  key="clear"
                  type="button"
                  initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label={t("common.clear", "Очистить")}
                  className="rounded-md p-1 text-[var(--muted-foreground)] transition-colors
                             hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  <X className="h-3.5 w-3.5" />
                </motion.button>
              ) : (
                <motion.kbd
                  key="kbd"
                  initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                  className="hidden sm:inline-flex items-center rounded-md
                             border border-white/10 dark:border-white/[0.06]
                             bg-[var(--muted)] px-1.5 py-0.5
                             text-[10px] font-semibold text-[var(--muted-foreground)] tabular-nums
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                >
                  ⌘ K
                </motion.kbd>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>

      {/* ── RIGHT: group selector → language → theme → bell → profile ── */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="flex shrink-0 items-center gap-1.5 sm:gap-2"
      >
        {/* ── Селектор группы (вплотную к LanguageSwitcher) ── */}
        <motion.div
          variants={item}
          ref={groupRef}
          className="relative hidden md:block shrink-0"
        >
          <button
            type="button"
            onClick={() => setGroupOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={groupOpen}
            className={cn(
              "inline-flex items-center gap-2 rounded-[14px] px-3 py-2",
              "border border-[var(--border)] bg-[var(--card)]/80",
              "ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl",
              "text-xs sm:text-sm font-medium text-[var(--foreground)]",
              "transition-all duration-200",
              "hover:border-[#00B533] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]/40",
            )}
          >
            <span className="relative inline-flex">
              <Users className="h-4 w-4 text-[#00B533]" />
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#00B533]">
                <span className="absolute inset-0 rounded-full bg-[#00B533]/60 animate-ping" />
              </span>
            </span>
            <span className="max-w-[160px] truncate">{activeGroup || "—"}</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-[var(--muted-foreground)] transition-transform duration-200",
                groupOpen && "rotate-180",
              )}
            />
          </button>

          <AnimatePresence>
            {groupOpen && (
              <motion.ul
                role="listbox"
                initial={reduce ? false : { opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "absolute right-0 mt-2 z-50 min-w-[220px] overflow-hidden rounded-[14px] p-1.5",
                  "border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-xl",
                  "shadow-[0_12px_32px_rgba(0,0,0,0.18)]",
                )}
              >
                {groups.map((group) => {
                  const active = group === activeGroup;
                  return (
                    <li key={group} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGroup(group);
                          setGroupOpen(false);
                        }}
                        className={cn(
                          "relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm",
                          "transition-colors duration-150",
                          active
                            ? "font-semibold text-[#00b533]"
                            : "text-[var(--foreground)] hover:bg-[var(--muted)]",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="group-active-pill"
                            transition={SPRING}
                            className="absolute inset-0 rounded-lg bg-[#00b533]/12"
                          />
                        )}
                        <span className="relative z-10 truncate">{group}</span>
                        {active && (
                          <Check className="relative z-10 h-4 w-4 shrink-0" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Separator между группой и языком */}
        <motion.span
          variants={item}
          aria-hidden
          className="hidden md:block h-6 w-px bg-[var(--border)] mx-1"
        />

        {/* Язык + тема */}
        <motion.div
          variants={item}
          className="hidden sm:flex items-center gap-1.5"
        >
          <LanguageSwitcher />
          <ThemeToggle />
        </motion.div>

        {/* Separator перед Bell */}
        <motion.span
          variants={item}
          aria-hidden
          className="hidden sm:block h-6 w-px bg-[var(--border)] mx-1"
        />

        {/* Уведомления */}
        <motion.div variants={item}>
          <Link
            to="/teacher/notifications"
            className={cn(
              "relative inline-flex h-9 w-9 items-center justify-center rounded-[12px]",
              "border border-transparent text-[var(--muted-foreground)]",
              "transition-[border-color,background-color,color,box-shadow] duration-300",
              "hover:border-[var(--border)] hover:bg-[var(--card)]",
              "hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]",
              "hover:text-[var(--foreground)]",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]",
            )}
            aria-label={t("common.notifications", "Уведомления")}
          >
            <motion.span
              whileHover={reduce ? undefined : { rotate: -12 }}
              whileTap={reduce ? undefined : { rotate: 12, scale: 0.92 }}
              transition={SPRING}
              className="inline-flex"
            >
              <Bell className="h-4 w-4" />
            </motion.span>
            <motion.span
              aria-hidden
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ ...SPRING, delay: 0.25 }}
              className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#00B533]
                         shadow-[0_0_6px_#00B533]"
            >
              <span className="absolute inset-0 rounded-full bg-[#00B533]/60 animate-ping" />
            </motion.span>
          </Link>
        </motion.div>

        {/* Профиль */}
        <motion.div variants={item}>
          <Link
            to="/teacher/settings"
            className={cn(
              "ml-1 inline-flex items-center gap-2 rounded-[14px] pl-1.5 pr-2.5 py-1.5",
              "bg-[#00b533]/10 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]",
              "transition-colors hover:bg-[#00b533]/15",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]",
            )}
            aria-label={t("common.profile", "Профиль")}
          >
            <span
              className="relative grid place-items-center size-7 rounded-full bg-[#00b533] text-white
                         text-[11px] font-bold leading-none shadow-[0_0_10px_rgba(0,181,51,0.4)]"
              aria-hidden="true"
            >
              {teacherProfile?.avatar_url ? (
                <img
                  src={teacherProfile.avatar_url}
                  alt={userName}
                  className="size-full rounded-full object-cover"
                />
              ) : (
                initials
              )}
              <span
                className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full
                               border-2 border-[var(--card)] bg-[#00b533]"
              />
            </span>
            <span className="hidden lg:flex flex-col items-start leading-tight">
              <span className="text-[13px] font-semibold text-[var(--foreground)] max-w-[140px] truncate">
                {userName}
              </span>
              <span className="text-[10px] font-medium tracking-wide text-[#00b533]">
                {roleTitle}
              </span>
            </span>
          </Link>
        </motion.div>
      </motion.div>
    </motion.header>
  );
}
