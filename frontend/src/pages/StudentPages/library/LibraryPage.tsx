// i18nLibraryPage.tsx
import { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { safeUrl } from "../../../shared/utils/safeUrl";
import {
  Search,
  CheckCircle2,
  BookX,
  BookOpen,
  LibraryBig,
  X,
  User,
  Package,
  ExternalLink,
  Calendar,
  BookText,
  Code2,
  Globe,
  Sparkles,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
  type Variants,
} from "motion/react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { usePagination } from "../../../shared/hooks/usePagination";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { useLibraryQuery } from "../../../shared/api/queries/student.queries";
import type { LibraryResourceItem } from "../../../shared/api/student.api";
import {
  BOOK_CATEGORY_LABELS,
  getBookExtraDetails,
  resolveBookCategory,
  type BookCategory,
} from "./libraryCatalog";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

type FilterTab = "all" | BookCategory;

const COVER_STYLES: Record<
  BookCategory,
  {
    bg: string;
    spine: string;
    badge: string;
    accent: string;
    border: string;
    iconBg: string;
  }
> = {
  uzbek: {
    bg: "from-[#064e3b] via-[#043927] to-[#022118]",
    spine:
      "bg-gradient-to-b from-[#d4af37]/80 via-[#f5d77f]/60 to-[#9c7b1e]/80",
    badge: "bg-[#f5d77f]/15 text-[#f5d77f] border-[#f5d77f]/30",
    accent: "text-[#f5d77f]",
    border: "border-[#d4af37]/25",
    iconBg: "bg-[#f5d77f]/15 text-[#f5d77f] ring-[#f5d77f]/25",
  },
  foreign: {
    bg: "from-[#1e3a5f] via-[#172554] to-[#0f172a]",
    spine: "bg-gradient-to-b from-sky-300/80 via-indigo-200/50 to-sky-500/70",
    badge: "bg-sky-400/15 text-sky-200 border-sky-300/30",
    accent: "text-sky-200",
    border: "border-sky-300/20",
    iconBg: "bg-sky-400/15 text-sky-200 ring-sky-300/25",
  },
  it: {
    bg: "from-[#0b1f17] via-[#091318] to-[#05080d]",
    spine: "bg-gradient-to-b from-[#00b533] via-emerald-300/70 to-cyan-400/70",
    badge: "bg-[#00b533]/20 text-[#4ade80] border-[#00b533]/35",
    accent: "text-[#4ade80]",
    border: "border-[#00b533]/30",
    iconBg: "bg-[#00b533]/15 text-[#4ade80] ring-[#00b533]/30",
  },
};

const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.015 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 280, damping: 26 },
  },
  exit: { opacity: 0, y: -6, transition: { duration: 0.12 } },
};

const LibrarySkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <div
        key={i}
        className="bg-white dark:bg-[#1A2235] rounded-[24px] p-4
                   border border-gray-100 dark:border-white/5
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]"
      >
        <Skeleton
          height={280}
          borderRadius={14}
          className="mb-5"
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
        <Skeleton
          height={22}
          width="80%"
          className="mb-2"
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
        <Skeleton
          height={16}
          width="50%"
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
      </div>
    ))}
  </div>
);

function BookCover({
  book,
  category,
  year,
  hasImage,
  resolvedImage,
  isLocalCover,
  onImageError,
  large = false,
}: {
  book: LibraryResourceItem;
  category: BookCategory;
  year: string;
  hasImage: boolean;
  resolvedImage: string;
  isLocalCover: boolean;
  onImageError: () => void;
  large?: boolean;
}) {
  if (hasImage) {
    return (
      <img
        src={resolvedImage}
        alt={book.title}
        onError={onImageError}
        className={`h-full w-full transition-transform duration-500 ${
          large ? "" : "group-hover:scale-105"
        } ${
          isLocalCover
            ? "bg-[#e5e7eb] object-contain p-2 dark:bg-[#e5e7eb]"
            : "object-cover object-top"
        }`}
        loading="lazy"
      />
    );
  }

  const style = COVER_STYLES[category];
  const Icon =
    category === "it" ? Code2 : category === "uzbek" ? Sparkles : Globe;

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden
                  bg-gradient-to-br ${style.bg} p-4 pl-6 text-left text-white
                  transition-transform duration-500 ${large ? "" : "group-hover:scale-[1.03]"}`}
    >
      {/* Book spine strip */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-2.5 ${style.spine} opacity-90`}
      />
      {/* Subtle decorative frame */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-2.5 left-4 rounded-[10px] border ${style.border}`}
      />
      {/* Ambient glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-white/10 blur-2xl"
      />

      <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5
                      text-[9px] font-bold uppercase tracking-[0.12em] ${style.badge}`}
        >
          <Icon className="size-2.5" />
          {category === "it" ? "IT" : category === "uzbek" ? "O'zbek" : "Jahon"}
        </span>
        {year && (
          <span
            className={`text-[10px] font-semibold tabular-nums opacity-80 ${style.accent}`}
          >
            {year.replace("-yil", "")}
          </span>
        )}
      </div>

      <div className="relative z-10 my-auto py-3">
        <p
          className={`font-serif font-bold leading-snug tracking-[-0.01em] text-white/95 ${
            large ? "text-base line-clamp-4" : "text-[17px] line-clamp-4"
          }`}
        >
          {book.title}
        </p>
        <div className={`mt-2.5 h-px w-10 ${style.spine} opacity-70`} />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-2 pb-1">
        <p
          className={`truncate text-[11px] font-medium opacity-85 ${style.accent}`}
        >
          {book.author}
        </p>
        <BookOpen className={`size-3.5 shrink-0 opacity-60 ${style.accent}`} />
      </div>
    </div>
  );
}

