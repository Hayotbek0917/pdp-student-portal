// pages/SupportPages/chat/Chat.tsx
import {
  memo,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  Search,
  Send,
  Paperclip,
  Pencil,
  Pin,
  Check,
  X,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import NumberFlow from "@number-flow/react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

const bubbleVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: SPRING },
};

const MAX_FILE_SIZE = 50 * 1024; // 50 KB

type Attachment = {
  name: string;
  size: number;
  type: string;
  url: string;
  isImage: boolean;
};

type Message = {
  id: string;
  sender: "me" | "them";
  author: string;
  time: string;
  text: string;
  attachment?: Attachment;
  pinned?: boolean;
};

type ChatType = {
  id: string;
  name: string;
  avatar: string;
  initial: string;
  online?: boolean;
  unread?: number;
  time: string;
  preview: string;
  messages: Message[];
};

const initialChats: ChatType[] = [
  {
    id: "c1",
    name: "Azizbek Karimov",
    avatar: "AK",
    initial: "A",
    online: true,
    unread: 1,
    time: "21:40",
    preview: "Va alaykum assalom! Zo'r, 304-xonada kutaman.",
    messages: [
      {
        id: "m1",
        sender: "them",
        author: "Azizbek",
        time: "21:38",
        text: "Assalomu alaykum, ustoz. Bugun 15:00 dagi darsga kelaman.",
      },
      {
        id: "m2",
        sender: "me",
        author: "Siz",
        time: "21:40",
        text: "Va alaykum assalom! Zo'r, 304-xonada kutaman.",
        pinned: true,
      },
    ],
  },
  {
    id: "c2",
    name: "Diyor Rustamov",
    avatar: "DR",
    initial: "D",
    online: false,
    unread: 0,
    time: "19:15",
    preview: "Ustoz, ertaga soat 15:00 ga qo'shimcha darsga kelsam bo'ladimi?",
    messages: [
      {
        id: "m3",
        sender: "them",
        author: "Diyor",
        time: "19:15",
        text: "Ustoz, ertaga soat 15:00 ga qo'shimcha darsga kelsam bo'ladimi?",
      },
    ],
  },
  {
    id: "c3",
    name: "Kamola Nurmatova",
    avatar: "KN",
    initial: "K",
    online: true,
    unread: 2,
    time: "18:05",
    preview: "17:00 da Flexbox bo'yicha savollarim bor edi, yozilib qo'ydim.",
    messages: [
      {
        id: "m4",
        sender: "them",
        author: "Kamola",
        time: "18:05",
        text: "17:00 da Flexbox bo'yicha savollarim bor edi, yozilib qo'ydim.",
      },
      {
        id: "m5",
        sender: "them",
        author: "Kamola",
        time: "18:06",
        text: "Iltimos, tasdiqlab qo'ying.",
      },
    ],
  },
];

/* --------------------------- ChatListItem --------------------------- */

const ChatListItem = memo(function ChatListItem({
  chat,
  active,
  onSelect,
  reduce,
}: {
  chat: ChatType;
  active: boolean;
  onSelect: () => void;
  reduce: boolean;
}) {
  const handleMove = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <motion.button
      type="button"
      variants={itemVariants}
      onClick={onSelect}
      onMouseMove={handleMove}
      whileHover={reduce ? undefined : { y: -4 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={SPRING}
      style={{ ["--x" as string]: "50%", ["--y" as string]: "50%" }}
      className={`pdp-focus group relative flex w-full items-center gap-3.5 overflow-hidden rounded-[16px] border
                  px-4 py-3.5 text-left transition-colors duration-200
                  ${
                    reduce
                      ? ""
                      : active
                        ? ""
                        : "hover:border-[var(--pdp-card-hover-br)]"
                  }`}
      data-active={active ? "true" : "false"}
    >
      {active && (
        <motion.span
          layoutId="chat-active-indicator"
          className="absolute inset-0 -z-10 rounded-[16px]"
          style={{
            backgroundColor: "rgba(34,197,94,0.08)",
            borderColor: "#22c55e",
            borderWidth: 1,
            borderStyle: "solid",
          }}
          transition={SPRING}
        />
      )}

      {!reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-0
                     transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(140px circle at var(--x) var(--y), rgba(34,197,94,0.14), transparent 65%)",
          }}
        />
      )}

      <span
        className="relative grid size-12 shrink-0 place-items-center rounded-full border text-[13px] font-bold"
        style={{
          backgroundColor: "rgba(34,197,94,0.12)",
          borderColor: "rgba(34,197,94,0.3)",
          color: "#4ade80",
        }}
      >
        {chat.initial}
        {chat.unread ? (
          <motion.span
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={SPRING}
            className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full
                       bg-[#22c55e] text-[10px] font-bold text-[#06210f]"
          >
            <NumberFlow value={chat.unread} />
          </motion.span>
        ) : null}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className="truncate text-[15px] font-semibold"
            style={{ color: "var(--foreground)" }}
          >
            {chat.name}
          </p>
          <span
            className="shrink-0 text-[12px]"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            {chat.time}
          </span>
        </div>
        <p
          className="mt-1 truncate text-[13px]"
          style={{ color: "var(--pdp-stat-fg-muted)" }}
        >
          {chat.preview}
        </p>
      </div>
    </motion.button>
  );
});

