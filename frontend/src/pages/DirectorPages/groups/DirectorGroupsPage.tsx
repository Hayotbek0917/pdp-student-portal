// src/pages/director/DirectorGroupsPage.tsx
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  User,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useNavigate, useParams } from "react-router-dom";

/* ---------------- Types & mock ---------------- */
type WeekPoint = {
  label: string;
  value: number;
  tone: "green" | "amber" | "red";
};

const WEEK_DATA: WeekPoint[] = [
  { label: "1-hafta", value: 88, tone: "green" },
  { label: "2-hafta", value: 85, tone: "green" },
  { label: "3-hafta", value: 82, tone: "green" },
  { label: "4-hafta", value: 74, tone: "amber" },
  { label: "5-hafta", value: 68, tone: "red" },
  { label: "6-hafta", value: 64.5, tone: "red" },
];

type DebtorRow = {
  id: number;
  name: string;
  phone: string;
  missed: number;
  reason: string;
  paid: boolean;
};

const DEBTORS: DebtorRow[] = [
  {
    id: 1,
    name: "Jasur Abdullayev",
    phone: "+998 90 412 33 19",
    missed: 5,
    reason: "Sababsiz, aloqaga chiqilmadi",
    paid: false,
  },
  {
    id: 2,
    name: "Aziza Tursunova",
    phone: "+998 94 610 22 47",
    missed: 4,
    reason: "Ish jadvali o‘zgargan",
    paid: false,
  },
  {
    id: 3,
    name: "Sardorbek Valiyev",
    phone: "+998 93 204 88 12",
    missed: 3,
    reason: "Universitet imtihonlari",
    paid: true,
  },
  {
    id: 4,
    name: "Umidjon Rahmatov",
    phone: "+998 99 315 67 09",
    missed: 2,
    reason: "Sog‘liq tufayli",
    paid: true,
  },
];

/* ---------------- Helpers ---------------- */
const SLUG_TO_GROUP: Record<string, string> = {
  "frontend-f-28": "Frontend F-28",
  "python-p-19": "Python P-19",
  "mobile-m-14": "Mobile M-14",
  "backend-b-31": "Backend B-31",
  "ui-ux-design-d-09": "UI/UX Design D-09",
  "ui-ux-design-d-11": "UI/UX Design D-11",
  "backend-b-34": "Backend B-34",
  "frontend-f-32": "Frontend F-32",
};

const toneBg = (tone: WeekPoint["tone"]) =>
  tone === "green"
    ? "bg-[var(--pdp-stat-success)]"
    : tone === "amber"
      ? "bg-[var(--warning)]"
      : "bg-[var(--destructive)]";

