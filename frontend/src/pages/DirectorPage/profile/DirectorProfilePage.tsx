// src/pages/director/DirectorProfilePage.tsx
import { useState } from "react";
import {
  Camera,
  Check,
  Clock,
  Edit3,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------- Types & mock ---------------- */
type ActivityItem = {
  id: number;
  action: string;
  target: string;
  time: string;
  tone: "green" | "amber" | "neutral";
};

const ACTIVITY: ActivityItem[] = [
  {
    id: 1,
    action: "Filial hisobotini tasdiqladi",
    target: "Chilonzor filiali · Noyabr",
    time: "2 soat oldin",
    tone: "green",
  },
  {
    id: 2,
    action: "Yangi filial rahbarini tayinladi",
    target: "Yunusobod filiali · Javohir Tursunov",
    time: "Kecha, 16:40",
    tone: "amber",
  },
  {
    id: 3,
    action: "Tizimga kirdi",
    target: "Chrome · Windows 11",
    time: "Kecha, 09:12",
    tone: "neutral",
  },
  {
    id: 4,
    action: "Xodimlar ruxsatlarini o‘zgartirdi",
    target: "CRM menejeri roli",
    time: "20 dekabr, 14:25",
    tone: "neutral",
  },
];

/* ---------------- CARD class ---------------- */
const CARD =
  "relative overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-shadow)]";

/* ---------------- UI bits ---------------- */
function InfoRow({
  icon,
  label,
  value,
  delay,
  reduced,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  delay: number;
  reduced: boolean;
}) {
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      className="flex items-center gap-3 rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-2.5"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-[var(--foreground)]">
          {value}
        </p>
      </div>
    </motion.div>
  );
}

