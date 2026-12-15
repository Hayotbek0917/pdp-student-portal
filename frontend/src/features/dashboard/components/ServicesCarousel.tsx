import {
  ElementType,
  memo,
  useEffect,
  useRef,
  useState,
  type MemoExoticComponent,
  type ReactElement,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Keyboard, Mousewheel } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { safeArray } from "../../../shared/utils/safe-array";
import { ServiceItem } from "../types/dashboard.types";

import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  ShoppingBag,
  FileText,
  Award,
  Users,
} from "lucide-react";

const iconMap: Record<string, ElementType> = {
  MessageSquare,
  ShoppingBag,
  FileText,
  Award,
  Users,
};

type ServiceWithImage = ServiceItem & { image?: string };

const EASE = [0.22, 1, 0.36, 1] as const;

/* ───────────────────────── Card ───────────────────────── */

function ServiceCard({
  service,
  index,
  reduce,
}: {
  service: ServiceWithImage;
  index: number;
  reduce: boolean;
}) {
  const Icon = iconMap[service.icon] ?? FileText;
  const hasImage = Boolean(service.image);
  const isLink = Boolean(service.link);

  const elRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  // Лёгкий 3D-наклон + прожектор за курсором. Только CSS-переменные, без ререндеров.
  const onPointerMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = elRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.style.setProperty("--ry", `${(x / r.width - 0.5) * 7}deg`);
      el.style.setProperty("--rx", `${(y / r.height - 0.5) * -7}deg`);
    });
  };

  const onPointerLeave = () => {
    const el = elRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const outerClass = `group relative block outline-none
    w-[min(76vw,264px)] h-[196px]
    sm:w-[250px] sm:h-[212px]
    lg:w-[290px] lg:h-[236px]
    rounded-[30px] [perspective:900px]
    transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
    ${reduce ? "" : "hover:-translate-y-1.5 active:scale-[0.985] active:duration-150"}
    focus-visible:outline-2 focus-visible:outline-offset-4
    focus-visible:outline-[var(--pdp-lib-accent-fg)]
    ${isLink ? "cursor-pointer" : "cursor-default"}`;

  const inner = (
    <div
      className={`relative size-full rounded-[30px] p-px overflow-hidden
        bg-[var(--pdp-card-border)]
        transition-[transform,box-shadow] duration-300 ease-out
        [transform-style:preserve-3d]
        [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]
        group-hover:shadow-[var(--pdp-card-hover-sh)]`}
    >
      {/* вращающаяся светящаяся рамка (крутится только при hover) */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center
                     opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        >
          <span
            className="block size-[230%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-lib-accent)_88%,var(--pdp-lib-accent-fg)_100%)]
                       animate-[spin_4s_linear_infinite]
                       [animation-play-state:paused] group-hover:[animation-play-state:running]
                       will-change-transform"
          />
        </span>
      )}

      {/* тело карточки */}
      <div
        className="relative flex size-full flex-col justify-end overflow-hidden
                   rounded-[29px] p-4 sm:p-5
                   bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
      >
        {/* фон: свечение, прожектор, блик, виньетка */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <span
            className="absolute -top-24 -left-24 size-72 rounded-full opacity-45
                       bg-[radial-gradient(closest-side,var(--pdp-lib-accent),transparent)]
                       transition-transform duration-1000 ease-out
                       group-hover:scale-125 group-hover:translate-x-6 group-hover:translate-y-4"
          />
          {!reduce && (
            <span
              className="absolute inset-0 opacity-0 transition-opacity duration-500
                         group-hover:opacity-100
                         bg-[radial-gradient(220px_circle_at_var(--mx,50%)_var(--my,0%),var(--pdp-shine),transparent_70%)]"
            />
          )}
          {!reduce && (
            <span
              className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                         group-hover:translate-x-[380%]
                         transition-transform duration-[1200ms] ease-out
                         bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
            />
          )}
          <span className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/25 via-black/5 to-transparent" />
          <span className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        </span>

        {/* водяной знак-иконка */}
        {!hasImage && (
          <Icon
            aria-hidden="true"
            strokeWidth={1.2}
            className="pointer-events-none absolute -right-5 -top-5
                       size-28 sm:size-32 lg:size-36 rotate-12
                       text-[var(--pdp-lib-accent-fg)] opacity-[0.09]
                       transition-[transform,opacity] duration-700 ease-out
                       group-hover:rotate-[20deg] group-hover:scale-110 group-hover:opacity-[0.16]"
          />
        )}

        {/* иконка-чип или картинка */}
        {hasImage ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-2 sm:right-3 sm:top-3 select-none"
            animate={reduce ? undefined : { y: [0, -7, 0] }}
            transition={{
              duration: 4 + (index % 3) * 0.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <img
              src={service.image}
              alt={service.title}
              width={128}
              height={128}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              draggable={false}
              className="size-[76px] sm:size-[88px] lg:size-[104px] object-contain
                         transition-transform duration-500 ease-out
                         group-hover:scale-110 group-hover:-rotate-6
                         drop-shadow-[0_12px_20px_rgba(0,0,0,0.28)]"
            />
          </motion.div>
        ) : (
          <div className="absolute left-4 top-4 sm:left-5 sm:top-5 size-11 sm:size-12">
            {!reduce && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-[16px] bg-[var(--pdp-lib-accent)] opacity-0
                           group-hover:[animation:pdp-ring_1.5s_ease-out_infinite]"
              />
            )}
            <div
              className="relative grid size-full place-items-center rounded-[16px]
                         bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                         border border-white/10 dark:border-white/15
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_16px_rgba(0,0,0,0.12)]
                         transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                         group-hover:scale-110 group-hover:-rotate-6"
            >
              <Icon className="size-5 sm:size-[22px]" aria-hidden="true" />
            </div>
          </div>
        )}

        {/* кнопка-стрелка */}
        <span
          aria-hidden="true"
          className="absolute right-3.5 bottom-3.5 sm:right-4 sm:bottom-4
                     grid size-9 sm:size-10 place-items-center rounded-full
                     bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                     border border-white/10 dark:border-white/15
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.10)]
                     transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                     group-hover:scale-110 group-hover:rotate-45"
        >
          <ArrowUpRight className="size-4 sm:size-[18px]" />
        </span>

        {/* текст */}
        <div className="relative pr-12 sm:pr-14 transition-transform duration-500 ease-out group-hover:-translate-y-0.5">
          <h4
            className="text-[15px] sm:text-base lg:text-[17px] font-semibold leading-[1.15]
                       tracking-[-0.02em] line-clamp-2 text-[var(--pdp-lib-fg)]"
          >
            {service.title}
          </h4>
          <p
            className="mt-1.5 text-[11.5px] sm:text-xs lg:text-[13px] leading-snug tracking-tight
                       line-clamp-2 text-[var(--pdp-lib-fg-muted)]"
          >
            {service.description}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 30, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.08 + index * 0.07 }}
    >
      {isLink ? (
        <Link
          ref={elRef as React.Ref<HTMLAnchorElement>}
          to={service.link!}
          draggable={false}
          className={outerClass}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          {inner}
        </Link>
      ) : (
        <div
          ref={elRef as React.Ref<HTMLDivElement>}
          tabIndex={0}
          className={outerClass}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          {inner}
        </div>
      )}
    </motion.div>
  );
}

