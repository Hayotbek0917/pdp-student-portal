// i18nVacancyPage.tsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "motion/react";
import {
  Briefcase,
  Building2,
  Wallet,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Inbox,
  Backpack,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useTranslation } from "react-i18next";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const PAGE_SIZE = 5;

interface Vacancy {
  id: string | number;
  title: string;
  company?: string;
  salary?: string;
  link?: string;
}

const MOCK_VACANCIES: Vacancy[] = [
  {
    id: 1,
    title: "Frontend Developer (React)",
    company: "FintechHub",
    salary: "8 000 000 – 14 000 000 so'm",
    link: "https://tashkent.hh.uz/vacancy/140373493?from=applicant_recommended&hhtmFrom=main",
  },
  {
    id: 2,
    title: "Junior TypeScript Developer",
    company: "PDP Academy",
    salary: "5 000 000 – 8 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 3,
    title: "React Native Developer",
    company: "Uzum Market",
    salary: "12 000 000 – 20 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 4,
    title: "Frontend Engineer",
    company: "Click",
    salary: "10 000 000 – 16 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 5,
    title: "UI Engineer",
    company: "Payme",
    salary: "9 000 000 – 15 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 6,
    title: "Fullstack Developer (Node + React)",
    company: "EPAM Uzbekistan",
    salary: "15 000 000 – 25 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 7,
    title: "Frontend Developer (Vue.js)",
    company: "Beeline Uzbekistan",
    salary: "7 000 000 – 11 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 8,
    title: "Web Developer",
    company: "TBC Bank",
    salary: "8 000 000 – 13 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 9,
    title: "Junior Frontend Developer",
    company: "IT Park",
    salary: "4 000 000 – 6 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 10,
    title: "React Developer",
    company: "Anorbank",
    salary: "9 000 000 – 14 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 11,
    title: "Software Engineer (Frontend)",
    company: "UNICON",
    salary: "10 000 000 – 18 000 000 so'm",
    link: "https://hh.ru",
  },
  {
    id: 12,
    title: "Middle Frontend Developer",
    company: "DataSite",
    salary: "12 000 000 – 19 000 000 so'm",
    link: "https://hh.ru",
  },
];

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 240, damping: 26 },
  },
};

const ListSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: PAGE_SIZE }).map((_, i) => (
      <div
        key={i}
        className="rounded-[20px] border border-[var(--settings-border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   bg-[var(--settings-card)] p-5
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]"
      >
        <Skeleton
          height={20}
          width="60%"
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        <Skeleton
          height={14}
          width="35%"
          className="mt-2"
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        <Skeleton
          height={14}
          width="25%"
          className="mt-2"
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
      </div>
    ))}
  </div>
);

