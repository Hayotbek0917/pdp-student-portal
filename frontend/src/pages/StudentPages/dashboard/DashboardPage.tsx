// DashboardPage.tsx
import {
  Component,
  lazy,
  Suspense,
  useRef,
  type ComponentType,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { useTranslation } from "react-i18next";

import { StatsAndRatingCard } from "../../../features/student-dashboard/components/StatsAndRatingCard";
import { ActiveHomeworkCard } from "../../../features/student-dashboard/components/ActiveHomeworkCard";
import { UpcomingLessonCard } from "../../../features/student-dashboard/components/right-panel/UpcomingLessonCard";
import { useDashboardData } from "../../../features/student-dashboard/models/dashboard.queries";
import { GroupLeadersCard } from "../../../features/student-dashboard/components/right-panel/GroupLeadersCard";

import shapka from "../../../shared/assets/images/shapka-sayta.jpeg";

import type {
  LibraryItem,
  MiniGame,
  ServiceItem,
  WeeklyActivity,
} from "../../../features/student-dashboard/types/dashboard.types";

function lazyWithFallback<P extends object>(
  factory: () => Promise<Record<string, unknown>>,
  named: string,
) {
  return lazy(async () => {
    const m = await factory();
    const comp =
      (m.default as ComponentType<P> | undefined) ??
      (m[named] as ComponentType<P> | undefined);

    if (!comp) {
      throw new Error(
        `[lazy] Module does not export "${named}" nor a default component`,
      );
    }
    return { default: comp };
  });
}

const LibrarySection = lazyWithFallback<{ items: LibraryItem[] }>(
  () => import("../../../features/student-dashboard/components/LibrarySection"),
  "LibrarySection",
);
const ServicesCarousel = lazyWithFallback<{ services: ServiceItem[] }>(
  () =>
    import("../../../features/student-dashboard/components/ServicesCarousel"),
  "ServicesCarousel",
);
const WeeklyActivityChart = lazyWithFallback<{ data: WeeklyActivity[] }>(
  () =>
    import("../../../features/student-dashboard/components/WeeklyActivityChart"),
  "WeeklyActivityChart",
);
const MiniGamesList = lazyWithFallback<{
  games?: MiniGame[];
  maxHeight?: string;
}>(
  () =>
    import("../../../features/student-dashboard/components/right-panel/MiniGamesList"),
  "MiniGamesList",
);

/* ------------------------------------------------------------------ */
/*  SKELETONS                                                          */
/* ------------------------------------------------------------------ */

const skeletonTheme = {
  baseColor: "var(--pdp-card-border)",
  highlightColor: "var(--pdp-card-bg)",
};

const CARD =
  "min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 sm:p-6";

function Bone({
  h,
  w = "100%",
  r = 12,
}: {
  h: number;
  w?: number | string;
  r?: number;
}) {
  return (
    <Skeleton
      height={h}
      width={w}
      borderRadius={r}
      containerClassName="block max-w-full"
      {...skeletonTheme}
    />
  );
}

function ListBones() {
  return (
    <div className={`${CARD} space-y-3`}>
      <Bone h={24} w={130} />
      <Bone h={60} />
      <Bone h={60} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full"
      aria-busy="true"
    >
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-3 lg:gap-6">
          <div className={`${CARD} flex items-center gap-4`}>
            <Skeleton circle height={64} width={64} {...skeletonTheme} />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone h={28} />
              <Bone h={16} w="75%" />
            </div>
          </div>
          <div className={`${CARD} space-y-4`}>
            <Bone h={24} w={140} />
            <div className="grid grid-cols-2 gap-4">
              <Bone h={120} r={16} />
              <Bone h={120} r={16} />
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-6 lg:gap-6">
          <div className={`${CARD} space-y-4`}>
            <Bone h={20} w={100} />
            <Bone h={24} w={180} />
            <Bone h={16} w={140} />
            <Bone h={44} />
          </div>
          <ListBones />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-3 lg:gap-6">
          <div className={`${CARD} grid grid-cols-2 gap-4`}>
            {[0, 1].map((i) => (
              <div key={i} className="min-w-0 space-y-3">
                <Skeleton circle height={32} width={32} {...skeletonTheme} />
                <Bone h={32} w={80} />
                <Bone h={14} w={60} />
              </div>
            ))}
          </div>
          <ListBones />
        </div>
      </div>
    </motion.div>
  );
}

function InlineSkeleton({ height }: { height: string }) {
  return (
    <div style={{ height }} className="w-full overflow-hidden rounded-3xl">
      <Skeleton
        height="100%"
        borderRadius={24}
        containerClassName="block h-full leading-none"
        {...skeletonTheme}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  ERROR BOUNDARY                                                     */
/* ------------------------------------------------------------------ */

class SectionBoundary extends Component<
  { label: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <button
        type="button"
        onClick={() => window.location.reload()}
        className={`${CARD} flex w-full cursor-pointer items-center justify-center gap-2 font-semibold text-[var(--foreground)]`}
      >
        <RefreshCw className="size-4" /> {this.props.label}
      </button>
    );
  }
}

/* ------------------------------------------------------------------ */
/*  GRID ITEM (reveal on scroll; lead item is bolder, others calmer)   */
/* ------------------------------------------------------------------ */

function Item({
  children,
  className = "",
  lead = false,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  lead?: boolean;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={`min-w-0 ${lead ? "relative isolate" : ""} ${className}`}
      initial={
        reduce
          ? false
          : { opacity: 0, y: lead ? 36 : 24, scale: lead ? 0.96 : 0.98 }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          type: "spring",
          stiffness: lead ? 170 : 210,
          damping: lead ? 20 : 24,
          delay,
        },
      }}
      viewport={{ once: true, amount: 0.1 }}
      whileHover={
        reduce || lead
          ? undefined
          : {
              y: -3,
              transition: { type: "spring", stiffness: 350, damping: 24 },
            }
      }
    >
      {lead && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-3 -z-10 rounded-[2.25rem] bg-emerald-400/10 blur-2xl"
        />
      )}
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  HERO FRAME (spotlight + running border) — unchanged logic          */
/* ------------------------------------------------------------------ */