/* ───────────────────────── Carousel ───────────────────────── */

export interface ServicesCarouselProps {
  services: ServiceItem[];
}

function ServicesCarouselBase({ services }: ServicesCarouselProps) {
  const { t } = useTranslation("dashboard");
  const items = safeArray<ServiceWithImage>(services as ServiceWithImage[]);
  const reduce = useReducedMotion() ?? false;
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  // loop включаем только когда карточек достаточно, иначе Swiper «прыгает»
  const loop = items.length > 5;

  // при изменении числа карточек пересчитываем Swiper
  useEffect(() => {
    swiper?.update();
  }, [swiper, items.length]);

  // пауза автоплея, когда вкладка скрыта
  useEffect(() => {
    if (!swiper || reduce) return;
    const onVis = () => {
      if (document.hidden) swiper.autoplay?.stop();
      else swiper.autoplay?.start();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [swiper, reduce]);

  if (!items.length) return null;

  const mask =
    "linear-gradient(to right, transparent 0, #000 18px, #000 calc(100% - 36px), transparent 100%)";

  return (
    <section className="min-w-0">
      {/* заголовок + навигация */}
      <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
        <motion.h3
          initial={reduce ? false : { opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex min-w-0 items-center gap-2.5 font-heading font-bold leading-none
                     tracking-[-0.02em] text-[var(--pdp-lib-fg)]
                     text-[18px] sm:text-xl lg:text-[22px]"
        >
          <span
            className="relative grid size-3 shrink-0 place-items-center"
            aria-hidden="true"
          >
            {!reduce && (
              <motion.span
                className="absolute inset-0 rounded-full bg-[var(--pdp-lib-accent)]"
                animate={{ scale: [1, 2.4], opacity: [0.5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <span className="relative size-2 rounded-full bg-[var(--pdp-lib-accent-fg)]" />
          </span>
          <span className="truncate">{t("services.title")}</span>
        </motion.h3>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {(
            [
              { dir: -1, Icon: ChevronLeft, label: t("services.prev") },
              { dir: 1, Icon: ChevronRight, label: t("services.next") },
            ] as const
          ).map(({ dir, Icon, label }) => (
            <motion.button
              key={dir}
              type="button"
              aria-label={label}
              onClick={() =>
                dir === 1 ? swiper?.slideNext() : swiper?.slidePrev()
              }
              whileHover={reduce ? undefined : { scale: 1.08 }}
              whileTap={reduce ? undefined : { scale: 0.92 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="grid size-8 place-items-center rounded-full sm:size-9
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                         transition-colors duration-300
                         hover:text-[var(--pdp-lib-accent-fg)] hover:border-[var(--pdp-card-hover-br)]
                         focus-visible:outline-2 focus-visible:outline-offset-2
                         focus-visible:outline-[var(--pdp-lib-accent-fg)]"
            >
              <Icon className="size-4" aria-hidden="true" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* лента */}
      <Swiper
        modules={[Autoplay, Mousewheel, Keyboard]}
        onSwiper={setSwiper}
        slidesPerView="auto"
        spaceBetween={12}
        breakpoints={{ 640: { spaceBetween: 16 } }}
        speed={reduce ? 0 : 750}
        loop={loop}
        loopAdditionalSlides={3}
        rewind={!loop}
        grabCursor
        threshold={6}
        touchStartPreventDefault={false}
        resistanceRatio={0.6}
        autoplay={
          reduce
            ? false
            : {
                delay: 3500,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
        }
        mousewheel={{ forceToAxis: true, thresholdDelta: 4, sensitivity: 0.8 }}
        keyboard={{ enabled: true, onlyInViewport: true }}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className="!overflow-hidden !px-0.5 !pt-3 !pb-4 !-mt-3"
      >
        {items.map((service, i) => (
          <SwiperSlide key={service.id} className="!h-auto !w-auto">
            <ServiceCard service={service} index={i} reduce={reduce} />
          </SwiperSlide>
        ))}
      </Swiper>

      <style>{`
        @keyframes pdp-ring {
          0%   { transform: scale(1);    opacity: 0.32; }
          100% { transform: scale(1.6);  opacity: 0; }
        }
      `}</style>
    </section>
  );
}

export const ServicesCarousel: MemoExoticComponent<
  (props: ServicesCarouselProps) => ReactElement | null
> = memo(ServicesCarouselBase);