function VacancyCard({ v }: { v: Vacancy }) {
  const { t } = useTranslation("studentVacancy");

  return (
    <motion.li
      variants={itemVariants}
      layout
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className="group relative overflow-hidden rounded-[20px]
                 border border-[var(--settings-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 bg-[var(--settings-card)] p-5
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-300
                 hover:border-[#00b533]/40 hover:shadow-[var(--pdp-card-hover-sh)]
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-4 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[3px]
                   rounded-l-[inherit] bg-[#00b533]
                   shadow-[0_0_10px_rgba(0,181,51,0.55)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span
          className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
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

      <div className="relative z-20 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <span
              className="inline-flex size-9 shrink-0 items-center justify-center
                             rounded-[12px] bg-[#00b533]/10 text-[#00b533]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
            >
              <Briefcase className="size-4" />
            </span>
            <h3
              className="line-clamp-2 text-base font-bold tracking-[-0.01em]
                         text-[var(--settings-text)] sm:text-lg"
              title={v.title}
            >
              {v.title}
            </h3>
          </div>

          <ul className="space-y-1.5 pl-11 text-sm text-[var(--settings-text-muted)]">
            {v.company && (
              <li className="flex items-center gap-1.5">
                <Building2 className="size-3.5 shrink-0" />
                <span className="truncate" title={v.company}>
                  {v.company}
                </span>
              </li>
            )}
            {v.salary && (
              <li className="flex items-center gap-1.5 font-semibold text-[#00b533]">
                <Wallet className="size-3.5 shrink-0" />
                <span className="truncate">{v.salary}</span>
              </li>
            )}
          </ul>
        </div>

        {v.link && (
          <motion.a
            href={v.link}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[14px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-bg)] px-3 py-2
                       text-xs font-bold text-[var(--settings-text)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                       transition-colors hover:border-[#00b533] hover:text-[#00b533]
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
            aria-label={t("actions.openAria", { title: v.title })}
          >
            {t("actions.open")}
            <ExternalLink className="size-3.5" />
          </motion.a>
        )}
      </div>
    </motion.li>
  );
}

export default function VacancyPage() {
  const { t } = useTranslation("studentVacancy");

  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isFetchingRef = useRef(false);
  const fetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalPages = Math.ceil(MOCK_VACANCIES.length / PAGE_SIZE);

  useEffect(() => {
    return () => {
      if (fetchTimerRef.current) clearTimeout(fetchTimerRef.current);
    };
  }, []);

  const fetchPage = useCallback(
    (pageToLoad: number) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      setLoading(true);
      setError(null);

      if (fetchTimerRef.current) clearTimeout(fetchTimerRef.current);
      fetchTimerRef.current = setTimeout(() => {
        try {
          const start = (pageToLoad - 1) * PAGE_SIZE;
          const end = start + PAGE_SIZE;
          const results = MOCK_VACANCIES.slice(start, end);

          setVacancies((prev) => {
            const seen = new Set(prev.map((v) => v.id));
            const fresh = results.filter((v) => !seen.has(v.id));
            return [...prev, ...fresh];
          });

          setPage(pageToLoad);
          setHasMore(pageToLoad < totalPages && results.length > 0);
        } catch {
          setError(t("states.errorMessage"));
        } finally {
          setLoading(false);
          isFetchingRef.current = false;
        }
      }, 600);
    },
    [totalPages, t],
  );

  useEffect(() => {
    if (page === 0) fetchPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isFetchingRef.current) {
          fetchPage(page + 1);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [page, hasMore, fetchPage]);

  const showFirstLoader = vacancies.length === 0 && loading && !error;

  const shownCount = useMemo(() => vacancies.length, [vacancies.length]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)]
                      transition-colors duration-300 sm:p-8"
      >
        <div className="mx-auto w-full max-w-3xl">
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
            <div className="flex items-end justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex size-10 items-center justify-center rounded-[14px]
                   bg-[#00b533]/10 text-[#00b533]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
                >
                  <Backpack className="size-5" />
                </span>

                <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
                  {t("page.title")}
                </h1>
              </div>

              {totalPages > 1 && (
                <span
                  className="shrink-0 rounded-full
                   border border-[var(--settings-border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   bg-[var(--settings-card)] px-3 py-1
                   text-xs font-semibold text-[var(--settings-text-muted)] tabular-nums
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]"
                >
                  {t("states.pageOf", {
                    page: Math.max(1, page),
                    totalPages,
                  })}
                </span>
              )}
            </div>
          </motion.header>

          {showFirstLoader && <ListSkeleton />}

          <AnimatePresence>
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 flex items-start gap-3 rounded-[20px]
                           border border-red-500/30 bg-red-500/5 p-4 text-sm
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                role="alert"
              >
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-500" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-red-600 dark:text-red-400">
                    {t("states.errorTitle")}
                  </p>
                  <p className="mt-0.5 break-words text-[var(--settings-text-muted)]">
                    {error}
                  </p>
                </div>
                <motion.button
                  type="button"
                  onClick={() => fetchPage(Math.max(1, page))}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING}
                  className="shrink-0 rounded-[12px]
                             border border-[var(--settings-border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             bg-[var(--settings-card)] px-3 py-1.5
                             text-xs font-bold
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                             transition-colors hover:border-[#00b533] hover:text-[#00b533]"
                >
                  <RefreshCw className="mr-1 inline size-3.5" />
                  {t("actions.retry")}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {vacancies.length > 0 && (
            <motion.ul
              variants={listVariants}
              initial="hidden"
              animate="show"
              className="space-y-3"
            >
              {vacancies.map((v) => (
                <VacancyCard key={v.id} v={v} />
              ))}
            </motion.ul>
          )}

          <div ref={sentinelRef} style={{ height: 1 }} aria-hidden />

          <div className="mt-6 text-center">
            {loading && vacancies.length > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="inline-flex items-center gap-2 text-sm text-[var(--settings-text-muted)]"
              >
                <RefreshCw className="size-4 animate-spin" />{" "}
                {t("states.loading")}
              </motion.p>
            )}

            {!hasMore && !loading && vacancies.length > 0 && (
              <p className="text-sm text-[var(--settings-text-muted)]">
                {t("states.finished", {
                  count: shownCount,
                  page: Math.max(1, page),
                  totalPages,
                })}
              </p>
            )}

            {!hasMore && vacancies.length === 0 && !loading && !error && (
              <div
                className="mx-auto flex max-w-sm flex-col items-center
                              rounded-[28px] border border-dashed border-[var(--settings-border)]
                              ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                              bg-[var(--settings-card)] px-6 py-12
                              shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
              >
                <span
                  className="mb-3 inline-flex size-14 items-center justify-center
                                 rounded-[16px] bg-[var(--settings-bg)] text-[var(--settings-text-muted)]
                                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                >
                  <Inbox className="size-7" />
                </span>
                <p className="font-bold tracking-[-0.01em]">
                  {t("states.emptyTitle")}
                </p>
                <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
                  {t("states.emptyDescription")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
