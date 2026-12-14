import {
  ElementType,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MemoExoticComponent,
  type ReactElement,
} from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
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

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.94 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: EASE },
  },
};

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

  const dragState = useRef({ x: 0, y: 0, moved: false });

  const handlePointerDown = (e: React.PointerEvent) => {
    dragState.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const dx = Math.abs(e.clientX - dragState.current.x);
    const dy = Math.abs(e.clientY - dragState.current.y);
    if (dx > 6 || dy > 6) dragState.current.moved = true;
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const cardClassName = `relative flex flex-col justify-between overflow-hidden
    w-[168px] h-[164px] sm:w-[210px] sm:h-[180px] lg:w-[250px] lg:h-[200px]
    rounded-2xl p-3 sm:p-4 group
    bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
    border border-[var(--pdp-card-border)]
    hover:border-[var(--pdp-card-hover-br)]
    hover:shadow-[var(--pdp-card-hover-sh)]
    transition-[border-color,box-shadow] duration-300
    focus-visible:outline-2 focus-visible:outline-offset-2
    focus-visible:outline-[var(--pdp-lib-accent-fg)]
    ${isLink ? "cursor-pointer" : "cursor-default"}`;

  const content = (
    <>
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

      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-10 size-28 rounded-full blur-2xl
                     bg-[var(--pdp-lib-accent)] opacity-60"
          animate={{ x: [0, 40, 10, 0], y: [0, 20, 50, 0] }}
          transition={{
            duration: 9 + (index % 3) * 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      <div className="relative z-20">
        {!hasImage && (
          <div className="relative mb-2 sm:mb-3 size-9 sm:size-10">
            {!reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-[var(--pdp-lib-accent)]"
                animate={{ scale: [1, 1.55], opacity: [0.28, 0] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: index * 0.25,
                }}
              />
            )}
            <div
              className="relative grid place-items-center size-full rounded-xl
                         bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                         transition-transform duration-300 ease-out"
            >
              <Icon className="size-4 sm:size-[18px]" aria-hidden="true" />
            </div>
          </div>
        )}

        <h4 className="text-[13px] sm:text-sm lg:text-[15px] font-semibold text-[var(--pdp-lib-fg)] leading-tight line-clamp-2">
          {service.title}
        </h4>
        <p className="text-[11px] sm:text-xs text-[var(--pdp-lib-fg-muted)] mt-1 line-clamp-2 sm:line-clamp-3">
          {service.description}
        </p>
      </div>

      {hasImage ? (
        <motion.div
          aria-hidden="true"
          className="absolute bottom-0 right-0 pointer-events-none select-none z-20"
          animate={reduce ? undefined : { y: [0, -5, 0] }}
          transition={{
            duration: 3.2 + (index % 3) * 0.5,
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
            className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 object-contain opacity-90
             transition-transform duration-500 ease-out
             group-hover:scale-110 group-hover:-rotate-3 group-hover:opacity-100"
          />
        </motion.div>
      ) : (
        <div
          className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 grid place-items-center
                     size-7 sm:size-8 rounded-full overflow-hidden
                     bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                     transition-colors duration-300 z-20"
          aria-hidden="true"
        >
          <ArrowUpRight className="size-4" />
        </div>
      )}
    </>
  );

  return (
    <motion.div
      variants={cardVariants}
      className="snap-start shrink-0 flex-[0_0_auto]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onClickCapture={handleClickCapture}
    >
      {isLink ? (
        <Link to={service.link!} className={cardClassName} draggable={false}>
          {content}
        </Link>
      ) : (
        <div className={cardClassName} tabIndex={0}>
          {content}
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

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: false,
    skipSnaps: false,
    dragThreshold: 8,
    duration: reduce ? 0 : 22,
  });

  const [edge, setEdge] = useState({ start: true, end: false });
  const [progress, setProgress] = useState(0);
  const wheelLock = useRef(false);

  const updateEdges = useCallback(() => {
    if (!emblaApi) return;
    setEdge({
      start: !emblaApi.canScrollPrev(),
      end: !emblaApi.canScrollNext(),
    });
  }, [emblaApi]);

  const updateProgress = useCallback(() => {
    if (!emblaApi) return;
    setProgress(emblaApi.scrollProgress());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    updateEdges();
    updateProgress();
    emblaApi.on("select", updateEdges);
    emblaApi.on("scroll", updateProgress);
    emblaApi.on("reInit", () => {
      updateEdges();
      updateProgress();
    });
    return () => {
      emblaApi.off("select", updateEdges);
      emblaApi.off("scroll", updateProgress);
    };
  }, [emblaApi, updateEdges, updateProgress]);

  useEffect(() => {
    emblaApi?.reInit();
  }, [emblaApi, items.length]);

  // ─── WHEEL SCROLL ───
  useEffect(() => {
    const root = emblaRef.current;
    if (!root || !emblaApi) return;

    const onWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = isHorizontal ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 1) return;

      const atStart = !emblaApi.canScrollPrev();
      const atEnd = !emblaApi.canScrollNext();

      // если некуда скроллить по горизонтали — не мешаем странице
      if ((delta < 0 && atStart) || (delta > 0 && atEnd)) return;

      e.preventDefault();

      if (wheelLock.current) return;
      wheelLock.current = true;

      if (delta > 0) emblaApi.scrollNext();
      else emblaApi.scrollPrev();

      window.setTimeout(
        () => {
          wheelLock.current = false;
        },
        reduce ? 120 : 260,
      );
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [emblaApi, emblaRef, reduce]);

  const scrollByDir = (dir: 1 | -1) => {
    if (!emblaApi) return;
    if (dir === 1) emblaApi.scrollNext();
    else emblaApi.scrollPrev();
  };

  if (!items.length) return null;

  const mask = `linear-gradient(to right, ${
    edge.start ? "#000 0" : "transparent 0, #000 24px"
  }, ${edge.end ? "#000 100%" : "#000 calc(100% - 32px), transparent 100%"})`;

  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between mb-3 gap-3">
        <motion.h3
          initial={reduce ? false : { opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex items-center gap-2 font-heading font-extrabold text-[var(--pdp-lib-fg)] text-[18px] sm:text-xl"
        >
          <span
            className="relative grid place-items-center size-2.5"
            aria-hidden="true"
          >
            {!reduce && (
              <motion.span
                className="absolute inset-0 rounded-full bg-[var(--pdp-lib-accent)]"
                animate={{ scale: [1, 2.4], opacity: [0.5, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <span className="relative size-2 rounded-full bg-[var(--pdp-lib-accent-fg)]" />
          </span>
          {t("services.title")}
        </motion.h3>

        <div className="hidden sm:flex items-center gap-2">
          {(
            [
              {
                dir: -1,
                Icon: ChevronLeft,
                disabled: edge.start,
                label: t("services.prev"),
              },
              {
                dir: 1,
                Icon: ChevronRight,
                disabled: edge.end,
                label: t("services.next"),
              },
            ] as const
          ).map(({ dir, Icon, disabled, label }) => (
            <motion.button
              key={dir}
              type="button"
              aria-label={label}
              disabled={disabled}
              onClick={() => scrollByDir(dir)}
              className="grid place-items-center size-8 rounded-full
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                         hover:text-[var(--pdp-lib-accent-fg)]
                         hover:border-[var(--pdp-card-hover-br)]
                         disabled:opacity-40 disabled:pointer-events-none
                         transition-colors
                         focus-visible:outline-2 focus-visible:outline-[var(--pdp-lib-accent-fg)]"
            >
              <Icon className="size-4" aria-hidden="true" />
            </motion.button>
          ))}
        </div>
      </div>

      <div
        ref={emblaRef}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className="overflow-hidden pt-2 pb-3 cursor-grab active:cursor-grabbing"
      >
        <motion.div
          variants={listVariants}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="flex gap-3 sm:gap-4 touch-pan-y select-none"
        >
          {items.map((service, i) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={i}
              reduce={reduce}
            />
          ))}
        </motion.div>
      </div>

      <div
        className="mt-1 h-[3px] w-24 sm:w-32 rounded-full bg-[var(--pdp-card-border)] overflow-hidden"
        aria-hidden="true"
      >
        <motion.div
          className="h-full w-full origin-left rounded-full bg-[var(--pdp-lib-progress)]"
          style={{ scaleX: progress }}
          transition={{ type: "spring", stiffness: 140, damping: 26 }}
        />
      </div>
    </section>
  );
}

export const ServicesCarousel: MemoExoticComponent<
  (props: ServicesCarouselProps) => ReactElement | null
> = memo(ServicesCarouselBase);
