// src/pages/parent/ContactTeacherPage.tsx
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  Check,
  ChevronDown,
  FileText,
  MessageSquare,
  Paperclip,
  Pencil,
  Phone,
  Pin,
  PinOff,
  Send,
  Trash2,
  X,
} from "lucide-react";

import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

const MAX_FILE_BYTES = 50 * 1024; // 50 KB

/* ------------------------------------------------------------------ */
/*  TYPES + MOCK                                                       */
/* ------------------------------------------------------------------ */

interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

interface Message {
  id: string;
  sender: "me" | "them";
  author: string;
  time: string;
  text: string;
  pinned?: boolean;
  edited?: boolean;
  attachment?: Attachment;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "m1",
    sender: "them",
    author: "Sardorbek Alimov",
    time: "10:15",
    text: "Assalomu alaykum! Madinaning oxirgi darslardagi faolligi juda yaxshi. Amaliy topshiriqlarni o'z vaqtida va sifatli bajarmoqda.",
  },
  {
    id: "m2",
    sender: "me",
    author: "Dilshod Karimov",
    time: "10:22",
    text: "Va alaykum assalom! E'tiboringiz uchun katta rahmat, uyga vazifalarini ham doimiy kuzatib turibmiz.",
  },
  {
    id: "m3",
    sender: "them",
    author: "Sardorbek Alimov",
    time: "10:30",
    text: "Seshanba kungi 10.2 Next.js Routing darsidan keyin yangi amaliy loyiha topshirig'i beriladi.",
  },
  {
    id: "m4",
    sender: "me",
    author: "Dilshod Karimov",
    time: "10:35",
    text: "Tushunarli, albatta tayyorlanib boradi. Rahmat!",
  },
];

const TEACHER = {
  name: "Sardorbek Alimov",
  initials: "SA",
  phone: "+998 90 987 65 43",
  phoneHref: "tel:+998909876543",
  online: true,
};

const ME = { name: "Dilshod Karimov" };

const bubbleVariants: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.97, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.18 } },
};

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const isImageType = (t: string) => t.startsWith("image/");

/* ------------------------------------------------------------------ */
/*  SUB-COMPONENTS                                                     */
/* ------------------------------------------------------------------ */

function TypingDots({ reduce }: { reduce: boolean }) {
  return (
    <div className="flex items-center gap-1.5 rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-2 rounded-full bg-[var(--pdp-stat-fg-muted)]"
          animate={
            reduce ? undefined : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }
          }
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function AttachmentPreview({
  attachment,
  isMe,
}: {
  attachment: Attachment;
  isMe: boolean;
}) {
  if (isImageType(attachment.type)) {
    return (
      <a
        href={attachment.url}
        target="_blank"
        rel="noreferrer"
        className="mt-2 block overflow-hidden rounded-xl border border-white/20"
      >
        <img
          src={attachment.url}
          alt={attachment.name}
          className="max-h-64 w-full object-cover"
        />
      </a>
    );
  }
  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noreferrer"
      className={`mt-2 flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors ${
        isMe
          ? "border-white/25 bg-white/10 text-white hover:bg-white/15"
          : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--foreground)] hover:border-[var(--pdp-card-hover-br)]"
      }`}
    >
      <FileText className="size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold">{attachment.name}</p>
        <p className="text-[10px] opacity-75">{formatBytes(attachment.size)}</p>
      </div>
    </a>
  );
}