/* --------------------------- AttachmentPreview --------------------------- */

const AttachmentPreview = ({ att }: { att: Attachment }) => {
  if (att.isImage) {
    return (
      <a
        href={att.url}
        target="_blank"
        rel="noreferrer"
        className="mt-2 block overflow-hidden rounded-[10px] border"
        style={{ borderColor: "var(--pdp-card-border)" }}
      >
        <img
          src={att.url}
          alt={att.name}
          className="max-h-48 w-full object-cover"
        />
        <span
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px]"
          style={{ color: "var(--pdp-stat-fg-muted)" }}
        >
          <ImageIcon className="size-3.5" />
          {att.name} • {(att.size / 1024).toFixed(2)} KB
        </span>
      </a>
    );
  }

  return (
    <a
      href={att.url}
      target="_blank"
      rel="noreferrer"
      download={att.name}
      className="mt-2 flex items-center gap-2 rounded-[10px] border px-3 py-2.5
                 text-[13px] transition-colors hover:bg-[var(--pdp-nav-hover-bg)]"
      style={{
        backgroundColor: "var(--pdp-card-bg)",
        borderColor: "var(--pdp-card-border)",
        color: "var(--foreground)",
      }}
    >
      <FileText className="size-4 shrink-0 text-[#4ade80]" />
      <span className="truncate">{att.name}</span>
      <span
        className="ml-auto shrink-0 text-[11px]"
        style={{ color: "var(--pdp-stat-fg-muted)" }}
      >
        {(att.size / 1024).toFixed(2)} KB
      </span>
    </a>
  );
};

/* --------------------------- MessageBubble --------------------------- */

