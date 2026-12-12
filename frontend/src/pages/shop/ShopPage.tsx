import { useState, useEffect, useMemo, useRef } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { Coins, Search, X, ShoppingBag, Sparkles } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ItemDetailModal from "./ItemDetailModal";

// Rasmlar (o'zgartirilmagan)
import hoodieImg from "../../shared/assets/images/huddie.png";
import headcap from "../../shared/assets/images/headcap.png";
import airpods from "../../shared/assets/images/airpods.png";
import coofe from "../../shared/assets/images/coofe.png";
import keyboardpox from "../../shared/assets/images/keyboardpox.png";
import kolonka from "../../shared/assets/images/kolonka.png";
import short from "../../shared/assets/images/short.png";
import mouse from "../../shared/assets/images/mouse.png";
import watch from "../../shared/assets/images/watch.png";
import termiz from "../../shared/assets/images/termiz.png";

const CATEGORIES = ["Barchasi", "Kiyimlar", "Aksessuarlar", "Texnika"];

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
}

const PRODUCTS: Product[] = [
  {
    id: 1,
    title: "PDP Premium Hoodie",
    price: 850,
    category: "Kiyimlar",
    image: hoodieImg,
  },
  {
    id: 2,
    title: "PDP Ryukzak",
    price: 650,
    category: "Aksessuarlar",
    image: headcap,
  },
  {
    id: 3,
    title: "Smart Termos PDP",
    price: 350,
    category: "Aksessuarlar",
    image: airpods,
  },
  {
    id: 4,
    title: "Mexanik Klaviatura",
    price: 1100,
    category: "Texnika",
    image: coofe,
  },
  {
    id: 5,
    title: "Mexanik Klaviatura",
    price: 1100,
    category: "Texnika",
    image: keyboardpox,
  },
  {
    id: 7,
    title: "Simsiz Quloqchinlar",
    price: 750,
    category: "Texnika",
    image: kolonka,
  },
  {
    id: 8,
    title: "Simsiz Quloqchinlar",
    price: 750,
    category: "Texnika",
    image: short,
  },
  {
    id: 9,
    title: "Simsiz Quloqchinlar",
    price: 750,
    category: "Texnika",
    image: mouse,
  },
  {
    id: 10,
    title: "Simsiz Quloqchinlar",
    price: 750,
    category: "Texnika",
    image: watch,
  },
  {
    id: 11,
    title: "Simsiz Quloqchinlar",
    price: 750,
    category: "Texnika",
    image: termiz,
  },
];

// ─── Variants ───
const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15 } },
};

// ─── Skeleton ───
const ShopSkeleton = () => (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="flex flex-col rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-4"
      >
        <Skeleton
          height={220}
          borderRadius={16}
          className="mb-4"
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        <Skeleton
          height={20}
          width="85%"
          className="mb-2"
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        <Skeleton
          height={14}
          width="50%"
          className="mb-4"
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        <Skeleton
          height={44}
          borderRadius={12}
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
      </div>
    ))}
  </div>
);

