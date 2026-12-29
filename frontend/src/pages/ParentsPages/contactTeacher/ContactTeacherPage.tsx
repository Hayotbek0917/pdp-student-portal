// src/pages/parent/ContactTeacherPage.tsx
import {
  useEffect,
  useMemo,
  useRef,
  useState,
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
  ArrowLeft,
  Check,
  ChevronDown,
  MessageSquare,
  Phone,
  Send,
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

/* ------------------------------------------------------------------ */
/*  TYPES + MOCK                                                       */
/* ------------------------------------------------------------------ */

interface Message {
  id: string;
  sender: "me" | "them";
  author: string;
  time: string;
  text: string;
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
/*  SUB-COMPONENTS                                                     */
/* ------------------------------------------------------------------ */

function TypingDots({ reduce }: { reduce: boolean }) {
  return (
    <div className="flex items-center gap-1.5 rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-[var(--pdp-stat-fg-muted)]"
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

function MessageBubble({
  msg,
  reduce,
  isLastMine,
}: {
  msg: Message;
  reduce: boolean;
  isLastMine: boolean;
}) {
  const { t } = useLazyTranslation("parentContactTeacher");
  const isMe = msg.sender === "me";
  const initials = msg.author
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <motion.div
      layout="position"
      variants={bubbleVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      exit="exit"
      className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
    >
      <div
        className={`mb-1 flex items-center gap-2 text-[11px] font-medium ${MUTED} ${
          isMe ? "flex-row-reverse" : ""
        }`}
      >
        <span
          aria-hidden
          className={`grid size-6 shrink-0 place-items-center rounded-full text-[9px] font-extrabold ring-2 ring-offset-2 ring-offset-[var(--pdp-card-bg)] ${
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
      </div>

      <div
        className={`relative max-w-[85%] rounded-2xl border px-3.5 py-2.5 text-[13px] leading-relaxed sm:max-w-[70%] ${
          isMe
            ? "rounded-br-md bg-[#00b533] text-white shadow-[0_8px_22px_-10px_rgba(0,181,51,0.75)]"
            : "rounded-bl-md border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--foreground)]"
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
      </div>

      {isMe && isLastMine && (
        <motion.span
          initial={reduce ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, ...SPRING }}
          className={`mt-1 inline-flex items-center gap-1 text-[10px] font-medium ${MUTED}`}
        >
          <Check className="size-3 text-[#00b533]" aria-hidden />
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

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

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
    if (!text) return;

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
      },
    ]);
    setDraft("");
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

  const lastMineId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].sender === "me") return messages[i].id;
    }
    return null;
  }, [messages]);

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
        {/* background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <motion.div
            className="absolute -top-40 -left-32 size-[480px] rounded-full opacity-30 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, rgba(0,181,51,0.55), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, 26, 0], y: [0, 18, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-48 -right-32 size-[520px] rounded-full opacity-25 blur-[120px]"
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

        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
          {/* Page header */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex items-center gap-3"
          >
            <button
              type="button"
              aria-label={t("page.back")}
              className={`${FOCUS} grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] transition-colors hover:border-[#00b533]/50`}
            >
              <ArrowLeft className="size-4" aria-hidden />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-[24px] font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
                {ready ? t("page.title") : "\u00A0"}
              </h1>
              <p className={`mt-1 text-[13px] ${MUTED}`}>
                {ready ? t("page.subtitle") : "\u00A0"}
              </p>
            </div>
          </motion.header>

          {/* Chat card */}
          <motion.section
            initial={
              reduce ? false : { opacity: 0, y: 16, filter: "blur(8px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ ...SPRING, delay: 0.08 }}
            className={`${CARD} flex flex-col overflow-hidden rounded-[22px] ring-1 ring-inset ring-white/10`}
          >
            {/* Chat header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--pdp-card-border)] px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`relative grid size-10 shrink-0 place-items-center rounded-full border text-[12px] font-bold ${ACCENT}`}
                >
                  {TEACHER.initials}
                  {TEACHER.online && !reduce && (
                    <motion.span
                      aria-hidden
                      className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[var(--pdp-card-bg)] bg-[#00b533]"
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
                  <p className="truncate text-[14px] font-bold text-[var(--foreground)]">
                    {TEACHER.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[#00b533]">
                    <span className="size-1.5 rounded-full bg-current" />
                    {t("teacher.role")} •{" "}
                    {TEACHER.online
                      ? t("teacher.online")
                      : t("teacher.offline")}
                  </p>
                </div>
              </div>

              <a
                href={TEACHER.phoneHref}
                className={`${FOCUS} hidden shrink-0 items-center gap-1.5 text-[12px] font-medium tabular-nums ${MUTED} transition-colors hover:text-[#00b533] sm:inline-flex`}
              >
                <Phone className="size-3.5" aria-hidden />
                {TEACHER.phone}
              </a>
            </div>

            {/* Messages */}
            <div className="relative flex min-h-[420px] flex-1 flex-col">
              <div
                ref={scrollRef}
                onScroll={onScroll}
                className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-5"
              >
                {messages.length === 0 ? (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={SPRING}
                    className={`m-auto flex flex-col items-center gap-3 py-14 text-center text-sm ${MUTED}`}
                  >
                    <span className="grid size-14 place-items-center rounded-full bg-[#00b533]/10 text-[#00b533]">
                      <MessageSquare className="size-7" aria-hidden />
                    </span>
                    <div>
                      <p className="font-semibold text-[var(--foreground)]">
                        {t("empty.title")}
                      </p>
                      <p className="mt-1 text-xs">{t("empty.hint")}</p>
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
                    className={`${FOCUS} absolute bottom-4 left-1/2 grid size-10 -translate-x-1/2 cursor-pointer place-items-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[#00b533] shadow-[0_10px_26px_-12px_rgba(0,181,51,0.7)]`}
                  >
                    <ChevronDown className="size-4" aria-hidden />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Composer */}
            <div className="border-t border-[var(--pdp-card-border)] px-3 py-3 sm:px-4">
              <div className="flex items-end gap-2">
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
                    className={`${FOCUS} block max-h-[140px] w-full resize-none rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 py-3 text-[13px] leading-relaxed text-[var(--foreground)] placeholder:text-[var(--pdp-stat-fg-muted)]/70 transition-colors focus:border-[#00b533]/60`}
                  />
                  {draft.length > 0 && (
                    <span
                      className={`pointer-events-none absolute bottom-1.5 right-3 text-[10px] tabular-nums ${MUTED}`}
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
                  disabled={!draft.trim()}
                  whileHover={reduce || !draft.trim() ? undefined : { y: -2 }}
                  whileTap={
                    reduce || !draft.trim() ? undefined : { scale: 0.97 }
                  }
                  transition={GLIDE}
                  className={`${FOCUS} relative inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[12px] bg-[#00b533] px-4 text-[13px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_22px_-8px_rgba(0,181,51,0.7)] disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {!reduce && draft.trim() && (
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
                  <Send className="relative size-3.5" aria-hidden />
                </motion.button>
              </div>

              <p className={`mt-2 text-[10px] ${MUTED}`}>
                {t("composer.enterHint")}
              </p>
            </div>
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
}
