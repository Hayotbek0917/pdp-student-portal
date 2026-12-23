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
      card: "border-[var(--dd-red)]/60 bg-[var(--dd-red-soft)]/15",
      iconBox: "bg-[var(--dd-red-soft)] text-[var(--dd-red)]",
      dot: "bg-[var(--dd-red)]",
      badge: "bg-[var(--dd-red-soft)] text-[var(--dd-red)]",
      button:
        "border border-[var(--dd-red)]/50 text-[var(--dd-red)] hover:bg-[var(--dd-red-soft)]",
    };
  }
  if (tone === "amber") {
    return {
      card: "border-[var(--dd-amber)]/60 bg-[var(--dd-amber-soft)]/10",
      iconBox: "bg-[var(--dd-amber-soft)] text-[var(--dd-amber)]",
      dot: "bg-[var(--dd-amber)]",
      badge: "bg-[var(--dd-amber-soft)] text-[var(--dd-amber)]",
      button:
        "border border-[var(--dd-amber)]/50 text-[var(--dd-amber)] hover:bg-[var(--dd-amber-soft)]",
    };
  }
  return {
    card: "border-[var(--dd-border)] bg-[var(--dd-card)]",
    iconBox: "bg-[var(--dd-track)] text-[var(--dd-muted)]",
    dot: "bg-[var(--dd-muted)]",
    badge: "bg-[var(--dd-track)] text-[var(--dd-muted)]",
    button:
      "border border-[var(--dd-border)] text-[var(--dd-muted)] hover:text-[var(--dd-text)] hover:border-[var(--dd-text)]/30",
  };
}

/* ---------------- Page ---------------- */
export default function DirectorNotifciation() {
  const reduced = useReducedMotion();
  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen bg-[var(--dd-bg)] px-4 py-5 text-[var(--dd-text)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className="flex flex-wrap items-start justify-between gap-3"
        >
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Bildirishnomalar</h1>
            <p className="mt-1 text-xs text-[var(--dd-muted)] sm:text-sm">
              Direktor e’tiborini talab qiluvchi ogohlantirishlar va tizim
              xabarlari
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--dd-green-soft)] px-3 text-xs font-medium text-[var(--dd-green)]">
            <span className="size-2 rounded-full bg-[var(--dd-green)]" />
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
                className={`flex flex-col gap-4 rounded-2xl border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${styles.card}`}
              >
                {/* Left: icon + text */}
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <div
                    className={`grid size-11 shrink-0 place-items-center rounded-xl ${styles.iconBox}`}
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
                      <h3 className="text-sm font-semibold sm:text-base">
                        {n.title}
                      </h3>
                      {n.unread && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${styles.badge}`}
                        >
                          O‘qilmagan
                        </span>
                      )}
                    </div>

                    <p className="mt-1 max-w-3xl text-xs text-[var(--dd-muted)] sm:text-sm">
                      {n.description}
                    </p>

                    <p className="mt-1 text-[11px] text-[var(--dd-muted)]/80">
                      {n.time}
                    </p>
                  </div>
                </div>

                {/* Right: action */}
                <div className="shrink-0 sm:pl-4">
                  <button
                    type="button"
                    className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-medium transition-transform hover:scale-[1.03] active:scale-[0.98] sm:w-auto ${
                      isFilledGreen
                        ? "bg-[var(--dd-green)] text-[#04140c]"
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
