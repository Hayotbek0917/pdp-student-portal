// src/pages/parent/ContactTeacherPage.tsx
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { Send } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 300, damping: 28 } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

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
    author: "Sardorbek Alimov (Ustoz)",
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
    author: "Sardorbek Alimov (Ustoz)",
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

const bubbleVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: SPRING },
};

export default function ContactTeacherPage() {
  const reduce = useReducedMotion() ?? false;
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages.length, reduce]);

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
        author: "Dilshod Karimov",
        time,
        text,
      },
    ]);
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
          {/* Page header */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <h1 className="font-heading text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
              Ustoz bilan aloqa
            </h1>
            <p className={`mt-1 text-[13px] ${MUTED}`}>
              Guruh mentori bilan to&apos;g&apos;ridan-to&apos;g&apos;ri
              yozishma
            </p>
          </motion.header>

          {/* Chat card */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.08 }}
            className={`${CARD} flex flex-col overflow-hidden rounded-[22px]`}
          >
            {/* Chat header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--pdp-card-border)] px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-full border text-[12px] font-bold ${ACCENT}`}
                >
                  SA
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-bold text-[var(--foreground)]">
                    Sardorbek Alimov
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--pdp-lib-accent-fg)]">
                    <span className="size-1.5 rounded-full bg-current" />
                    Guruh mentori • Onlayn
                  </p>
                </div>
              </div>

              <a
                href="tel:+998909876543"
                className={`${FOCUS} hidden shrink-0 text-[12px] font-medium tabular-nums ${MUTED} transition-colors hover:text-[var(--foreground)] sm:inline`}
              >
                +998 90 987 65 43
              </a>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex min-h-[420px] flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-5"
            >
              {messages.map((msg) => {
                const isMe = msg.sender === "me";
                return (
                  <motion.div
                    key={msg.id}
                    variants={bubbleVariants}
                    initial={reduce ? false : "hidden"}
                    animate="show"
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    <span className={`mb-1 text-[11px] font-medium ${MUTED}`}>
                      {msg.author} • {msg.time}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-[14px] border px-3.5 py-2.5 text-[13px] leading-relaxed sm:max-w-[70%] ${
                        isMe
                          ? `${ACCENT}`
                          : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--foreground)]"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Composer */}
            <div className="border-t border-[var(--pdp-card-border)] px-3 py-3 sm:px-4">
              <div className="flex items-center gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Ustozga xabar yozing..."
                  className={`${FOCUS} h-11 flex-1 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 text-[13px] text-[var(--foreground)] placeholder:text-[var(--pdp-stat-fg-muted)]/70 transition-colors focus:border-[var(--pdp-lib-accent-fg)]/60`}
                />
                <motion.button
                  type="button"
                  onClick={send}
                  disabled={!draft.trim()}
                  whileHover={reduce || !draft.trim() ? undefined : { y: -2 }}
                  whileTap={
                    reduce || !draft.trim() ? undefined : { scale: 0.97 }
                  }
                  transition={GLIDE}
                  className={`${FOCUS} inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[12px] border px-4 text-[13px] font-semibold ${ACCENT} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  Yuborish
                  <Send className="size-3.5" aria-hidden="true" />
                </motion.button>
              </div>
            </div>
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
}
