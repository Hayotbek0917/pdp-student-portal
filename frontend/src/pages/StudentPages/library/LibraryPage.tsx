// i18nLibraryPage.tsx
import { useState, useEffect, useMemo, useRef } from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  BookX,
  LibraryBig,
  X,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
  type Variants,
} from "motion/react";
import { useNavigate } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useTranslation } from "react-i18next";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const MOCK_BOOKS = [
  {
    id: 1,
    title: "Hayot qadri",
    author: "Nikolas Sparks",
    image:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=400&auto=format&fit=crop",
    inStock: true,
  },
  {
    id: 2,
    title: "Xalqar boyligi",
    author: "Adam Smit",
    image:
      "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=400&auto=format&fit=crop",
    inStock: true,
  },
  {
    id: 3,
    title: "Atom odatlar",
    author: "Jeyms Klir",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=400&auto=format&fit=crop",
    inStock: true,
  },
  {
    id: 4,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: true,
  },
  {
    id: 5,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: true,
  },
  {
    id: 6,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: true,
  },
  {
    id: 7,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: false,
  },
  {
    id: 8,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: false,
  },
  {
    id: 9,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: false,
  },
  {
    id: 10,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: false,
  },
  {
    id: 11,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: false,
  },
  {
    id: 12,
    title: "Ibratli imlo",
    author: "Orif Tolib",
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=400&auto=format&fit=crop",
    inStock: true,
  },
];

const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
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

function BookCard({
  book,
  index,
  reduce,
  onClick,
}: {
  book: (typeof MOCK_BOOKS)[number];
  index: number;
  reduce: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation("studentLibrary");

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
      className={`group relative flex flex-col overflow-hidden rounded-[24px]
                 bg-white dark:bg-[#1A2235] p-4
                 border border-gray-100 dark:border-white/5
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 cursor-pointer transition-[border-color,box-shadow,transform] duration-300
                 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00b533]/30
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent
                 ${
                   book.inStock
                     ? "hover:border-[#00b533]/40 hover:shadow-[var(--pdp-card-hover-sh)]"
                     : ""
                 }`}
      aria-label={`${book.title}, ${book.author}${
        book.inStock ? "" : ` — ${t("card.outOfStockAria")}`
      }`}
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
        {book.inStock ? (
          <span
            className="inline-flex items-center gap-1 rounded-full
                           bg-green-500/10 px-2.5 py-1
                           text-[11px] font-semibold text-green-600 dark:text-green-400
                           border border-green-500/20
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          >
            <CheckCircle2 className="size-3" /> {t("status.available")}
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1 rounded-full
                           bg-red-500/10 px-2.5 py-1
                           text-[11px] font-semibold text-red-600 dark:text-red-400
                           border border-red-500/20
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          >
            <XCircle className="size-3" /> {t("status.outOfStock")}
          </span>
        )}
      </div>

      <div
        className={`relative z-20 mb-4 aspect-[4/5] overflow-hidden rounded-[16px]
                    bg-gray-50 dark:bg-black/20 flex items-center justify-center
                    ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                    shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                    transition-all duration-300
                    ${!book.inStock ? "opacity-60 grayscale" : ""}`}
      >
        <img
          src={book.image}
          alt={book.title}
          className="h-full w-full object-cover object-center
                     transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {!book.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/10">
            <BookX className="size-14 text-gray-400/60" />
          </div>
        )}
      </div>

      <div className="relative z-20 flex flex-col mt-auto">
        <h3
          className={`line-clamp-2 text-base font-bold leading-[1.15] mb-1
                      tracking-[-0.01em] transition-colors
            ${
              book.inStock
                ? "text-gray-900 dark:text-white group-hover:text-[#00b533]"
                : "text-gray-500 dark:text-gray-400"
            }`}
          title={book.title}
        >
          {book.title}
        </h3>
        <p className="line-clamp-1 text-sm text-gray-500 dark:text-gray-400 tracking-tight">
          {book.author}
        </p>
      </div>
    </motion.article>
  );
}

export default function LibraryPage() {
  const { t } = useTranslation("studentLibrary");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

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

  const filteredBooks = useMemo(
    () =>
      MOCK_BOOKS.filter(
        (book) =>
          book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          book.author.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [searchQuery],
  );

  const total = MOCK_BOOKS.length;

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
            className="mb-8 border-b border-white/20 pb-4"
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
                  {t("page.totalBooks", { count: total })}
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
            ) : filteredBooks.length > 0 ? (
              <motion.div
                key="grid"
                variants={gridVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {filteredBooks.map((book, index) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      index={index}
                      reduce={reduce}
                      onClick={() => navigate(`/library/${book.id}`)}
                    />
                  ))}
                </AnimatePresence>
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
        </div>
      </div>
    </MotionConfig>
  );
}
