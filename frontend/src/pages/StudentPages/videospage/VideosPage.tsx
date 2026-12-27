// i18nVideosPage.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Play,
  PlaySquare,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { usePagination } from "../../../shared/hooks/usePagination";
import {
  TUTORIAL_VIDEOS,
  type TutorialVideo,
  type VideoLang,
} from "./videosCatalog";

type LangTab = "all" | VideoLang;

const VideoSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-6">
      <Skeleton height={360} borderRadius={28} />
      <div
        className="grid gap-4 sm:gap-6"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        }}
      >
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} height={230} borderRadius={20} />
        ))}
      </div>
    </div>
  </SkeletonTheme>
);

function Poster({ id, className }: { id: string; className: string }) {
  const [src, setSrc] = useState(
    `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
  );
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setSrc(`https://img.youtube.com/vi/${id}/hqdefault.jpg`)}
      className={className}
    />
  );
}

const Duration = ({ value }: { value: string }) => (
  <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-bold tabular-nums text-white backdrop-blur-sm">
    {value}
  </span>
);

const LangBadge = ({ lang }: { lang: VideoLang }) => (
  <span
    className={`pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-0.5
                text-[10px] font-bold uppercase tracking-[0.1em] backdrop-blur-md
                ring-1 ring-inset ring-white/20 ${
                  lang === "uz"
                    ? "bg-[#00b533]/85 text-white"
                    : "bg-sky-600/85 text-white"
                }`}
  >
    {lang === "uz" ? "UZ" : "EN"}
  </span>
);

function Hero({ video, onOpen }: { video: TutorialVideo; onOpen: () => void }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 26 }}
      className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-black shadow-xl focus-within:ring-2 focus-within:ring-[#00b533] sm:aspect-[16/8] lg:aspect-[21/8]"
    >
      <Poster
        id={video.youtubeId}
        className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
      <LangBadge lang={video.lang} />
      <Duration value={video.duration} />

      <motion.span
        aria-hidden
        whileHover={{ scale: 1.1 }}
        className="pointer-events-none absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-2xl ring-8 ring-white/10 sm:size-20"
      >
        <Play className="ml-1 size-7 fill-current sm:size-8" />
      </motion.span>

      <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-5 sm:p-8">
        <p className="text-xs font-semibold text-white/75">
          {video.author}
          {video.views ? ` · ${video.views.replace(" views", "")}` : ""}
        </p>
        <h2 className="max-w-3xl break-words text-xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 focus-visible:outline-none"
          >
            {video.title}
          </button>
        </h2>
      </div>
    </motion.article>
  );
}

