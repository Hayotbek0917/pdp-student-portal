import { useState, useEffect } from "react";
import { Search, CheckCircle2, XCircle, BookX } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// Namuna ma'lumotlar: inStock - bu kitobning ofisda (javonda) bor yoki yo'qligi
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

// ─── Skeleton komponenti ───
const LibrarySkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {[1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="bg-white dark:bg-[#1A2235] rounded-2xl p-4 border border-gray-100 dark:border-white/5 shadow-sm"
      >
        <Skeleton
          height={280}
          borderRadius={12}
          className="mb-5"
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
        <Skeleton
          height={24}
          width="80%"
          className="mb-2"
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
        <Skeleton
          height={18}
          width="50%"
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
      </div>
    ))}
  </div>
);

export default function LibraryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredBooks = MOCK_BOOKS.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B0F19] p-4 sm:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Sarlavha va Qidiruv */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0e1316] dark:text-white tracking-tight">
            Kutubxona
          </h1>

          <div className="relative w-full sm:w-96 group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#00b533] transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Kitob yoki yozuvchi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1A2235] py-3 pl-11 pr-4 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:border-[#00b533] focus:outline-none focus:ring-4 focus:ring-[#00b533]/10 transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Kontent */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <LibrarySkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredBooks.map((book, index) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  onClick={() => navigate(`/library/${book.id}`)}
                  className="group relative overflow-hidden flex flex-col bg-white dark:bg-[#1A2235] rounded-2xl p-4 border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-xl hover:border-[#00b533]/30 transition-all duration-300 cursor-pointer"
                >
                  {/* ✨ Hover shine-эффект */}
                  {!reduce && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                                 -translate-x-full group-hover:translate-x-[320%]
                                 transition-transform duration-[900ms]
                                 bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                 z-10"
                    />
                  )}

                  {/* Holat belgisi (Mavjud / Mavjud emas) */}
                  <div className="relative z-20 absolute top-4 left-4">
                    {book.inStock ? (
                      <span className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold border border-green-500/20">
                        <CheckCircle2 className="size-3.5" /> Mavjud
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-600 dark:text-red-400 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold border border-red-500/20">
                        <XCircle className="size-3.5" /> Mavjud emas
                      </span>
                    )}
                  </div>

                  {/* Rasm */}
                  <div
                    className={`relative z-20 aspect-[4/5] mb-5 overflow-hidden rounded-xl bg-gray-50 dark:bg-black/20 flex items-center justify-center transition-all duration-300 ${!book.inStock ? "opacity-60 grayscale" : ""}`}
                  >
                    <img
                      src={book.image}
                      alt={book.title}
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Agar mavjud bo'lmasa, ustiga xira qatlam va ikonka */}
                    {!book.inStock && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                        <BookX className="size-16 text-gray-400/50" />
                      </div>
                    )}
                  </div>

                  {/* Ma'lumotlar */}
                  <div className="relative z-20 flex flex-col">
                    <h3
                      className={`text-lg font-bold leading-snug mb-1 transition-colors ${book.inStock ? "text-gray-900 dark:text-white group-hover:text-[#00b533]" : "text-gray-500 dark:text-gray-400"}`}
                    >
                      {book.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {book.author}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Qidiruvdan hech narsa topilmasa */}
        {!isLoading && filteredBooks.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Hech narsa topilmadi.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
