// src/pages/director/DirectorSettingsPage.tsx
import { useState } from "react";
import { Check, ChevronDown, Save } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

/* ---------------- Types & mock ---------------- */
type RoleRow = {
  id: number;
  role: string;
  access: string;
  count: number;
  highlight?: boolean;
};

const ROLES: RoleRow[] = [
  {
    id: 1,
    role: "Bosh direktor",
    access: "To‘liq ruxsat",
    count: 1,
    highlight: true,
  },
  { id: 2, role: "Filial rahbari", access: "Filial boshqaruvi", count: 5 },
  { id: 3, role: "Bosh hisobchi", access: "Moliya va hisobotlar", count: 3 },
  { id: 4, role: "CRM menejeri", access: "Qabul va lidlar", count: 12 },
];

type NotifSetting = {
  id: number;
  title: string;
  subtitle: string;
  enabled: boolean;
};

const NOTIF_SETTINGS: NotifSetting[] = [
  {
    id: 1,
    title: "Muddati o‘tgan qarzdorliklar",
    subtitle: "To‘lov kechikishi 10 kundan oshganda xabar berish",
    enabled: true,
  },
  {
    id: 2,
    title: "Qayta ishlanmagan lidlar",
    subtitle: "Yangi murojaat 4 soatdan ortiq kutib qolganda",
    enabled: true,
  },
  {
    id: 3,
    title: "Past davomat ogohlantirishi",
    subtitle: "Guruh davomati 75% dan pastga tushganda",
    enabled: true,
  },
];

/* ---------------- CARD class ---------------- */
const CARD =
  "relative overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]";

/* ---------------- UI bits ---------------- */
function Field({
  label,
  value,
  delay,
  reduced,
}: {
  label: string;
  value: string;
  delay: number;
  reduced: boolean;
}) {
  return (
    <motion.label
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      className="block"
    >
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      <input
        defaultValue={value}
        className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-3 text-xs text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted-foreground)] focus:border-[var(--pdp-card-hover-br)]"
      />
    </motion.label>
  );
}

function SelectBox({
  label,
  value,
  delay,
  reduced,
}: {
  label: string;
  value: string;
  delay: number;
  reduced: boolean;
}) {
  return (
    <motion.label
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay }}
      className="block"
    >
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      <div className="relative">
        <select
          defaultValue={value}
          className="h-9 w-full appearance-none rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-3 pr-8 text-xs text-[var(--foreground)] outline-none transition-colors focus:border-[var(--pdp-card-hover-br)]"
        >
          <option className="bg-[var(--pdp-card-bg)]">{value}</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
      </div>
    </motion.label>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`grid size-6 shrink-0 place-items-center rounded-full transition-all ${
        checked
          ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
          : "border border-[var(--pdp-card-border)] bg-transparent text-transparent"
      }`}
    >
      <Check className="size-3.5" strokeWidth={3} />
    </button>
  );
}

