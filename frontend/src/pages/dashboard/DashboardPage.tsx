import { lazy, Suspense, type ComponentType } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { StudentWelcomeHeader } from "../../features/dashboard/components/StudentWelcomeHeader";
import { StatsAndRatingCard } from "../../features/dashboard/components/StatsAndRatingCard";
import { ActiveHomeworkCard } from "../../features/dashboard/components/ActiveHomeworkCard";
import { UpcomingLessonCard } from "../../features/dashboard/components/right-panel/UpcomingLessonCard";
import { useDashboardData } from "../../features/dashboard/models/dashboard.queries";
import { GroupLeadersCard } from "../../features/dashboard/components/right-panel/GroupLeadersCard";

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

const LibrarySection = lazyWithFallback<{
  items: import("../../features/dashboard/types/dashboard.types").LibraryItem[];
}>(
  () => import("../../features/dashboard/components/LibrarySection"),
  "LibrarySection",
);

const ServicesCarousel = lazyWithFallback<{
  services: import("../../features/dashboard/types/dashboard.types").ServiceItem[];
}>(
  () => import("../../features/dashboard/components/ServicesCarousel"),
  "ServicesCarousel",
);

const WeeklyActivityChart = lazyWithFallback<{
  data: import("../../features/dashboard/types/dashboard.types").WeeklyActivity[];
}>(
  () => import("../../features/dashboard/components/WeeklyActivityChart"),
  "WeeklyActivityChart",
);

const MiniGamesList = lazyWithFallback<{
  games?: import("../../features/dashboard/types/dashboard.types").MiniGame[];
  maxHeight?: string;
}>(
  () => import("../../features/dashboard/components/right-panel/MiniGamesList"),
  "MiniGamesList",
);

const SkeletonTheme = {
  baseColor: "var(--pdp-card-bg)",
  highlightColor: "var(--pdp-card-border)",
};

function DashboardSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-[1600px] mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4 lg:gap-6 items-start">
        <div className="flex flex-col gap-4 lg:gap-6 min-w-0">
          <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
            <div className="flex items-center gap-4 mb-4">
              <Skeleton circle height={64} width={64} {...SkeletonTheme} />
              <div className="flex-1">
                <Skeleton
                  height={28}
                  width={200}
                  borderRadius={8}
                  {...SkeletonTheme}
                />
                <Skeleton
                  height={16}
                  width={150}
                  borderRadius={6}
                  className="mt-2"
                  {...SkeletonTheme}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
              <div className="flex justify-between gap-4 mb-4">
                <div className="flex-1">
                  <Skeleton circle height={32} width={32} {...SkeletonTheme} />
                  <Skeleton
                    height={32}
                    width={80}
                    className="mt-3"
                    {...SkeletonTheme}
                  />
                  <Skeleton
                    height={14}
                    width={60}
                    className="mt-2"
                    {...SkeletonTheme}
                  />
                </div>
                <div className="flex-1">
                  <Skeleton circle height={32} width={32} {...SkeletonTheme} />
                  <Skeleton
                    height={32}
                    width={80}
                    className="mt-3"
                    {...SkeletonTheme}
                  />
                  <Skeleton
                    height={14}
                    width={60}
                    className="mt-2"
                    {...SkeletonTheme}
                  />
                </div>
              </div>
            </div>
            <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
              <Skeleton height={24} width={150} {...SkeletonTheme} />
              <Skeleton
                height={32}
                width={100}
                className="mt-3"
                {...SkeletonTheme}
              />
              <Skeleton
                height={12}
                borderRadius={6}
                className="mt-5"
                {...SkeletonTheme}
              />
              <Skeleton
                height={40}
                width={120}
                className="mt-4"
                borderRadius={12}
                {...SkeletonTheme}
              />
            </div>
          </div>

          <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
            <Skeleton
              height={24}
              width={140}
              className="mb-4"
              {...SkeletonTheme}
            />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton height={160} borderRadius={16} {...SkeletonTheme} />
              <div className="flex flex-col gap-4">
                <Skeleton height={70} borderRadius={12} {...SkeletonTheme} />
                <Skeleton height={70} borderRadius={12} {...SkeletonTheme} />
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
            <Skeleton
              height={24}
              width={140}
              className="mb-4"
              {...SkeletonTheme}
            />
            <div className="flex gap-4">
              <Skeleton
                height={120}
                width={200}
                borderRadius={16}
                {...SkeletonTheme}
              />
              <Skeleton
                height={120}
                width={200}
                borderRadius={16}
                {...SkeletonTheme}
              />
              <Skeleton
                height={120}
                width={200}
                borderRadius={16}
                {...SkeletonTheme}
              />
            </div>
          </div>

          <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
            <Skeleton
              height={24}
              width={180}
              className="mb-6"
              {...SkeletonTheme}
            />
            <div className="flex items-end gap-2 h-40">
              {[40, 70, 90, 60, 100, 50, 80].map((h, i) => (
                <Skeleton
                  key={i}
                  height={`${h}%`}
                  containerClassName="flex-1"
                  borderRadius={8}
                  {...SkeletonTheme}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:gap-6 min-w-0 lg:sticky lg:top-0">
          <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
            <Skeleton height={20} width={100} {...SkeletonTheme} />
            <Skeleton
              height={24}
              width={180}
              className="mt-2"
              {...SkeletonTheme}
            />
            <Skeleton
              height={16}
              width={140}
              className="mt-4"
              {...SkeletonTheme}
            />
            <Skeleton
              height={44}
              borderRadius={12}
              className="mt-6"
              {...SkeletonTheme}
            />
          </div>

          <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
            <Skeleton
              height={24}
              width={140}
              className="mb-4"
              {...SkeletonTheme}
            />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 mb-4 last:mb-0">
                <Skeleton circle height={40} width={40} {...SkeletonTheme} />
                <div className="flex-1">
                  <Skeleton height={16} width={100} {...SkeletonTheme} />
                  <Skeleton
                    height={12}
                    width={60}
                    className="mt-1"
                    {...SkeletonTheme}
                  />
                </div>
                <Skeleton height={20} width={40} {...SkeletonTheme} />
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-[var(--pdp-card-bg)] p-6 border border-[var(--pdp-card-border)]">
            <Skeleton
              height={24}
              width={120}
              className="mb-4"
              {...SkeletonTheme}
            />
            <Skeleton
              height={60}
              borderRadius={12}
              className="mb-3"
              {...SkeletonTheme}
            />
            <Skeleton height={60} borderRadius={12} {...SkeletonTheme} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function InlineSkeleton({ height }: { height: string }) {
  return (
    <div style={{ height }} className="w-full rounded-3xl overflow-hidden">
      <Skeleton height="100%" borderRadius={24} {...SkeletonTheme} />
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useTranslation("dashboard");
  const { data, isLoading, isError, refetch } = useDashboardData();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
        <div className="grid place-items-center size-16 rounded-full mb-4 bg-[var(--destructive)]/10 text-[var(--destructive)]">
          <AlertCircle className="size-8" />
        </div>
        <h2 className="font-heading font-extrabold text-[var(--foreground)] mb-2 text-[20px]">
          {t("page.errorTitle")}
        </h2>
        <button
          type="button"
          onClick={() => refetch?.()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold mt-4 cursor-pointer"
        >
          <RefreshCw className="size-4" /> {t("page.retry")}
        </button>
      </div>
    );
  }

  const {
    student,
    stats,
    homework,
    upcomingLesson,
    groupLeaders,
    miniGames,
    weeklyActivity,
    library,
    services,
  } = data;

  return (
    <div className="w-full max-w-[1600px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4 lg:gap-6 items-start">
        <div className="flex flex-col gap-4 lg:gap-6 min-w-0">
          {student && <StudentWelcomeHeader student={student} />}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {stats && <StatsAndRatingCard stats={stats} />}
            {homework && <ActiveHomeworkCard homework={homework} />}
          </div>

          {library && (
            <div>
              <Suspense fallback={<InlineSkeleton height="13rem" />}>
                <LibrarySection items={library} />
              </Suspense>
            </div>
          )}

          {services && (
            <div>
              <Suspense fallback={<InlineSkeleton height="12rem" />}>
                <ServicesCarousel services={services} />
              </Suspense>
            </div>
          )}

          {weeklyActivity && (
            <div>
              <Suspense fallback={<InlineSkeleton height="16rem" />}>
                <WeeklyActivityChart data={weeklyActivity} />
              </Suspense>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:gap-6 min-w-0 lg:sticky lg:top-0">
          {upcomingLesson && <UpcomingLessonCard lesson={upcomingLesson} />}
          <GroupLeadersCard leaders={groupLeaders} />
          <Suspense fallback={<InlineSkeleton height="14rem" />}>
            <MiniGamesList games={miniGames} maxHeight="none" />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
