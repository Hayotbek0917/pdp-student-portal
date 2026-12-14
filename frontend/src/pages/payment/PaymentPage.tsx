import { useState, useEffect, useMemo } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  History,
  Wallet,
  CheckCircle2,
  ArrowDownToLine,
  CreditCard,
  TrendingUp,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── To'lov tizimlari rasmlari ───
import clickImg from "../../shared/assets/images/click.jpg";
import paymeImg from "../../shared/assets/images/payme.jpg";
import uzumImg from "../../shared/assets/images/uzum.jpg";

// ⬇️⬇️⬇️  RASM O'LCHAMINI SHU YERDA O'ZGARTIRING  ⬇️⬇️⬇️
const LOGO_SIZE =
  "h-10 w-20 min-[420px]:h-12 min-[420px]:w-24 sm:h-14 sm:w-28 md:h-20 md:w-40";
const LOGO_RADIUS = "rounded-xl sm:rounded-2xl";
// ⬆️⬆️⬆️  RASM O'LCHAMINI SHU YERDA O'ZGARTIRING  ⬆️⬆️⬆️

// ─── Ma'lumotlar (o'zgartirilmagan) ───
const USER_BALANCE = 1450000;

const PAYMENT_HISTORY = [
  {
    id: "TRX-8821",
    date: "01-Oktabr, 2026",
    amount: "+ 150,000 so'm",
    method: "Click",
    status: "Muvaffaqiyatli",
    type: "in",
  },
  {
    id: "TRX-8815",
    date: "15-Sentabr, 2026",
    amount: "- 1,500,000 so'm",
    method: "Kurs to'lovi",
    status: "To'langan",
    type: "out",
  },
  {
    id: "TRX-8802",
    date: "01-Sentabr, 2026",
    amount: "+ 1,500,000 so'm",
    method: "Payme",
    status: "Muvaffaqiyatli",
    type: "in",
  },
  {
    id: "TRX-8799",
    date: "28-Avgust, 2026",
    amount: "- 150,000 so'm",
    method: "Qo'shimcha dars",
    status: "To'langan",
    type: "out",
  },
] as const;

type HistoryItem = (typeof PAYMENT_HISTORY)[number];

const PAYMENT_METHODS = [
  { key: "click", img: clickImg, alt: "Click" },
  { key: "payme", img: paymeImg, alt: "Payme" },
  { key: "uzum", img: uzumImg, alt: "Uzum" },
] as const;

type Method = (typeof PAYMENT_METHODS)[number];

// ─── Variants ───
const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 240, damping: 26 },
  },
};

const PaymentSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-6">
      <Skeleton height={180} borderRadius={24} />
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={96} borderRadius={24} />
        ))}
      </div>
      <Skeleton height={320} borderRadius={24} />
    </div>
  </SkeletonTheme>
);

