import { useState, useEffect, useRef, useMemo, type FormEvent } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
} from "motion/react";
import {
  Search,
  Send,
  CheckCheck,
  MessageSquare,
  ArrowLeft,
  MoreVertical,
  X,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Namuna ma'lumotlar (o'zgartirilmagan) ───
const CHATS = [
  {
    id: 1,
    name: "P37",
    subtitle: "Nargiza: Заболела",
    time: "23 Oct",
    date: "2026-10-23",
    avatar: "https://i.pravatar.cc/150?u=eng",
    unread: 2,
    isRead: false,
    messages: [
      {
        id: 1,
        sender: "them",
        text: "Assalomu alaykum, bugungi darsga kela olmayman.",
        time: "10:00",
      },
      {
        id: 2,
        sender: "them",
        text: "Заболела, uzr so'rayman.",
        time: "10:02",
      },
      {
        id: 3,
        sender: "me",
        text: "Yaxshi, tezroq tuzalib keting. Uy vazifasini yuboraman.",
        time: "10:05",
      },
    ],
  },
  {
    id: 2,
    name: "Academic Support",
    subtitle: "Raxmat",
    time: "20 Aug",
    date: "2026-08-20",
    avatar: "https://i.pravatar.cc/150?u=academic",
    unread: 0,
    isRead: true,
    messages: [
      {
        id: 1,
        sender: "me",
        text: "Sertifikatimni qanday olsam bo'ladi?",
        time: "14:00",
      },
      {
        id: 2,
        sender: "them",
        text: "Platformadan yuklab olishingiz mumkin. Raxmat!",
        time: "14:30",
      },
    ],
  },
  {
    id: 3,
    name: "Administrator",
    subtitle: "No messages yet",
    time: "",
    date: "",
    avatar: "https://i.pravatar.cc/150?u=admin",
    unread: 0,
    isRead: true,
    messages: [],
  },
  {
    id: 4,
    name: "Mentor: Sardor",
    subtitle: "Kodni tekshirdim, hammasi joyida",
    time: "19 Aug",
    date: "2026-08-19",
    avatar: "https://i.pravatar.cc/150?u=sardor",
    unread: 1,
    isRead: false,
    messages: [
      {
        id: 1,
        sender: "them",
        text: "Loyihangizni ko'rib chiqdim. Juda yaxshi chiqibdi!",
        time: "09:00",
      },
      {
        id: 2,
        sender: "me",
        text: "Katta rahmat! Yana nimalarni yaxshilashim kerak?",
        time: "09:15",
      },
    ],
  },
];

type Chat = (typeof CHATS)[number];
type Message = Chat["messages"][number];

// ─── Skeleton ───
const ChatListSkeleton = () => (
  <div className="space-y-1 p-2">
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} className="flex items-center gap-3 p-3 rounded-xl">
        <Skeleton
          circle
          height={48}
          width={48}
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        <div className="flex-1">
          <Skeleton
            height={16}
            width="45%"
            className="mb-2"
            baseColor="var(--settings-border)"
            highlightColor="var(--settings-card)"
          />
          <Skeleton
            height={12}
            width="70%"
            baseColor="var(--settings-border)"
            highlightColor="var(--settings-card)"
          />
        </div>
      </div>
    ))}
  </div>
);

