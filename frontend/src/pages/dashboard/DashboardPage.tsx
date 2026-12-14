import {
  Component,
  lazy,
  Suspense,
  useState,
  type ComponentType,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { StudentWelcomeHeader } from "../../features/dashboard/components/StudentWelcomeHeader";
import { StatsAndRatingCard } from "../../features/dashboard/components/StatsAndRatingCard";
import { ActiveHomeworkCard } from "../../features/dashboard/components/ActiveHomeworkCard";
import { UpcomingLessonCard } from "../../features/dashboard/components/right-panel/UpcomingLessonCard";
import { useDashboardData } from "../../features/dashboard/models/dashboard.queries";
import { GroupLeadersCard } from "../../features/dashboard/components/right-panel/GroupLeadersCard";
import type {
  LibraryItem,
  MiniGame,
  ServiceItem,
  WeeklyActivity,
} from "../../features/dashboard/types/dashboard.types";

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
  () => import("../../features/dashboard/components/LibrarySection"),
  "LibrarySection",
);
const ServicesCarousel = lazyWithFallback<{ services: ServiceItem[] }>(
  () => import("../../features/dashboard/components/ServicesCarousel"),
  "ServicesCarousel",
);
const WeeklyActivityChart = lazyWithFallback<{ data: WeeklyActivity[] }>(
  () => import("../../features/dashboard/components/WeeklyActivityChart"),
  "WeeklyActivityChart",
);
const MiniGamesList = lazyWithFallback<{
  games?: MiniGame[];
  maxHeight?: string;
}>(
  () => import("../../features/dashboard/components/right-panel/MiniGamesList"),
  "MiniGamesList",
);

/* ---------- Скелетоны ---------- */

// База отличается от фона карточки, иначе скелетон почти не виден
const skeletonTheme = {
  baseColor: "var(--pdp-card-border)",
  highlightColor: "var(--pdp-card-bg)",
};

const CARD =
  "min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-6";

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
      <div className={`${CARD} mt-4 lg:mt-6`}>
        <Bone h={24} w={180} />
        <div className="mt-6 flex h-40 items-end gap-2">
          {[64, 112, 144, 96, 160, 80, 128].map((h, i) => (
            <div key={i} className="min-w-0 flex-1">
              <Bone h={h} r={8} />
            </div>
          ))}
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

/* ---------- Ошибка загрузки lazy-блока не роняет всю страницу ---------- */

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
        // lazy кэширует неудачный импорт, поэтому нужна перезагрузка
        onClick={() => window.location.reload()}
        className={`${CARD} flex w-full cursor-pointer items-center justify-center gap-2 font-semibold text-[var(--foreground)]`}
      >
        <RefreshCw className="size-4" /> {this.props.label}
      </button>
    );
  }
}

/* ---------- Анимации ---------- */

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
  const [shown, setShown] = useState(false);

  return (
    <motion.div
      className={`min-w-0 break-words ${className}`}
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      whileHover={reduce ? undefined : { y: -3 }}
      whileTap={reduce ? undefined : { scale: 0.99 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: shown ? 0 : delay,
      }}
      onAnimationComplete={() => setShown(true)}
    >
      {children}
    </motion.div>
  );
}

// Главный блок: вращающаяся рамка + подсветка за курсором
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
    <div className="group relative isolate" onPointerMove={move}>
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

/* ---------- Страница ---------- */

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
    student,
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
  const column =
    "contents lg:row-start-1 lg:flex lg:min-w-0 lg:flex-col lg:gap-6";

  return (
    <div className="w-full overflow-x-clip tabular-nums">
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
        {/* LEFT */}
        <div className={`${column} lg:col-span-3 lg:col-start-1 lg:row-span-2`}>
          {student && (
            <Reveal
              delay={0.08}
              className="order-1 md:col-span-2 lg:order-none"
            >
              <StudentWelcomeHeader student={student} />
            </Reveal>
          )}
          {homework && (
            <Reveal
              delay={0.16}
              className="order-3 h-[330px] max-h-[330px] shrink-0 overflow-hidden lg:order-none"
            >
              <ActiveHomeworkCard homework={homework} />
            </Reveal>
          )}
          {services && (
            <Reveal className="order-8 flex min-h-0 flex-1 flex-col md:col-span-2 lg:order-none [&>*]:flex-1">
              <SectionBoundary label={retry}>
                <Suspense fallback={<InlineSkeleton height="12rem" />}>
                  <ServicesCarousel services={services} />
                </Suspense>
              </SectionBoundary>
            </Reveal>
          )}
        </div>

        {/* MIDDLE */}
        <div className={`${column} lg:col-span-6 lg:col-start-4`}>
          {upcomingLesson && (
            <Reveal className="order-2 md:col-span-2 lg:order-none">
              <HeroFrame>
                <UpcomingLessonCard lesson={upcomingLesson} />
              </HeroFrame>
            </Reveal>
          )}
          {library && (
            <Reveal
              delay={0.24}
              className="order-6 h-full min-h-0 flex-1 md:col-span-2 lg:order-none"
            >
              <SectionBoundary label={retry}>
                <Suspense fallback={<InlineSkeleton height="100%" />}>
                  <LibrarySection items={library} />
                </Suspense>
              </SectionBoundary>
            </Reveal>
          )}
        </div>

        {/* RIGHT */}
        <div className={`${column} lg:col-span-3 lg:col-start-10`}>
          {stats && (
            <Reveal delay={0.2} className="order-4 lg:order-none">
              <StatsAndRatingCard stats={stats} />
            </Reveal>
          )}
          <Reveal
            delay={0.28}
            className="order-5 flex min-h-0 flex-1 flex-col md:col-span-2 lg:order-none [&>*]:flex-1"
          >
            <GroupLeadersCard leaders={groupLeaders} />
          </Reveal>
        </div>

        {/* MINI GAMES */}
        {miniGames && miniGames.length > 0 && (
          <Reveal className="order-7 md:col-span-2 lg:order-none lg:col-span-9 lg:col-start-4 lg:row-start-2">
            <SectionBoundary label={retry}>
              <Suspense fallback={<InlineSkeleton height="6.5rem" />}>
                <MiniGamesList games={miniGames} />
              </Suspense>
            </SectionBoundary>
          </Reveal>
        )}
      </div>

      {weeklyActivity && (
        <Reveal className="mt-4 w-full lg:mt-6">
          <SectionBoundary label={retry}>
            <Suspense fallback={<InlineSkeleton height="16rem" />}>
              <WeeklyActivityChart data={weeklyActivity} />
            </Suspense>
          </SectionBoundary>
        </Reveal>
      )}
    </div>
  );
}
