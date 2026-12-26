// i18nPodcastsPage.tsx
import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import {
  ExternalLink,
  Maximize2,
  MicrochipIcon,
  Minimize2,
  Play,
  Search,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  PODCAST_VIDEOS,
  type PodcastLang,
  type PodcastVideo,
} from "./podcastsCatalog";

type LangTab = "all" | PodcastLang;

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
};

// maxresdefault bo'lmasa hqdefault ishlatiladi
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
  playing,
  onPlay,
}: {
  video: PodcastVideo;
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
        <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#00b533]/10 blur-3xl" />
      )}
      <div className="relative aspect-video w-full overflow-hidden rounded-[14px] bg-black">
        <Poster video={video} title={video.title} onPlay={onPlay} />
      </div>

      <div className="mt-3 min-w-0 flex-1 flex flex-col justify-between px-0.5 pb-1">
        <h3
          className="line-clamp-2 break-words text-sm font-bold leading-snug
                     transition-colors group-hover:text-[#00b533]"
          title={video.title}
        >
          {video.title}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2 text-xs font-medium text-[var(--settings-text-muted)]">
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

export default function PodcastsPage() {
  const { t } = useTranslation("studentPodcasts");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLang, setActiveLang] = useState<LangTab>("all");
  const [activeVideo, setActiveVideo] = useState<PodcastVideo | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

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
                <MicrochipIcon className="size-5" />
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
                type="text"
                placeholder={t("search.placeholder")}
                aria-label={t("search.ariaLabel")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] py-3 pl-10 pr-10 text-base outline-none transition-all focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15 sm:py-2.5 sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t("search.clear")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--settings-text-muted)] hover:bg-[var(--settings-bg)]"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>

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
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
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
                className="py-20 text-center"
              >
                <p className="text-lg text-[var(--settings-text-muted)]">
                  {t("states.empty")}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`content-${activeLang}`}
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
              >
                {filteredVideos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    playing={activeVideo?.id === video.id}
                    onPlay={() => openPlayer(video)}
                  />
                ))}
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
                  {/* Top control bar — keeps X/Resize completely separate from YouTube's Settings/CC/Volume buttons */}
                  <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0d131d] px-4 py-2.5 text-white">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold leading-tight">
                        {activeVideo.title}
                      </p>
                      <p className="truncate text-xs text-white/60">
                        {activeVideo.author}
                        {activeVideo.duration ? ` · ${activeVideo.duration}` : ""}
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
                        aria-label={isExpanded ? "Kichraytirish" : "Kattalashtirish"}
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

                  {/* YouTube player — ALL native controls (quality, speed, CC, volume, fullscreen) remain fully clickable */}
                  <div
                    className={`relative w-full bg-black ${
                      isExpanded ? "min-h-0 flex-1" : "aspect-video max-h-[calc(92dvh-60px)]"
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