function GalleryCard({
  video,
  index,
  onOpen,
}: {
  video: TutorialVideo;
  index: number;
  onOpen: () => void;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      whileHover={{ y: -5 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-2.5 shadow-sm transition-[border-color,box-shadow] hover:border-[#00b533]/40 hover:shadow-xl"
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={video.title}
        className="relative block aspect-video w-full overflow-hidden rounded-xl bg-black text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]"
      >
        <Poster
          id={video.youtubeId}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div className="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/35" />
        <LangBadge lang={video.lang} />
        <Duration value={video.duration} />

        <span
          aria-hidden
          className="absolute left-1/2 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform duration-300 group-hover:scale-110"
        >
          <Play className="ml-0.5 size-4 fill-current" />
        </span>
      </button>

      <div className="flex flex-1 flex-col justify-between gap-2 px-1 pb-1 pt-3">
        <div className="flex items-start justify-between gap-2">
          <h3
            className="line-clamp-2 text-sm font-bold leading-snug text-[var(--settings-text)] transition-colors group-hover:text-[#00b533]"
            title={video.title}
          >
            <button
              type="button"
              onClick={onOpen}
              className="text-left focus-visible:outline-none"
            >
              {video.title}
            </button>
          </h3>
          <span className="shrink-0 text-[10px] font-bold tabular-nums text-[var(--settings-text-muted)] opacity-60">
            #{String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--settings-text-muted)]">
          <span className="truncate">{video.author}</span>
          {video.views && (
            <span className="shrink-0 tabular-nums opacity-75">
              {video.views.replace(" views", "")}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function Pagination({
  page,
  totalPages,
  canPrev,
  canNext,
  prev,
  next,
  setPage,
}: {
  page: number;
  totalPages: number;
  canPrev: boolean;
  canNext: boolean;
  prev: () => void;
  next: () => void;
  setPage: (p: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={prev}
        disabled={!canPrev}
        className="inline-flex items-center gap-1 rounded-[12px] border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 sm:px-4 py-2 text-sm font-semibold text-[var(--settings-text)] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#00b533] hover:text-[#00b533] transition-colors"
      >
        <ChevronLeft className="size-4" />
        <span className="hidden sm:inline">Oldingi</span>
      </button>

      <div className="flex items-center gap-1">
        {pages.map((p, idx) => (
          <span key={p} className="flex items-center gap-1">
            {idx > 0 && pages[idx - 1] !== p - 1 && (
              <span className="px-1 text-[var(--settings-text-muted)]">…</span>
            )}
            <button
              type="button"
              onClick={() => setPage(p)}
              aria-current={p === page ? "page" : undefined}
              className={`min-w-9 rounded-[12px] px-3 py-2 text-sm font-bold tabular-nums transition-colors ${
                p === page
                  ? "bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                  : "border border-[var(--settings-border)] bg-[var(--settings-card)] text-[var(--settings-text-muted)] hover:border-[#00b533] hover:text-[#00b533]"
              }`}
            >
              {p}
            </button>
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={next}
        disabled={!canNext}
        className="inline-flex items-center gap-1 rounded-[12px] border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 sm:px-4 py-2 text-sm font-semibold text-[var(--settings-text)] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#00b533] hover:text-[#00b533] transition-colors"
      >
        <span className="hidden sm:inline">Keyingi</span>
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}

export default function VideosPage() {
  const { t, ready } = useLazyTranslation("studentVideos");
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [activeLang, setActiveLang] = useState<LangTab>(
    () => (searchParams.get("lang") as LangTab) || "all",
  );
  const [activeVideo, setActiveVideo] = useState<TutorialVideo | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const openPlayer = (video: TutorialVideo) => {
    setActiveVideo(video);
    setIsExpanded(false);
  };

  const closePlayer = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setActiveVideo(null);
    setIsExpanded(false);
  };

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

  useEffect(() => {
    if (!activeVideo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        closePlayer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeVideo]);

  const counts = useMemo(
    () => ({
      all: TUTORIAL_VIDEOS.length,
      uz: TUTORIAL_VIDEOS.filter((v) => v.lang === "uz").length,
      en: TUTORIAL_VIDEOS.filter((v) => v.lang === "en").length,
    }),
    [],
  );

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TUTORIAL_VIDEOS.filter((video) => {
      const matchesLang = activeLang === "all" || video.lang === activeLang;
      const matchesSearch =
        !q ||
        video.title.toLowerCase().includes(q) ||
        video.author.toLowerCase().includes(q);
      return matchesLang && matchesSearch;
    });
  }, [activeLang, searchQuery]);

  const PAGE_SIZE = 12;
  const { page, setPage, totalPages, range, canPrev, canNext, prev, next } =
    usePagination({ total: filteredVideos.length, pageSize: PAGE_SIZE });

  useEffect(() => {
    setPage(1);
  }, [activeLang, searchQuery, setPage]);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (searchQuery) next.set("q", searchQuery);
    else next.delete("q");
    if (activeLang !== "all") next.set("lang", activeLang);
    else next.delete("lang");
    if (page > 1) next.set("page", String(page));
    else next.delete("page");
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, activeLang, page]);

  useEffect(() => {
    const p = Number(searchParams.get("page") ?? "1");
    if (Number.isFinite(p) && p > 1) setPage(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ready) return <VideoSkeleton />;

  const pagedVideos = filteredVideos.slice(range.start, range.end);

  // Hero показываем только на первой странице без фильтров и поиска
  const showHero = page === 1 && activeLang === "all" && !searchQuery.trim();
  const featured = showHero ? pagedVideos[0] : undefined;
  const gridVideos = showHero ? pagedVideos.slice(1) : pagedVideos;

  const tabs: { id: LangTab; label: string; count: number }[] = [
    { id: "all", label: "Barchasi", count: counts.all },
    { id: "uz", label: "O'zbekcha", count: counts.uz },
    { id: "en", label: "Inglizcha", count: counts.en },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 border-b border-white/20 pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                           bg-[#00b533]/10 text-[#00b533]
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <PlaySquare className="size-5" />
              </span>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {t("page.title")}
                </h1>
                <p className="text-xs text-[var(--settings-text-muted)]">
                  Jami {filteredVideos.length} ta IT video darslik
                </p>
              </div>
            </div>

            <div className="group relative w-full shrink-0 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#00b533]" />
              <input
                ref={inputRef}
                type="text"
                placeholder={t("search.placeholder")}
                aria-label={t("search.ariaLabel")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] py-3 pl-10 pr-16 text-base outline-none transition-all focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15 sm:py-2.5 sm:text-sm"
              />
              <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label={t("search.clear")}
                    className="rounded-lg p-1.5 text-[var(--settings-text-muted)] hover:bg-[var(--settings-bg)]"
                  >
                    <X className="size-4" />
                  </button>
                )}
                <kbd className="hidden sm:inline-flex items-center rounded-md border border-[var(--settings-border)] bg-[var(--settings-bg)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--settings-text-muted)]">
                  /
                </kbd>
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Video tili"
            className="mb-7 flex w-full items-center gap-1.5 overflow-x-auto rounded-[16px]
                       border border-[var(--settings-border)] bg-[var(--settings-card)] p-1.5
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                       [scrollbar-width:none] sm:w-fit"
          >
            {tabs.map((tab) => {
              const active = activeLang === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveLang(tab.id)}
                  className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap
                             rounded-[12px] px-4 py-2 text-sm font-semibold transition-colors
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
                >
                  {active && (
                    <motion.span
                      layoutId="videos-lang-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-[12px] bg-[#00b533]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(0,181,51,0.3)]"
                    />
                  )}
                  <span
                    className={
                      active
                        ? "text-white"
                        : "text-[var(--settings-text-muted)]"
                    }
                  >
                    {tab.label}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[var(--settings-bg)] text-[var(--settings-text-muted)]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {filteredVideos.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 text-center"
              >
                <p className="text-lg text-[var(--settings-text-muted)]">
                  {t("states.empty")}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`content-${activeLang}-${page}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {featured && (
                  <Hero video={featured} onOpen={() => openPlayer(featured)} />
                )}

                {gridVideos.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                    {gridVideos.map((video, i) => (
                      <GalleryCard
                        key={video.id}
                        video={video}
                        index={range.start + (showHero ? i + 1 : i)}
                        onOpen={() => openPlayer(video)}
                      />
                    ))}
                  </div>
                )}

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  canPrev={canPrev}
                  canNext={canNext}
                  prev={prev}
                  next={next}
                  setPage={setPage}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {activeVideo && (
              <motion.div
                key="video-player-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closePlayer}
                className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-sm ${
                  isExpanded ? "p-0" : "p-3 sm:p-6"
                }`}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={activeVideo.title}
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`flex flex-col overflow-hidden bg-[#0b0f17] ring-1 ring-white/10 shadow-2xl ${
                    isExpanded
                      ? "size-full rounded-none"
                      : "w-full max-w-5xl max-h-[92dvh] rounded-[20px]"
                  }`}
                >
                  <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0d131d] px-4 py-2.5 text-white">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold leading-tight">
                        {activeVideo.title}
                      </p>
                      <p className="truncate text-xs text-white/60">
                        {activeVideo.author}
                        {activeVideo.duration
                          ? ` · ${activeVideo.duration}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <a
                        href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="YouTube'da ochish"
                        title="YouTube'da ochish"
                        className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setIsExpanded((v) => !v)}
                        aria-label={
                          isExpanded ? "Kichraytirish" : "Kattalashtirish"
                        }
                        title={isExpanded ? "Kichraytirish" : "Kattalashtirish"}
                        className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
                      >
                        {isExpanded ? (
                          <Minimize2 className="size-4" />
                        ) : (
                          <Maximize2 className="size-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={closePlayer}
                        aria-label="Yopish"
                        title="Yopish"
                        className="inline-flex size-9 items-center justify-center rounded-xl bg-red-600/90 text-white transition hover:bg-red-600"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  </div>

                  <div
                    className={`relative w-full bg-black ${
                      isExpanded
                        ? "min-h-0 flex-1"
                        : "aspect-video max-h-[calc(92dvh-60px)]"
                    }`}
                  >
                    <iframe
                      className="size-full border-0"
                      src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0&controls=1&fs=1&playsinline=1`}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </MotionConfig>
  );
}