function HeroFrame({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - box.left - 160);
    y.set(e.clientY - box.top - 160);
  };

  return (
    <div className="group relative isolate h-full" onPointerMove={move}>
      {children}

      {!reduce && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
        >
          <motion.div
            style={{
              x,
              y,
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--primary) 18%, transparent), transparent 70%)",
            }}
            className="size-80 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        </div>
      )}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl p-[2px]"
        style={{
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      >
        <div className="absolute left-1/2 top-1/2 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            className="size-full"
            style={{
              background: reduce
                ? "var(--primary)"
                : "conic-gradient(transparent 55%, var(--primary) 80%, transparent)",
            }}
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  HERO BANNER + GREETING                                             */
/* ------------------------------------------------------------------ */

const spring = { type: "spring", stiffness: 260, damping: 26 } as const;

const greetingVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: spring },
};

function Hero({ greeting, subtitle }: { greeting: string; subtitle: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  // Только transform
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pt-4 sm:px-6 sm:pt-5 lg:px-8">
      <div
        ref={ref}
        className="relative isolate flex min-h-36 items-end overflow-hidden rounded-3xl lg:min-h-52"
      >
        <motion.img
          src={shapka}
          alt=""
          aria-hidden
          style={reduce ? { scale: 1.25 } : { y: imgY, scale: 1.25 }}
          className="absolute inset-0 -z-10 size-full object-cover object-center"
        />
        {/* Затемнение внутри карточки: край баннера больше не режется о фон страницы */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-[#0E1513]/40 to-[#0E1513]/90" />

        <motion.div
          variants={greetingVariants}
          initial="hidden"
          animate="show"
          className="relative flex min-w-0 flex-col gap-1.5 px-5 pb-5 pt-16 sm:px-8 sm:pb-6 sm:pt-20 lg:px-10 lg:pb-8 lg:pt-24"
        >
          <div className="relative flex min-w-0 flex-col gap-1.5 pl-4 sm:pl-6">
            <motion.span
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ type: "spring", stiffness: 160, damping: 20 }}
              className="absolute bottom-1 left-0 top-1 w-1.5 origin-top rounded-full bg-gradient-to-b from-emerald-400 to-green-600 shadow-[0_0_15px_rgba(52,211,153,0.8)]"
            />

            <motion.h1
              variants={lineVariants}
              className="break-words text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] sm:text-4xl lg:text-5xl"
            >
              {greeting}{" "}
              <span className="inline-block origin-[70%_70%] scale-110 animate-[wave_2s_ease-in-out_infinite] drop-shadow-[0_0_15px_rgba(250,204,21,0.4)] motion-reduce:animate-none">
                👋
              </span>
            </motion.h1>

            <motion.p
              variants={lineVariants}
              className="max-w-2xl text-sm font-medium tracking-wide text-emerald-50/70 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:text-base lg:text-lg"
            >
              {subtitle}
            </motion.p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const { t } = useTranslation("dashboard");
  const { data, isLoading, isError, refetch } = useDashboardData();

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !data) {
    return (
      <div
        role="alert"
        className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center"
      >
        <div className="mb-4 grid size-16 place-items-center rounded-full bg-[var(--destructive)]/10 text-[var(--destructive)]">
          <AlertCircle className="size-8" />
        </div>
        <h2 className="mb-2 font-heading text-[20px] font-extrabold text-[var(--foreground)]">
          {t("page.errorTitle")}
        </h2>
        <motion.button
          type="button"
          onClick={() => refetch?.()}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 font-semibold text-[var(--primary-foreground)]"
        >
          <RefreshCw className="size-4" /> {t("page.retry")}
        </motion.button>
      </div>
    );
  }

  const {
    stats,
    homework,
    upcomingLesson,
    groupLeaders,
    weeklyActivity,
    library,
    services,
    miniGames,
  } = data as typeof data & { miniGames?: MiniGame[] };

  const retry = t("page.retry");
  const hasGames = Boolean(miniGames && miniGames.length > 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full overflow-x-clip tabular-nums">
        <Hero
          greeting={t("welcome.greeting")}
          subtitle={t("welcome.subtitle")}
        />

        {/* ===== Сетка ===== */}
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-3 px-4 pt-4 sm:gap-4 sm:px-6 sm:pt-5 md:grid-cols-2 lg:grid-cols-12 lg:gap-5 lg:px-8">
          {homework && (
            <Item
              lead
              className="order-1 md:col-span-2 lg:order-none lg:col-span-8 lg:col-start-1 lg:row-start-1 [&>*]:h-full"
            >
              <ActiveHomeworkCard homework={homework} />
            </Item>
          )}

          {stats && (
            <Item
              delay={0.1}
              className="order-4 md:col-span-2 lg:order-none lg:col-span-4 lg:col-start-9 lg:row-start-1 [&>*]:h-full"
            >
              <StatsAndRatingCard stats={stats} />
            </Item>
          )}

          {upcomingLesson && (
            <Item
              delay={0.05}
              className="order-3 md:col-span-2 lg:order-none lg:col-span-4 lg:col-start-1 lg:row-start-2 [&>*]:h-full"
            >
              <HeroFrame>
                <UpcomingLessonCard lesson={upcomingLesson} />
              </HeroFrame>
            </Item>
          )}

          {library && (
            <Item
              delay={0.1}
              className="order-5 overflow-x-clip md:col-span-2 lg:order-none lg:col-span-4 lg:col-start-5 lg:row-start-2"
            >
              <SectionBoundary label={retry}>
                <Suspense fallback={<InlineSkeleton height="18rem" />}>
                  <LibrarySection items={library} />
                </Suspense>
              </SectionBoundary>
            </Item>
          )}

          <div className="contents lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-2 lg:flex lg:min-w-0 lg:flex-col lg:gap-5 lg:self-start">
            <Item delay={0.15} className="order-6 md:col-span-2 lg:order-none">
              <GroupLeadersCard leaders={groupLeaders} />
            </Item>
            {hasGames && (
              <Item delay={0.2} className="order-7 md:col-span-2 lg:order-none">
                <SectionBoundary label={retry}>
                  <Suspense fallback={<InlineSkeleton height="7.5rem" />}>
                    <MiniGamesList games={miniGames!.slice(0, 3)} />
                  </Suspense>
                </SectionBoundary>
              </Item>
            )}
          </div>

          {services && (
            <Item className="order-8 self-start overflow-x-clip md:col-span-2 lg:order-none lg:col-span-8 lg:col-start-1 lg:row-start-3">
              <SectionBoundary label={retry}>
                <Suspense fallback={<InlineSkeleton height="14rem" />}>
                  <ServicesCarousel services={services} />
                </Suspense>
              </SectionBoundary>
            </Item>
          )}
        </div>

        {weeklyActivity && (
          <div className="mx-auto mt-3 w-full max-w-[1600px] px-4 sm:mt-4 sm:px-6 lg:mt-5 lg:px-8">
            <Item>
              <SectionBoundary label={retry}>
                <Suspense fallback={<InlineSkeleton height="16rem" />}>
                  <WeeklyActivityChart data={weeklyActivity} />
                </Suspense>
              </SectionBoundary>
            </Item>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