// ─── Chat list item ───
function ChatRow({
  chat,
  active,
  onClick,
  reduce,
}: {
  chat: Chat;
  active: boolean;
  onClick: () => void;
  reduce: boolean;
}) {
  const lastMsg = chat.messages[chat.messages.length - 1];
  const lastFromMe = lastMsg?.sender === "me";
  const hasUnread = chat.unread > 0;

  return (
    <motion.li layout className="relative">
      <button
        type="button"
        onClick={onClick}
        className={`group relative flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40 ${
          active ? "bg-[#00b533]/8" : "hover:bg-[var(--settings-bg)]"
        }`}
        aria-current={active ? "true" : undefined}
      >
        {/* ✨ Hover shine-эффект */}
        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover:translate-x-[320%]
                       transition-transform duration-[900ms]
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                       z-10"
          />
        )}

        {/* Sliding active indicator */}
        {active && (
          <motion.span
            layoutId="chat-active-bar"
            className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-full bg-[#00b533] z-20"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          />
        )}

        <div className="relative z-20 shrink-0">
          <img
            src={chat.avatar}
            alt=""
            className="size-12 rounded-full object-cover shadow-sm"
            loading="lazy"
          />
          {hasUnread && (
            <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full border-2 border-[var(--settings-card)] bg-[#00b533] text-[10px] font-bold text-white tabular-nums">
              {chat.unread}
            </span>
          )}
        </div>

        <div className="relative z-20 min-w-0 flex-1">
          <div className="mb-0.5 flex items-baseline justify-between gap-2">
            <h3
              className={`truncate text-sm ${hasUnread ? "font-extrabold" : "font-semibold"} text-[var(--settings-text)]`}
            >
              {chat.name}
            </h3>
            <span className="shrink-0 text-[11px] text-[var(--settings-text-muted)] tabular-nums">
              {chat.time}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p
              className={`truncate text-xs ${hasUnread ? "font-medium text-[var(--settings-text)]" : "text-[var(--settings-text-muted)]"}`}
            >
              {chat.subtitle}
            </p>
            {lastFromMe && (
              <CheckCheck className="size-3.5 shrink-0 text-[#00b533]" />
            )}
          </div>
        </div>
      </button>
    </motion.li>
  );
}

