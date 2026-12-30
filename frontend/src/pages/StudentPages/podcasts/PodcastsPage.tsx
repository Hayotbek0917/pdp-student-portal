// i18nPodcastsPage.tsx
import { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Play,
  Search,
  X,
  Headphones,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Sparkles,
} from "lucide-react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { usePagination } from "../../../shared/hooks/usePagination";
import {
  PODCAST_VIDEOS,
  type PodcastLang,
  type PodcastVideo,
} from "./podcastsCatalog";

type LangTab = "all" | PodcastLang;

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.02 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
  exit: { opacity: 0, y: -6, transition: { duration: 0.12 } },
};

function Poster({
  video,
  title,
  onPlay,
}: {
  video: PodcastVideo;
  title: string;
  onPlay: () => void;
}) {
  const [src, setSrc] = useState(
    `https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`,
  );
  return (
    <>
      <img
        src={src}
        alt={video.title}
        loading="lazy"
        onError={() =>
          setSrc(`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`)
        }
        className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <span
        className={`pointer-events-none absolute left-2.5 top-2.5 rounded-full px-2 py-0.5
                    text-[10px] font-bold uppercase tracking-[0.1em] backdrop-blur-md
                    ring-1 ring-inset ring-white/20 ${
                      video.lang === "uz"
                        ? "bg-[#00b533]/85 text-white"
                        : "bg-sky-600/85 text-white"
                    }`}
      >
        {video.lang === "uz" ? "UZ" : "EN"}
      </span>
      {video.duration && (
        <span
          className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md
                     bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold
                     tabular-nums text-white backdrop-blur-sm"
        >
          {video.duration}
        </span>
      )}
      <button
        type="button"
        onClick={onPlay}
        aria-label={title}
        className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#00b533]/60"
      >
        <motion.span
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className="flex size-11 items-center justify-center rounded-full bg-red-600 text-white shadow-xl sm:size-12"
        >
          <Play className="ml-0.5 size-4 fill-current sm:size-5" />
        </motion.span>
      </button>
    </>
  );
}

function VideoCard({
  video,
  index,
  playing,
  onPlay,
}: {
  video: PodcastVideo;
  index: number;
  playing: boolean;
  onPlay: () => void;
}) {
  return (
    <motion.article
      layout
      variants={rise}
      whileHover={{ y: -4 }}
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[22px]
                  border bg-[var(--settings-card)] p-3 shadow-sm
                  transition-[border-color,box-shadow] duration-300 hover:shadow-lg
                  ${
                    playing
                      ? "border-[#00b533]/50 shadow-lg"
                      : "border-[var(--settings-border)] hover:border-[#00b533]/30"
                  }`}
    >
      {playing && (
        <>
          <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#00b533]/10 blur-3xl" />
          <span className="absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-[#00b533] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white shadow-lg">
            <span className="size-1.5 animate-pulse rounded-full bg-white" />
            Jonli
          </span>
        </>
      )}

      <div className="relative aspect-video w-full overflow-hidden rounded-[14px] bg-black">
        <Poster video={video} title={video.title} onPlay={onPlay} />
      </div>

      <div className="mt-3 min-w-0 flex-1 flex flex-col justify-between px-0.5 pb-1">
        <div className="flex items-start justify-between gap-2">
          <h3
            className="line-clamp-2 break-words text-sm font-bold leading-snug
                       transition-colors group-hover:text-[#00b533]"
            title={video.title}
          >
            {video.title}
          </h3>
          <span className="shrink-0 text-[10px] font-bold tabular-nums text-[var(--settings-text-muted)] opacity-60">
            #{String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs font-medium text-[var(--settings-text-muted)]">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <User className="size-3 shrink-0 opacity-70" />
            <span className="truncate">{video.author}</span>
          </span>
          {video.views && (
            <span className="inline-flex shrink-0 items-center gap-1 tabular-nums opacity-75">
              <Sparkles className="size-3" />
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

export default function PodcastsPage() {
  const { t } = useLazyTranslation("studentPodcasts");
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [activeLang, setActiveLang] = useState<LangTab>(
    () => (searchParams.get("lang") as LangTab) || "all",
  );
  const [activeVideo, setActiveVideo] = useState<PodcastVideo | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const inputRef = useRef<HTMLInputElement>(null);

  const openPlayer = (video: PodcastVideo) => {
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
      all: PODCAST_VIDEOS.length,
      uz: PODCAST_VIDEOS.filter((v) => v.lang === "uz").length,
      en: PODCAST_VIDEOS.filter((v) => v.lang === "en").length,
    }),
    [],
  );

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PODCAST_VIDEOS.filter((video) => {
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

  const pagedVideos = useMemo(
    () => filteredVideos.slice(range.start, range.end),
    [filteredVideos, range.start, range.end],
  );

  const tabs: { id: LangTab; label: string; count: number }[] = [
    { id: "all", label: "Barchasi", count: counts.all },
    { id: "uz", label: "O'zbekcha", count: counts.uz },
    { id: "en", label: "Inglizcha", count: counts.en },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-6 border-b border-white/20 pb-4"
          >
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                   bg-[#00b533]/10 text-[#00b533]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
                >
                  <Headphones className="size-5" />
                </span>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                    {t("page.title")}
                  </h1>
                  <p className="text-xs text-[var(--settings-text-muted)]">
                    Jami {filteredVideos.length} ta IT podkast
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
          </motion.header>

          {/* Language filter tabs */}
          <div
            role="tablist"
            aria-label="Podkast tili"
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
                      layoutId="podcasts-lang-pill"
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
                variants={stagger}
                initial="hidden"
                animate="show"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                  {pagedVideos.map((video, i) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      index={range.start + i}
                      playing={activeVideo?.id === video.id}
                      onPlay={() => openPlayer(video)}
                    />
                  ))}
                </div>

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
                key="podcast-player-modal"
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
                        aria-label={t("player.close")}
                        title={t("player.close")}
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
