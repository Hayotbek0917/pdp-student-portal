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
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Mock data (real API'ga almashtirish uchun pastdagi izohga qarang) ───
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

// ─── Variants ───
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

// ─── Skeleton ───
const ListSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: PAGE_SIZE }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-5"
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

// ─── Vacancy card ───
function VacancyCard({ v }: { v: Vacancy }) {
  return (
    <motion.li
      variants={itemVariants}
      layout
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className="group relative overflow-hidden rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-5 transition-colors hover:border-[#00b533]/40 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#00b533]/10 text-[#00b533]">
              <Briefcase className="size-4" />
            </span>
            <h3
              className="line-clamp-2 text-base font-bold text-[var(--settings-text)] sm:text-lg"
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
          <a
            href={v.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--settings-border)] bg-[var(--settings-bg)] px-3 py-2 text-xs font-bold text-[var(--settings-text)] transition-colors hover:border-[#00b533] hover:text-[#00b533] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
            aria-label={`${v.title} — hh.ru'da ochish`}
          >
            Ochish
            <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>
    </motion.li>
  );
}

// ─── Page ───
export default function VacancyPage() {


  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [page, setPage] = useState(0); // 0 = hali yuklanmagan
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isFetchingRef = useRef(false);

  const totalPages = Math.ceil(MOCK_VACANCIES.length / PAGE_SIZE);

  // ─── Mock "fetch" (keyin real API bilan almashtiring) ───
  const fetchPage = useCallback(
    (pageToLoad: number) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      setLoading(true);
      setError(null);

      // Imitation: real fetch() o'rniga setTimeout
      const timer = setTimeout(() => {
        try {
          const start = (pageToLoad - 1) * PAGE_SIZE;
          const end = start + PAGE_SIZE;
          const results = MOCK_VACANCIES.slice(start, end);

          setVacancies((prev) => {
            // himoya: dublikatlarni olib tashlash (strict mode double-invoke)
            const seen = new Set(prev.map((v) => v.id));
            const fresh = results.filter((v) => !seen.has(v.id));
            return [...prev, ...fresh];
          });

          setPage(pageToLoad);
          setHasMore(pageToLoad < totalPages && results.length > 0);
        } catch {
          setError("Vakansiyalarni yuklab bo'lmadi");
        } finally {
          setLoading(false);
          isFetchingRef.current = false;
        }
      }, 600);

      return () => clearTimeout(timer);
    },
    [totalPages],
  );

  // Birinchi sahifa
  useEffect(() => {
    if (page === 0) fetchPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // IntersectionObserver — pastdagi sentinel ko'ringanda keyingi sahifani yuklash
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
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto w-full max-w-3xl">
          {/* ── Header ── */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8"
          >
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
              Ish o'rinlari
            </p>
            <div className="flex items-end justify-between gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Vakansiyalar
              </h1>
              {totalPages > 1 && (
                <span className="shrink-0 rounded-full border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-1 text-xs font-bold text-[var(--settings-text-muted)] tabular-nums">
                  {Math.max(1, page)} / {totalPages}
                </span>
              )}
            </div>
          </motion.header>

          {/* ── Birinchi yuklash ── */}
          {showFirstLoader && <ListSkeleton />}

          {/* ── Xatolik ── */}
          <AnimatePresence>
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-sm"
                role="alert"
              >
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-500" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-red-600 dark:text-red-400">
                    Xatolik yuz berdi
                  </p>
                  <p className="mt-0.5 break-words text-[var(--settings-text-muted)]">
                    {error}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchPage(Math.max(1, page))}
                  className="shrink-0 rounded-lg border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-1.5 text-xs font-bold transition-colors hover:border-[#00b533] hover:text-[#00b533]"
                >
                  <RefreshCw className="mr-1 inline size-3.5" />
                  Qayta
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Ro'yxat ── */}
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

          {/* ── Sentinel (infinite scroll) ── */}
          <div ref={sentinelRef} style={{ height: 1 }} aria-hidden />

          {/* ── Pastki holatlar ── */}
          <div className="mt-6 text-center">
            {loading && vacancies.length > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="inline-flex items-center gap-2 text-sm text-[var(--settings-text-muted)]"
              >
                <RefreshCw className="size-4 animate-spin" /> Yuklanmoqda...
              </motion.p>
            )}

            {!hasMore && !loading && vacancies.length > 0 && (
              <p className="text-sm text-[var(--settings-text-muted)]">
                Hammasi tugadi — {shownCount} ta vakansiya ({Math.max(1, page)}{" "}
                / {totalPages} sahifa)
              </p>
            )}

            {!hasMore && vacancies.length === 0 && !loading && !error && (
              <div className="mx-auto flex max-w-sm flex-col items-center rounded-3xl border border-dashed border-[var(--settings-border)] bg-[var(--settings-card)] px-6 py-12">
                <span className="mb-3 inline-flex size-14 items-center justify-center rounded-2xl bg-[var(--settings-bg)] text-[var(--settings-text-muted)]">
                  <Inbox className="size-7" />
                </span>
                <p className="font-bold">Vakansiyalar topilmadi</p>
                <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
                  Hozircha faol vakansiyalar yo'q. Keyinroq qayta urinib
                  ko'ring.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
