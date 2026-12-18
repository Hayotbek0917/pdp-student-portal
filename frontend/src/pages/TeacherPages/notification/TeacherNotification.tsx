import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowLeft,
  CheckCheck,
  MessageCircle,
  Search,
  Send,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

/* ───────────────────────── presets ───────────────────────── */

const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.8,
} as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

/* ───────────────────────── helpers ───────────────────────── */

function useNow(intervalMs = 15000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function AnimatedNumber({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, (v) => `${Math.round(Number(v))}${suffix}`);
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return (
    <motion.span ref={ref} className="tabular-nums">
      {text}
    </motion.span>
  );
}

/* ───────────────────────── data ───────────────────────── */

interface Chat {
  id: string;
  initials: string;
  time: string;
  unread?: number;
  online?: boolean;
  isGroup?: boolean;
}

interface Message {
  id: string;
  chatId: string;
  authorKey: string;
  textKey?: string;
  textRaw?: string;
  time: string;
  out: boolean;
}

const CHATS: Chat[] = [
  {
    id: "p37",
    initials: "P3",
    time: "23:31",
    unread: 1,
    online: true,
    isGroup: true,
  },
  { id: "azizbek", initials: "AZ", time: "19 Aug", unread: 1, online: true },
  { id: "madina", initials: "MA", time: "16 Dek" },
  { id: "support", initials: "AC", time: "20 Aug" },
  { id: "admin", initials: "AD", time: "15 Okt" },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "m1",
    chatId: "p37",
    authorKey: "madina",
    textKey: "m1",
    time: "21:18",
    out: false,
  },
  {
    id: "m2",
    chatId: "p37",
    authorKey: "sardorbek",
    textKey: "m2",
    time: "21:34",
    out: true,
  },
  {
    id: "m3",
    chatId: "p37",
    authorKey: "azizbek",
    textKey: "m3",
    time: "23:31",
    out: false,
  },
];

/* ───────────────────────── page ───────────────────────── */

