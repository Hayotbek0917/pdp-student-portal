// src/pages/teacher/ui/AddNewMaterail.tsx
import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  BookOpen,
  Hash,
  UploadCloud,
  Film,
  Check,
  Trash2,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;
const MAX_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

export interface AddNewMaterailProps {
  open: boolean;
  onClose: () => void;
  nextIndex?: string; // например "8.6"
  onSave?: (data: { index: string; topic: string; video: File | null }) => void;
}

const GlassInput = memo(function GlassInput({
  label,
  icon,
  value,
  onChange,
  placeholder,
  reduce,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  reduce: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const state = focused
    ? "border-[var(--pdp-lib-accent-fg)]/50 shadow-[0_0_0_3px_var(--pdp-lib-accent-soft)]"
    : "border-[var(--pdp-card-border)]";

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
        {label}
      </span>
      <span
        className={`relative flex h-12 items-center gap-2.5 rounded-xl border bg-[var(--pdp-stat-bg)] px-4 ring-1 ring-inset ring-white/10 transition-[border-color,box-shadow] duration-300 dark:ring-white/[0.06] ${state}`}
      >
        <span className="shrink-0 text-[var(--pdp-stat-fg-muted)]">{icon}</span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="h-full w-full bg-transparent text-base outline-none placeholder:text-[var(--pdp-stat-fg-muted)]/70 text-[var(--foreground)]"
        />
      </span>
      {!reduce && focused && (
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="mt-1.5 block h-px origin-left bg-gradient-to-r from-[var(--pdp-lib-accent-fg)] to-transparent"
        />
      )}
    </label>
  );
});

