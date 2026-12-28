// ParentHeader.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, Check, ChevronDown, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export interface ParentHeaderProps {
  onOpenMobileMenu?: () => void;
  isMobileOpen?: boolean;
}

interface Child {
  id: string;
  full_name: string;
}

const MOCK_CHILDREN: Child[] = [
  { id: "1", full_name: "Madina Karimova (Web #08)" },
  { id: "2", full_name: "Aziz Karimov (Web #12)" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;
const SPRING = { type: "spring", stiffness: 300, damping: 28 } as const;

const WEEKDAYS = [
  "Yakshanba",
  "Dushanba",
  "Seshanba",
  "Chorshanba",
  "Payshanba",
  "Juma",
  "Shanba",
];
const MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentabr",
  "Oktabr",
  "Noyabr",
  "Dekabr",
];

export function ParentHeader({
  onOpenMobileMenu,
  isMobileOpen,
}: ParentHeaderProps) {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;

  const [children] = useState<Child[]>(MOCK_CHILDREN);
  const [activeChildId, setActiveChildId] = useState<string | null>(
    MOCK_CHILDREN[0]?.id ?? null,
  );
  const [childOpen, setChildOpen] = useState(false);
  const childRef = useRef<HTMLDivElement>(null);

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

  const fullName = "Dilshod Karimov";
  const initials = "DK";

  const now = new Date();
  const dateLabel = `${WEEKDAYS[now.getDay()]}, ${now.getDate()}-${MONTHS[now.getMonth()]}, ${now.getFullYear()}`;

  return (
    <header className="relative z-30 flex w-full items-center justify-between gap-4 border-b border-white/10 bg-[#0b0f14] px-4 py-3.5 sm:px-6 lg:px-8">
      {/* Left: title + date */}
      <div className="min-w-0">
        <h1 className="text-[20px] font-bold tracking-tight text-white sm:text-[22px]">
          {t("parent.header.title", "Nazorat paneli")}
        </h1>
        <p className="mt-0.5 truncate text-[12px] font-medium text-white/55">
          {dateLabel}
        </p>
      </div>

      {/* Right: child pill + bell + profile */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        {/* Child selector pill */}
        <div ref={childRef} className="relative">
          <button
            type="button"
            onClick={() => setChildOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={childOpen}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 text-[13px] font-semibold text-white transition-colors hover:border-white/20"
          >
            <span className="grid size-5 place-items-center rounded-full bg-[#00b533]/15 text-[#00b533]">
              <User className="size-3" aria-hidden="true" />
            </span>
            <span className="hidden max-w-[220px] truncate sm:inline">
              {activeChild ? activeChild.full_name : "—"}
            </span>
            <span className="max-w-[120px] truncate sm:hidden">
              {activeChild ? activeChild.full_name.split(" ")[0] : "—"}
            </span>
            <ChevronDown
              className={`size-3.5 text-white/55 transition-transform duration-200 ${
                childOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {childOpen && (
              <motion.ul
                role="listbox"
                aria-label="Farzandni tanlash"
                initial={reduce ? false : { opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                transition={GLIDE}
                className="absolute right-0 z-50 mt-2 min-w-[240px] origin-top-right rounded-[14px] border border-white/10 bg-[#0b0f14] p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
              >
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
                        className={`flex w-full items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left text-[13px] transition-colors ${
                          active
                            ? "bg-[#00b533]/12 font-semibold text-[#00b533]"
                            : "text-white hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className="truncate">{child.full_name}</span>
                        {active && (
                          <Check
                            className="size-4 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        {/* Bell */}
        <Link
          to="/parent/notifications"
          aria-label={t("common.notifications", "Bildirishnomalar")}
          className="relative grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white transition-colors hover:border-white/20"
        >
          <Bell className="size-4" aria-hidden="true" />
          <span className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-[#00b533] shadow-[0_0_6px_#00b533]" />
        </Link>

        {/* Divider */}
        <span
          aria-hidden="true"
          className="hidden h-8 w-px bg-white/10 sm:block"
        />

        {/* Profile */}
        <Link to="/parent/profile" className="flex items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#00b533]/40 bg-[#00b533]/15 text-[13px] font-bold text-[#00b533]">
            {initials || <User className="size-4" aria-hidden="true" />}
          </span>
          <span className="hidden min-w-0 flex-col items-start leading-tight lg:flex">
            <span className="max-w-[140px] truncate text-[13px] font-bold text-white">
              {fullName}
            </span>
            <span className="text-[11px] font-medium text-[#00b533]">
              {t("roles.parent", "Ota-ona")}
            </span>
          </span>
        </Link>
      </div>
    </header>
  );
}

export default ParentHeader;