const MessageBubble = memo(function MessageBubble({
  msg,
  onEdit,
  onPin,
  reduce,
}: {
  msg: Message;
  onEdit: (id: string, text: string) => void;
  onPin: (id: string) => void;
  reduce: boolean;
}) {
  const { t, ready } = useLazyTranslation("supportChat");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(msg.text);

  const isMe = msg.sender === "me";

  const saveEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== msg.text) onEdit(msg.id, trimmed);
    setEditing(false);
  };

  return (
    <motion.div
      variants={bubbleVariants}
      className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
    >
      <div className="mb-1.5 flex items-center gap-2 text-[12px]">
        <span style={{ color: "var(--pdp-stat-fg-muted)" }}>
          {msg.author} • {msg.time}
        </span>
        {msg.pinned && (
          <span className="inline-flex items-center gap-1 text-[#4ade80]">
            <Pin className="size-3.5" /> Pin
          </span>
        )}
      </div>

      <div
        className={`group relative max-w-[85%] rounded-[14px] border px-4 py-3
                    text-[14px] leading-relaxed`}
        style={
          isMe
            ? {
                backgroundColor: "rgba(34,197,94,0.12)",
                borderColor: "rgba(34,197,94,0.35)",
                color: "var(--foreground)",
              }
            : {
                backgroundColor: "var(--pdp-stat-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--foreground)",
              }
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          {editing ? (
            <motion.div
              key="edit"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={SPRING}
              className="flex flex-col gap-2"
            >
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                className="w-full resize-none rounded-[10px] border bg-transparent px-3 py-2
                           text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
                style={{ borderColor: "var(--pdp-card-border)" }}
              />
              <div className="flex items-center gap-2 self-end">
                <motion.button
                  type="button"
                  onClick={saveEdit}
                  whileTap={reduce ? undefined : { scale: 0.95 }}
                  transition={SPRING}
                  className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#22c55e] px-3 py-1.5
                             text-[12px] font-semibold text-[#06210f]
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-1"
                >
                  <Check className="size-3.5" /> {t("chat.save")}
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => {
                    setDraft(msg.text);
                    setEditing(false);
                  }}
                  whileTap={reduce ? undefined : { scale: 0.95 }}
                  transition={SPRING}
                  className="inline-flex items-center gap-1.5 rounded-[8px] border px-3 py-1.5
                             text-[12px] font-semibold
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-1"
                  style={{
                    borderColor: "var(--pdp-card-border)",
                    color: "var(--pdp-stat-fg-muted)",
                  }}
                >
                  <X className="size-3.5" /> {t("chat.cancel")}
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="view"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={SPRING}
            >
              <p className="whitespace-pre-wrap break-words">{msg.text}</p>
              {msg.attachment && <AttachmentPreview att={msg.attachment} />}

              <div
                className="absolute -top-3 right-2 hidden items-center gap-1 rounded-full border
                           px-2 py-1 shadow-sm group-hover:flex"
                style={{
                  backgroundColor: "var(--pdp-card-bg)",
                  borderColor: "var(--pdp-card-border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  title={t("chat.edit")}
                  className="grid size-6 place-items-center rounded-full hover:bg-[var(--pdp-nav-hover-bg)]
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
                  style={{ color: "var(--pdp-stat-fg-muted)" }}
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onPin(msg.id)}
                  title={t("chat.pin")}
                  className="grid size-6 place-items-center rounded-full hover:bg-[var(--pdp-nav-hover-bg)]
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
                  style={{
                    color: msg.pinned ? "#4ade80" : "var(--pdp-stat-fg-muted)",
                  }}
                >
                  <Pin className="size-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
});

/* --------------------------- Chat Page --------------------------- */

const Chat = () => {
  const { t, ready } = useLazyTranslation("supportChat");
  const reduce = useReducedMotion() ?? false;
  const [chats, setChats] = useState<ChatType[]>(initialChats);
  const [activeId, setActiveId] = useState<string>(initialChats[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [pendingFile, setPendingFile] = useState<Attachment | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const activeChat = chats.find((c) => c.id === activeId) ?? chats[0] ?? null;
  const totalUnread = chats.reduce((n, c) => n + (c.unread ?? 0), 0);

  const filteredChats = chats.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()),
  );

  const updateChat = useCallback(
    (id: string, updater: (c: ChatType) => ChatType) => {
      setChats((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
    },
    [],
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setFileError(t("chat.fileTooLarge"));
      e.target.value = "";
      return;
    }

    setFileError(null);
    const url = URL.createObjectURL(file);
    createdUrlsRef.current.push(url);
    setPendingFile({
      name: file.name,
      size: file.size,
      type: file.type,
      url,
      isImage: file.type.startsWith("image/"),
    });
    e.target.value = "";
  };

  const sendMessage = () => {
    const text = draft.trim();
    if (!text && !pendingFile) return;

    const newMsg: Message = {
      id: `m-${Date.now()}`,
      sender: "me",
      author: "Siz",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: text || (pendingFile ? t("chat.attachmentSent") : ""),
      attachment: pendingFile ?? undefined,
    };

    updateChat(activeId, (c) => ({
      ...c,
      messages: [...c.messages, newMsg],
      preview: newMsg.text,
      time: newMsg.time,
    }));

    setDraft("");
    setPendingFile(null);
    setFileError(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const editMessage = (msgId: string, text: string) => {
    updateChat(activeId, (c) => ({
      ...c,
      messages: c.messages.map((m) => (m.id === msgId ? { ...m, text } : m)),
    }));
  };

  const togglePin = (msgId: string) => {
    updateChat(activeId, (c) => ({
      ...c,
      messages: c.messages.map((m) =>
        m.id === msgId ? { ...m, pinned: !m.pinned } : m,
      ),
    }));
  };

  const pinnedMessage = activeChat?.messages.find((m) => m.pinned);

  const handleBubbleHover = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }, []);

  if (!ready) {
    return (
      <main className="pdp-app-bg min-h-screen w-full px-4 py-5 sm:px-6 sm:py-7">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col">
          <div
            className="grid min-h-[720px] grid-cols-1 overflow-hidden rounded-3xl border
                          md:grid-cols-[360px_minmax(0,1fr)]"
            style={{
              backgroundColor: "var(--pdp-card-bg)",
              borderColor: "var(--pdp-card-border)",
            }}
          >
            <div className="p-4 space-y-3">
              <div className="h-7 w-32 rounded bg-[var(--pdp-card-border)]/40 animate-pulse" />
              <div className="h-10 rounded bg-[var(--pdp-card-border)]/30 animate-pulse" />
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 rounded-2xl bg-[var(--pdp-card-border)]/30 animate-pulse"
                />
              ))}
            </div>
            <div className="p-6">
              <div className="h-8 w-48 rounded bg-[var(--pdp-card-border)]/40 animate-pulse mb-6" />
              <div className="h-full rounded-2xl bg-[var(--pdp-card-border)]/20 animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="pdp-app-bg min-h-screen w-full px-4 py-5 sm:px-6 sm:py-7">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col">
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...SPRING, delay: 0.05 }}
          className="grid min-h-[720px] grid-cols-1 overflow-hidden rounded-3xl border
                     md:grid-cols-[360px_minmax(0,1fr)]"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          {/* LEFT: chat list */}
          <aside
            className="flex flex-col border-b md:border-b-0 md:border-r"
            style={{ borderColor: "var(--pdp-card-border)" }}
          >
            <div className="flex items-center justify-between px-5 pb-3 pt-5">
              <h2
                className="font-heading text-[20px] font-bold tracking-[-0.02em]"
                style={{ color: "var(--foreground)" }}
              >
                {t("chat.title")}
              </h2>
              <motion.span
                initial={reduce ? false : { scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={SPRING}
                className="rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums"
                style={{
                  backgroundColor: "rgba(34,197,94,0.14)",
                  color: "#4ade80",
                }}
              >
                <NumberFlow value={totalUnread} /> {t("chat.newBadge")}
              </motion.span>
            </div>

            <div className="px-4 pb-3">
              <div
                className="flex items-center gap-2.5 rounded-[12px] border px-3.5 py-2.5
                           focus-within:ring-2 focus-within:ring-[#22c55e]/50"
                style={{
                  backgroundColor: "var(--pdp-stat-bg)",
                  borderColor: "var(--pdp-card-border)",
                }}
              >
                <Search
                  className="size-4"
                  style={{ color: "var(--pdp-stat-fg-muted)" }}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("chat.searchPlaceholder")}
                  className="w-full bg-transparent text-[14px] outline-none"
                  style={{ color: "var(--foreground)" }}
                  aria-label={t("chat.searchAria")}
                />
              </div>
            </div>

            <motion.div
              variants={listVariants}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-4"
            >
              <AnimatePresence initial={false}>
                {filteredChats.map((chat) => (
                  <ChatListItem
                    key={chat.id}
                    chat={chat}
                    active={chat.id === activeId}
                    onSelect={() => setActiveId(chat.id)}
                    reduce={reduce}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </aside>

          {/* RIGHT: conversation */}
          <div className="flex min-h-[560px] flex-col">
            <div
              className="flex items-center gap-3.5 border-b px-5 py-4"
              style={{ borderColor: "var(--pdp-card-border)" }}
            >
              <motion.span
                key={activeChat?.id}
                initial={reduce ? false : { scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={SPRING}
                className="grid size-11 place-items-center rounded-full border text-[13px] font-bold"
                style={{
                  backgroundColor: "rgba(34,197,94,0.12)",
                  borderColor: "rgba(34,197,94,0.3)",
                  color: "#4ade80",
                }}
              >
                {activeChat?.initial ?? ""}
              </motion.span>
              <div>
                <p
                  className="text-[16px] font-semibold"
                  style={{ color: "var(--foreground)" }}
                >
                  {activeChat?.name ?? ""}
                </p>
                <p className="flex items-center gap-1.5 text-[12px] text-[#4ade80]">
                  <motion.span
                    className="size-2 rounded-full bg-[#22c55e]"
                    animate={
                      reduce || !activeChat?.online
                        ? undefined
                        : { scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }
                    }
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  {activeChat?.online ? t("chat.online") : t("chat.offline")}
                </p>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {pinnedMessage && (
                <motion.div
                  key="pinned"
                  initial={reduce ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={reduce ? undefined : { opacity: 0, height: 0 }}
                  transition={SPRING}
                  className="flex items-center gap-2 overflow-hidden border-b px-5 py-2.5 text-[12px]"
                  style={{
                    borderColor: "var(--pdp-card-border)",
                    backgroundColor: "rgba(34,197,94,0.06)",
                    color: "var(--pdp-stat-fg-muted)",
                  }}
                >
                  <Pin className="size-3.5 shrink-0 text-[#4ade80]" />
                  <span className="truncate">
                    <span className="font-semibold text-[#4ade80]">
                      {pinnedMessage.author}:
                    </span>{" "}
                    {pinnedMessage.text}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              <AnimatePresence initial={false} mode="popLayout">
                {(activeChat?.messages ?? []).map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    msg={msg}
                    onEdit={editMessage}
                    onPin={togglePin}
                    reduce={reduce}
                  />
                ))}
              </AnimatePresence>
            </div>

            <div
              className="border-t px-4 py-4 sm:px-5"
              style={{ borderColor: "var(--pdp-card-border)" }}
            >
              <AnimatePresence initial={false}>
                {fileError && (
                  <motion.p
                    key="file-error"
                    initial={reduce ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={SPRING}
                    className="mb-2 text-[12px] font-semibold text-[#ef4444]"
                  >
                    {fileError}
                  </motion.p>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {pendingFile && (
                  <motion.div
                    key="pending-file"
                    initial={
                      reduce ? false : { opacity: 0, y: -8, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reduce ? undefined : { opacity: 0, y: -8, scale: 0.97 }
                    }
                    transition={SPRING}
                    className="mb-2.5 flex items-center justify-between gap-2 rounded-[12px] border px-3.5 py-2.5"
                    style={{
                      backgroundColor: "var(--pdp-stat-bg)",
                      borderColor: "var(--pdp-card-border)",
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2 text-[13px]">
                      {pendingFile.isImage ? (
                        <ImageIcon className="size-4 shrink-0 text-[#4ade80]" />
                      ) : (
                        <FileText className="size-4 shrink-0 text-[#4ade80]" />
                      )}
                      <span
                        className="truncate"
                        style={{ color: "var(--foreground)" }}
                      >
                        {pendingFile.name}
                      </span>
                      <span style={{ color: "var(--pdp-stat-fg-muted)" }}>
                        ({(pendingFile.size / 1024).toFixed(2)} KB)
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setPendingFile(null)}
                      className="grid size-6 place-items-center rounded-full hover:bg-[var(--pdp-nav-hover-bg)]
                                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
                      style={{ color: "var(--pdp-stat-fg-muted)" }}
                      aria-label={t("chat.removeFile")}
                    >
                      <X className="size-3.5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2.5">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t("chat.messagePlaceholder")}
                  className="flex-1 rounded-[14px] border px-4 py-3 text-[14px] outline-none
                             focus-visible:ring-2 focus-visible:ring-[#22c55e]/60"
                  style={{
                    backgroundColor: "var(--pdp-stat-bg)",
                    borderColor: "var(--pdp-card-border)",
                    color: "var(--foreground)",
                  }}
                  aria-label={t("chat.messageAria")}
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.txt,.doc,.docx,.zip"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <motion.button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title={t("chat.attachFile")}
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.95 }}
                  transition={SPRING}
                  className="pdp-focus grid size-12 shrink-0 place-items-center rounded-[12px] border
                             transition-colors hover:bg-[var(--pdp-nav-hover-bg)]
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
                  style={{
                    backgroundColor: "var(--pdp-stat-bg)",
                    borderColor: "var(--pdp-card-border)",
                    color: "var(--pdp-stat-fg-muted)",
                  }}
                  aria-label={t("chat.attachFile")}
                >
                  <Paperclip className="size-5" />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={sendMessage}
                  whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  transition={SPRING}
                  className="pdp-focus inline-flex h-12 shrink-0 items-center gap-2 rounded-[12px]
                             bg-[#22c55e] px-5 text-[14px] font-semibold text-[#06210f]
                             transition-colors hover:bg-[#16a34a]
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e] focus-visible:ring-offset-2"
                >
                  {t("chat.send")}
                  <Send className="size-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
};

export default Chat;