const TeacherNotification = () => {
  const { t } = useTranslation("teacherMessages");
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

  const [activeChatId, setActiveChatId] = useState<string>(CHATS[0].id);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [mobileOpenChat, setMobileOpenChat] = useState(false);

  const activeChat = useMemo(
    () => CHATS.find((c) => c.id === activeChatId) ?? CHATS[0],
    [activeChatId],
  );

  const chatMessages = useMemo(
    () => messages.filter((m) => m.chatId === activeChatId),
    [messages, activeChatId],
  );

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CHATS;
    return CHATS.filter((c) => {
      const title = t(`chats.${c.id}.title`).toLowerCase();
      const preview = t(`chats.${c.id}.preview`).toLowerCase();
      return title.includes(q) || preview.includes(q);
    });
  }, [query, t]);

  const totalUnread = useMemo(
    () => CHATS.reduce((s, c) => s + (c.unread ?? 0), 0),
    [],
  );
  const onlineCount = useMemo(() => CHATS.filter((c) => c.online).length, []);

  const listEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listEndRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "end",
    });
  }, [chatMessages.length, activeChatId, reduce]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const n = new Date();
    const time = `${String(n.getHours()).padStart(2, "0")}:${String(
      n.getMinutes(),
    ).padStart(2, "0")}`;
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        chatId: activeChatId,
        authorKey: "sardorbek",
        textRaw: text,
        time,
        out: true,
      },
    ]);
    setDraft("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  /* scroll progress for the message list */
  const messageListRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: messageListRef });
  const msgScrollScale = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
  });

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.06,
        delayChildren: reduce ? 0 : 0.04,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 18, filter: "blur(8px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: 0.6, ease: EASE },
    },
  };

  const titleWords = t("title").split(" ");

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-[1560px] flex-col gap-4 px-4 pb-6 pt-4 sm:gap-5 sm:px-6 lg:px-8"
      >
        {/* ═══════════ HERO ═══════════ */}
        <motion.header
          variants={fadeUp}
          className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 sm:p-6 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_60px_-30px_rgba(0,0,0,0.8)]"
        >
          {!reduce && (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <motion.div
                className="absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[#00b533]/20 blur-3xl"
                animate={{
                  x: [0, 40, -10, 0],
                  y: [0, 30, 20, 0],
                  scale: [1, 1.15, 0.95, 1],
                }}
                transition={{
                  duration: 16,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.div
                className="absolute -right-16 top-10 h-64 w-64 rounded-full bg-[#26ae4d]/15 blur-3xl"
                animate={{
                  x: [0, -30, 20, 0],
                  y: [0, 20, -10, 0],
                  scale: [1, 0.9, 1.1, 1],
                }}
                transition={{
                  duration: 18,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "40px 40px",
              maskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)",
            }}
            aria-hidden
          />

          <div className="relative flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 hover:scale-110 hover:rotate-3">
                  <MessageCircle className="h-5 w-5" aria-hidden />
                </span>
                <h1 className="text-xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-2xl lg:text-[32px]">
                  {titleWords.map((w, i) => (
                    <motion.span
                      key={i}
                      initial={
                        reduce
                          ? false
                          : { opacity: 0, y: 20, filter: "blur(6px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        delay: 0.1 + i * 0.08,
                        duration: 0.6,
                        ease: EASE,
                      }}
                      className="inline-block"
                    >
                      {w}
                      {i < titleWords.length - 1 && "\u00A0"}
                    </motion.span>
                  ))}
                </h1>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00b533]/30 bg-[#00b533]/10 px-3 py-1 text-[11px] font-semibold text-[#26ae4d]">
                <span className="relative flex h-1.5 w-1.5" aria-hidden>
                  {!reduce && (
                    <motion.span
                      className="absolute inline-flex h-full w-full rounded-full bg-[#00b533]"
                      animate={{ scale: [1, 2], opacity: [0.6, 0] }}
                      transition={{
                        duration: 1.6,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                  )}
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00b533]" />
                </span>
                {t("newBadge", { count: totalUnread })}
              </span>
            </div>

            {/* MINI STATS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatTile
                icon={<MessageCircle className="h-4 w-4" aria-hidden />}
                label={t("stats.chats", "Chatlar")}
                value={<AnimatedNumber value={CHATS.length} />}
              />
              <StatTile
                icon={<Sparkles className="h-4 w-4" aria-hidden />}
                label={t("stats.unread", "O'qilmagan")}
                value={<AnimatedNumber value={totalUnread} />}
              />
              <StatTile
                icon={<Wifi className="h-4 w-4" aria-hidden />}
                label={t("stats.online", "Onlayn")}
                value={<AnimatedNumber value={onlineCount} />}
              />
            </div>
          </div>
        </motion.header>

        {/* ═══════════ CHAT LAYOUT ═══════════ */}
        <motion.div
          variants={fadeUp}
          className="grid h-[calc(100dvh-64px-14rem)] min-h-[480px] w-full grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] lg:grid-cols-[340px_1fr]"
        >
          {/* LEFT: chat list */}
          <aside
            className={cn(
              "flex min-h-0 flex-col border-b border-[var(--border)] lg:border-b-0 lg:border-r",
              mobileOpenChat ? "hidden lg:flex" : "flex",
            )}
            aria-label={t("listLabel")}
          >
            <div className="px-4 pb-3 pt-4">
              <label className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted-foreground)]"
                  aria-hidden
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("search")}
                  aria-label={t("searchAria")}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/40 py-2 pl-9 pr-3 text-xs outline-none transition-colors focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20 placeholder:text-[var(--muted-foreground)]"
                />
              </label>
            </div>

            <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2 pdp-scroll-thin">
              {filteredChats.length === 0 ? (
                <li className="flex flex-col items-center gap-2 px-3 py-8 text-center">
                  <Search
                    className="h-5 w-5 text-[var(--muted-foreground)]"
                    aria-hidden
                  />
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {t("empty")}
                  </p>
                </li>
              ) : (
                filteredChats.map((chat, i) => (
                  <ChatListItem
                    key={chat.id}
                    chat={chat}
                    index={i}
                    active={chat.id === activeChatId}
                    reduce={reduce}
                    onSelect={() => {
                      setActiveChatId(chat.id);
                      setMobileOpenChat(true);
                    }}
                    t={t}
                  />
                ))
              )}
            </ul>
          </aside>

          {/* RIGHT: active chat */}
          <section
            className={cn(
              "flex min-h-0 flex-col",
              mobileOpenChat ? "flex" : "hidden lg:flex",
            )}
            aria-label={t("chatLabel")}
          >
            {/* chat header */}
            <div className="relative flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
              <button
                type="button"
                onClick={() => setMobileOpenChat(false)}
                className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 lg:hidden"
                aria-label={t("back")}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </button>

              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#00b533]/15 text-xs font-bold text-[#26ae4d]">
                {activeChat.isGroup ? (
                  <Users className="h-4 w-4" aria-hidden />
                ) : (
                  activeChat.initials
                )}
                {activeChat.online && (
                  <span
                    className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--card)] bg-[#26ae4d]"
                    aria-hidden
                  >
                    {!reduce && (
                      <motion.span
                        animate={{ scale: [1, 2, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="absolute inset-0 rounded-full bg-[#26ae4d]/60"
                      />
                    )}
                  </span>
                )}
              </span>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-bold text-[var(--foreground)]">
                  {t(`chats.${activeChat.id}.title`)}
                </h2>
                {activeChat.online ? (
                  <span className="mt-0.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#26ae4d]">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#26ae4d]"
                      aria-hidden
                    />
                    {t("online")}
                  </span>
                ) : (
                  <span className="mt-0.5 block text-[10px] text-[var(--muted-foreground)]">
                    {activeChat.time}
                  </span>
                )}
              </div>
            </div>

            {/* message list */}
            <div
              ref={messageListRef}
              className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 pdp-scroll-thin"
            >
              {/* scroll progress for the messages */}
              <motion.span
                style={{ scaleX: msgScrollScale, transformOrigin: "left" }}
                className="pointer-events-none fixed left-0 right-0 top-0 z-50 hidden h-0.5 bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
                aria-hidden
              />

              <AnimatePresence initial={false}>
                {chatMessages.map((m) => (
                  <MessageBubble key={m.id} message={m} reduce={reduce} t={t} />
                ))}
              </AnimatePresence>
              <div ref={listEndRef} />
            </div>

            {/* input bar */}
            <div className="flex items-end gap-2 border-t border-[var(--border)] px-3 py-3 sm:px-4">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                placeholder={t("placeholder")}
                aria-label={t("placeholderAria")}
                className="max-h-32 min-h-[40px] flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--background)]/40 px-3.5 py-2.5 text-xs outline-none transition-colors focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20 placeholder:text-[var(--muted-foreground)] sm:text-sm"
              />
              <SendButton
                onClick={send}
                disabled={!draft.trim()}
                reduce={reduce}
                label={t("send")}
              />
            </div>
          </section>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherNotification;

/* ───────────────────────── StatTile ───────────────────────── */

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)]/40 p-3 transition-colors hover:border-[#00b533]/35">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-[var(--muted-foreground)]">
          {label}
        </p>
        <p className="text-base font-bold text-[var(--foreground)] tabular-nums">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── ChatListItem ───────────────────────── */

import type { TFunction } from "i18next";

function ChatListItem({
  chat,
  index,
  active,
  reduce,
  onSelect,
  t,
}: {
  chat: Chat;
  index: number;
  active: boolean;
  reduce: boolean;
  onSelect: () => void;
  t: TFunction<"teacherMessages">;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxSpring = useSpring(rx, { stiffness: 200, damping: 20 });
  const rySpring = useSpring(ry, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(rxSpring, (v) => `${v}deg`);
  const rotateY = useTransform(rySpring, (v) => `${v}deg`);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 6);
    rx.set(-(py - 0.5) * 6);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };
  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.li
      ref={ref}
      layout
      initial={reduce ? false : { opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: reduce ? 0 : index * 0.04,
        duration: 0.5,
        ease: EASE,
      }}
    >
      <motion.button
        type="button"
        onClick={onSelect}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileTap={reduce ? undefined : { scale: 0.995 }}
        transition={SPRING}
        aria-current={active ? "true" : undefined}
        style={{
          transformPerspective: 1000,
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "group relative flex w-full items-start gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50",
          active ? "bg-[#00b533]/8" : "hover:bg-[var(--background)]/40",
        )}
      >
        {!reduce && (
          <motion.span
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: useTransform(
                [glowX, glowY],
                ([x, y]) =>
                  `radial-gradient(200px circle at ${x}% ${y}%, rgba(0,181,51,0.14), transparent 70%)`,
              ),
            }}
            aria-hidden
          />
        )}

        {active && (
          <motion.span
            layoutId="chat-active-pill"
            transition={SPRING}
            className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-[#26ae4d]/50"
            aria-hidden
          />
        )}

        <span
          className={cn(
            "relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
            active
              ? "bg-[#00b533]/15 text-[#26ae4d]"
              : "bg-[var(--muted)] text-[var(--foreground)]",
          )}
        >
          {chat.isGroup ? (
            <Users className="h-4 w-4" aria-hidden />
          ) : (
            chat.initials
          )}
          {chat.unread ? (
            <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#26ae4d] px-1 text-[9px] font-bold text-[#06130b]">
              {chat.unread}
            </span>
          ) : null}
          {chat.online && (
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--card)] bg-[#26ae4d]"
              aria-hidden
            />
          )}
        </span>

        <span className="relative z-10 min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "truncate text-[13px] font-semibold",
                active ? "text-[#26ae4d]" : "text-[var(--foreground)]",
              )}
            >
              {t(`chats.${chat.id}.title`)}
            </span>
            <span className="shrink-0 text-[10px] font-medium text-[var(--muted-foreground)] tabular-nums">
              {chat.time}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-[var(--muted-foreground)]">
            {t(`chats.${chat.id}.preview`)}
          </span>
        </span>
      </motion.button>
    </motion.li>
  );
}

