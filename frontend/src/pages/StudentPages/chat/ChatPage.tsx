import { useState, useEffect, useRef, useMemo, type FormEvent } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  Search,
  Send,
  CheckCheck,
  MessageSquare,
  ArrowLeft,
  MoreVertical,
  X,
  Paperclip,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import choco from "../../../shared/assets/images/asd123.png";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;
// ChatPage.tsx — исправление интерфейса Message
interface Message {
  id: number;
  sender: "me" | "them";
  text: string;
  time: string;
  attachment?: {
    name: string;
    size: number;
    type: string;
    url: string;
  };
}

interface Chat {
  id: number;
  name: string;
  subtitle: string;
  time: string;
  date: string;
  avatar: string;
  unread: number;
  isRead: boolean;
  messages: Message[];
}

const CHATS: Chat[] = [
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

function Shine() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 -translate-x-full -skew-x-12
                 bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                 transition-transform duration-[900ms] ease-out
                 motion-reduce:hidden group-hover:translate-x-[340%]"
    />
  );
}

function Avatar({
  src,
  name,
  className,
}: {
  src: string;
  name: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span
      className={`flex items-center justify-center bg-gray-200 font-bold text-gray-500 dark:bg-gray-700 ${className}`}
    >
      {name.charAt(0)}
    </span>
  ) : (
    <img
      src={choco}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ring-1 ring-white/20 dark:ring-white/10
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_rgba(0,0,0,0.18)]
                  ${className}`}
    />
  );
}

const ChatListSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-1 p-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-[16px] p-3">
          <Skeleton circle height={48} width={48} />
          <div className="flex-1">
            <Skeleton height={16} width="45%" className="mb-2" />
            <Skeleton height={12} width="70%" />
          </div>
        </div>
      ))}
    </div>
  </SkeletonTheme>
);

function ChatRow({
  chat,
  active,
  onClick,
}: {
  chat: Chat;
  active: boolean;
  onClick: () => void;
}) {
  const lastFromMe = chat.messages[chat.messages.length - 1]?.sender === "me";
  const hasUnread = chat.unread > 0;

  return (
    <motion.li layout>
      <motion.button
        type="button"
        onClick={onClick}
        whileTap={{ scale: 0.98 }}
        transition={SPRING}
        aria-current={active ? "true" : undefined}
        className="group relative flex w-full items-center gap-3 overflow-hidden rounded-[16px]
                   p-3 text-left transition-colors
                   hover:bg-[var(--settings-bg)]
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
        >
          <Shine />
          <span
            className="absolute inset-0
                       bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                       opacity-70"
          />
        </span>

        {active && (
          <motion.span
            layoutId="chat-active-bg"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="absolute inset-0 rounded-[16px] border border-[#00b533]/20 bg-[#00b533]/10
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          />
        )}

        <div className="relative z-20 shrink-0">
          <Avatar
            src={chat.avatar}
            name={chat.name}
            className="size-12 rounded-full"
          />
          <AnimatePresence>
            {hasUnread && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full
                           border-2 border-[var(--settings-card)] bg-[#00b533]
                           text-[10px] font-bold tabular-nums text-white
                           shadow-[0_2px_8px_rgba(0,181,51,0.3)]"
              >
                {chat.unread}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-20 min-w-0 flex-1">
          <div className="mb-0.5 flex items-baseline justify-between gap-2">
            <h3
              className={`truncate text-sm ${
                hasUnread ? "font-bold" : "font-semibold"
              }`}
            >
              {chat.name}
            </h3>
            <span className="shrink-0 text-[11px] tabular-nums text-[var(--settings-text-muted)]">
              {chat.time}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p
              className={`truncate text-xs ${
                hasUnread ? "font-medium" : "text-[var(--settings-text-muted)]"
              }`}
            >
              {chat.subtitle}
            </p>
            {lastFromMe && (
              <CheckCheck className="size-3.5 shrink-0 text-[#00b533]" />
            )}
          </div>
        </div>
      </motion.button>
    </motion.li>
  );
}

function MessageBubble({ msg, grouped }: { msg: Message; grouped: boolean }) {
  const isMe = msg.sender === "me";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      style={{ transformOrigin: isMe ? "bottom right" : "bottom left" }}
      className={`flex ${isMe ? "justify-end" : "justify-start"} ${grouped ? "-mt-1.5" : ""}`}
    >
      <div
        className={`max-w-[85%] rounded-[20px] px-4 py-2.5 sm:max-w-[70%]
                    ${
                      isMe
                        ? "rounded-br-[6px] bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.25)]"
                        : "rounded-bl-[6px] border border-[var(--settings-border)] bg-[var(--settings-bg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]"
                    }`}
      >
        <p className="break-words text-sm leading-relaxed [overflow-wrap:anywhere]">
          {msg.text}
        </p>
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

export default function ChatPage() {
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [chats, setChats] = useState<Chat[]>(CHATS);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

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
  const canSend = newMessage.trim().length > 0 || attachedFile !== null;

  const openChat = (id: number) => {
    setActiveChatId(id);
    setChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0, isRead: true } : c)),
    );
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setFileError(null);
    if (!file) {
      setAttachedFile(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setFileError("Fayl hajmi 5 MB dan oshmasligi kerak");
      setAttachedFile(null);
      e.target.value = "";
      return;
    }
    setAttachedFile(file);
  };

  const clearAttachment = () => {
    setAttachedFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!canSend || !activeChat) return;

    const newMsg: Message = {
      id: Date.now(),
      sender: "me",
      text: newMessage,
      attachment: attachedFile
        ? {
            name: attachedFile.name,
            size: attachedFile.size,
            type: attachedFile.type,
            url: URL.createObjectURL(attachedFile),
          }
        : undefined,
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
              subtitle: attachedFile ? `📎 ${attachedFile.name}` : newMessage,
              time: "Hozir",
            }
          : c,
      ),
    );
    setNewMessage("");
    clearAttachment();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex h-[calc(100vh-4rem)] w-full bg-[var(--settings-bg)] p-2
                      text-[var(--settings-text)] transition-colors duration-300
                      supports-[height:100dvh]:h-[calc(100dvh-4rem)] sm:p-4 md:p-6"
      >
        <div
          className="mx-auto flex w-full max-w-[1900px] overflow-hidden rounded-[28px]
                        border border-[var(--settings-border)]
                        ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                        bg-[var(--settings-card)]
                        shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_40px_-12px_rgba(0,0,0,0.28)]
                        before:pointer-events-none before:absolute before:inset-0
                        before:rounded-[inherit]
                        before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                        relative"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px z-30
                       bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          <aside
            className={`min-w-0 flex-col md:w-80 md:shrink-0
                        md:border-r md:border-[var(--settings-border)] lg:w-96 w-full
                        ${activeChatId ? "hidden md:flex" : "flex"}`}
          >
            <div className="px-3 pb-3 pt-4 sm:px-4 sm:pt-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                  Xabarlar
                </h1>
                {totalUnread > 0 && (
                  <span
                    className="rounded-full bg-[#00b533]/10 px-2.5 py-1
                                   text-[11px] font-semibold tabular-nums text-[#00b533]
                                   ring-1 ring-inset ring-[#00b533]/20
                                   shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                  >
                    <NumberFlow value={totalUnread} /> yangi
                  </span>
                )}
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--settings-text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Qidirish..."
                  aria-label="Suhbatlarni qidirish"
                  className="w-full rounded-[14px]
                             border border-[var(--settings-border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                             bg-[var(--settings-bg)] py-3 pl-10 pr-10 text-base
                             outline-none transition-all
                             focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15
                             sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Tozalash"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-[10px] p-1.5
                               text-[var(--settings-text-muted)] hover:bg-[var(--settings-bg)]"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
              {isLoading ? (
                <ChatListSkeleton />
              ) : filteredChats.length === 0 ? (
                <div className="px-4 py-12 text-center text-sm text-[var(--settings-text-muted)]">
                  Hech narsa topilmadi
                </div>
              ) : (
                <ul className="space-y-1">
                  {filteredChats.map((chat) => (
                    <ChatRow
                      key={chat.id}
                      chat={chat}
                      active={activeChatId === chat.id}
                      onClick={() => openChat(chat.id)}
                    />
                  ))}
                </ul>
              )}
            </div>
          </aside>

          <section
            className={`relative min-w-0 flex-1 flex-col overflow-hidden bg-[var(--settings-bg)]/40 ${
              !activeChatId ? "hidden md:flex" : "flex"
            }`}
          >
            <div
              className="pointer-events-none absolute -right-20 -top-20 size-64
                            rounded-full bg-[#00b533]/10 blur-[64px]"
            />

            {!activeChat ? (
              <div className="relative flex flex-1 flex-col items-center justify-center p-8 text-center text-[var(--settings-text-muted)]">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22 }}
                  className="mb-4"
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="flex size-20 items-center justify-center rounded-full
                               border border-[#00b533]/30 bg-[var(--settings-bg)]
                               ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                               shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_14px_rgba(0,0,0,0.18)]"
                  >
                    <MessageSquare className="size-9 text-[#00b533]" />
                  </motion.div>
                </motion.div>
                <h2 className="mb-1 text-lg font-bold tracking-[-0.01em] text-[var(--settings-text)]">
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
                  className="relative flex min-h-0 flex-1 flex-col"
                >
                  <header
                    className="flex items-center justify-between gap-3
                                     border-b border-[var(--settings-border)]
                                     px-3 py-3 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        transition={SPRING}
                        onClick={() => setActiveChatId(null)}
                        aria-label="Ro'yxatga qaytish"
                        className="rounded-[12px] p-2 hover:bg-[var(--settings-bg)] md:hidden"
                      >
                        <ArrowLeft className="size-5" />
                      </motion.button>
                      <Avatar
                        src={activeChat.avatar}
                        name={activeChat.name}
                        className="size-11 shrink-0 rounded-full"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold tracking-[-0.01em] sm:text-base">
                          {activeChat.name}
                        </h3>
                        <p className="flex items-center gap-1.5 text-xs text-[#00b533]">
                          <span
                            className="size-1.5 animate-pulse rounded-full bg-[#00b533]
                                           shadow-[0_0_6px_#00b533] motion-reduce:animate-none"
                          />
                          Online
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Ko'proq"
                      className="rounded-[12px] p-2 text-[var(--settings-text-muted)]
                                 hover:bg-[var(--settings-bg)]"
                    >
                      <MoreVertical className="size-5" />
                    </button>
                  </header>

                  <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
                    {activeChat.messages.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-center text-sm text-[var(--settings-text-muted)]">
                        Hozircha xabar yo'q. Birinchi bo'lib yozing.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <AnimatePresence initial={false}>
                          {activeChat.messages.map((msg, i) => (
                            <MessageBubble
                              key={msg.id}
                              msg={msg}
                              grouped={
                                activeChat.messages[i - 1]?.sender ===
                                msg.sender
                              }
                            />
                          ))}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>

                  <div
                    className="border-t border-[var(--settings-border)] px-3 pt-3
                                  pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5"
                  >
                    {attachedFile && (
                      <div
                        className="mb-2 flex items-center gap-2 rounded-[12px]
                                      border border-[var(--settings-border)]
                                      bg-[var(--settings-bg)] px-3 py-2 text-xs"
                      >
                        <Paperclip className="size-3.5 shrink-0 text-[#00b533]" />
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {attachedFile.name}
                        </span>
                        <span className="shrink-0 tabular-nums text-[var(--settings-text-muted)]">
                          {(attachedFile.size / 1024).toFixed(0)} KB
                        </span>
                        <button
                          type="button"
                          onClick={clearAttachment}
                          aria-label="Faylni olib tashlash"
                          className="rounded-[8px] p-1 text-[var(--settings-text-muted)]
                                     hover:bg-[var(--settings-card)] hover:text-red-500"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    )}

                    {fileError && (
                      <p className="mb-2 text-xs font-medium text-red-500">
                        {fileError}
                      </p>
                    )}

                    <form
                      onSubmit={handleSendMessage}
                      className="group relative flex items-center gap-2 overflow-hidden
                                 rounded-[18px]
                                 border border-[var(--settings-border)]
                                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                                 bg-[var(--settings-bg)] p-1.5 transition-all
                                 focus-within:border-[#00b533]
                                 focus-within:ring-2 focus-within:ring-[#00b533]/20"
                    >
                      <Shine />

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,application/pdf,.doc,.docx,.txt,.zip"
                        onChange={handleFileChange}
                        className="sr-only"
                        aria-label="Fayl biriktirish"
                      />

                      <motion.button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        whileTap={{ scale: 0.88 }}
                        transition={SPRING}
                        aria-label="Fayl yoki rasm biriktirish"
                        className="relative z-20 inline-flex size-10 shrink-0 items-center justify-center
                                   rounded-[12px] text-[var(--settings-text-muted)]
                                   transition-colors hover:bg-[var(--settings-bg)] hover:text-[#00b533]
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
                      >
                        <Paperclip className="size-4" />
                      </motion.button>

                      <input
                        ref={inputRef}
                        type="text"
                        autoComplete="off"
                        placeholder="Xabar yozing..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        aria-label="Xabar matni"
                        className="relative z-20 min-w-0 flex-1 bg-transparent px-3 py-2
                                   text-base outline-none placeholder:text-[var(--settings-text-muted)]
                                   sm:text-sm"
                      />

                      <motion.button
                        type="submit"
                        disabled={!canSend}
                        animate={{ scale: canSend ? 1 : 0.9 }}
                        whileTap={canSend ? { scale: 0.88 } : undefined}
                        transition={SPRING}
                        aria-label="Yuborish"
                        className="relative z-20 inline-flex size-10 shrink-0 items-center justify-center
                                   rounded-[12px] bg-[#00b533] text-white
                                   shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.28)]
                                   transition-colors hover:bg-[#00992b]
                                   disabled:cursor-not-allowed disabled:opacity-50"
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
