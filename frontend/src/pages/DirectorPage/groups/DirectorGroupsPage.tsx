import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  User,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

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
const toneBg = (tone: WeekPoint["tone"]) =>
  tone === "green"
    ? "bg-[var(--dd-green)]"
    : tone === "amber"
      ? "bg-[var(--dd-amber)]"
      : "bg-[var(--dd-red)]";

/* ---------------- Component ---------------- */
export default function DirectorGroupsPage() {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");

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
    <div className="min-h-screen bg-[var(--dd-bg)] px-4 py-5 text-[var(--dd-text)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="flex h-9 items-center gap-2 rounded-lg border border-[var(--dd-border)] bg-[var(--dd-card)] px-3 text-xs font-medium transition-colors hover:border-[var(--dd-green)]/50"
            >
              <ArrowLeft className="size-4" />
              Orqaga
            </button>
            <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--dd-muted)]">
              <span>Boshqaruv</span>
              <ChevronRight className="size-3.5" />
              <span>Chilonzor filiali</span>
              <ChevronRight className="size-3.5" />
              <span className="text-[var(--dd-text)]">Frontend F-28</span>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--dd-red-soft)] px-3 text-[11px] font-medium text-[var(--dd-red)]">
              <AlertTriangle className="size-3.5" />
              Past davomat · 64.5%
            </span>
            <button
              type="button"
              className="flex h-8 items-center gap-1.5 rounded-lg bg-[var(--dd-green)] px-3 text-[11px] font-medium text-[#04140c] transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <Send className="size-3.5" />
              O‘qituvchiga xabar yuborish
            </button>
          </div>
        </div>

        {/* Group + Teacher */}
        <div className="mt-4 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
          {/* Group card */}
          <motion.section
            initial={reduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
            whileHover={reduced ? undefined : { y: -2 }}
            className="rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)] px-4 py-4 sm:px-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-lg font-bold sm:text-xl">Frontend F-28</h1>
                <p className="mt-1 text-[11px] text-[var(--dd-muted)] sm:text-xs">
                  Chilonzor filiali · O‘qituvchi: Chorshanba / Juma, 18:30 · 24
                  nafar talaba
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] text-[var(--dd-muted)]">
                  Joriy davomat
                </p>
                <p className="text-xl font-bold text-[var(--dd-red)] sm:text-2xl">
                  64.5%
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <p className="text-[11px] text-[var(--dd-muted)]">
                  O‘rtacha filial davomati
                </p>
                <p className="mt-0.5 text-sm font-semibold">91.8%</p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--dd-muted)]">
                  Oxirgi darsda kelmaganlar
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--dd-amber)]">
                  6 nafar talaba
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--dd-muted)]">
                  Keyingi dars
                </p>
                <p className="mt-0.5 text-sm font-semibold">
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
            className="rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)] px-4 py-4 sm:px-5"
          >
            <p className="text-[11px] text-[var(--dd-muted)]">
              Guruh o‘qituvchisi
            </p>
            <div className="mt-2 flex items-center gap-3">
              <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--dd-violet)]/25 text-sm font-bold text-[var(--dd-violet)]">
                DO
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">Dilshod Orifov</p>
                <p className="text-[11px] text-[var(--dd-muted)]">
                  Senior Frontend Mentor
                </p>
              </div>
            </div>
            <div className="mt-4 border-t border-[var(--dd-border)] pt-3">
              <p className="text-xs text-[var(--dd-muted)]">
                +998 90 771 24 00
              </p>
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
          className="mt-4 rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)] px-4 py-4 sm:px-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">
                So‘nggi 6 haftalik davomat dinamikasi
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--dd-muted)]">
                O‘rtacha ko‘rsatkich 88% dan 64.5% gacha pasaygan
              </p>
            </div>
            <span className="shrink-0 rounded-lg bg-[var(--dd-red-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--dd-red)]">
              -23.5 pp pasayish
            </span>
          </div>

          {/* Chart */}
          <div className="mt-5 grid grid-cols-6 gap-2 sm:gap-4">
            {WEEK_DATA.map((w, i) => {
              const h = Math.max(6, Math.round((w.value / 100) * 100));
              return (
                <motion.div
                  key={w.label}
                  className="flex flex-col items-center gap-1.5"
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.1 + i * 0.05 }}
                >
                  <span className="text-[11px] font-semibold tabular-nums">
                    {w.value}%
                  </span>
                  <div className="flex h-32 w-full max-w-[42px] items-end sm:h-40">
                    <motion.div
                      className={`w-full rounded-t-md ${toneBg(w.tone)} ${
                        i === WEEK_DATA.length - 1
                          ? "ring-2 ring-[var(--dd-red)]/40"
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
                  <span className="text-[10px] text-[var(--dd-muted)] sm:text-[11px]">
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
          className="mt-4 overflow-hidden rounded-2xl border border-[var(--dd-border)] bg-[var(--dd-card)]"
        >
          <div className="border-b border-[var(--dd-border)] px-4 py-3 sm:px-5">
            <h2 className="text-sm font-semibold">
              Muntazam dars qoldirayotgan talabalar
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--dd-muted)]">
              Oxirgi haftalarda darslarni ko‘p qoldirgan talabalar
            </p>
          </div>

          <div className="hidden grid-cols-[1.2fr_1fr_0.8fr_1.3fr_0.8fr] items-center gap-3 border-b border-[var(--dd-border)] px-4 py-2.5 text-[11px] text-[var(--dd-muted)] sm:grid sm:px-5">
            <span>Talaba</span>
            <span>Telefon</span>
            <span className="text-center">Qoldirilgan darslar</span>
            <span>Sabab / izoh</span>
            <span className="text-right">To‘lov holati</span>
          </div>

          <ul>
            {filteredDebtors.map((d, i) => (
              <motion.li
                key={d.id}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.04 }}
                className="grid grid-cols-1 gap-2 border-b border-[var(--dd-border)] px-4 py-3 text-xs last:border-b-0 sm:grid-cols-[1.2fr_1fr_0.8fr_1.3fr_0.8fr] sm:items-center sm:gap-3 sm:px-5"
              >
                <div className="flex items-center gap-2">
                  <User className="size-3.5 shrink-0 text-[var(--dd-muted)] sm:hidden" />
                  <span className="font-semibold">{d.name}</span>
                </div>
                <span className="text-[var(--dd-muted)]">{d.phone}</span>
                <span className="sm:text-center">
                  <span
                    className={`font-semibold ${
                      d.missed >= 4
                        ? "text-[var(--dd-red)]"
                        : "text-[var(--dd-amber)]"
                    }`}
                  >
                    {d.missed} ta dars
                  </span>
                </span>
                <span className="text-[var(--dd-muted)]">{d.reason}</span>
                <div className="sm:text-right">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      d.paid
                        ? "bg-[var(--dd-green-soft)] text-[var(--dd-green)]"
                        : "bg-[var(--dd-red-soft)] text-[var(--dd-red)]"
                    }`}
                  >
                    {d.paid ? "To‘langan" : `Qarzdor (${d.missed} kun)`}
                  </span>
                </div>
              </motion.li>
            ))}
            {filteredDebtors.length === 0 && (
              <li className="px-4 py-10 text-center text-xs text-[var(--dd-muted)]">
                Hech narsa topilmadi
              </li>
            )}
          </ul>
        </motion.section>
      </div>
    </div>
  );
}