function BookCard({
  book,
  index,
  reduce,
  onClick,
}: {
  book: LibraryResourceItem;
  index: number;
  reduce: boolean;
  onClick: () => void;
}) {
  const { t } = useLazyTranslation("studentLibrary");
  const [imgFailed, setImgFailed] = useState(false);
  const extra = getBookExtraDetails(book.title);
  const category = resolveBookCategory(book.title, book.meta);
  const year = extra?.year ?? "";
  const resolvedImage =
    extra?.coverImage || book.image?.trim() || extra?.coverUrl || "";
  const isLocalCover = Boolean(extra?.coverImage);
  const hasImage = Boolean(resolvedImage) && !imgFailed;

  return (
    <motion.article
      layout
      variants={cardVariants}
      whileHover={reduce ? undefined : { y: -6 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="group relative flex flex-col overflow-hidden rounded-[24px]
                 bg-white dark:bg-[#1A2235] p-4
                 border border-gray-100 dark:border-white/5
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 cursor-pointer transition-[border-color,box-shadow,transform] duration-300
                 hover:border-[#00b533]/40 hover:shadow-[var(--pdp-card-hover-sh)]
                 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00b533]/30
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent"
      aria-label={`${book.title}, ${book.author}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                       bg-gradient-to-r from-transparent via-white/25 dark:via-white/10 to-transparent
                       transition-transform duration-[900ms] ease-out
                       group-hover:translate-x-[340%]"
          />
        )}
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      <div className="relative z-20 mb-3 flex items-start justify-between">
        <span
          className="text-[11px] font-semibold uppercase tracking-[0.14em]
                         text-gray-400 dark:text-gray-500 tabular-nums"
        >
          #{String(index + 1).padStart(2, "0")}
        </span>
        <span
          className="inline-flex items-center gap-1 rounded-full
                         bg-green-500/10 px-2.5 py-1
                         text-[11px] font-semibold text-green-600 dark:text-green-400
                         border border-green-500/20
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
        >
          <CheckCircle2 className="size-3" /> {t("status.available")}
        </span>
      </div>

      <div
        className="relative z-20 mb-4 aspect-[4/5] overflow-hidden rounded-[16px]
                   bg-gray-50 dark:bg-black/20 flex items-center justify-center
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
      >
        <BookCover
          book={book}
          category={category}
          year={year}
          hasImage={hasImage}
          resolvedImage={resolvedImage}
          isLocalCover={isLocalCover}
          onImageError={() => setImgFailed(true)}
        />
      </div>

      <div className="relative z-20 flex flex-col mt-auto">
        <h3
          className="line-clamp-2 text-base font-bold leading-[1.15] mb-1
                     tracking-[-0.01em] transition-colors
                     text-gray-900 dark:text-white group-hover:text-[#00b533]"
          title={book.title}
        >
          {book.title}
        </h3>
        <div className="flex items-center justify-between gap-2">
          <p className="line-clamp-1 text-sm text-gray-500 dark:text-gray-400 tracking-tight">
            {book.author}
          </p>
          {year && (
            <span className="shrink-0 text-[11px] font-medium tabular-nums text-gray-400 dark:text-gray-500">
              {year}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function BookDetailModal({
  book,
  onClose,
}: {
  book: LibraryResourceItem | null;
  onClose: () => void;
}) {
  const { t } = useLazyTranslation("studentLibrary");
  const [failedBookId, setFailedBookId] = useState<number | null>(null);
  const extra = book ? getBookExtraDetails(book.title) : null;
  const category = book ? resolveBookCategory(book.title, book.meta) : "uzbek";
  const resolvedModalImage =
    extra?.coverImage || book?.image?.trim() || extra?.coverUrl || "";
  const isModalLocalCover = Boolean(extra?.coverImage);
  const hasImage = Boolean(resolvedModalImage) && book?.id !== failedBookId;

  useEffect(() => {
    if (!book) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [book, onClose]);

  const content = (
    <AnimatePresence>
      {book && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-detail-title"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[28px]
                       border border-gray-200 dark:border-white/10
                       bg-white dark:bg-[#1A2235] text-gray-900 dark:text-white
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[0_24px_70px_rgba(0,0,0,0.45)] max-h-[90vh] flex flex-col"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="absolute right-4 top-4 z-20 inline-flex size-9 items-center justify-center
                         rounded-full bg-black/5 dark:bg-white/10 text-gray-500 dark:text-gray-300
                         transition-colors hover:bg-black/10 dark:hover:bg-white/20 hover:text-gray-900 dark:hover:text-white"
            >
              <X className="size-4" />
            </button>

            <div className="overflow-y-auto p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row gap-6">
                <div
                  className="w-full sm:w-48 shrink-0 aspect-[4/5] overflow-hidden rounded-[20px]
                             border border-gray-100 dark:border-white/10
                             bg-gray-50 dark:bg-black/20 flex items-center justify-center"
                >
                  <BookCover
                    book={book}
                    category={category}
                    year={extra?.year ?? ""}
                    hasImage={hasImage}
                    resolvedImage={resolvedModalImage}
                    isLocalCover={isModalLocalCover}
                    onImageError={() => setFailedBookId(book.id)}
                    large
                  />
                </div>

                <div className="min-w-0 flex-1 flex flex-col">
                  <div className="mb-3 flex flex-wrap items-center gap-2 pr-10">
                    <span
                      className="inline-flex items-center gap-1 rounded-full
                                 bg-[#00b533]/10 px-3 py-1 text-xs font-semibold
                                 text-[#00b533] border border-[#00b533]/25"
                    >
                      {BOOK_CATEGORY_LABELS[category]}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 rounded-full
                                 bg-green-500/10 px-3 py-1 text-xs font-semibold
                                 text-green-600 dark:text-green-400 border border-green-500/20"
                    >
                      <CheckCircle2 className="size-3.5" />{" "}
                      {t("status.available")}
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full
                                 border border-gray-200 dark:border-white/10
                                 bg-gray-50 dark:bg-white/5 px-3 py-1
                                 text-xs font-semibold text-gray-600 dark:text-gray-300 tabular-nums"
                    >
                      <Package className="size-3.5 text-[#00b533]" />
                      {book.stock_count} ta mavjud
                    </span>
                  </div>

                  <h2
                    id="book-detail-title"
                    className="text-2xl font-bold leading-tight tracking-[-0.02em] break-words"
                  >
                    {book.title}
                  </h2>

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                    <div
                      className="flex items-center gap-2 rounded-[14px] border border-gray-100
                                 dark:border-white/10 bg-gray-50/70 dark:bg-black/20 px-3 py-2"
                    >
                      <User className="size-4 shrink-0 text-[#00b533]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-gray-400">
                          Muallif
                        </p>
                        <p className="truncate text-xs font-semibold text-gray-800 dark:text-gray-200">
                          {book.author || "Ko'rsatilmagan"}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-2 rounded-[14px] border border-gray-100
                                 dark:border-white/10 bg-gray-50/70 dark:bg-black/20 px-3 py-2"
                    >
                      <Calendar className="size-4 shrink-0 text-[#00b533]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-gray-400">
                          Yozilgan yili
                        </p>
                        <p className="truncate text-xs font-semibold text-gray-800 dark:text-gray-200">
                          {extra?.year ?? "Ko'rsatilmagan"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {extra?.authorBio && (
                    <div
                      className="mt-4 rounded-[18px] border border-gray-100 dark:border-white/10
                                 bg-gray-50/80 dark:bg-black/20 p-4"
                    >
                      <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-gray-400 dark:text-gray-500">
                        <User className="size-3.5 text-[#00b533]" />
                        Muallif haqida
                      </h3>
                      <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                        {extra.authorBio}
                      </p>
                    </div>
                  )}

                  <div
                    className="mt-3 rounded-[18px] border border-gray-100 dark:border-white/10
                               bg-gray-50/80 dark:bg-black/20 p-4"
                  >
                    <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-gray-400 dark:text-gray-500">
                      <BookText className="size-3.5 text-[#00b533]" />
                      Kitob nima haqida
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {book.description?.trim() ||
                        extra?.summary ||
                        "Ushbu kitob bo'yicha batafsil tavsif tez orada qo'shiladi."}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {safeUrl(book.resource_url) && (
                      <a
                        href={safeUrl(book.resource_url) ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-[14px]
                                   bg-[#00b533] px-5 py-2.5 text-sm font-bold text-white
                                   shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.3)]
                                   transition-colors hover:bg-[#00992b]"
                      >
                        <ExternalLink className="size-4" />
                        Kitobni ochish
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center justify-center rounded-[14px]
                                 border border-gray-200 dark:border-white/10
                                 bg-white dark:bg-white/5 px-5 py-2.5
                                 text-sm font-bold text-gray-700 dark:text-gray-200
                                 transition-colors hover:border-[#00b533] hover:text-[#00b533]"
                    >
                      Yopish
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : null;
}

function Pagination({
  page,
  totalPages,
  canPrev,
  canNext,
  prev,
  next,
  setPage,
}: {
  page: number;
  totalPages: number;
  canPrev: boolean;
  canNext: boolean;
  prev: () => void;
  next: () => void;
  setPage: (p: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={prev}
        disabled={!canPrev}
        className="rounded-[12px] border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1A2235]
                   px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200
                   disabled:opacity-40 disabled:cursor-not-allowed
                   hover:border-[#00b533] hover:text-[#00b533] transition-colors"
      >
        Oldingi
      </button>

      <div className="flex items-center gap-1">
        {pages.map((p, idx) => (
          <span key={p} className="flex items-center gap-1">
            {idx > 0 && pages[idx - 1] !== p - 1 && (
              <span className="px-1 text-gray-400">…</span>
            )}
            <button
              type="button"
              onClick={() => setPage(p)}
              aria-current={p === page ? "page" : undefined}
              className={`min-w-9 rounded-[12px] px-3 py-2 text-sm font-bold tabular-nums transition-colors ${
                p === page
                  ? "bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                  : "border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1A2235] text-gray-600 dark:text-gray-300 hover:border-[#00b533] hover:text-[#00b533]"
              }`}
            >
              {p}
            </button>
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={next}
        disabled={!canNext}
        className="rounded-[12px] border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1A2235]
                   px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200
                   disabled:opacity-40 disabled:cursor-not-allowed
                   hover:border-[#00b533] hover:text-[#00b533] transition-colors"
      >
        Keyingi
      </button>
    </div>
  );
}

export default function LibraryPage() {
  const { t } = useLazyTranslation("studentLibrary");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FilterTab>("all");
  const [selectedBook, setSelectedBook] = useState<LibraryResourceItem | null>(
    null,
  );
  const {
    data: books = [],
    isLoading,
    isError,
  } = useLibraryQuery({ type: "book" });
  const reduce = useReducedMotion() ?? false;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const availableBooks = useMemo(
    () => books.filter((book) => book.inStock),
    [books],
  );

  const counts = useMemo(() => {
    const tally = { all: availableBooks.length, uzbek: 0, foreign: 0, it: 0 };
    for (const book of availableBooks) {
      const cat = resolveBookCategory(book.title, book.meta);
      tally[cat] += 1;
    }
    return tally;
  }, [availableBooks]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return availableBooks.filter((book) => {
      const cat = resolveBookCategory(book.title, book.meta);
      const matchesCat = activeCategory === "all" || cat === activeCategory;
      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [availableBooks, activeCategory, searchQuery]);

  const PAGE_SIZE = 12;
  const { page, setPage, totalPages, range, canPrev, canNext, prev, next } =
    usePagination({ total: filteredBooks.length, pageSize: PAGE_SIZE });

  useEffect(() => {
    setPage(1);
  }, [activeCategory, searchQuery, setPage]);

  const pagedBooks = useMemo(
    () => filteredBooks.slice(range.start, range.end),
    [filteredBooks, range.start, range.end],
  );

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "Barchasi", count: counts.all },
    { id: "uzbek", label: BOOK_CATEGORY_LABELS.uzbek, count: counts.uzbek },
    {
      id: "foreign",
      label: BOOK_CATEGORY_LABELS.foreign,
      count: counts.foreign,
    },
    { id: "it", label: BOOK_CATEGORY_LABELS.it, count: counts.it },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[#f8fafc] dark:bg-[#0B0F19] p-4 sm:p-8
                      transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto">
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-6 border-b border-white/20 pb-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 mb-2">
                  <span
                    className="inline-flex size-10 items-center justify-center rounded-[14px]
                         bg-[#00b533]/10 text-[#00b533]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
                  >
                    <LibraryBig className="size-5" />
                  </span>
                  <p
                    className="text-[25px] font-bold uppercase tracking-[0.12em]
                      text-gray-400 dark:text-gray-500"
                  >
                    {t("page.title")}
                  </p>
                </div>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-md">
                  {t("page.totalBooks", { count: filteredBooks.length })}
                </p>
              </div>

              <div className="w-full lg:w-96">
                <label htmlFor="lib-search" className="sr-only">
                  {t("search.label")}
                </label>
                <div className="group relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#00b533] transition-colors" />
                  </div>
                  <input
                    id="lib-search"
                    ref={inputRef}
                    type="text"
                    placeholder={t("search.placeholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-[14px]
                     border border-gray-200 dark:border-white/10
                     bg-white dark:bg-[#1A2235]
                     ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                     py-3 pl-11 pr-24 text-sm
                     text-gray-900 dark:text-white placeholder-gray-400
                     focus:border-[#00b533] focus:outline-none
                     focus:ring-4 focus:ring-[#00b533]/10
                     transition-all"
                  />
                  <div className="absolute inset-y-0 right-2 flex items-center gap-1.5">
                    <AnimatePresence>
                      {searchQuery && (
                        <motion.button
                          type="button"
                          aria-label={t("search.clear")}
                          onClick={() => {
                            setSearchQuery("");
                            inputRef.current?.focus();
                          }}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={SPRING}
                          className="rounded-md p-1 text-gray-400
                           hover:text-gray-700 dark:hover:text-white
                           hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                        >
                          <X className="size-4" />
                        </motion.button>
                      )}
                    </AnimatePresence>
                    <kbd
                      className="hidden sm:inline-flex items-center rounded-md
                          border border-gray-200 dark:border-white/10
                          bg-gray-50 dark:bg-white/5 px-1.5 py-0.5
                          text-[10px] font-mono text-gray-400
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                    >
                      /
                    </kbd>
                  </div>
                </div>
              </div>
            </div>
          </motion.header>

          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="Kitob kategoriyalari"
            className="mb-7 flex w-full items-center gap-1.5 overflow-x-auto rounded-[16px]
                       border border-gray-200 dark:border-white/10
                       bg-white dark:bg-[#1A2235] p-1.5
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                       [scrollbar-width:none] sm:w-fit"
          >
            {tabs.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap
                             rounded-[12px] px-4 py-2 text-sm font-semibold transition-colors
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
                >
                  {active && (
                    <motion.span
                      layoutId="library-category-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-[12px] bg-[#00b533]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(0,181,51,0.3)]"
                    />
                  )}
                  <span
                    className={
                      active ? "text-white" : "text-gray-600 dark:text-gray-300"
                    }
                  >
                    {tab.label}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <LibrarySkeleton />
              </motion.div>
            ) : isError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-[24px] border border-red-500/30 bg-red-500/10 p-6 text-center text-sm font-medium text-red-500"
                role="alert"
              >
                Kutubxona ma'lumotlarini yuklashda xatolik yuz berdi.
              </motion.div>
            ) : filteredBooks.length > 0 ? (
              <motion.div
                key={`grid-${activeCategory}-${page}`}
                variants={gridVariants}
                initial="hidden"
                animate="show"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
                  <AnimatePresence mode="popLayout">
                    {pagedBooks.map((book, i) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        index={range.start + i}
                        reduce={reduce}
                        onClick={() => setSelectedBook(book)}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  canPrev={canPrev}
                  canNext={canNext}
                  prev={prev}
                  next={next}
                  setPage={setPage}
                />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center rounded-[28px]
                           border border-dashed border-gray-200 dark:border-white/10
                           bg-white/60 dark:bg-white/5 py-20 px-6 text-center
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
              >
                <span
                  className="mb-4 inline-flex size-14 items-center justify-center
                                 rounded-[16px] bg-gray-100 dark:bg-white/10 text-gray-400
                                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                >
                  <BookX className="size-7" />
                </span>
                <p className="text-lg font-bold text-gray-900 dark:text-white tracking-[-0.01em]">
                  {t("empty.title")}
                </p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                  {t("empty.description", { query: searchQuery })}
                </p>
                <motion.button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                    inputRef.current?.focus();
                  }}
                  whileHover={reduce ? undefined : { scale: 1.03, y: -1 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={SPRING}
                  className="mt-5 rounded-[14px] bg-[#00b533] px-4 py-2.5
                             text-sm font-bold text-white
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]
                             hover:bg-[#00992b] transition-colors"
                >
                  {t("empty.clear")}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <BookDetailModal
            book={selectedBook}
            onClose={() => setSelectedBook(null)}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
