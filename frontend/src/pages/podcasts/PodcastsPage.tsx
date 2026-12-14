import { useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import { Play, Search, X } from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Namuna videolar (YouTube ID lari) ───
interface Video {
  id: number;
  youtubeId: string;
  title: string;
  author: string;
  views: string;
  date: string;
}

const YOUTUBE_VIDEOS: Video[] = [
  {
    id: 1,
    youtubeId: "RVnSo4Vuqv4",
    title: "React 19 yangiliklari: Server Components va Actions",
    author: "PDP Academy",
    views: "12K ko'rishlar",
    date: "2 kun oldin",
  },
  {
    id: 2,
    youtubeId: "RVnSo4Vuqv4",
    title: "JavaScript-da tezkor kod yozish sirlari",
    author: "Sardor Mirzayev",
    views: "8.5K ko'rishlar",
    date: "1 hafta oldin",
  },
  {
    id: 3,
    youtubeId: "RVnSo4Vuqv4",
    title: "Karyera va IT: Junior-dan Middle-ga qanday o'tish mumkin?",
    author: "Azizbek Karimov",
    views: "24K ko'rishlar",
    date: "3 hafta oldin",
  },
  {
    id: 4,
    youtubeId: "RVnSo4Vuqv4",
    title: "Dizayn tizimlari va UI/UX asoslari",
    author: "Madina Ergasheva",
    views: "15K ko'rishlar",
    date: "1 oy oldin",
  },
];

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

const VideoSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Skeleton key={i} height={170} borderRadius={24} />
      ))}
    </div>
  </SkeletonTheme>
);

// maxresdefault bo'lmasa hqdefault ishlatiladi
function Poster({
  video,
  title,
  onPlay,
}: {
  video: Video;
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
        alt=""
        loading="lazy"
        onError={() =>
          setSrc(`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`)
        }
        className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <button
        type="button"
        onClick={onPlay}
        aria-label={title}
        className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors hover:bg-black/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#00b533]/60"
      >
        <motion.span
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className="flex size-10 items-center justify-center rounded-full bg-red-600 text-white shadow-xl sm:size-14"
        >
          <Play className="ml-0.5 size-4 fill-current sm:size-6" />
        </motion.span>
      </button>
    </>
  );
}

// ─── Har bir video: o'z kartasi (chapda video, o'ngda ma'lumot) ───
function VideoCard({
  video,
  playing,
  onPlay,
}: {
  video: Video;
  playing: boolean;
  onPlay: () => void;
}) {
  return (
    <motion.article
      layout
      variants={rise}
      whileHover={{ y: -4 }}
      className={`group relative flex min-w-0 items-center gap-3 overflow-hidden rounded-3xl border bg-[var(--settings-card)] p-3 shadow-sm transition-[border-color,box-shadow] duration-300 hover:shadow-lg sm:gap-5 sm:p-4 ${
        playing
          ? "border-[#00b533]/50 shadow-lg"
          : "border-[var(--settings-border)] hover:border-[#00b533]/30"
      }`}
    >
      {playing && (
        <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#00b533]/10 blur-3xl" />
      )}

      {/* CHAP: video */}
      <div className="relative aspect-video w-[44%] shrink-0 overflow-hidden rounded-2xl bg-black shadow-md sm:w-[46%]">
        {playing ? (
          <iframe
            className="size-full border-0"
            src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <Poster video={video} title={video.title} onPlay={onPlay} />
        )}
      </div>

      {/* O'NG: nomi va ma'lumotlar */}
      <div className="relative min-w-0 flex-1">
        <h3 className="mb-1.5 line-clamp-4 break-words text-sm font-bold leading-snug transition-colors group-hover:text-[#00b533] sm:mb-2 sm:line-clamp-3 sm:text-base lg:text-lg">
          {video.title}
        </h3>
        <p className="truncate text-xs text-[var(--settings-text-muted)] sm:text-sm">
          {video.author}
        </p>
        <p className="mt-0.5 text-[11px] text-[var(--settings-text-muted)] sm:text-xs">
          {video.views} · {video.date}
        </p>
      </div>
    </motion.article>
  );
}

export default function PodcastsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState<string | null>(null); // ijro etilayotgan video

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredVideos = YOUTUBE_VIDEOS.filter(
    (video) =>
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.author.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Sarlavha va Qidiruv */}
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              PDP Academy YouTube kanalidagi eng so'nggi videolar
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
            ) : filteredVideos.length === 0 ? (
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
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
              >
                {filteredVideos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    playing={activeVideo === video.youtubeId}
                    onPlay={() => setActiveVideo(video.youtubeId)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
