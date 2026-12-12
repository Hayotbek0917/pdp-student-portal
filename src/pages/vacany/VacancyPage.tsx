import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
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

const TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzk3MDYyMTQ5LCJpYXQiOjE3OTcwNjEyNDksImp0aSI6ImFhMTMyNTA0NmM2NjQ2NjA5OTlhMDJjNGUwNDRiZTJkIiwidXNlcl9pZCI6IjFhNDdjZmM3LTcyOGEtNGI0Yy04OTE3LWI5MzNlZWI3YTcyOCIsImhhc2hfcGFzc3dvcmQiOiI5Nzg2MzJGOTU2NjAyMjYzQTFBQjkzRjg3MjhERTBGQiIsInNpZCI6IjIwN2U2ODBjLWU0MDMtNDBlZi1iYzc2LWFiYThiMDIxYjllMCIsInJlbWVtYmVyX21lIjpmYWxzZX0.uft-Z_8B3suPU9LK43tAeh_2mHuWQdXD2B9yXEAD97o";

const PAGE_SIZE = 5;

interface Vacancy {
  id: string | number;
  title: string;
  company?: string;
  salary?: string;
  link?: string;
}

interface ApiResponse {
  results?: Vacancy[];
  pages?: number;
}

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
    {[1, 2, 3, 4, 5].map((i) => (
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
  const reduce = useReducedMotion() ?? false;

  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isFetchingRef = useRef(false);

  const fetchPage = useCallback(async (pageToLoad: number) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const url = `https://backend-platform-api.fintechhub.uz/api/post/vacancies/?page=${pageToLoad}&search=&is_active=true`;

      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          Authorization: TOKEN,
        },
      });

      if (!response.ok) {
        throw new Error(`So'rov xatosi: ${response.status}`);
      }

      const data: ApiResponse = await response.json();
      const results = data.results ?? [];

      setVacancies((prev) => [...prev, ...results.slice(0, PAGE_SIZE)]);

      const pages = data.pages ?? 1;
      setTotalPages(pages);
      setHasMore(pageToLoad < pages && results.length > 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Vakansiyalarni yuklab bo'lmadi",
      );
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isFetchingRef.current) {
          const next = page + 1;
          setPage(next);
          fetchPage(next);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [page, hasMore, fetchPage]);

  const showFirstLoader = vacancies.length === 0 && loading && !error;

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
                  {Math.min(page, totalPages)} / {totalPages}
                </span>
              )}
            </div>
          </motion.header>

          {/* ── First-time loading ── */}
          {showFirstLoader && <ListSkeleton />}

          {/* ── Error ── */}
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
                  onClick={() => fetchPage(page)}
                  className="shrink-0 rounded-lg border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-1.5 text-xs font-bold hover:border-[#00b533] hover:text-[#00b533] transition-colors"
                >
                  <RefreshCw className="mr-1 inline size-3.5" />
                  Qayta
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── List ── */}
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

          {/* ── Sentinel ── */}
          <div ref={sentinelRef} style={{ height: 1 }} aria-hidden />

          {/* ── Bottom states ── */}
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
                Hammasi tugadi — {vacancies.length} ta vakansiya ({page} /{" "}
                {totalPages} sahifa)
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
