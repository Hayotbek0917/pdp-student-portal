// i18nShopPage.tsx
import { useState, useMemo, useRef } from "react";
import { isAxiosError } from "axios";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { Coins, Search, X, ShoppingBag, Sparkles, Clock } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ItemDetailModal from "./ItemDetailModal";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import {
  useCreateShopOrderMutation,
  useShopCatalogQuery,
  useShopOrdersQuery,
} from "../../../shared/api/queries/student.queries";

import hoodieImg from "../../../shared/assets/images/huddie.png";
import headcap from "../../../shared/assets/images/headcap.png";
import airpods from "../../../shared/assets/images/airpods.png";
import coofe from "../../../shared/assets/images/coofe.png";
import keyboardpox from "../../../shared/assets/images/keyboardpox.png";
import kolonka from "../../../shared/assets/images/kolonka.png";
import short from "../../../shared/assets/images/short.png";
import mouse from "../../../shared/assets/images/mouse.png";
import watch from "../../../shared/assets/images/watch.png";
import termiz from "../../../shared/assets/images/termiz.png";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const FALLBACK_IMAGES = [
  hoodieImg,
  headcap,
  airpods,
  coofe,
  keyboardpox,
  kolonka,
  short,
  mouse,
  watch,
  termiz,
];

const CATEGORY_KEYS = [
  { key: "all", value: "Barchasi" },
  { key: "clothes", value: "Kiyimlar" },
  { key: "accessories", value: "Aksessuarlar" },
  { key: "tech", value: "Texnika" },
] as const;

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
  available_sizes?: string[];
  stock?: number;
}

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

const ShopSkeleton = () => (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="flex flex-col rounded-[24px]
                   border border-[var(--settings-border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   bg-[var(--settings-card)] p-4
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]"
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
          borderRadius={14}
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
      </div>
    ))}
  </div>
);