// ─── Message bubble ───
function MessageBubble({ msg }: { msg: Message }) {
  const isMe = msg.sender === "me";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={`flex ${isMe ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[78%] sm:max-w-[65%] rounded-2xl px-4 py-2.5 shadow-sm ${
          isMe
            ? "rounded-br-md bg-[#00b533] text-white"
            : "rounded-bl-md border border-[var(--settings-border)] bg-[var(--settings-card)] text-[var(--settings-text)]"
        }`}
      >
        <p className="text-sm leading-relaxed break-words">{msg.text}</p>
        <div
          className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
            isMe ? "text-white/75" : "text-[var(--settings-text-muted)]"
          }`}
        >
          {msg.time}
          {isMe && <CheckCheck className="size-3" />}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Page ───
export default function ChatPage() {
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [chats, setChats] = useState<Chat[]>(CHATS);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "end",
    });
  }, [activeChatId, chats, reduce]);

  const filteredChats = useMemo(
    () =>
      chats.filter((c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [chats, searchQuery],
  );

  const activeChat = chats.find((c) => c.id === activeChatId);
  const totalUnread = chats.reduce((n, c) => n + c.unread, 0);

  const openChat = (id: number) => {
    setActiveChatId(id);
    setChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0, isRead: true } : c)),
    );
    // фокус на инпут после открытия
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    const newMsg: Message = {
      id: Date.now(),
      sender: "me",
      text: newMessage,
      time: new Date().toLocaleTimeString("uz-UZ", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? {
              ...c,
              messages: [...c.messages, newMsg],
              subtitle: newMessage,
              time: "Hozir",
            }
          : c,
      ),
    );
    setNewMessage("");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-[calc(100vh-4rem)] w-full bg-[var(--settings-bg)] p-2 text-[var(--settings-text)] transition-colors duration-300 sm:p-4 md:p-6">
        <div className="mx-auto flex w-full max-w-[1600px] overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] shadow-xl">
          {/* ─── LEFT: chat list ─── */}
          <aside
            className={`flex w-full flex-col border-r border-[var(--settings-border)] md:w-80 lg:w-96 md:shrink-0 ${
              activeChatId ? "hidden md:flex" : "flex"
            }`}
          >
            {/* header */}
            <div className="border-b border-[var(--settings-border)] px-4 pb-2 pt-4 sm:px-5 sm:pt-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  Xabarlar
                </h1>
                {totalUnread > 0 && (
                  <span className="rounded-full bg-[#00b533]/10 px-2 py-0.5 text-[11px] font-bold text-[#00b533] tabular-nums">
                    {totalUnread} yangi
                  </span>
                )}
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--settings-text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Qidirish..."
                  aria-label="Suhbatlarni qidirish"
                  className="w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-bg)] py-2 pl-9 pr-9 text-sm outline-none transition-all focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Tozalash"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--settings-text-muted)] hover:bg-[var(--settings-card)]"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* list */}
            <div className="flex-1 overflow-y-auto px-2 pb-2">
              {isLoading ? (
                <ChatListSkeleton />
              ) : filteredChats.length === 0 ? (
                <div className="px-4 py-12 text-center text-sm text-[var(--settings-text-muted)]">
                  Hech narsa topilmadi
                </div>
              ) : (
                <ul>
                  {filteredChats.map((chat) => (
                    <ChatRow
                      key={chat.id}
                      chat={chat}
                      active={activeChatId === chat.id}
                      onClick={() => openChat(chat.id)}
                      reduce={reduce}
                    />
                  ))}
                </ul>
              )}
            </div>
          </aside>

          {/* ─── RIGHT: conversation ─── */}
          <section
            className={`flex min-w-0 flex-1 flex-col bg-[var(--settings-bg)]/40 ${
              !activeChatId ? "hidden md:flex" : "flex"
            }`}
          >
            {!activeChat ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-[var(--settings-text-muted)]">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22 }}
                  className="mb-4 flex size-20 items-center justify-center rounded-full border border-[var(--settings-border)] bg-[var(--settings-card)]"
                >
                  <MessageSquare className="size-9 opacity-50" />
                </motion.div>
                <h2 className="mb-1 text-lg font-bold text-[var(--settings-text)]">
                  Xabarlarni tanlang
                </h2>
                <p className="max-w-sm text-sm">
                  Suhbatni boshlash uchun chap tomondagi ro'yxatdan birini
                  tanlang.
                </p>
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeChat.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  {/* Conversation header */}
                  <header className="flex items-center justify-between gap-3 border-b border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-3 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveChatId(null)}
                        aria-label="Ro'yxatga qaytish"
                        className="rounded-lg p-2 hover:bg-[var(--settings-bg)] md:hidden"
                      >
                        <ArrowLeft className="size-5" />
                      </button>
                      <img
                        src={activeChat.avatar}
                        alt=""
                        className="size-10 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold sm:text-base">
                          {activeChat.name}
                        </h3>
                        <p className="flex items-center gap-1.5 text-xs text-[#00b533]">
                          <span className="size-1.5 rounded-full bg-[#00b533] animate-pulse" />
                          Online
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Ko'proq"
                      className="rounded-lg p-2 text-[var(--settings-text-muted)] hover:bg-[var(--settings-bg)]"
                    >
                      <MoreVertical className="size-5" />
                    </button>
                  </header>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
                    {activeChat.messages.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-sm text-[var(--settings-text-muted)]">
                        Hozircha xabar yo'q. Birinchi bo'lib yozing.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <AnimatePresence initial={false}>
                          {activeChat.messages.map((msg) => (
                            <MessageBubble key={msg.id} msg={msg} />
                          ))}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>

                  {/* Composer */}
                  <div className="border-t border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-3 sm:px-5">
                    <form
                      onSubmit={handleSendMessage}
                      className="group relative overflow-hidden flex items-center gap-2 rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-bg)] p-1.5 transition-all focus-within:border-[#00b533] focus-within:ring-2 focus-within:ring-[#00b533]/20"
                    >
                      {/* ✨ Hover / focus shine-эффект */}
                      {!reduce && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                                     -translate-x-full group-hover:translate-x-[320%]
                                     transition-transform duration-[900ms]
                                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                     z-10"
                        />
                      )}

                      <input
                        ref={inputRef}
                        type="text"
                        placeholder="Xabar yozing..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        aria-label="Xabar matni"
                        className="relative z-20 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-[var(--settings-text-muted)]"
                      />
                      <motion.button
                        type="submit"
                        disabled={!newMessage.trim()}
                        whileTap={
                          reduce || !newMessage.trim()
                            ? undefined
                            : { scale: 0.92 }
                        }
                        className="relative z-20 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#00b533] text-white shadow-md transition-colors hover:bg-[#00992b] disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Yuborish"
                      >
                        <Send className="size-4" />
                      </motion.button>
                    </form>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </section>
        </div>
      </div>
    </MotionConfig>
  );
}
