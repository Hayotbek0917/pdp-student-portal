import { useState, useEffect } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { Play, Search, X, Eye } from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Namuna videolar ───
interface Video {
  id: number;
  youtubeId: string;
  title: string;
  author: string;
  views: string;
  duration: string;
  date: string;
}

const YOUTUBE_VIDEOS: Video[] = [
  {
    id: 1,
    youtubeId: "dQw4w9WgXcQ",
    title: "React 19 yangiliklari: Server Components va Actions",
    author: "PDP Academy",
    views: "12K ko'rishlar",
    duration: "15:42",
    date: "2 kun oldin",
  },
  {
    id: 2,
    youtubeId: "9bZkp7q19f0",
    title: "JavaScript-da tezkor kod yozish sirlari",
    author: "Sardor Mirzayev",
    views: "8.5K ko'rishlar",
    duration: "22:10",
    date: "1 hafta oldin",
  },
  {
    id: 3,
    youtubeId: "3JZ_D3ELwOQ",
    title: "Karyera va IT: Junior-dan Middle-ga qanday o'tish mumkin?",
    author: "Azizbek Karimov",
    views: "24K ko'rishlar",
    duration: "45:05",
    date: "3 hafta oldin",
  },
  {
    id: 4,
    youtubeId: "kJQP7kiw5Fk",
    title: "Dizayn tizimlari va UI/UX asoslari",
    author: "Madina Ergasheva",
    views: "15K ko'rishlar",
    duration: "30:20",
    date: "1 oy oldin",
  },
];

const VideoSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-6">
      <Skeleton height={360} borderRadius={28} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={200} borderRadius={20} />
        ))}
      </div>
    </div>
  </SkeletonTheme>
);

// maxresdefault bo'lmasa hqdefault ishlatiladi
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
  <span className="absolute right-3 top-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-bold tabular-nums text-white backdrop-blur-sm">
    {value}
  </span>
);

function Meta({ video }: { video: Video }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-white/75">
      <span className="font-semibold text-white/90">{video.author}</span>
      <span>•</span>
      <span className="flex items-center gap-1">
        <Eye className="size-3" /> {video.views}
      </span>
      <span>•</span>
      <span>{video.date}</span>
    </div>
  );
}

// ─── Asosiy video: keng kinematik banner ───
function Hero({ video, onOpen }: { video: Video; onOpen: () => void }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 26 }}
      className="group relative aspect-[4/3] overflow-hidden rounded-3xl bg-black shadow-xl focus-within:ring-2 focus-within:ring-[#00b533] sm:aspect-video lg:aspect-[21/9]"
    >
      <Poster
        id={video.youtubeId}
        className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
      <Duration value={video.duration} />

      <motion.span
        aria-hidden
        whileHover={{ scale: 1.1 }}
        className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-2xl ring-8 ring-white/10 sm:size-20"
      >
        <Play className="ml-1 size-7 fill-current sm:size-8" />
      </motion.span>

      <div className="absolute inset-x-0 bottom-0 space-y-2 p-5 sm:p-8">
        <h2 className="max-w-3xl break-words text-xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 focus-visible:outline-none"
          >
            {video.title}
          </button>
        </h2>
        <Meta video={video} />
      </div>
    </motion.article>
  );
}

// ─── Galereya kartasi: matn rasm ustida ───
function GalleryCard({
  video,
  index,
  onOpen,
}: {
  video: Video;
  index: number;
  onOpen: () => void;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 24,
        delay: index * 0.06,
      }}
      whileHover={{ y: -6 }}
      className="group relative aspect-video overflow-hidden rounded-2xl bg-black shadow-sm transition-shadow hover:shadow-xl focus-within:ring-2 focus-within:ring-[#00b533]"
    >
      <Poster
        id={video.youtubeId}
        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent transition-colors duration-300 group-hover:from-black/95" />
      <Duration value={video.duration} />

      <span
        aria-hidden
        className="absolute left-3 top-3 flex size-9 scale-90 items-center justify-center rounded-full bg-red-600 text-white opacity-0 shadow-lg transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <Play className="ml-0.5 size-4 fill-current" />
      </span>

      <div className="absolute inset-x-0 bottom-0 space-y-1 p-4">
        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-white">
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 focus-visible:outline-none"
          >
            {video.title}
          </button>
        </h3>
        <Meta video={video} />
      </div>
    </motion.article>
  );
}

export default function VideosPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // Modal ochilganda orqa fon skrollini to'xtatish, Esc bilan yopish
  useEffect(() => {
    if (!activeVideo) return;
    const prev = document.body.style.overflow;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setActiveVideo(null);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeVideo]);

  const filteredVideos = YOUTUBE_VIDEOS.filter(
    (video) =>
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.author.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const [featured, ...rest] = filteredVideos;
  const playing = YOUTUBE_VIDEOS.find((v) => v.youtubeId === activeVideo);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Sarlavha va Qidiruv */}
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              PDP Academy YouTube kanalidagi eng so'nggi va foydali videolar
            </h1>

            <div className="group relative w-full shrink-0 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#00b533]" />
              <input
                type="text"
                placeholder="Video qidirish..."
                aria-label="Video qidirish"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] py-3 pl-10 pr-10 text-base outline-none transition-all focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15 sm:py-2.5 sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Tozalash"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--settings-text-muted)] hover:bg-[var(--settings-bg)]"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <VideoSkeleton />
              </motion.div>
            ) : !featured ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center"
              >
                <p className="text-lg text-[var(--settings-text-muted)]">
                  Hech narsa topilmadi.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <Hero
                  video={featured}
                  onOpen={() => setActiveVideo(featured.youtubeId)}
                />
                {rest.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                    {rest.map((video, i) => (
                      <GalleryCard
                        key={video.id}
                        video={video}
                        index={i}
                        onOpen={() => setActiveVideo(video.youtubeId)}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ─── VIDEO MODAL (YouTube Player) ─── */}
          <AnimatePresence>
            {activeVideo && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={playing?.title}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm sm:p-8"
                onClick={() => setActiveVideo(null)}
              >
                <motion.button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Yopish"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20 sm:right-6 sm:top-6"
                >
                  <X className="size-6" />
                </motion.button>

                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="relative aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <iframe
                    className="size-full border-0"
                    src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1`}
                    title={playing?.title ?? "YouTube video player"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
