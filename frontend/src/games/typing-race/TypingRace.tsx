// TypingRace.tsx
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import { lazy, Suspense } from "react";

import confetti from "canvas-confetti";
import {
  Gamepad2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Star,
  Trophy,
} from "lucide-react";
import { isAxiosError } from "axios";
import {
  progressOf,
  rankScore,
  type RaceState,
  type RacerMeta,
} from "./raceHelpers";
import { randomText } from "./Typing-words";
import {
  useClaimMiniGameRewardMutation,
  useCoinsOverviewQuery,
  useTypingRaceOpponentsQuery,
} from "../../shared/api/queries/student.queries";

const Scene = lazy(() => import("./Scene"));

type Status = "idle" | "running" | "done";
type Level = "easy" | "normal" | "hard";

const LEVELS: Record<Level, { label: string; k: number }> = {
  easy: { label: "Oson", k: 0.75 },
  normal: { label: "O'rta", k: 1 },
  hard: { label: "Qiyin", k: 1.3 },
};

/** localStorage may be blocked (private mode, iframes): never throw. */
const store = {
  get(k: string) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
};

const BOTS = [
  { id: "turbo", name: "Turbo", color: "#a3e635", wpm: 52 },
  { id: "zara", name: "Zara", color: "#f472b6", wpm: 44 },
  { id: "ali", name: "Ali", color: "#38bdf8", wpm: 36 },
  { id: "bob", name: "Bob", color: "#fb923c", wpm: 30 },
];
const ME: RacerMeta = {
  id: "me",
  name: "Siz",
  color: "#ffc933",
  isPlayer: true,
};
const PLACE_COIN_REWARDS: Record<number, number> = { 1: 3, 2: 2, 3: 1 };

/* ---------- animation presets ---------- */
const spring = { type: "spring", stiffness: 260, damping: 22 } as const;
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { ...spring, staggerChildren: 0.07, delayChildren: 0.1 },
  },
};
const hero: Variants = {
  hidden: { opacity: 0, y: 48 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 140,
      damping: 16,
      mass: 0.9,
      staggerChildren: 0.08,
      delayChildren: 0.25,
    },
  },
};
const pop: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
};
const overlay: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const NF = {
  transformTiming: { duration: 250, easing: "ease-out" },
  spinTiming: { duration: 250, easing: "ease-out" },
  opacityTiming: { duration: 150, easing: "ease-out" },
} as const;