/* ───────────────────────── MessageBubble ───────────────────────── */

function MessageBubble({
  message,
  reduce,
  t,
}: {
  message: Message;
  reduce: boolean;
  t: TFunction<"teacherMessages">;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const hovered = useMotionValue(0);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      layout
      initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, y: -6 }}
      transition={SOFT_SPRING}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={cn(
        "flex max-w-[85%] flex-col gap-1",
        message.out ? "self-end items-end" : "self-start items-start",
      )}
    >
      <span className="text-[10px] text-[var(--muted-foreground)]">
        {t(`authors.${message.authorKey}`)} • {message.time}
      </span>
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]",
          message.out
            ? "rounded-tr-sm bg-[#00b533]/18 text-[#c8f5d6] ring-1 ring-inset ring-[#00b533]/30"
            : "rounded-tl-sm bg-[var(--background)]/60 text-[var(--foreground)] ring-1 ring-inset ring-[var(--border)]",
        )}
      >
        {!reduce && message.out && isHovered && (
          <motion.span
            className="pointer-events-none absolute inset-y-0 w-12 -skew-x-12 bg-white/10"
            initial={{ x: -60 }}
            animate={{ x: "120%" }}
            transition={{ duration: 0.7, ease: EASE }}
            aria-hidden
          />
        )}
        {message.textRaw ?? t(`messages.${message.textKey}`)}
      </div>
      {message.out && (
        <span className="inline-flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]">
          <motion.span
            animate={
              reduce
                ? undefined
                : isHovered
                  ? { rotate: 12, scale: 1.1 }
                  : { rotate: 0, scale: 1 }
            }
            transition={SPRING}
            aria-hidden
          >
            <CheckCheck className="h-3 w-3 text-[#26ae4d]" />
          </motion.span>
          {t("sent")}
        </span>
      )}
    </motion.div>
  );
}

/* ───────────────────────── SendButton ───────────────────────── */

function SendButton({
  onClick,
  disabled,
  reduce,
  label,
}: {
  onClick: () => void;
  disabled?: boolean;
  reduce: boolean;
  label: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 200, damping: 18 });
  const ySpring = useSpring(y, { stiffness: 200, damping: 18 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || disabled || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mx = e.clientX - (r.left + r.width / 2);
    const my = e.clientY - (r.top + r.height / 2);
    x.set(mx * 0.18);
    y.set(my * 0.25);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: xSpring, y: ySpring }}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={SPRING}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#26ae4d] px-3.5 py-2.5 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 disabled:pointer-events-none disabled:opacity-50 sm:text-sm"
    >
      {label}
      <motion.span
        animate={reduce ? undefined : { x: [0, 2, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      >
        <Send className="h-3.5 w-3.5" />
      </motion.span>
    </motion.button>
  );
}