/* ---------------- Page ---------------- */
export default function DirectorSettingsPage() {
  const reduced = useReducedMotion() ?? false;
  const [notifs, setNotifs] = useState(NOTIF_SETTINGS);

  const toggleNotif = (id: number) => {
    setNotifs((prev) =>
      prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n)),
    );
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
              Sozlamalar
            </h1>
            <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
              Shaxsiy profil, interfeys tili, bildirishnoma qoidalari va rollar
              boshqaruvi
            </p>
          </div>
          <button
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <Save className="size-4" />
            O‘zgarishlarni saqlash
          </button>
        </motion.div>

        {/* Grid */}
        <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_1fr]">
          {/* LEFT column */}
          <div className="space-y-4">
            {/* Profile */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 24,
                delay: 0.04,
              }}
              className={`${CARD} p-4 sm:p-5`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <div className="relative z-20 flex items-center gap-3">
                <div className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--pdp-stat-accent-soft)] text-sm font-bold text-[var(--pdp-stat-accent-fg)] ring-1 ring-[var(--pdp-stat-accent-fg)]/30">
                  AK
                </div>
                <div>
                  <h2 className="font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                    Profil ma’lumotlari
                  </h2>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Bosh direktor hisobi
                  </p>
                </div>
              </div>

              <div className="relative z-20 mt-4 grid gap-3 sm:grid-cols-2">
                <Field
                  label="Ism va familiya"
                  value="Azizbek Karimov"
                  delay={0.08}
                  reduced={reduced}
                />
                <Field
                  label="Lavozim"
                  value="Bosh direktor"
                  delay={0.12}
                  reduced={reduced}
                />
                <Field
                  label="Elektron pochta"
                  value="a.karimov@pdp.uz"
                  delay={0.16}
                  reduced={reduced}
                />
                <Field
                  label="Telefon raqam"
                  value="+998 90 123 45 67"
                  delay={0.2}
                  reduced={reduced}
                />
              </div>
            </motion.section>

            {/* Language & region */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 24,
                delay: 0.08,
              }}
              className={`${CARD} p-4 sm:p-5`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <h2 className="relative z-20 font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                Til va hududiy sozlamalar
              </h2>
              <p className="relative z-20 mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                Panel interfeysi va hisobotlar uchun asosiy til
              </p>

              <div className="relative z-20 mt-4 grid gap-3 sm:grid-cols-2">
                <SelectBox
                  label="Interfeys tili"
                  value="O‘zbekcha (lotin)"
                  delay={0.12}
                  reduced={reduced}
                />
                <SelectBox
                  label="Asosiy valyuta"
                  value="UZS (so‘m)"
                  delay={0.16}
                  reduced={reduced}
                />
              </div>
            </motion.section>
          </div>

          {/* RIGHT column */}
          <div className="space-y-4">
            {/* Notifications */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 24,
                delay: 0.06,
              }}
              className={`${CARD} p-4 sm:p-5`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <h2 className="relative z-20 font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                Bildirishnoma sozlamalari
              </h2>
              <p className="relative z-20 mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                Qaysi hodisalar haqida tezkor ogohlantirish olishni tanlang
              </p>

              <ul className="relative z-20 mt-4 divide-y divide-[var(--pdp-card-border)]">
                {notifs.map((n, i) => (
                  <motion.li
                    key={n.id}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: 0.1 + i * 0.04 }}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--foreground)] sm:text-sm">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                        {n.subtitle}
                      </p>
                    </div>
                    <Toggle
                      checked={n.enabled}
                      onChange={() => toggleNotif(n.id)}
                    />
                  </motion.li>
                ))}
              </ul>
            </motion.section>

            {/* Roles */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 240,
                damping: 24,
                delay: 0.1,
              }}
              className={`${CARD} overflow-hidden`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <div className="relative z-20 px-4 py-3 sm:px-5">
                <h2 className="font-heading text-sm font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-base">
                  Rollar va ruxsatlar
                </h2>
                <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                  Tizim foydalanuvchilarining kirish huquqlari
                </p>
              </div>

              <div className="relative z-20 hidden grid-cols-[1.2fr_1.2fr_0.5fr] items-center gap-3 border-y border-[var(--pdp-card-border)] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)] sm:grid sm:px-5">
                <span>Rol</span>
                <span>Ruxsat darajasi</span>
                <span className="text-right">Xodimlar</span>
              </div>

              <ul className="relative z-20">
                {ROLES.map((r, i) => (
                  <motion.li
                    key={r.id}
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: 0.14 + i * 0.04 }}
                    className="grid grid-cols-1 gap-1.5 border-b border-[var(--pdp-card-border)] px-4 py-3 text-xs last:border-b-0 transition-colors duration-200 hover:bg-[var(--pdp-stat-accent-soft)] sm:grid-cols-[1.2fr_1.2fr_0.5fr] sm:items-center sm:gap-3 sm:px-5"
                  >
                    <span className="font-semibold text-[var(--foreground)]">
                      {r.role}
                    </span>
                    <span
                      className={
                        r.highlight
                          ? "font-semibold text-[var(--pdp-stat-success)]"
                          : "text-[var(--muted-foreground)]"
                      }
                    >
                      {r.access}
                    </span>
                    <span className="font-semibold tabular-nums text-[var(--foreground)] sm:text-right">
                      {r.count}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </motion.section>
          </div>
        </div>
      </div>
    </div>
  );
}