// ─── Product card ───
function ProductCard({
  product,
  onClick,
  reduce,
}: {
  product: Product;
  onClick: () => void;
  reduce: boolean;
}) {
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
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      aria-label={`${product.title}, ${product.price} tanga`}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-colors duration-300 hover:border-[#00b533]/40 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00b533]/30 dark:border-white/5 dark:bg-[#1A2235]"
    >
      {/* Shine hover */}
      {!reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/2 z-20 w-1/2 -skew-x-12 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-[900ms] group-hover:translate-x-[320%] dark:via-white/10"
        />
      )}

      {/* Muqova */}
      <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl bg-gray-50 dark:bg-black/20 flex items-center justify-center">
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105 dark:mix-blend-normal"
          loading="lazy"
        />
        {/* Kategoriya badge */}
        <span className="absolute left-2 top-2 rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-600 backdrop-blur-sm dark:bg-black/50 dark:text-gray-300">
          {product.category}
        </span>
      </div>

      {/* Ma'lumotlar */}
      <div className="flex flex-1 flex-col">
        <h3
          className="line-clamp-2 text-base font-bold leading-snug text-gray-900 transition-colors group-hover:text-[#00b533] dark:text-white"
          title={product.title}
        >
          {product.title}
        </h3>

        {/* Narx + CTA */}
        <div className="mt-4 flex items-stretch gap-2">
          <div className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00b533] px-3 py-2.5 font-extrabold text-white tabular-nums">
            <Coins className="size-4" />
            <span className="text-sm sm:text-base">
              {product.price.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className="inline-flex items-center justify-center rounded-xl border border-[#00b533] bg-[#00b533]/10 px-3 py-2.5 text-sm font-bold text-[#00b533] transition-colors hover:bg-[#00b533] hover:text-white"
            aria-label={`${product.title} — sotib olish`}
          >
            <ShoppingBag className="size-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

// ─── Sahifa ───
export default function ShopPage() {
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Barchasi");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(
    () =>
      PRODUCTS.filter((p) => {
        const byCat =
          activeCategory === "Barchasi" || p.category === activeCategory;
        const bySearch = p.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        return byCat && bySearch;
      }),
    [activeCategory, searchQuery],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#f8fafc] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8 dark:bg-[#0B0F19]">
        <div className="mx-auto max-w-7xl">
          {/* ── Header ── */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8"
          >
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
              <Sparkles className="size-3.5 text-[#00b533]" />
              Sovg'alar do'koni
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0e1316] sm:text-4xl dark:text-white">
              PDP Do'koni
            </h1>
            <p className="mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400">
              Tangalaringizni foydali sovg'alarga almashtiring. Kategoriya
              tanlang va o'zingizga mos mahsulotni toping.
            </p>
          </motion.header>

          {/* ── Toolbar: категории + поиск ── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.35 }}
            className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            {/* Tabs со скользящим индикатором */}
            <div
              role="tablist"
              aria-label="Kategoriyalar"
              className="relative flex w-full items-center gap-1 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-1 shadow-sm [scrollbar-width:none] dark:border-white/10 dark:bg-[#1A2235] lg:w-auto"
            >
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat)}
                    className="relative z-10 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
                    style={{
                      color: active ? "#fff" : undefined,
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="shop-tab-pill"
                        className="absolute inset-0 -z-10 rounded-xl bg-[#00b533] shadow-md"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    <span
                      className={
                        active
                          ? "text-white"
                          : "text-gray-600 dark:text-gray-300"
                      }
                    >
                      {cat}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Поиск */}
            <div className="relative w-full shrink-0 lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Mahsulot qidirish"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-900 outline-none transition-all focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15 dark:border-white/10 dark:bg-[#1A2235] dark:text-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Qidiruvni tozalash"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </motion.div>

          {/* ── Mahsulotlar ── */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <ShopSkeleton />
              </motion.div>
            ) : filteredProducts.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-gray-200 bg-white/60 px-6 py-16 text-center dark:border-white/10 dark:bg-white/5"
              >
                <span className="mb-3 inline-flex size-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-white/10">
                  <ShoppingBag className="size-7" />
                </span>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  Hech narsa topilmadi
                </p>
                <p className="mt-1 max-w-xs text-sm text-gray-500 dark:text-gray-400">
                  «{searchQuery || activeCategory}» bo'yicha natija yo'q.
                  Filtrni o'zgartirib ko'ring.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("Barchasi");
                  }}
                  className="mt-5 rounded-xl bg-[#00b533] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#00992b]"
                >
                  Filtrni tozalash
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                variants={gridVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      reduce={reduce}
                      onClick={() => setSelectedProduct(product)}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Modal — o'zgartirilmagan */}
          <ItemDetailModal
            isOpen={!!selectedProduct}
            onClose={() => setSelectedProduct(null)}
            product={selectedProduct}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