const AddNewMaterail = ({
  open,
  onClose,
  onSave,
  nextIndex = "8.6",
}: AddNewMaterailProps) => {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(nextIndex);
  const [topic, setTopic] = useState("");
  const [video, setVideo] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  const pickFile = (f: File | null) => {
    if (!f) return;
    if (f.size > MAX_BYTES) {
      setError("Fayl hajmi 2 GB dan oshmasligi kerak.");
      setVideo(null);
      return;
    }
    const allowedExt = /\.(mp4|mov|mkv|webm)$/i;
    const allowedMime = [
      "video/mp4",
      "video/quicktime",
      "video/x-matroska",
      "video/webm",
    ];
    if (!allowedExt.test(f.name) && !allowedMime.includes(f.type)) {
      setError("Faqat MP4, MOV, MKV yoki WEBM video fayllari ruxsat etilgan.");
      setVideo(null);
      return;
    }
    setError(null);
    setVideo(f);
  };

  const canSave = topic.trim().length > 0 && index.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave?.({ index: index.trim(), topic: topic.trim(), video });
    setTopic("");
    setVideo(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-material-title"
            tabIndex={-1}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="group relative w-full max-w-[560px] overflow-hidden rounded-[32px] p-px outline-none"
          >
            {!reduce && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <span className="block size-[200%] shrink-0 bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] animate-[spin_8s_linear_infinite] will-change-transform" />
              </span>
            )}

            <div className="relative overflow-hidden rounded-[31px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-card-hover-sh)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full blur-3xl opacity-50"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent dark:via-white/20"
              />

              <div className="relative z-10 max-h-[85vh] overflow-y-auto p-6 sm:p-8">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]">
                      <BookOpen className="size-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id="add-material-title"
                        className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl"
                      >
                        Yangi dars qo'shish
                      </h2>
                      <p className="mt-1 text-sm text-[var(--pdp-stat-fg-muted)]">
                        Dars raqami, mavzusi va video materialni kiriting
                      </p>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={
                      reduce ? undefined : { scale: 1.08, rotate: 90 }
                    }
                    whileTap={reduce ? undefined : { scale: 0.92 }}
                    transition={SPRING}
                    aria-label="Yopish"
                    className="pdp-focus grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] ring-1 ring-inset ring-white/10 transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
                  >
                    <X className="size-5" aria-hidden="true" />
                  </motion.button>
                </div>

                <div className="mt-6 space-y-5">
                  {/* Index */}
                  <GlassInput
                    label="Dars raqami"
                    icon={<Hash className="size-4" aria-hidden="true" />}
                    value={index}
                    onChange={setIndex}
                    placeholder="8.6"
                    reduce={reduce}
                  />

                  {/* Topic */}
                  <GlassInput
                    label="Dars mavzusi"
                    icon={<BookOpen className="size-4" aria-hidden="true" />}
                    value={topic}
                    onChange={setTopic}
                    placeholder="Masalan: WebSockets & Real-time"
                    reduce={reduce}
                  />

                  {/* Video upload */}
                  <div>
                    <p className="mb-2 text-sm font-semibold tracking-wide text-[var(--pdp-stat-fg-muted)]">
                      Video dars yuklash
                    </p>

                    {!video ? (
                      <motion.button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragging(false);
                          pickFile(e.dataTransfer.files?.[0] ?? null);
                        }}
                        whileTap={reduce ? undefined : { scale: 0.99 }}
                        transition={SPRING}
                        className={`pdp-focus flex w-full flex-col items-center justify-center gap-3
                                    rounded-2xl border border-dashed px-5 py-8 text-center
                                    ring-1 ring-inset ring-white/10 transition-[border-color,background-color] duration-300
                                    focus-visible:outline-2 focus-visible:outline-offset-2
                                    focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06] ${
                                      dragging
                                        ? "border-[var(--pdp-lib-accent-fg)]/60 bg-[var(--pdp-lib-accent-soft)]"
                                        : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] hover:border-[var(--pdp-card-hover-br)]"
                                    }`}
                      >
                        <span className="grid size-14 place-items-center rounded-full border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                          <UploadCloud className="size-6" aria-hidden="true" />
                        </span>
                        <span className="text-base font-semibold text-[var(--foreground)]">
                          Video faylni tanlang (MP4, MOV, MKV)
                        </span>
                        <span className="text-sm text-[var(--pdp-stat-fg-muted)]">
                          Maksimal hajmi: 2 GB
                        </span>
                        <input
                          ref={inputRef}
                          type="file"
                          accept="video/mp4,video/quicktime,video/x-matroska,video/webm,.mp4,.mov,.mkv,.webm"
                          className="hidden"
                          onChange={(e) =>
                            pickFile(e.target.files?.[0] ?? null)
                          }
                        />
                      </motion.button>
                    ) : (
                      <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] px-4 py-4 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]">
                        <div className="flex min-w-0 items-center gap-4">
                          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-accent-fg)]">
                            <Film className="size-6" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-base font-semibold text-[var(--foreground)]">
                              {video.name}
                            </p>
                            <p className="text-sm text-[var(--pdp-stat-fg-muted)]">
                              {(video.size / (1024 * 1024)).toFixed(1)} MB
                            </p>
                          </div>
                        </div>
                        <motion.button
                          type="button"
                          onClick={() => setVideo(null)}
                          whileHover={
                            reduce ? undefined : { y: -2, scale: 1.03 }
                          }
                          whileTap={reduce ? undefined : { scale: 0.95 }}
                          transition={SPRING}
                          aria-label="Videoni olib tashlash"
                          className="pdp-focus grid size-11 shrink-0 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 transition-colors hover:border-red-500/50 hover:bg-red-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500/50"
                        >
                          <Trash2 className="size-5" aria-hidden="true" />
                        </motion.button>
                      </div>
                    )}

                    {error && (
                      <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500">
                        {error}
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <motion.button
                    type="button"
                    onClick={onClose}
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className="pdp-focus inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-5 text-sm font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--pdp-lib-accent-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
                  >
                    Bekor qilish
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    whileHover={
                      reduce || !canSave ? undefined : { y: -2, scale: 1.03 }
                    }
                    whileTap={reduce || !canSave ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className={`pdp-focus inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition-[border-color,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                      canSave
                        ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] hover:border-[var(--pdp-card-hover-br)]"
                        : "cursor-not-allowed border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] opacity-60"
                    }`}
                  >
                    <Check className="size-5" aria-hidden="true" />
                    Qo'shish
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddNewMaterail;