// ─── Balans: sahifaning asosiy bloki ───
function BalanceCard() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setValue(USER_BALANCE), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.section
      variants={itemVariants}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00b533] to-[#00992b] p-6 text-white shadow-xl sm:rounded-[28px] sm:p-8"
    >
      <motion.div
        aria-hidden
        animate={{ x: [0, -16, 0], y: [0, 12, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/15 blur-2xl"
      />
      <motion.div
        aria-hidden
        animate={{ x: [0, 14, 0], y: [0, -10, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-16 -left-10 size-56 rounded-full bg-black/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-medium text-white/80">
            <Wallet className="size-4" /> Joriy balansingiz
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-4xl font-extrabold tabular-nums tracking-tight sm:text-6xl">
              <NumberFlow value={value} locales="ru-RU" />
            </span>
            <span className="text-lg font-bold sm:text-xl">so'm</span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-white/70">
            <TrendingUp className="size-3.5 shrink-0" /> Oxirgi 30 kun ichida +1
            650 000 so'm
          </p>
        </div>

        <motion.div
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          className="shrink-0"
        >
          <Button className="w-full gap-2 rounded-2xl bg-white px-6 py-3 font-bold text-[#00b533] shadow-md hover:bg-gray-100 sm:w-auto">
            <Wallet className="size-5" /> To'ldirish
          </Button>
        </motion.div>
      </div>
    </motion.section>
  );
}

// ─── To'lov usullari: faqat logotip, matnsiz ───
function MethodTile({
  method,
  selected,
  onSelect,
}: {
  method: Method;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={method.alt}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative isolate flex items-center justify-center overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-2 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 min-[420px]:p-3 sm:p-4 md:p-6"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#00b533]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent transition-transform duration-[900ms] group-hover:translate-x-[320%] motion-reduce:hidden"
      />

      {selected && (
        <>
          <motion.span
            layoutId="method-ring"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="pointer-events-none absolute inset-0 z-20 rounded-3xl border-2 border-[#00b533]"
          />
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            className="absolute right-1.5 top-1.5 z-20 rounded-full bg-[var(--settings-card)] text-[#00b533]"
          >
            <CheckCircle2 className="size-4 sm:size-5" />
          </motion.span>
        </>
      )}

      <img
        src={method.img}
        alt={method.alt}
        loading="lazy"
        draggable={false}
        className={`${LOGO_SIZE} ${LOGO_RADIUS} object-cover shadow-md ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105`}
      />
    </motion.button>
  );
}

// ─── Tarix qatori ───
function HistoryRow({ item, index }: { item: HistoryItem; index: number }) {
  const isIn = item.type === "in";
  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ delay: index * 0.06 }}
      className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5 sm:gap-4 sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${
            isIn
              ? "bg-[#00b533]/10 text-[#00b533]"
              : "bg-red-500/10 text-red-500"
          }`}
        >
          {isIn ? (
            <ArrowDownToLine className="size-5" />
          ) : (
            <CreditCard className="size-5" />
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{item.method}</p>
          <p className="truncate text-xs text-[var(--settings-text-muted)]">
            {item.date} · <span className="tabular-nums">{item.id}</span>
          </p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p
          className={`whitespace-nowrap text-sm font-extrabold tabular-nums ${isIn ? "text-[#00b533]" : ""}`}
        >
          {item.amount}
        </p>
        <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] font-medium text-[var(--settings-text-muted)]">
          <CheckCircle2 className="size-3 text-[#00b533]" />
          {item.status}
        </p>
      </div>
    </motion.li>
  );
}

// ─── Page ───
export default function PaymentPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Method["key"] | null>(null); // tanlangan usul

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => {
    const incoming = PAYMENT_HISTORY.filter((i) => i.type === "in").length;
    const outgoing = PAYMENT_HISTORY.filter((i) => i.type === "out").length;
    return { incoming, outgoing, total: PAYMENT_HISTORY.length };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
          >
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
              Moliya bo'limi
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              To'lovlar
            </h1>
            <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
              Balansingizni boshqaring va to'lovlar tarixini ko'ring.
            </p>
          </motion.header>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <PaymentSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial="hidden"
                animate="show"
                variants={containerVariants}
                className="space-y-6 sm:space-y-8"
              >
                <BalanceCard />

                <motion.section
                  variants={itemVariants}
                  className="grid grid-cols-3 gap-3 sm:gap-4"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <MethodTile
                      key={m.key}
                      method={m}
                      selected={selected === m.key}
                      onSelect={() => setSelected(m.key)}
                    />
                  ))}
                </motion.section>

                <motion.section
                  variants={itemVariants}
                  className="overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--settings-border)] px-4 py-4 sm:px-6">
                    <h2 className="flex items-center gap-2 text-lg font-bold">
                      <History className="size-5 text-[#00b533]" />
                      To'lovlar tarixi
                    </h2>
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#00b533]/10 px-2 py-0.5 text-[#00b533]">
                        <ArrowDownToLine className="size-3" /> {stats.incoming}{" "}
                        kirim
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-red-500">
                        <CreditCard className="size-3" /> {stats.outgoing}{" "}
                        chiqim
                      </span>
                    </div>
                  </div>

                  <ul className="divide-y divide-[var(--settings-border)]">
                    {PAYMENT_HISTORY.map((item, i) => (
                      <HistoryRow key={item.id} item={item} index={i} />
                    ))}
                  </ul>
                </motion.section>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