function MessageBubble({
  msg,
  reduce,
  isLastMine,
  onPin,
  onEdit,
  onDelete,
}: {
  msg: Message;
  reduce: boolean;
  isLastMine: boolean;
  onPin: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}) {
  const { t, ready } = useLazyTranslation("parentContactTeacher");
  const isMe = msg.sender === "me";
  const initials = msg.author
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(msg.text);

  const startEdit = () => {
    setDraft(msg.text);
    setEditing(true);
  };
  const saveEdit = () => {
    onEdit(msg.id, draft.trim() || msg.text);
    setEditing(false);
  };

  return (
    <motion.div
      layout="position"
      variants={bubbleVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      exit="exit"
      className={`group flex flex-col ${isMe ? "items-end" : "items-start"}`}
    >
      <div
        className={`mb-1 flex items-center gap-2 text-xs font-medium ${MUTED} ${
          isMe ? "flex-row-reverse" : ""
        }`}
      >
        <span
          aria-hidden
          className={`grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-extrabold ring-2 ring-offset-2 ring-offset-[var(--pdp-card-bg)] ${
            isMe
              ? "bg-[#00b533]/15 text-[#00b533] ring-[#00b533]/50"
              : "bg-amber-500/15 text-amber-500 ring-amber-500/40"
          }`}
        >
          {initials}
        </span>
        <span className="truncate">{msg.author}</span>
        <span aria-hidden>•</span>
        <span className="tabular-nums">{msg.time}</span>
        {msg.edited && (
          <span className="text-[10px] opacity-70">
            · {t("message.edited", { defaultValue: "tahrirlangan" })}
          </span>
        )}
        {msg.pinned && <Pin className="size-3 text-[#00b533]" aria-hidden />}
      </div>

      <div
        className={`relative flex max-w-[85%] items-end gap-2 sm:max-w-[70%] ${
          isMe ? "flex-row-reverse" : ""
        }`}
      >
        {editing ? (
          <div className="w-full max-w-md rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-3">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              className={`${FOCUS} w-full resize-none rounded-lg border border-[var(--pdp-card-border)] bg-transparent px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[#00b533]/60`}
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className={`${FOCUS} h-9 rounded-lg border border-[var(--pdp-card-border)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--pdp-stat-divider)]`}
              >
                {t("message.cancel", { defaultValue: "Bekor qilish" })}
              </button>
              <button
                type="button"
                onClick={saveEdit}
                className={`${FOCUS} h-9 rounded-lg bg-[#00b533] px-4 text-sm font-semibold text-white`}
              >
                {t("message.save", { defaultValue: "Saqlash" })}
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`relative rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
              isMe
                ? "rounded-br-md bg-[#00b533] text-white shadow-[0_8px_22px_-10px_rgba(0,181,51,0.75)]"
                : "rounded-bl-md border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--foreground)]"
            }`}
          >
            {msg.text && (
              <p className="whitespace-pre-wrap break-words">{msg.text}</p>
            )}
            {msg.attachment && (
              <AttachmentPreview attachment={msg.attachment} isMe={isMe} />
            )}
          </div>
        )}

        {/* Actions (hover) */}
        {!editing && (
          <div
            className={`flex shrink-0 items-center gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${
              isMe ? "flex-row-reverse" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => onPin(msg.id)}
              aria-label={
                msg.pinned
                  ? t("message.unpin", { defaultValue: "Bekor qilish" })
                  : t("message.pin", { defaultValue: "Qadash" })
              }
              className={`${FOCUS} grid size-8 place-items-center rounded-lg border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--muted-foreground)] transition-colors hover:border-[#00b533]/50 hover:text-[#00b533]`}
            >
              {msg.pinned ? (
                <PinOff className="size-4" aria-hidden />
              ) : (
                <Pin className="size-4" aria-hidden />
              )}
            </button>
            {isMe && !msg.attachment && (
              <button
                type="button"
                onClick={startEdit}
                aria-label={t("message.edit", { defaultValue: "Tahrirlash" })}
                className={`${FOCUS} grid size-8 place-items-center rounded-lg border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--muted-foreground)] transition-colors hover:border-[#00b533]/50 hover:text-[#00b533]`}
              >
                <Pencil className="size-4" aria-hidden />
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(msg.id)}
              aria-label={t("message.delete", { defaultValue: "O'chirish" })}
              className={`${FOCUS} grid size-8 place-items-center rounded-lg border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--muted-foreground)] transition-colors hover:border-red-500/60 hover:text-red-500`}
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {isMe && isLastMine && !editing && (
        <motion.span
          initial={reduce ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, ...SPRING }}
          className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${MUTED}`}
        >
          <Check className="size-3.5 text-[#00b533]" aria-hidden />
          {t("message.delivered")}
        </motion.span>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function ContactTeacherPage() {
  const { t, ready } = useLazyTranslation("parentContactTeacher");
  const reduce = useReducedMotion() ?? false;

  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [showJump, setShowJump] = useState(false);
  const [typing, setTyping] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<Attachment | null>(
    null,
  );
  const [fileError, setFileError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.pinned),
    [messages],
  );

  const scrollToBottom = (smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth && !reduce ? "smooth" : "auto",
    });
  };

  useEffect(() => {
    scrollToBottom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, typing]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    setShowJump(!nearBottom);
  };

  const send = () => {
    const text = draft.trim();
    if (!text && !pendingAttachment) return;

    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: "me",
        author: ME.name,
        time,
        text,
        attachment: pendingAttachment ?? undefined,
      },
    ]);
    setDraft("");
    setPendingAttachment(null);
    setFileError(null);
    if (inputRef.current) inputRef.current.style.height = "auto";

    setTyping(true);
    window.setTimeout(() => setTyping(false), 1600);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const autoResize = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const handlePin = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m)),
    );
  };

  const handleEdit = (id: string, text: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, text, edited: true } : m)),
    );
  };

  const handleDelete = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        t("composer.fileTooLarge", {
          defaultValue: "Fayl hajmi 50 KB dan oshmasligi kerak",
        }),
      );
      return;
    }
    setFileError(null);
    const url = URL.createObjectURL(file);
    setPendingAttachment({
      id: `att-${Date.now()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      url,
    });
  };

  const lastMineId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].sender === "me") return messages[i].id;
    }
    return null;
  }, [messages]);

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        {/* background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <motion.div
            className="absolute -top-40 -left-32 size-[560px] rounded-full opacity-30 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, rgba(0,181,51,0.55), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, 26, 0], y: [0, 18, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-48 -right-32 size-[600px] rounded-full opacity-25 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, var(--pdp-card-glow-b), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, -22, 0], y: [0, -16, 0] }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />
        </div>

        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5">
          {/* Page header */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex items-center gap-4"
          >
            <div className="min-w-0">
              <h1 className="font-heading text-3xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                {ready ? t("page.title") : "\u00A0"}
              </h1>
              <p className={`mt-2 text-sm sm:text-base ${MUTED}`}>
                {ready ? t("page.subtitle") : "\u00A0"}
              </p>
            </div>
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          {/* Chat card */}
          <motion.section
            initial={
              reduce ? false : { opacity: 0, y: 16, filter: "blur(8px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ ...SPRING, delay: 0.08 }}
            className={`${CARD} flex flex-col overflow-hidden rounded-[32px] ring-1 ring-inset ring-white/10`}
          >
            {/* Chat header */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--pdp-card-border)] px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-4">
                <span
                  className={`relative grid size-14 shrink-0 place-items-center rounded-full border text-base font-bold ${ACCENT}`}
                >
                  {TEACHER.initials}
                  {TEACHER.online && !reduce && (
                    <motion.span
                      aria-hidden
                      className="absolute -bottom-1 -right-1 size-4 rounded-full border-2 border-[var(--pdp-card-bg)] bg-[#00b533]"
                      animate={{ scale: [1, 1.25, 1] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold text-[var(--foreground)]">
                    {TEACHER.name}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#00b533]">
                    <span className="size-2 rounded-full bg-current" />
                    {t("teacher.role")} •{" "}
                    {TEACHER.online
                      ? t("teacher.online")
                      : t("teacher.offline")}
                  </p>
                </div>
              </div>

              <a
                href={TEACHER.phoneHref}
                className={`${FOCUS} hidden shrink-0 items-center gap-2 text-sm font-medium tabular-nums ${MUTED} transition-colors hover:text-[#00b533] sm:inline-flex`}
              >
                <Phone className="size-4" aria-hidden />
                {TEACHER.phone}
              </a>
            </div>

            {/* Pinned banner */}
            <AnimatePresence initial={false}>
              {pinnedMessages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={SPRING}
                  className="border-b border-[var(--pdp-card-border)] bg-[var(--pdp-lib-accent-soft)]/40 px-5 py-3 sm:px-6"
                >
                  <div className="flex items-center gap-3">
                    <Pin
                      className="size-4 shrink-0 text-[#00b533]"
                      aria-hidden
                    />
                    <p className="truncate text-sm font-medium text-[var(--foreground)]">
                      {pinnedMessages[pinnedMessages.length - 1].text ||
                        pinnedMessages[pinnedMessages.length - 1].attachment
                          ?.name}
                    </p>
                    <span className={`ml-auto shrink-0 text-xs ${MUTED}`}>
                      {pinnedMessages.length} pin
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div className="relative flex min-h-[480px] flex-1 flex-col">
              <div
                ref={scrollRef}
                onScroll={onScroll}
                className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-6 sm:px-6"
              >
                {messages.length === 0 ? (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={SPRING}
                    className={`m-auto flex flex-col items-center gap-4 py-16 text-center text-sm ${MUTED}`}
                  >
                    <span className="grid size-16 place-items-center rounded-full bg-[#00b533]/10 text-[#00b533]">
                      <MessageSquare className="size-8" aria-hidden />
                    </span>
                    <div>
                      <p className="text-base font-semibold text-[var(--foreground)]">
                        {t("empty.title")}
                      </p>
                      <p className="mt-1 text-sm">{t("empty.hint")}</p>
                    </div>
                  </motion.div>
                ) : (
                  <AnimatePresence initial={false} mode="popLayout">
                    {messages.map((msg) => (
                      <MessageBubble
                        key={msg.id}
                        msg={msg}
                        reduce={reduce}
                        isLastMine={msg.id === lastMineId}
                        onPin={handlePin}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                    {typing && (
                      <motion.div
                        key="typing"
                        layout="position"
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={SPRING}
                        className="flex items-start"
                      >
                        <TypingDots reduce={reduce} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* jump-to-bottom */}
              <AnimatePresence>
                {showJump && (
                  <motion.button
                    type="button"
                    onClick={() => scrollToBottom()}
                    aria-label={t("actions.scrollToBottom")}
                    initial={reduce ? false : { opacity: 0, y: 12, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.9 }}
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                    transition={SPRING}
                    className={`${FOCUS} absolute bottom-4 left-1/2 grid size-12 -translate-x-1/2 cursor-pointer place-items-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[#00b533] shadow-[0_10px_26px_-12px_rgba(0,181,51,0.7)]`}
                  >
                    <ChevronDown className="size-5" aria-hidden />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Composer */}
            <div className="border-t border-[var(--pdp-card-border)] px-4 py-4 sm:px-5">
              {/* pending attachment */}
              <AnimatePresence initial={false}>
                {pendingAttachment && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: 8, height: 0 }}
                    transition={SPRING}
                    className="mb-3"
                  >
                    <div className="flex items-center gap-3 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-3">
                      {isImageType(pendingAttachment.type) ? (
                        <img
                          src={pendingAttachment.url}
                          alt={pendingAttachment.name}
                          className="size-14 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="grid size-14 place-items-center rounded-lg bg-[var(--pdp-lib-accent-soft)] text-[#00b533]">
                          <FileText className="size-6" aria-hidden />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                          {pendingAttachment.name}
                        </p>
                        <p className={`text-xs ${MUTED}`}>
                          {formatBytes(pendingAttachment.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPendingAttachment(null)}
                        aria-label="Remove"
                        className={`${FOCUS} grid size-9 place-items-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--pdp-stat-divider)] hover:text-red-500`}
                      >
                        <X className="size-4" aria-hidden />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {fileError && (
                <p
                  className="mb-2 text-sm font-medium text-red-500"
                  role="alert"
                >
                  {fileError}
                </p>
              )}

              <div className="flex items-end gap-2">
                {/* attach button */}
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFile}
                  accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                />
                <motion.button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.95 }}
                  transition={SPRING}
                  aria-label={t("composer.attach", {
                    defaultValue: "Fayl biriktirish",
                  })}
                  className={`${FOCUS} grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--muted-foreground)] transition-colors hover:border-[#00b533]/50 hover:text-[#00b533]`}
                >
                  <Paperclip className="size-5" aria-hidden />
                </motion.button>

                <div className="relative flex-1">
                  <textarea
                    ref={inputRef}
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      autoResize();
                    }}
                    onKeyDown={onKeyDown}
                    rows={1}
                    maxLength={Number(t("composer.maxLength")) || undefined}
                    placeholder={t("composer.placeholder")}
                    aria-label={t("composer.ariaLabel")}
                    className={`${FOCUS} block max-h-[140px] w-full resize-none rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--foreground)] placeholder:text-[var(--pdp-stat-fg-muted)]/70 transition-colors focus:border-[#00b533]/60`}
                  />
                  {draft.length > 0 && (
                    <span
                      className={`pointer-events-none absolute bottom-2 right-4 text-[11px] tabular-nums ${MUTED}`}
                    >
                      {t("composer.charCounter", {
                        count: draft.length,
                        max: t("composer.maxLength"),
                      })}
                    </span>
                  )}
                </div>

                <motion.button
                  type="button"
                  onClick={send}
                  disabled={!draft.trim() && !pendingAttachment}
                  whileHover={
                    reduce || (!draft.trim() && !pendingAttachment)
                      ? undefined
                      : { y: -2 }
                  }
                  whileTap={
                    reduce || (!draft.trim() && !pendingAttachment)
                      ? undefined
                      : { scale: 0.97 }
                  }
                  transition={GLIDE}
                  className={`${FOCUS} relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 overflow-hidden rounded-xl bg-[#00b533] px-5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_22px_-8px_rgba(0,181,51,0.7)] disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {!reduce && (draft.trim() || pendingAttachment) && (
                    <motion.span
                      aria-hidden
                      animate={{ x: ["-150%", "250%"] }}
                      transition={{
                        duration: 1.1,
                        repeat: Infinity,
                        repeatDelay: 2.2,
                      }}
                      className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                    />
                  )}
                  <span className="relative">{t("composer.send")}</span>
                  <Send className="relative size-4" aria-hidden />
                </motion.button>
              </div>
            </div>
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
}