function CountUp({ value, suffix }: { value: number; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setV(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <NumberFlow
      value={v}
      suffix={suffix}
      transformTiming={{ duration: 900, easing: "ease-out" }}
      spinTiming={{ duration: 900, easing: "ease-out" }}
    />
  );
}

function getInitialLevel(): Level {
  const saved = store.get("tr-level") as Level | null;
  return saved && saved in LEVELS ? saved : "normal";
}

export default function TypingRace() {
  const { data: opponentsData } = useTypingRaceOpponentsQuery();
  const { data: coinsOverview } = useCoinsOverviewQuery();
  const claimRewardMutation = useClaimMiniGameRewardMutation();

  const opponents = useMemo(() => {
    if (opponentsData && opponentsData.length >= 4) return opponentsData;
    return BOTS;
  }, [opponentsData]);

  const racers: RacerMeta[] = useMemo(
    () => [opponents[0], opponents[1], ME, opponents[2], opponents[3]],
    [opponents],
  );

  const typingGameId = useMemo(() => {
    const found = coinsOverview?.games.find((g) =>
      g.title.toLowerCase().includes("typing"),
    );
    return found?.id ?? 1;
  }, [coinsOverview]);

  const [text, setText] = useState(() => randomText());
  const words = useMemo(() => text.split(" "), [text]);
  const [status, setStatus] = useState<Status>("idle");
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [keys, setKeys] = useState({ total: 0, wrong: 0 });
  const [nowMs, setNowMs] = useState(0);
  const [isFs, setIsFs] = useState(false);
  const [level, setLevel] = useState<Level>(getInitialLevel);
  const [best, setBest] = useState(
    () => Number(store.get(`tr-best-${getInitialLevel()}`)) || 0,
  );
  const [isRecord, setIsRecord] = useState(false);
  const [rewardState, setRewardState] = useState<{
    earned: number;
    balance: number | null;
    message: string;
    isError?: boolean;
  } | null>(null);
  const rewardClaimedRef = useRef(false);
  const [raceMeta, setRaceMeta] = useState<{
    start: number;
    end: number | null;
    speeds: Record<string, number>;
  }>({ start: 0, end: null, speeds: {} });
  const textRef = useRef(text);
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const race = useRef<RaceState>({
    start: 0,
    end: null,
    textLen: text.length,
    speeds: {},
    player: 0,
  });

  const { scrollYProgress } = useScroll();
  const scrollBar = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.3,
  });

  /* ---------- derived state ---------- */
  const committed = words.slice(0, idx).reduce((n, w) => n + w.length + 1, 0);
  const cur = words[idx] ?? "";
  let prefix = 0;
  while (prefix < input.length && input[prefix] === cur[prefix]) prefix++;
  const wrong = input.length > prefix;
  const playerProgress =
    status === "done" ? 1 : Math.min(1, (committed + prefix) / text.length);

  useEffect(() => {
    race.current.player = playerProgress;
  }, [playerProgress]);

  const elapsed = raceMeta.start
    ? ((raceMeta.end ?? nowMs) - raceMeta.start) / 1000
    : 0;
  const wpm =
    status === "idle"
      ? 0
      : Math.round(
          Math.min(committed, text.length) / 5 / Math.max(elapsed / 60, 1 / 60),
        );
  const accuracy = keys.total
    ? Math.round(((keys.total - keys.wrong) / keys.total) * 100)
    : 100;

  const raceSnapshot: RaceState = {
    start: raceMeta.start,
    end: raceMeta.end,
    textLen: text.length,
    speeds: raceMeta.speeds,
    player: playerProgress,
  };
  const ranked = racers
    .map((x) => ({
      ...x,
      p: progressOf(raceSnapshot, x, nowMs),
      score: rankScore(raceSnapshot, x, nowMs),
    }))
    .sort((a, b) => b.score - a.score);
  const place = ranked.findIndex((x) => x.isPlayer) + 1;

  /* ---------- effects ---------- */
  const restart = useCallback(() => {
    const t = randomText(textRef.current);
    textRef.current = t;
    race.current = {
      start: 0,
      end: null,
      textLen: t.length,
      speeds: {},
      player: 0,
    };
    rewardClaimedRef.current = false;
    setRewardState(null);
    setRaceMeta({ start: 0, end: null, speeds: {} });
    setNowMs(0);
    setText(t);
    setIsRecord(false);
    setStatus("idle");
    setIdx(0);
    setInput("");
    setKeys({ total: 0, wrong: 0 });
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault();
        restart();
      } else if (e.key === "Escape" || (e.key === "Enter" && status === "done"))
        restart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [restart, status]);

  useEffect(() => {
    if (status === "idle") inputRef.current?.focus();
  }, [status]);

  useEffect(() => {
    const onFs = () => setIsFs(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => setNowMs(performance.now()), 100);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status !== "done") return;
    if (place === 1) {
      confetti({
        particleCount: 140,
        spread: 80,
        startVelocity: 45,
        origin: { y: 0.65 },
        colors: [...opponents.map((b) => b.color), ME.color],
        disableForReducedMotion: true,
      });
    }
    if (rewardClaimedRef.current) return;
    rewardClaimedRef.current = true;
    const expected = PLACE_COIN_REWARDS[place] ?? 0;
    claimRewardMutation
      .mutateAsync({
        gameId: typingGameId,
        payload: {
          place,
          wpm,
          accuracy,
          level,
        },
      })
      .then((res) => {
        setRewardState({
          earned: res.earned_coins,
          balance: res.new_coin_balance,
          message:
            res.message ||
            (res.earned_coins > 0
              ? `+${res.earned_coins} tanga qo'shildi!`
              : "Tanga ayrilmadi."),
        });
      })
      .catch((err: unknown) => {
        const msg = isAxiosError<{ error?: { message?: string } }>(err)
          ? err.response?.data?.error?.message
          : undefined;
        setRewardState({
          earned: 0,
          balance: coinsOverview?.coins ?? null,
          message:
            msg ||
            (expected > 0
              ? "Tangani saqlashda xatolik yuz berdi."
              : "Tanga ayrilmadi."),
          isError: expected > 0,
        });
      });
  }, [
    status,
    place,
    opponents,
    typingGameId,
    wpm,
    accuracy,
    level,
    claimRewardMutation,
    coinsOverview?.coins,
  ]);

  /* ---------- input ---------- */
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (status === "done") return;
    const v = e.target.value;

    let startTime = raceMeta.start;
    if (status === "idle") {
      const t = performance.now();
      startTime = t;
      const speeds = Object.fromEntries(
        opponents.map((b) => [
          b.id,
          b.wpm * LEVELS[level].k * (0.85 + Math.random() * 0.3),
        ]),
      );
      race.current.start = t;
      race.current.textLen = text.length;
      race.current.speeds = speeds;
      setRaceMeta({ start: t, end: null, speeds });
      setNowMs(t);
      setStatus("running");
    }

    if (v.length > input.length) {
      const c = v[v.length - 1];
      if (c !== " ") {
        const bad = c !== cur[v.length - 1];
        setKeys((k) => ({
          total: k.total + 1,
          wrong: k.wrong + (bad ? 1 : 0),
        }));
      }
    }

    if (idx === words.length - 1 && v === cur) {
      const endTime = performance.now();
      race.current.end = endTime;
      race.current.player = 1;
      setRaceMeta((prev) => ({ ...prev, end: endTime }));
      setNowMs(endTime);
      const finalElapsed = startTime ? (endTime - startTime) / 1000 : 0;
      const finalWpm = Math.round(
        text.length / 5 / Math.max(finalElapsed / 60, 1 / 60),
      );
      if (finalWpm > best) {
        store.set(`tr-best-${level}`, String(finalWpm));
        setBest(finalWpm);
        setIsRecord(true);
      }
      setIdx(idx + 1);
      setInput("");
      setStatus("done");
      inputRef.current?.blur();
      return;
    }

    if (v.endsWith(" ")) {
      if (v.trim() === cur) {
        setIdx(idx + 1);
        setInput("");
      }
      return;
    }
    setInput(v);
  };

  const toggleFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void stageRef.current?.requestFullscreen?.();
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="tr-scroll-bar"
        style={{ scaleX: scrollBar }}
        aria-hidden
      />

      <motion.div
        className="tr-app"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.header className="tr-header" variants={rise}>
          <div className="flex items-center gap-3">
            <span
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
            >
              <Gamepad2 className="size-5" />
            </span>
            <motion.h1
              className="text-2xl font-extrabold tracking-tight sm:text-3xl"
              variants={pop}
            >
              Typing Poyga
            </motion.h1>
          </div>

          <div className="tr-stats">
            <Stat l="WPM">
              <NumberFlow value={wpm} {...NF} />
            </Stat>
            <Stat l="Aniqlik">
              <NumberFlow value={accuracy} suffix="%" {...NF} />
            </Stat>
            <Stat l="O'rin" hl>
              <NumberFlow value={place} suffix="/5" {...NF} />
            </Stat>
            <Stat l="Soniya">{elapsed.toFixed(1)}</Stat>
          </div>
        </motion.header>
        <motion.div className="tr-stage" ref={stageRef} variants={hero}>
          <Suspense fallback={<div className="h-full w-full" />}>
            <Scene racers={racers} race={race} />
          </Suspense>

          <ul className="tr-board">
            {ranked.map((x, i) => (
              <motion.li
                key={x.id}
                layout="position"
                variants={pop}
                transition={spring}
                className={x.isPlayer ? "tr-me" : ""}
              >
                <b className="tr-rank-badge" style={{ background: x.color }}>
                  {i + 1}
                </b>
                <span className="tr-racer-name">
                  {x.isPlayer && (
                    <Star className="tr-star" size={12} aria-hidden />
                  )}
                  {x.name}
                </span>
                <em className="tr-percent">{Math.round(x.p * 100)}%</em>
                <i
                  className="tr-bar"
                  style={{ background: x.color, transform: `scaleX(${x.p})` }}
                />
              </motion.li>
            ))}
          </ul>

          <div className="tr-wpm-big">
            <NumberFlow value={wpm} {...NF} />
            <small className="tr-wpm-label">WPM</small>
          </div>

          <motion.button
            className="tr-fs-btn"
            onClick={toggleFs}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            aria-label={isFs ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFs ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </motion.button>

          <AnimatePresence>
            {status === "idle" && (
              <motion.div
                key="hint"
                className="tr-hint"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                Birinchi harfni bosing — poyga boshlanadi
              </motion.div>
            )}
            {status === "done" && (
              <motion.div
                key="result"
                className="tr-result"
                variants={overlay}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0 }}
              >
                <motion.h2 className="tr-result-title" variants={pop}>
                  {place === 1 ? "🏆 Siz birinchisiz!" : `${place}-o'rin`}
                </motion.h2>
                <motion.p className="tr-result-meta" variants={pop}>
                  <CountUp value={wpm} /> WPM ·{" "}
                  <CountUp value={accuracy} suffix="%" /> aniqlik
                </motion.p>
                {isRecord && (
                  <motion.p
                    variants={pop}
                    className="m-0 rounded-full bg-[#ffc933]/15 px-3 py-1 text-xs font-extrabold text-[#ffc933] ring-1 ring-[#ffc933]/40"
                  >
                    🔥 Yangi rekord!
                  </motion.p>
                )}
                <motion.p
                  variants={pop}
                  className={`m-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold ring-1 ${
                    (rewardState?.earned ?? PLACE_COIN_REWARDS[place] ?? 0) > 0
                      ? "bg-[#00b533]/15 text-[#4ade80] ring-[#00b533]/40"
                      : "bg-white/10 text-[#cfcaff] ring-white/20"
                  }`}
                >
                  {rewardState
                    ? rewardState.earned > 0
                      ? `🪙 +${rewardState.earned} tanga · +${rewardState.earned} ball qo'shildi!${rewardState.balance !== null ? ` · Jami: ${rewardState.balance}` : ""}`
                      : `🪙 ${rewardState.message}`
                    : (PLACE_COIN_REWARDS[place] ?? 0) > 0
                      ? `🪙 +${PLACE_COIN_REWARDS[place]} tanga hisoblanmoqda...`
                      : "🪙 0 tanga — tanga ayrilmadi"}
                </motion.p>
                <motion.ol variants={pop} className="tr-standings">
                  {ranked.map((x, i) => (
                    <li
                      key={x.id}
                      className={x.isPlayer ? "tr-standings-me" : ""}
                    >
                      <b
                        className="tr-rank-badge"
                        style={{ background: x.color }}
                      >
                        {i + 1}
                      </b>
                      <span className="tr-racer-name">{x.name}</span>
                      <em className="tr-percent">{Math.round(x.p * 100)}%</em>
                    </li>
                  ))}
                </motion.ol>
                <motion.button
                  className="tr-replay-btn"
                  variants={pop}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={restart}
                  autoFocus
                >
                  <RotateCcw size={16} aria-hidden />
                  Qayta o'ynash
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.section
          className="tr-typing"
          variants={rise}
          onClick={() => inputRef.current?.focus()}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div
              role="radiogroup"
              aria-label="Qiyinlik darajasi"
              className="flex gap-1 rounded-xl bg-white/5 p-1"
            >
              {(Object.keys(LEVELS) as Level[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={level === k}
                  disabled={status === "running"}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLevel(k);
                    setBest(Number(store.get(`tr-best-${k}`)) || 0);
                    store.set("tr-level", k);
                    inputRef.current?.focus();
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${
                    level === k
                      ? "bg-[#ff3d9a] text-white"
                      : "text-[#7d78b5] hover:text-white"
                  }`}
                >
                  {LEVELS[k].label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="rounded-full bg-[#00b533]/10 px-2.5 py-1 text-[#4ade80] ring-1 ring-[#00b533]/30">
                1: +3 tanga/+3 ball · 2: +2/+2 · 3: +1/+1 · Yutqazsa: 0
              </span>
              <span className="flex items-center gap-1.5 text-[#ffc933]">
                <Trophy size={14} aria-hidden /> Rekord: {best} WPM
              </span>
            </div>
          </div>
          <p className="tr-text">
            {words.map((w, i) => (
              <span key={i}>
                <span
                  className={
                    i < idx
                      ? "tr-word tr-word-done"
                      : i === idx
                        ? wrong
                          ? "tr-word tr-word-cur tr-word-bad"
                          : "tr-word tr-word-cur"
                        : "tr-word"
                  }
                >
                  {i === idx && (
                    <motion.span
                      layoutId="word-cursor"
                      className="tr-cursor-bg"
                      transition={spring}
                    />
                  )}
                  {i === idx
                    ? [...w].map((ch, k) => (
                        <span
                          key={k}
                          className={
                            k < prefix
                              ? "tr-char-ok"
                              : k < input.length
                                ? "tr-char-err"
                                : undefined
                          }
                        >
                          {ch}
                        </span>
                      ))
                    : w}
                </span>{" "}
              </span>
            ))}
          </p>

          <div className="tr-field">
            {idx > 0 && status === "running" && (
              <motion.i
                key={idx}
                className="tr-flash"
                initial={{ opacity: 0.9, scale: 0.985 }}
                animate={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            )}
            <motion.input
              ref={inputRef}
              className="tr-input"
              value={input}
              onChange={onChange}
              disabled={status === "done"}
              placeholder={
                status === "done" ? "Poyga tugadi" : "Shu yerga yozing..."
              }
              aria-label="Typing input"
              animate={wrong ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
              transition={{ duration: 0.3 }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
          <small className="tr-help">
            <kbd className="tr-kbd">Space</kbd> — keyingi so'z ·{" "}
            <kbd className="tr-kbd">Esc</kbd> /{" "}
            <kbd className="tr-kbd">Tab</kbd> — qayta boshlash
          </small>
        </motion.section>
      </motion.div>
    </MotionConfig>
  );
}

const Stat = ({
  l,
  hl,
  children,
}: {
  l: string;
  hl?: boolean;
  children: ReactNode;
}) => (
  <motion.div
    className={hl ? "tr-stat tr-stat-hl" : "tr-stat"}
    variants={pop}
    whileHover={{ y: -2 }}
    whileTap={{ scale: 0.97 }}
  >
    <strong className="tr-stat-value">{children}</strong>
    <span className="tr-stat-label">{l}</span>
  </motion.div>
);