function ActivityRow({
  item,
  delay,
  reduced,
}: {
  item: ActivityItem;
  delay: number;
  reduced: boolean;
}) {
  const toneColor = {
    green: "var(--pdp-stat-success)",
    amber: "var(--warning)",
    neutral: "var(--muted-foreground)",
  }[item.tone];

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay }}
      className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
    >
      <span
        className="mt-1.5 size-2 shrink-0 rounded-full"
        style={{
          background: toneColor,
          boxShadow: `0 0 8px ${toneColor}`,
        }}
      />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[var(--foreground)] sm:text-sm">
          {item.action}
        </p>
        <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
          {item.target}
        </p>
      </div>
      <span className="shrink-0 text-[11px] text-[var(--muted-foreground)]/80">
        {item.time}
      </span>
    </motion.li>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorProfilePage() {
  const reduced = useReducedMotion() ?? false;
  const [editing, setEditing] = useState(false);

  const profile = {
    name: "Azizbek Karimov",
    role: "Bosh direktor",
    email: "a.karimov@pdp.uz",
    phone: "+998 90 123 45 67",
    location: "Toshkent, O‘zbekiston",
    joined: "2021-yil, Mart",
  };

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
              Profil
            </h1>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
              Shaxsiy ma’lumotlar, xavfsizlik va faollik tarixi
            </p>
          </div>

          <motion.button
            type="button"
            onClick={() => setEditing((v) => !v)}
            whileHover={reduced ? undefined : { y: -1, scale: 1.02 }}
            whileTap={reduced ? undefined : { scale: 0.98 }}
            className={`inline-flex h-9 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
              editing
                ? "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-success)]"
                : "bg-[var(--primary)] text-[var(--primary-foreground)]"
            }`}
          >
            {editing ? (
              <>
                <Save className="size-4" />
                Saqlash
              </>
            ) : (
              <>
                <Edit3 className="size-4" />
                Tahrirlash
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Grid */}
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          {/* LEFT: Profile card */}
          <div className="space-y-4">
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 24,
                delay: 0.04,
              }}
              className={`${CARD} p-5`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />

              {/* Avatar */}
              <div className="relative z-20 flex flex-col items-center gap-3">
                <div className="relative">
                  <div className="grid size-24 place-items-center rounded-full bg-[var(--pdp-stat-accent-soft)] text-2xl font-bold text-[var(--pdp-stat-accent-fg)] ring-2 ring-[var(--pdp-stat-accent-fg)]/30">
                    AK
                  </div>
                  {editing && (
                    <motion.button
                      type="button"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="absolute bottom-0 right-0 grid size-8 place-items-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--pdp-card-hover-shadow)]"
                      aria-label="Rasmni o‘zgartirish"
                    >
                      <Camera className="size-4" />
                    </motion.button>
                  )}
                </div>

                <div className="text-center">
                  <h2 className="font-heading text-lg font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-xl">
                    {profile.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-success)]">
                    {profile.role}
                  </p>
                </div>
              </div>

              {/* Info rows */}
              <div className="relative z-20 mt-5 space-y-2">
                <InfoRow
                  icon={<Mail className="size-4" />}
                  label="Email"
                  value={profile.email}
                  delay={0.08}
                  reduced={reduced}
                />
                <InfoRow
                  icon={<Phone className="size-4" />}
                  label="Telefon"
                  value={profile.phone}
                  delay={0.12}
                  reduced={reduced}
                />
                <InfoRow
                  icon={<MapPin className="size-4" />}
                  label="Manzil"
                  value={profile.location}
                  delay={0.16}
                  reduced={reduced}
                />
                <InfoRow
                  icon={<Clock className="size-4" />}
                  label="Qo‘shilgan sana"
                  value={profile.joined}
                  delay={0.2}
                  reduced={reduced}
                />
              </div>
            </motion.section>

            {/* Security */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 24,
                delay: 0.08,
              }}
              className={`${CARD} p-5`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />

              <div className="relative z-20 flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]">
                  <KeyRound className="size-4" />
                </span>
                <div>
                  <h3 className="font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                    Xavfsizlik
                  </h3>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Parol va kirish sozlamalari
                  </p>
                </div>
              </div>

              <div className="relative z-20 mt-4 space-y-2">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-2.5 text-left transition-colors hover:bg-[var(--pdp-stat-accent-soft)]"
                >
                  <span className="text-xs font-semibold text-[var(--foreground)]">
                    Parolni o‘zgartirish
                  </span>
                  <span className="text-[11px] text-[var(--muted-foreground)]">
                    3 oy oldin yangilangan
                  </span>
                </button>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-2.5 text-left transition-colors hover:bg-[var(--pdp-stat-accent-soft)]"
                >
                  <span className="text-xs font-semibold text-[var(--foreground)]">
                    Ikki bosqichli tasdiqlash
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--pdp-stat-success)]">
                    <Check className="size-3.5" />
                    Yoqilgan
                  </span>
                </button>
              </div>
            </motion.section>
          </div>

          {/* RIGHT: Activity + edit form */}
          <div className="space-y-4">
            {/* Edit form (if editing) */}
            {editing && (
              <motion.section
                initial={{ opacity: 0, y: 16, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 240, damping: 24 }}
                className={`${CARD} p-5`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
                />

                <div className="relative z-20 flex items-center justify-between">
                  <h3 className="font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                    Ma’lumotlarni tahrirlash
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="grid size-8 place-items-center rounded-xl text-[var(--muted-foreground)] transition-colors hover:bg-[var(--pdp-stat-divider)]"
                    aria-label="Yopish"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="relative z-20 mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                      Ism va familiya
                    </span>
                    <input
                      defaultValue={profile.name}
                      className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-3 text-xs text-[var(--foreground)] outline-none transition-colors focus:border-[var(--pdp-card-hover-br)]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                      Lavozim
                    </span>
                    <input
                      defaultValue={profile.role}
                      className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-3 text-xs text-[var(--foreground)] outline-none transition-colors focus:border-[var(--pdp-card-hover-br)]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                      Email
                    </span>
                    <input
                      defaultValue={profile.email}
                      type="email"
                      className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-3 text-xs text-[var(--foreground)] outline-none transition-colors focus:border-[var(--pdp-card-hover-br)]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                      Telefon
                    </span>
                    <input
                      defaultValue={profile.phone}
                      type="tel"
                      className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-3 text-xs text-[var(--foreground)] outline-none transition-colors focus:border-[var(--pdp-card-hover-br)]"
                    />
                  </label>
                </div>
              </motion.section>
            )}

            {/* Activity */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 24,
                delay: 0.1,
              }}
              className={`${CARD} p-5`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />

              <div className="relative z-20 flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]">
                  <User className="size-4" />
                </span>
                <div>
                  <h3 className="font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                    So‘nggi faollik
                  </h3>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Oxirgi amallar tarixi
                  </p>
                </div>
              </div>

              <ul className="relative z-20 mt-4 divide-y divide-[var(--pdp-card-border)]">
                {ACTIVITY.map((item, i) => (
                  <ActivityRow
                    key={item.id}
                    item={item}
                    delay={0.14 + i * 0.05}
                    reduced={reduced}
                  />
                ))}
              </ul>
            </motion.section>
          </div>
        </div>
      </div>
    </div>
  );
}
