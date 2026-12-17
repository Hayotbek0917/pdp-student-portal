import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, CheckCheck, Search, Send, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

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

const TeacherNotification = () => {
  const { t } = useTranslation("teacherMessages");
  const reduce = useReducedMotion() ?? false;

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
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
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

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.05,
        delayChildren: reduce ? 0 : 0.03,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 12, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto flex h-[calc(100dvh-64px-2rem)] w-full max-w-[1560px] px-4 pb-6 pt-4
                 sm:px-6 lg:px-8"
    >
      <motion.div
        variants={fadeUp}
        className="grid h-full w-full grid-cols-1 overflow-hidden rounded-2xl
                   border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]
                   lg:grid-cols-[340px_1fr]"
      >
        {/* LEFT: chat list */}
        <aside
          className={cn(
            "flex min-h-0 flex-col border-b border-[var(--border)] lg:border-b-0 lg:border-r",
            mobileOpenChat ? "hidden lg:flex" : "flex",
          )}
          aria-label={t("listLabel")}
        >
          <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-4">
            <h1 className="text-lg font-bold text-[var(--foreground)]">
              {t("title")}
            </h1>
            <span className="inline-flex items-center rounded-full border border-[#00b533]/30 bg-[#00b533]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#26ae4d]">
              {t("newBadge", { count: totalUnread })}
            </span>
          </div>

          <div className="px-4 pb-3">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search")}
                aria-label={t("searchAria")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/40
                           py-2 pl-9 pr-3 text-xs outline-none transition-colors
                           focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20
                           placeholder:text-[var(--muted-foreground)]"
              />
            </label>
          </div>

          <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2 pdp-scroll-thin">
            {filteredChats.length === 0 ? (
              <li className="px-3 py-6 text-center text-xs text-[var(--muted-foreground)]">
                {t("empty")}
              </li>
            ) : (
              filteredChats.map((chat) => {
                const active = chat.id === activeChatId;
                return (
                  <li key={chat.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChatId(chat.id);
                        setMobileOpenChat(true);
                      }}
                      className={cn(
                        "relative flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                        active
                          ? "bg-[#00b533]/8"
                          : "hover:bg-[var(--background)]/40",
                      )}
                      aria-current={active ? "true" : undefined}
                    >
                      {active && (
                        <motion.span
                          layoutId="chat-active-pill"
                          transition={SPRING}
                          className="absolute inset-0 rounded-xl ring-1 ring-inset ring-[#26ae4d]/50"
                        />
                      )}

                      <span
                        className={cn(
                          "relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold",
                          active
                            ? "bg-[#00b533]/15 text-[#26ae4d]"
                            : "bg-[var(--muted)] text-[var(--foreground)]",
                        )}
                      >
                        {chat.isGroup ? (
                          <Users className="h-4 w-4" />
                        ) : (
                          chat.initials
                        )}
                        {chat.unread ? (
                          <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#26ae4d] px-1 text-[9px] font-bold text-[#06130b]">
                            {chat.unread}
                          </span>
                        ) : null}
                      </span>

                      <span className="relative z-10 min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "truncate text-[13px] font-semibold",
                              active
                                ? "text-[#26ae4d]"
                                : "text-[var(--foreground)]",
                            )}
                          >
                            {t(`chats.${chat.id}.title`)}
                          </span>
                          <span className="shrink-0 text-[10px] font-medium text-[var(--muted-foreground)]">
                            {chat.time}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-[var(--muted-foreground)]">
                          {t(`chats.${chat.id}.preview`)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })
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
          <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
            <button
              type="button"
              onClick={() => setMobileOpenChat(false)}
              className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] lg:hidden"
              aria-label={t("back")}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#00b533]/15 text-xs font-bold text-[#26ae4d]">
              {activeChat.isGroup ? (
                <Users className="h-4 w-4" />
              ) : (
                activeChat.initials
              )}
              {activeChat.online && (
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--card)] bg-[#26ae4d]">
                  <motion.span
                    aria-hidden
                    animate={
                      reduce
                        ? undefined
                        : { scale: [1, 2, 1], opacity: [0.6, 0, 0.6] }
                    }
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 rounded-full bg-[#26ae4d]/60"
                  />
                </span>
              )}
            </span>

            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-[var(--foreground)]">
                {t(`chats.${activeChat.id}.title`)}
              </h2>
              {activeChat.online ? (
                <span className="mt-0.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#26ae4d]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#26ae4d]" />
                  {t("online")}
                </span>
              ) : (
                <span className="mt-0.5 block text-[10px] text-[var(--muted-foreground)]">
                  {activeChat.time}
                </span>
              )}
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 pdp-scroll-thin">
            <AnimatePresence initial={false}>
              {chatMessages.map((m) => (
                <motion.div
                  key={m.id}
                  layout
                  initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6 }}
                  transition={SOFT_SPRING}
                  className={cn(
                    "flex max-w-[85%] flex-col gap-1",
                    m.out ? "self-end items-end" : "self-start items-start",
                  )}
                >
                  <span className="text-[10px] text-[var(--muted-foreground)]">
                    {t(`authors.${m.authorKey}`)} • {m.time}
                  </span>
                  <div
                    className={cn(
                      "rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]",
                      m.out
                        ? "rounded-tr-sm bg-[#00b533]/18 text-[#c8f5d6] ring-1 ring-inset ring-[#00b533]/30"
                        : "rounded-tl-sm bg-[var(--background)]/60 text-[var(--foreground)] ring-1 ring-inset ring-[var(--border)]",
                    )}
                  >
                    {m.textRaw ?? t(`messages.${m.textKey}`)}
                  </div>
                  {m.out && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]">
                      <CheckCheck className="h-3 w-3 text-[#26ae4d]" />
                      {t("sent")}
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={listEndRef} />
          </div>

          <div className="flex items-end gap-2 border-t border-[var(--border)] px-3 py-3 sm:px-4">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder={t("placeholder")}
              aria-label={t("placeholderAria")}
              className="max-h-32 min-h-[40px] flex-1 resize-none rounded-xl border border-[var(--border)]
                         bg-[var(--background)]/40 px-3.5 py-2.5 text-xs outline-none
                         transition-colors focus:border-[#00b533] focus:ring-2
                         focus:ring-[#00b533]/20 placeholder:text-[var(--muted-foreground)] sm:text-sm"
            />
            <motion.button
              type="button"
              onClick={send}
              disabled={!draft.trim()}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={SPRING}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#26ae4d] px-3.5 py-2.5 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] disabled:pointer-events-none disabled:opacity-50 sm:text-sm"
            >
              {t("send")}
              <Send className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </section>
      </motion.div>
    </motion.div>
  );
};

export default TeacherNotification;
