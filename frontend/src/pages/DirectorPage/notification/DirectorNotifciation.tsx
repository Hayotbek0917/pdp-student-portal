// src/pages/director/DirectorNotifciation.tsx
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Contact,
  Wallet,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------- Types & mock data ---------------- */
type NotifTone = "red" | "amber" | "neutral";

type NotificationItem = {
  id: number;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  tone: NotifTone;
  icon: React.ReactNode;
  actionLabel: string;
  actionStyle: "outline" | "filled" | "ghost";
};

const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    title: "Muddati o‘tgan qarzdorliklar",
    description:
      "42 nafar talabada jami 184.5 mln so‘m muddati o‘tgan to‘lov mavjud. Eng yuqori qarzdorlik Chilonzor filialida.",
    time: "15 daqiqa oldin",
    unread: true,
    tone: "red",
    icon: <Wallet className="size-5" />,
    actionLabel: "Qarzdorlikni ko‘rish",
    actionStyle: "outline",
  },
  {
    id: 2,
    title: "Qayta ishlanmagan lidlar",
    description: "24 ta yangi murojaat javob kutmoqda",
    time: "42 daqiqa oldin",
    unread: true,
    tone: "amber",
    icon: <Contact className="size-5" />,
    actionLabel: "Qabul va CRM ga o‘tish",
    actionStyle: "outline",
  },
  {
    id: 3,
    title: "Frontend F-28 guruhida davomat pasaydi",
    description:
      "Chilonzor filialidagi Frontend F-28 guruhida (o‘qituvchi: Dilshod Orifov) davomat 64.5% ga tushdi.",
    time: "1 soat oldin",
    unread: true,
    tone: "red",
    icon: <CalendarDays className="size-5" />,
    actionLabel: "Guruhni ko‘rish",
    actionStyle: "filled",
  },
  {
    id: 4,
    title: "Chilonzor filiali oylik ko‘rsatkichlari yangilandi",
    description:
      "Filialda 3,420 nafar faol talaba va 940 mln so‘m oylik tushum qayd etildi.",
    time: "20 dekabr, 10:00 · O‘qilgan",
    unread: false,
    tone: "neutral",
    icon: <Building2 className="size-5" />,
    actionLabel: "Filialni ko‘rish",
    actionStyle: "ghost",
  },
];

/* ---------------- UI bits ---------------- */
function toneStyles(tone: NotifTone) {
  if (tone === "red") {
    return {
      card: "border-[var(--destructive)]/50 bg-[color-mix(in_srgb,var(--destructive)_6%,transparent)]",
      iconBox:
        "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] text-[var(--destructive)]",
      dot: "bg-[var(--destructive)]",
      badge:
        "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] text-[var(--destructive)]",
      button:
        "border border-[var(--destructive)]/50 text-[var(--destructive)] hover:bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)]",
    };
  }
  if (tone === "amber") {
    return {
      card: "border-[var(--warning)]/50 bg-[color-mix(in_srgb,var(--warning)_8%,transparent)]",
      iconBox:
        "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-[var(--warning)]",
      dot: "bg-[var(--warning)]",
      badge:
        "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-[var(--warning)]",
      button:
        "border border-[var(--warning)]/50 text-[var(--warning)] hover:bg-[color-mix(in_srgb,var(--warning)_15%,transparent)]",
    };
  }
  return {
    card: "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]",
    iconBox: "bg-[var(--pdp-stat-divider)] text-[var(--muted-foreground)]",
    dot: "bg-[var(--muted-foreground)]",
    badge: "bg-[var(--pdp-stat-divider)] text-[var(--muted-foreground)]",
    button:
      "border border-[var(--pdp-card-border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--pdp-card-hover-br)]",
  };
}

/* ---------------- Page ---------------- */
export default function DirectorNotifciation() {
  const reduced = useReducedMotion() ?? false;
  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <div className="pdp-app-bg min-h-screen px-4 py-5 tabular-nums text-[var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className="flex flex-wrap items-start justify-between gap-3"
        >
          <div>
            <h1 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-3xl">
              Bildirishnomalar
            </h1>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
              Direktor e’tiborini talab qiluvchi ogohlantirishlar va tizim
              xabarlari
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--pdp-stat-accent-soft)] px-3 text-xs font-semibold text-[var(--pdp-stat-success)]">
            <span className="size-2 rounded-full bg-[var(--pdp-stat-success)]" />
            {unreadCount} ta o‘qilmagan
          </span>
        </motion.div>

        {/* Notifications list */}
        <ul className="mt-5 space-y-3">
          {NOTIFICATIONS.map((n, i) => {
            const styles = toneStyles(n.tone);
            const isFilledGreen = n.actionStyle === "filled";

            return (
              <motion.li
                key={n.id}
                initial={reduced ? false : { opacity: 0, y: 14, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 240,
                  damping: 24,
                  delay: i * 0.05,
                }}
                whileHover={reduced ? undefined : { y: -2 }}
                className={`group relative flex flex-col gap-4 overflow-hidden rounded-[28px] border px-4 py-4 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:shadow-[var(--pdp-card-hover-sh)] sm:flex-row sm:items-center sm:justify-between sm:px-5 ${styles.card}`}
              >
                {/* Верхний блик */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
                />

                {/* Left: icon + text */}
                <div className="relative z-20 flex min-w-0 items-start gap-3 sm:gap-4">
                  <div
                    className={`grid size-11 shrink-0 place-items-center rounded-2xl ${styles.iconBox}`}
                  >
                    {n.icon}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {n.unread && (
                        <span
                          className={`size-2 shrink-0 rounded-full ${styles.dot}`}
                        />
                      )}
                      <h3 className="font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                        {n.title}
                      </h3>
                      {n.unread && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${styles.badge}`}
                        >
                          O‘qilmagan
                        </span>
                      )}
                    </div>

                    <p className="mt-1 max-w-3xl text-xs text-[var(--muted-foreground)] sm:text-sm">
                      {n.description}
                    </p>

                    <p className="mt-1 text-[11px] text-[var(--muted-foreground)]/80">
                      {n.time}
                    </p>
                  </div>
                </div>

                {/* Right: action */}
                <div className="relative z-20 shrink-0 sm:pl-4">
                  <button
                    type="button"
                    className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-transform hover:scale-[1.03] active:scale-[0.98] sm:w-auto ${
                      isFilledGreen
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : styles.button
                    }`}
                  >
                    {n.actionLabel}
                    {n.actionStyle !== "ghost" && (
                      <ArrowRight className="size-3.5" />
                    )}
                  </button>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