function ProductCard({
  product,
  onClick,
  reduce,
  isProcessing,
}: {
  product: Product;
  onClick: () => void;
  reduce: boolean;
  isProcessing: boolean;
}) {
  const { t } = useLazyTranslation("studentShop");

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
      aria-label={t("card.priceAria", {
        title: product.title,
        price: product.price,
      })}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[24px]
                 border border-gray-100 bg-white p-4
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-300
                 hover:border-[#00b533]/40 hover:shadow-[var(--pdp-card-hover-sh)]
                 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00b533]/30
                 dark:border-white/5 dark:bg-[#1A2235]
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent"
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

      <div
        className="relative z-20 mb-4 aspect-[4/3] overflow-hidden rounded-[16px]
                      bg-gray-50 dark:bg-black/20 flex items-center justify-center
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
      >
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-contain p-4 mix-blend-multiply
                     transition-transform duration-500 group-hover:scale-105
                     dark:mix-blend-normal"
          loading="lazy"
        />
        <span
          className="absolute left-2 top-2 rounded-full
                         bg-white/80 px-2.5 py-1
                         text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-600
                         backdrop-blur-xl
                         ring-1 ring-inset ring-white/20
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(0,0,0,0.10)]
                         dark:bg-black/50 dark:text-gray-300"
        >
          {product.category}
        </span>
      </div>

      <div className="relative z-20 flex flex-1 flex-col">
        <h3
          className="line-clamp-2 text-base font-bold leading-[1.15] tracking-[-0.01em]
                     text-gray-900 transition-colors group-hover:text-[#00b533]
                     dark:text-white"
          title={product.title}
        >
          {product.title}
        </h3>

        <div className="mt-4 flex items-stretch gap-2">
          {isProcessing ? (
            <div
              className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px]
                            bg-amber-500 px-3 py-2.5 font-bold text-white
                            shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(245,158,11,0.35)]"
            >
              <Clock className="size-4" />
              <span className="text-sm sm:text-base">
                {t("card.processing")}
              </span>
            </div>
          ) : (
            <>
              <div
                className="flex flex-1 items-center justify-center gap-1.5 rounded-[14px]
                              bg-[#00b533] px-3 py-2.5 font-bold text-white tabular-nums
                              shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.28)]"
              >
                <Coins className="size-4" />
                <span className="text-sm sm:text-base">
                  {product.price.toLocaleString()}
                </span>
              </div>
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClick();
                }}
                whileHover={reduce ? undefined : { scale: 1.05 }}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                transition={SPRING}
                className="inline-flex items-center justify-center rounded-[14px]
                           border border-[#00b533] bg-[#00b533]/10 px-3 py-2.5
                           text-sm font-bold text-[#00b533]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                           transition-colors hover:bg-[#00b533] hover:text-white"
                aria-label={t("card.buyAria", { title: product.title })}
              >
                <ShoppingBag className="size-4" />
              </motion.button>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function ShopPage() {
  const { t } = useLazyTranslation("studentShop");
  const reduce = useReducedMotion() ?? false;
  const { data: catalog, isLoading, isError } = useShopCatalogQuery();
  const { data: orders = [] } = useShopOrdersQuery();
  const createOrderMutation = useCreateShopOrderMutation();

  const [activeCategory, setActiveCategory] = useState<string>("Barchasi");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const products: Product[] = useMemo(
    () =>
      (catalog?.products ?? []).map((p, idx) => ({
        id: p.id,
        title: p.title,
        price: p.price,
        category: p.category,
        image: p.image || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
        available_sizes: p.available_sizes,
        stock: p.stock,
      })),
    [catalog],
  );

  const processingIds = useMemo(() => {
    const ids = new Set<number>();
    for (const order of orders) {
      if (order.status === "pending" || order.status === "processing") {
        ids.add(order.product_id);
      }
    }
    return ids;
  }, [orders]);

  const handleConfirmOrder = async (payload: {
    productId: number;
    size: string;
    branch: string;
    phone: string;
    comment: string;
  }) => {
    setOrderError(null);
    try {
      await createOrderMutation.mutateAsync({
        product_id: payload.productId,
        size: payload.size,
        branch: payload.branch,
        phone: payload.phone,
        comment: payload.comment,
      });
      setSelectedProduct(null);
    } catch (err: unknown) {
      const msg = isAxiosError<{ error?: { message?: string }; detail?: string }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setOrderError(msg || "Buyurtmani rasmiylashtirishda xatolik yuz berdi.");
    }
  };

  const categories = CATEGORY_KEYS.map((c) => ({
    key: c.key,
    value: c.value,
    label: t(`categories.${c.key}`),
  }));

  const filteredProducts = useMemo(
    () =>
      products.filter((p) => {
        const byCat =
          activeCategory === "Barchasi" || p.category === activeCategory;
        const bySearch = p.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        return byCat && bySearch;
      }),
    [products, activeCategory, searchQuery],
  );

  const emptyQuery = searchQuery || activeCategory;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[#f8fafc] p-4 text-[var(--settings-text)]
                      transition-colors duration-300 sm:p-8 dark:bg-[#0B0F19]"
      >
        <div className="mx-auto max-w-7xl">
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8"
          >
            <div
              className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]
                            text-gray-500 dark:text-gray-400"
            >
              <Sparkles className="size-3.5 text-[#00b533]" />
              {t("page.badge")}
            </div>
            <h1 className="text-3xl font-bold tracking-[-0.02em] text-[#0e1316] sm:text-4xl dark:text-white">
              {t("page.title")}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400">
              {t("page.subtitle")}
            </p>
          </motion.header>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.35 }}
            className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div
              role="tablist"
              aria-label="Kategoriyalar"
              className="relative flex w-full items-center gap-1 overflow-x-auto rounded-[16px]
                         border border-gray-200 bg-white p-1
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                         [scrollbar-width:none] lg:w-auto
                         dark:border-white/10 dark:bg-[#1A2235]"
            >
              {categories.map((cat) => {
                const active = activeCategory === cat.value;
                return (
                  <button
                    key={cat.key}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.value)}
                    className="relative z-10 whitespace-nowrap rounded-[12px] px-4 py-2
                               text-sm font-semibold transition-colors
                               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
                    style={{ color: active ? "#fff" : undefined }}
                  >
                    {active && (
                      <motion.span
                        layoutId="shop-tab-pill"
                        className="absolute inset-0 -z-10 rounded-[12px] bg-[#00b533]
                                   shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(0,181,51,0.3)]"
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
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full shrink-0 lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                placeholder={t("search.placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={t("search.ariaLabel")}
                className="w-full rounded-[14px]
                           border border-gray-200 bg-white
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                           py-2.5 pl-10 pr-10 text-sm text-gray-900
                           outline-none transition-all
                           focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15
                           dark:border-white/10 dark:bg-[#1A2235] dark:text-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label={t("search.clear")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1
                             text-gray-400 transition-colors
                             hover:bg-gray-100 hover:text-gray-700
                             dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </motion.div>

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
            ) : isError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                role="alert"
                className="rounded-[24px] border border-red-500/30 bg-red-500/10 p-6 text-center text-sm font-medium text-red-500"
              >
                Do'kon mahsulotlarini yuklashda xatolik yuz berdi.
              </motion.div>
            ) : filteredProducts.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex max-w-md flex-col items-center rounded-[28px]
                           border border-dashed border-gray-200
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           bg-white/60 px-6 py-16 text-center
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                           dark:border-white/10 dark:bg-white/5"
              >
                <span
                  className="mb-3 inline-flex size-14 items-center justify-center
                                 rounded-[16px] bg-gray-100 text-gray-400
                                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                                 dark:bg-white/10"
                >
                  <ShoppingBag className="size-7" />
                </span>
                <p className="text-lg font-bold tracking-[-0.01em] text-gray-900 dark:text-white">
                  {t("empty.title")}
                </p>
                <p className="mt-1 max-w-xs text-sm text-gray-500 dark:text-gray-400">
                  {t("empty.description", { query: emptyQuery })}
                </p>
                <motion.button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("Barchasi");
                  }}
                  whileHover={reduce ? undefined : { scale: 1.03, y: -1 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={SPRING}
                  className="mt-5 rounded-[14px] bg-[#00b533] px-4 py-2.5
                             text-sm font-bold text-white
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.28)]
                             transition-colors hover:bg-[#00992b]"
                >
                  {t("empty.clear")}
                </motion.button>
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
                      isProcessing={processingIds.has(product.id)}
                      onClick={() => setSelectedProduct(product)}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          <ItemDetailModal
            isOpen={!!selectedProduct}
            onClose={() => {
              setSelectedProduct(null);
              setOrderError(null);
            }}
            product={selectedProduct}
            userBalance={catalog?.user_coins ?? 0}
            isSubmitting={createOrderMutation.isPending}
            errorMessage={orderError}
            onConfirm={handleConfirmOrder}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