/* ---------------- Component ---------------- */
export default function DirectorGroupsPage() {
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const { groupSlug } = useParams<{ groupSlug: string }>();
  const [query] = useState("");

  const groupTitle = SLUG_TO_GROUP[groupSlug ?? ""] ?? "Frontend F-28";

  const filteredDebtors = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEBTORS;
    return DEBTORS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.phone.replace(/\s/g, "").includes(q.replace(/\s/g, "")),
    );
  }, [query]);

  return (
    <div className="pdp-app-bg min-h-screen px-4 py-6 tabular-nums text-[var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/director/groups")}
              className="flex h-11 items-center gap-2 rounded-xl
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold
                         text-[var(--foreground)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_8px_rgba(0,0,0,0.06)]
                         transition-[border-color,box-shadow] duration-300
                         hover:border-[var(--pdp-card-hover-br)]
                         hover:shadow-[var(--pdp-card-hover-sh)]"
            >
              <ArrowLeft className="size-5" />
              Orqaga
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex h-10 items-center gap-2 rounded-full
                             bg-[var(--destructive)]/10 px-4 text-sm
                             font-semibold text-[var(--destructive)]"
            >
              <AlertTriangle className="size-4" />
              Past davomat · 64.5%
            </span>
            <button
              type="button"
              className="flex h-10 items-center gap-2 rounded-full
                         bg-[var(--primary)] px-4 text-sm font-semibold
                         text-[var(--primary-foreground)]
                         transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <Send className="size-4" />
              O‘qituvchiga xabar yuborish
            </button>
          </div>
        </div>

        {/* Group + Teacher */}
        <div className="mt-5 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          {/* Group card */}
          <motion.section
            initial={reduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
            whileHover={reduced ? undefined : { y: -2 }}
            className="group relative overflow-hidden rounded-[32px]
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] px-5 py-5 sm:px-7 sm:py-6
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                       transition-[border-color,box-shadow,transform] duration-500
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:shadow-[var(--pdp-card-hover-sh)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/30 to-transparent
                         dark:via-white/20"
            />

            <div className="relative z-20 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h1
                  className="font-heading text-2xl font-extrabold tracking-[-0.02em]
                               text-[var(--foreground)] sm:text-3xl"
                >
                  {groupTitle}
                </h1>
                <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
                  Chilonzor filiali · O‘qituvchi: Chorshanba / Juma, 18:30 · 24
                  nafar talaba
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p
                  className="text-sm font-semibold uppercase tracking-[0.12em]
                              text-[var(--pdp-stat-fg-muted)]"
                >
                  Joriy davomat
                </p>
                <p
                  className="text-3xl font-bold tabular-nums tracking-[-0.02em]
                              text-[var(--destructive)] sm:text-4xl
                              [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
                >
                  64.5%
                </p>
              </div>
            </div>

            <div className="relative z-20 mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-[var(--muted-foreground)]">
                  O‘rtacha filial davomati
                </p>
                <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                  91.8%
                </p>
              </div>
              <div>
                <p className="text-sm text-[var(--muted-foreground)]">
                  Oxirgi darsda kelmaganlar
                </p>
                <p className="mt-1 text-lg font-semibold text-[var(--warning)]">
                  6 nafar talaba
                </p>
              </div>
              <div>
                <p className="text-sm text-[var(--muted-foreground)]">
                  Keyingi dars
                </p>
                <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                  4-noy (Payshanba)
                </p>
              </div>
            </div>
          </motion.section>

          {/* Teacher card */}
          <motion.section
            initial={reduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 240,
              damping: 24,
              delay: 0.06,
            }}
            whileHover={reduced ? undefined : { y: -2 }}
            className="group relative overflow-hidden rounded-[32px]
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] px-5 py-5 sm:px-7 sm:py-6
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                       transition-[border-color,box-shadow,transform] duration-500
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:shadow-[var(--pdp-card-hover-shadow)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/30 to-transparent
                         dark:via-white/20"
            />

            <div className="relative z-20">
              <p
                className="text-sm font-semibold uppercase tracking-[0.12em]
                            text-[var(--pdp-stat-fg-muted)]"
              >
                Guruh o‘qituvchisi
              </p>
              <div className="mt-3 flex items-center gap-4">
                <div
                  className="grid size-14 shrink-0 place-items-center rounded-full
                                bg-[var(--pdp-stat-accent-soft)] text-base font-bold
                                text-[var(--pdp-stat-accent-fg)]"
                >
                  DO
                </div>
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold text-[var(--foreground)]">
                    Dilshod Orifov
                  </p>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Senior Frontend Mentor
                  </p>
                </div>
              </div>
              <div className="mt-5 border-t border-[var(--pdp-card-border)] pt-4">
                <p className="text-base tabular-nums text-[var(--muted-foreground)]">
                  +998 90 771 24 00
                </p>
              </div>
            </div>
          </motion.section>
        </div>

        {/* Attendance dynamics */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 24,
            delay: 0.08,
          }}
          className="group relative mt-5 overflow-hidden rounded-[32px]
                     border border-[var(--pdp-card-border)]
                     bg-[var(--pdp-card-bg)] px-5 py-5 sm:px-7 sm:py-6
                     ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                     transition-[border-color,box-shadow] duration-500
                     hover:border-[var(--pdp-card-hover-br)]
                     hover:shadow-[var(--pdp-card-hover-sh)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px
                       bg-gradient-to-r from-transparent via-white/30 to-transparent
                       dark:via-white/20"
          />

          <div className="relative z-20 flex items-start justify-between gap-3">
            <div>
              <h2
                className="font-heading text-lg font-extrabold tracking-[-0.02em]
                             text-[var(--foreground)] sm:text-xl"
              >
                So‘nggi 6 haftalik davomat dinamikasi
              </h2>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                O‘rtacha ko‘rsatkich 88% dan 64.5% gacha pasaygan
              </p>
            </div>
            <span
              className="shrink-0 rounded-full bg-[var(--destructive)]/10 px-3 py-1
                             text-sm font-semibold text-[var(--destructive)]"
            >
              -23.5 pp pasayish
            </span>
          </div>

          {/* Chart */}
          <div className="relative z-20 mt-6 grid grid-cols-6 gap-3 sm:gap-5">
            {WEEK_DATA.map((w, i) => {
              const h = Math.max(6, Math.round((w.value / 100) * 100));
              return (
                <motion.div
                  key={w.label}
                  className="flex flex-col items-center gap-2"
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.1 + i * 0.05 }}
                >
                  <span
                    className="text-sm font-semibold tabular-nums
                                   text-[var(--pdp-stat-fg)]"
                  >
                    {w.value}%
                  </span>
                  <div className="flex h-40 w-full max-w-[52px] items-end sm:h-52">
                    <motion.div
                      className={`w-full rounded-t-md ${toneBg(w.tone)} ${
                        i === WEEK_DATA.length - 1
                          ? "ring-2 ring-[var(--destructive)]/40"
                          : ""
                      }`}
                      initial={reduced ? { height: `${h}%` } : { height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : {
                              type: "spring",
                              stiffness: 120,
                              damping: 20,
                              delay: 0.15 + i * 0.06,
                            }
                      }
                    />
                  </div>
                  <span className="text-xs text-[var(--muted-foreground)] sm:text-sm">
                    {w.label}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* Debtors table */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 24,
            delay: 0.12,
          }}
          className="group relative mt-5 overflow-hidden rounded-[32px]
                     border border-[var(--pdp-card-border)]
                     bg-[var(--pdp-card-bg)]
                     ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                     transition-[border-color,box-shadow] duration-500
                     hover:border-[var(--pdp-card-hover-br)]
                     hover:shadow-[var(--pdp-card-hover-sh)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px
                       bg-gradient-to-r from-transparent via-white/30 to-transparent
                       dark:via-white/20"
          />

          <div className="relative z-20 border-b border-[var(--pdp-card-border)] px-5 py-4 sm:px-7">
            <h2
              className="font-heading text-lg font-extrabold tracking-[-0.02em]
                           text-[var(--foreground)] sm:text-xl"
            >
              Muntazam dars qoldirayotgan talabalar
            </h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Oxirgi haftalarda darslarni ko‘p qoldirgan talabalar
            </p>
          </div>

          <div
            className="relative z-20 hidden grid-cols-[1.2fr_1fr_0.8fr_1.3fr_0.8fr] items-center gap-3
                          border-b border-[var(--pdp-card-border)] px-5 py-3
                          text-sm font-semibold uppercase tracking-[0.12em]
                          text-[var(--pdp-stat-fg-muted)] sm:grid sm:px-7"
          >
            <span>Talaba</span>
            <span>Telefon</span>
            <span className="text-center">Qoldirilgan darslar</span>
            <span>Sabab / izoh</span>
            <span className="text-right">To‘lov holati</span>
          </div>

          <ul className="relative z-20">
            {filteredDebtors.map((d, i) => (
              <motion.li
                key={d.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.04 }}
                className="grid grid-cols-1 gap-2 border-b border-[var(--pdp-card-border)]
                           px-5 py-4 text-sm last:border-b-0
                           transition-colors duration-200
                           hover:bg-[var(--pdp-stat-accent-soft)]
                           sm:grid-cols-[1.2fr_1fr_0.8fr_1.3fr_0.8fr]
                           sm:items-center sm:gap-3 sm:px-7"
              >
                <div className="flex items-center gap-2">
                  <User className="size-4 shrink-0 text-[var(--muted-foreground)] sm:hidden" />
                  <span className="font-semibold text-[var(--foreground)]">
                    {d.name}
                  </span>
                </div>
                <span className="text-[var(--muted-foreground)]">
                  {d.phone}
                </span>
                <span className="sm:text-center">
                  <span
                    className={`font-semibold tabular-nums ${
                      d.missed >= 4
                        ? "text-[var(--destructive)]"
                        : "text-[var(--warning)]"
                    }`}
                  >
                    {d.missed} ta dars
                  </span>
                </span>
                <span className="text-[var(--muted-foreground)]">
                  {d.reason}
                </span>
                <div className="sm:text-right">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1
                                text-xs font-semibold ${
                                  d.paid
                                    ? "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-success)]"
                                    : "bg-[var(--destructive)]/10 text-[var(--destructive)]"
                                }`}
                  >
                    {d.paid ? "To‘langan" : `Qarzdor (${d.missed} kun)`}
                  </span>
                </div>
              </motion.li>
            ))}
            {filteredDebtors.length === 0 && (
              <li className="px-5 py-12 text-center text-sm text-[var(--muted-foreground)]">
                Hech narsa topilmadi
              </li>
            )}
          </ul>
        </motion.section>
      </div>
    </div>
  );
}
