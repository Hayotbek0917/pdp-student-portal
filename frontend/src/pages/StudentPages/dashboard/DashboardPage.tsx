// DashboardPage.tsx
import {
  Component,
  lazy,
  Suspense,
  type ComponentType,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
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

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={`min-w-0 break-words ${className}`}
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: "spring", stiffness: 210, damping: 24, delay },
      }}
      viewport={{ once: true, amount: 0.1 }}
      whileHover={
        reduce
          ? undefined
          : {
              y: -3,
              transition: { type: "spring", stiffness: 350, damping: 24 },
            }
      }
    >
      {children}
    </motion.div>
  );
}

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
    <div className="relative w-full overflow-x-clip tabular-nums">
      {/* Шапка сайта */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-52 overflow-hidden sm:h-60 lg:h-68">
        <img
          src={shapka}
          alt=""
          aria-hidden
          className="size-full object-cover object-center scale-105 animate-[heroDrift_20s_ease-in-out_infinite] will-change-transform"
        />
        {/* зелёное неоновое свечение слева */}
        <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.35),transparent_65%)]" />
        {/* верхняя лёгкая подсветка */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
        {/* затемнение справа и снизу для глубины */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#04100b]/70 via-transparent to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#04100b]/20 to-[var(--background)]" />
        {/* тонкая световая линия по нижнему краю */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
        {/* медленный блик */}
        <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/8 to-transparent blur-2xl animate-[sheen_11s_ease-in-out_infinite]" />
      </div>

      {/* Приветствие */}
      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pt-19">
        <div className="mb-3 flex flex-col gap-1.5 sm:mb-4">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* вертикальная неоновая полоса */}
            <span className="h-9 w-[3px] shrink-0 rounded-full bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 shadow-[0_0_14px_rgba(52,211,153,0.75)] sm:h-10 lg:h-12" />
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-[2rem] lg:leading-tight">
              {t("welcome.greeting")}{" "}
              <span className="inline-block animate-[wave_2s_ease-in-out_infinite] origin-[70%_70%] drop-shadow-[0_0_14px_rgba(251,191,36,0.35)]">
                👋
              </span>
            </h1>
          </div>
          <p className="pl-[15px] text-xs text-white/55 sm:pl-[16px] sm:text-sm lg:pl-[17px]">
            {t("welcome.subtitle")}
          </p>
        </div>
      </div>

      {/* Сетка */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-3 px-4 pt-3 sm:gap-4 sm:px-6 sm:pt-4 md:grid-cols-2 lg:grid-cols-12 lg:grid-rows-[auto_auto_1fr] lg:gap-5 lg:px-8 lg:pt-5">
        {homework && (
          <Reveal
            delay={0.12}
            className="order-2 md:col-span-2 lg:order-none lg:col-span-6 lg:col-start-4 lg:row-start-1 lg:h-44 [&>*]:h-full transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(16,185,129,0.35)]"
          >
            <ActiveHomeworkCard homework={homework} />
          </Reveal>
        )}
        {stats && (
          <Reveal
            delay={0.19}
            className="order-4 md:col-span-2 lg:order-none lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:h-44 [&>*]:h-full transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(16,185,129,0.35)]"
          >
            <StatsAndRatingCard stats={stats} />
          </Reveal>
        )}

        {upcomingLesson && (
          <Reveal
            delay={0.26}
            className="order-3 md:col-span-2 lg:order-none lg:col-span-3 lg:col-start-1 lg:row-start-2 [&>*]:h-full transition-transform duration-300 hover:-translate-y-0.5"
          >
            <HeroFrame>
              <UpcomingLessonCard lesson={upcomingLesson} />
            </HeroFrame>
          </Reveal>
        )}
        {library && (
          <Reveal
            delay={0.33}
            className="order-6 md:col-span-2 lg:order-none lg:col-span-6 lg:col-start-4 lg:row-start-2 transition-transform duration-300 hover:-translate-y-0.5"
          >
            <SectionBoundary label={retry}>
              <Suspense fallback={<InlineSkeleton height="18rem" />}>
                <LibrarySection items={library} />
              </Suspense>
            </SectionBoundary>
          </Reveal>
        )}

        <div className="contents lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:row-start-2 lg:flex lg:min-w-0 lg:flex-col lg:gap-5 lg:self-start">
          <Reveal
            delay={0.4}
            className="order-5 md:col-span-2 lg:order-none transition-transform duration-300 hover:-translate-y-0.5"
          >
            <GroupLeadersCard leaders={groupLeaders} />
          </Reveal>
          {hasGames && (
            <Reveal
              delay={0.47}
              className="order-7 md:col-span-2 lg:order-none transition-transform duration-300 hover:-translate-y-0.5"
            >
              <SectionBoundary label={retry}>
                <Suspense fallback={<InlineSkeleton height="7.5rem" />}>
                  <MiniGamesList games={miniGames!.slice(0, 3)} />
                </Suspense>
              </SectionBoundary>
            </Reveal>
          )}
        </div>

        {services && (
          <Reveal className="order-8 self-start md:col-span-2 lg:order-none lg:col-span-9 lg:col-start-1 lg:row-start-3 transition-transform duration-300 hover:-translate-y-0.5">
            <SectionBoundary label={retry}>
              <Suspense fallback={<InlineSkeleton height="14rem" />}>
                <ServicesCarousel services={services} />
              </Suspense>
            </SectionBoundary>
          </Reveal>
        )}
      </div>

      {weeklyActivity && (
        <div className="relative z-10 mx-auto mt-3 w-full max-w-[1600px] px-4 sm:mt-4 sm:px-6 lg:mt-5 lg:px-8">
          <Reveal>
            <SectionBoundary label={retry}>
              <Suspense fallback={<InlineSkeleton height="16rem" />}>
                <WeeklyActivityChart data={weeklyActivity} />
              </Suspense>
            </SectionBoundary>
          </Reveal>
        </div>
      )}
    </div>
  );
}
