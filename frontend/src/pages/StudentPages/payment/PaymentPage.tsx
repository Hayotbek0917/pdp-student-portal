// i18nPaymentPage.tsx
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
  Banknote,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../../shared/ui/Button/Button";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

import clickImg from "../../../shared/assets/images/click.jpg";
import paymeImg from "../../../shared/assets/images/payme.jpg";
import uzumImg from "../../../shared/assets/images/uzum.jpg";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const LOGO_SIZE =
  "h-10 w-20 min-[420px]:h-12 min-[420px]:w-24 sm:h-14 sm:w-28 md:h-20 md:w-40";
const LOGO_RADIUS = "rounded-[14px] sm:rounded-[16px]";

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
  { key: "click", img: clickImg },
  { key: "payme", img: paymeImg },
  { key: "uzum", img: uzumImg },
] as const;

type Method = (typeof PAYMENT_METHODS)[number];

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
      <Skeleton height={180} borderRadius={28} />
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={96} borderRadius={24} />
        ))}
      </div>
      <Skeleton height={320} borderRadius={28} />
    </div>
  </SkeletonTheme>
);

function BalanceCard() {
  const { t } = useLazyTranslation("studentPayment");
  const [value, setValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setValue(USER_BALANCE), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.section
      variants={itemVariants}
      className="relative overflow-hidden rounded-[28px]
                 bg-gradient-to-br from-[#00b533] to-[#00992b]
                 p-6 text-white sm:p-8
                 ring-1 ring-inset ring-white/15
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_20px_60px_-12px_rgba(0,181,51,0.35)]
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]
                 after:pointer-events-none after:absolute after:inset-x-6 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/40 after:to-transparent"
    >
      <motion.div
        aria-hidden
        animate={{ x: [0, -16, 0], y: [0, 12, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-10 -top-10 size-48
                   rounded-full bg-white/15 blur-[64px]"
      />
      <motion.div
        aria-hidden
        animate={{ x: [0, 14, 0], y: [0, -10, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-16 -left-10 size-56
                   rounded-full bg-black/10 blur-[72px]"
      />

      <div className="relative z-20 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-medium text-white/80">
            <Wallet className="size-4" /> {t("balance.label")}
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span
              className="text-4xl font-bold tabular-nums tracking-[-0.03em] sm:text-6xl
                         [text-shadow:0_2px_0_rgba(0,0,0,0.12),0_8px_24px_rgba(0,0,0,0.16)]"
            >
              <NumberFlow value={value} locales="ru-RU" />
            </span>
            <span className="text-lg font-bold sm:text-xl">
              {t("balance.currency")}
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-white/70">
            <TrendingUp className="size-3.5 shrink-0" /> {t("balance.trend")}
          </p>
        </div>

        <motion.div
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING}
          className="shrink-0"
        >
          <Button
            className="w-full gap-2 rounded-[18px] bg-white px-6 py-3 font-bold text-[#00b533]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_18px_rgba(0,0,0,0.18)]
                             hover:bg-gray-100 sm:w-auto"
          >
            <Wallet className="size-5" /> {t("balance.topUp")}
          </Button>
        </motion.div>
      </div>
    </motion.section>
  );
}

function MethodTile({
  method,
  selected,
  onSelect,
}: {
  method: Method;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useLazyTranslation("studentPayment");
  const label = t(`methods.${method.key}`);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={label}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative isolate flex items-center justify-center overflow-hidden
                 rounded-[24px] border border-[var(--settings-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 bg-[var(--settings-card)] p-2
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow] duration-300
                 hover:border-[#00b533]/40 hover:shadow-[var(--pdp-card-hover-sh)]
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-4 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent
                 min-[420px]:p-3 sm:p-4 md:p-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span
          className="absolute inset-0 -z-10 bg-gradient-to-br from-[#00b533]/10 to-transparent
                         opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          className="absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[900ms] ease-out
                     group-hover:translate-x-[340%] motion-reduce:hidden"
        />
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      {selected && (
        <>
          <motion.span
            layoutId="method-ring"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[24px]
                       border-2 border-[#00b533]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_14px_rgba(0,181,51,0.25)]"
          />
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            className="absolute right-1.5 top-1.5 z-20 rounded-full bg-[var(--settings-card)] text-[#00b533]
                       shadow-[0_2px_8px_rgba(0,0,0,0.18)]"
          >
            <CheckCircle2 className="size-4 sm:size-5" />
          </motion.span>
        </>
      )}

      <img
        src={method.img}
        alt={label}
        loading="lazy"
        draggable={false}
        className={`${LOGO_SIZE} ${LOGO_RADIUS} object-cover
                    shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.16)]
                    ring-1 ring-black/5 transition-transform duration-300
                    group-hover:scale-105`}
      />
    </motion.button>
  );
}

function HistoryRow({ item, index }: { item: HistoryItem; index: number }) {
  const isIn = item.type === "in";
  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ delay: index * 0.06 }}
      className="group relative flex items-center justify-between gap-3
                 px-4 py-3.5 transition-colors
                 hover:bg-black/5 dark:hover:bg-white/5 sm:gap-4 sm:px-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span
          className="absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[900ms] ease-out
                     group-hover:translate-x-[340%] motion-reduce:hidden"
        />
      </span>

      <div className="relative z-20 flex min-w-0 items-center gap-3 sm:gap-4">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-[14px]
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                      ${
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
          <p className="truncate text-sm font-bold tracking-[-0.01em]">
            {item.method}
          </p>
          <p className="truncate text-xs text-[var(--settings-text-muted)]">
            {item.date} · <span className="tabular-nums">{item.id}</span>
          </p>
        </div>
      </div>
      <div className="relative z-20 shrink-0 text-right">
        <p
          className={`whitespace-nowrap text-sm font-bold tabular-nums tracking-[-0.01em] ${
            isIn ? "text-[#00b533]" : ""
          }`}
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

export default function PaymentPage() {
  const { t } = useLazyTranslation("studentPayment");
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Method["key"] | null>(null);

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
      <div
        className="min-h-screen bg-[var(--settings-bg)] p-4
                      text-[var(--settings-text)] transition-colors duration-300 sm:p-8"
      >
        <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8 border-b border-white/20 pb-4"
          >
            <p
              className="mb-1 text-xs font-semibold uppercase tracking-[0.14em]
                          text-[var(--settings-text-muted)]"
            >
              {t("page.subtitle")}
            </p>

            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                           bg-[#00b533]/10 text-[#00b533]
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <Banknote className="size-5" />
              </span>
              <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                {t("page.title")}
              </h1>
            </div>

            <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
              {t("page.description")}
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
                  className="overflow-hidden rounded-[28px]
                             border border-[var(--settings-border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             bg-[var(--settings-card)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                             before:pointer-events-none before:absolute before:inset-0
                             before:rounded-[inherit]
                             before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                             after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                             after:h-px after:bg-gradient-to-r after:from-transparent
                             after:via-white/25 after:to-transparent
                             relative"
                >
                  <div
                    className="flex flex-wrap items-center justify-between gap-3
                                  border-b border-[var(--settings-border)]
                                  px-4 py-4 sm:px-6"
                  >
                    <h2 className="flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
                      <History className="size-5 text-[#00b533]" />
                      {t("history.title")}
                    </h2>
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <span
                        className="inline-flex items-center gap-1 rounded-full
                                       bg-[#00b533]/10 px-2 py-0.5 text-[#00b533]
                                       ring-1 ring-inset ring-[#00b533]/20
                                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                      >
                        <ArrowDownToLine className="size-3" />{" "}
                        {t("history.incoming", { count: stats.incoming })}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-full
                                       bg-red-500/10 px-2 py-0.5 text-red-500
                                       ring-1 ring-inset ring-red-500/20
                                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                      >
                        <CreditCard className="size-3" />{" "}
                        {t("history.outgoing", { count: stats.outgoing })}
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
