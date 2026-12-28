import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import {
  Bug,
  CheckCircle2,
  FastForward,
  Pencil,
  Search,
  Trophy,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { isAxiosError } from "axios";
import {
  CHALLENGES,
  DEBUG_LEVELS,
  type Challenge,
  type Level,
} from "./Debug-data";
import {
  useClaimMiniGameRewardMutation,
  useCoinsOverviewQuery,
} from "../../shared/api/queries/student.queries";

const START = 60;
const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
};
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const indent = (s: string) => s.length - s.trimStart().length;
const norm = (s: string) =>
  indent(s) + "|" + s.trim().replace(/\s+/g, "").replace(/'/g, '"');
const KW = "def|for|in|if|else|elif|return|while|import|from";
const BI = "print|len|range|sum|int|input|abs";
const TOK = new RegExp(
  `(#.*$)|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|\\b(${KW})\\b|\\b(${BI})\\b|(\\b\\d+(?:\\.\\d+)?(?:e-?\\d+)?\\b)`,
  "g",
);
const COLORS = [
  "",
  "text-[#6a6ea6] italic",
  "text-[#7be495]",
  "text-[#ff6ba6]",
  "text-[#c4a1ff]",
  "text-[#ffc933]",
];

function hl(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOK)) {
    if (m.index! > last) out.push(line.slice(last, m.index));
    const g = m.findIndex((v, i) => i > 0 && v !== undefined);
    out.push(
      <span key={m.index} className={COLORS[g]}>
        {m[0]}
      </span>,
    );
    last = m.index! + m[0].length;
  }
  out.push(line.slice(last));
  return out;
}

type Phase = "idle" | "play" | "won" | "lost";
type Stage = "pick" | "fix" | "result";
type Verdict = { ok: boolean; title: string; why: string };

export default function DebugDetective() {
  const { data: coinsOverview } = useCoinsOverviewQuery();
  const claimRewardMutation = useClaimMiniGameRewardMutation();

  const bugGameId = useMemo(() => {
    const found = coinsOverview?.games.find(
      (g) =>
        g.title.toLowerCase().includes("bug") ||
        g.title.toLowerCase().includes("detective"),
    );
    return found?.id ?? 3;
  }, [coinsOverview]);

  const [level, setLevel] = useState<Level>("easy");
  const [phase, setPhase] = useState<Phase>("idle");
  const [stage, setStage] = useState<Stage>("pick");
  const [queue, setQueue] = useState<Challenge[]>([]);
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(0);
  const [wrongLines, setWrongLines] = useState<number[]>([]);
  const [answer, setAnswer] = useState("");
  const [left, setLeft] = useState(START);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [fixed, setFixed] = useState(0);
  const [best, setBest] = useState(
    () => Number(store.get("dd-best-easy")) || 0,
  );
  const [msg, setMsg] = useState<ReactNode>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [auto, setAuto] = useState(4);
  const [shake, setShake] = useState(0);
  const [rewardState, setRewardState] = useState<{
    earned: number;
    balance: number | null;
    message: string;
    isError?: boolean;
  } | null>(null);
  const rewardClaimedRef = useRef(false);
  const t0 = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const finishRef = useRef<(p: "won" | "lost") => void>(() => {});
  const nextRef = useRef<() => void>(() => {});
  const c = queue[qi];
  const target = queue.length;
  const dead = phase === "won" || phase === "lost";

  const handleSelectLevel = (nextLevel: Level) => {
    setLevel(nextLevel);
    setBest(Number(store.get(`dd-best-${nextLevel}`)) || 0);
  };

  const start = useCallback(() => {
    rewardClaimedRef.current = false;
    setRewardState(null);
    setQueue(shuffle(CHALLENGES[level]));
    setQi(0);
    setSel(0);
    setWrongLines([]);
    setAnswer("");
    setLeft(START);
    setScore(0);
    setCombo(0);
    setFixed(0);
    setVerdict(null);
    setMsg(null);
    setStage("pick");
    setPhase("play");
    t0.current = performance.now();
  }, [level]);

  const finish = useCallback(
    (p: "won" | "lost") => {
      setPhase(p);
      if (score > best) {
        setBest(score);
        store.set(`dd-best-${level}`, String(score));
      }
      if (p === "won") {
        confetti({
          particleCount: 130,
          spread: 80,
          origin: { y: 0.6 },
          disableForReducedMotion: true,
        });
      }
      if (!rewardClaimedRef.current) {
        rewardClaimedRef.current = true;
        claimRewardMutation
          .mutateAsync({
            gameId: bugGameId,
            payload: {
              won: p === "won",
              score,
              fixed_count: fixed,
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
                  : "Hech qanday tanga ayrilmadi."),
            });
          })
          .catch((err: unknown) => {
            const m = isAxiosError<{ error?: { message?: string } }>(err)
              ? err.response?.data?.error?.message
              : undefined;
            setRewardState({
              earned: 0,
              balance: coinsOverview?.coins ?? null,
              message:
                m ||
                (p === "won"
                  ? "Tangani saqlashda xatolik yuz berdi."
                  : "Hech qanday tanga ayrilmadi."),
              isError: p === "won",
            });
          });
      }
    },
    [score, best, level, fixed, bugGameId, claimRewardMutation, coinsOverview?.coins],
  );

  const next = useCallback(() => {
    if (qi + 1 >= target) {
      return finish(target > 0 && fixed >= target ? "won" : "lost");
    }
    setQi((i) => i + 1);
    setSel(0);
    setWrongLines([]);
    setAnswer("");
    setVerdict(null);
    setMsg(null);
    setStage("pick");
    t0.current = performance.now();
  }, [qi, target, fixed, finish]);

  useEffect(() => {
    finishRef.current = finish;
    nextRef.current = next;
  }, [finish, next]);

  /* countdown (paused while the explanation is shown) */
  useEffect(() => {
    if (phase !== "play" || stage === "result") return;
    const id = setInterval(() => {
      setLeft((l) => {
        const nextVal = Math.max(0, l - 0.1);
        if (nextVal <= 0) {
          setTimeout(() => finishRef.current("lost"), 0);
        }
        return nextVal;
      });
    }, 100);
    return () => clearInterval(id);
  }, [phase, stage]);

  /* auto-advance after the explanation */
  useEffect(() => {
    if (stage !== "result" || phase !== "play") return;
    const id = setInterval(() => {
      setAuto((a) => {
        if (a <= 1) {
          setTimeout(() => nextRef.current(), 0);
          return 0;
        }
        return a - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage, phase]);

  useEffect(() => {
    if (stage === "fix") inputRef.current?.focus();
  }, [stage]);

  const pick = (i: number) => {
    if (phase !== "play" || stage !== "pick") return;
    setSel(i);
    if (i === c.bug) {
      setStage("fix");
      setMsg(
        <>
          Topdingiz! Endi <b>{i + 1}-qatorni</b> to‘g‘ri yozing
        </>,
      );
    } else {
      setLeft((l) => l - 5);
      setCombo(0);
      setShake((s) => s + 1);
      setWrongLines((w) => (w.includes(i) ? w : [...w, i]));
      setMsg(<>{i + 1}-qatorda xato yo‘q: −5s</>);
    }
  };

  const submit = () => {
    if (stage !== "fix" || !answer.trim()) return;
    if (c.fix.some((f) => norm(f) === norm(answer))) {
      const secs = (performance.now() - t0.current) / 1000;
      const pts = 20 + combo * 5 + Math.max(0, 10 - Math.round(secs));
      const bonus = DEBUG_LEVELS[level].bonus;
      setScore((s) => s + pts);
      setCombo((k) => k + 1);
      setFixed((f) => f + 1);
      setLeft((l) => l + bonus);
      setVerdict({
        ok: true,
        title: `To‘g‘ri! +${bonus}s · +${pts} ball`,
        why: c.why,
      });
      setAuto(4);
      setStage("result");
    } else {
      setLeft((l) => l - 4);
      setCombo(0);
      setShake((s) => s + 1);
      setMsg(<>Hali emas: −4s. Chekinish va belgilarni tekshiring</>);
    }
  };

  const skip = () => {
    if (phase !== "play" || stage === "result") return;
    setLeft((l) => l - 8);
    setCombo(0);
    setVerdict({ ok: false, title: "O‘tkazildi −8s", why: c.why });
    setAuto(4);
    setStage("result");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== "ArrowUp" && e.key !== "ArrowDown")
        return;
      if (phase !== "play") {
        if (e.key === "Enter") start();
        return;
      }
      if (stage === "result") {
        if (e.key === "Enter") next();
        return;
      }
      if (stage !== "pick" || !c) return;
      e.preventDefault();
      if (e.key === "Enter") pick(sel);
      else
        setSel((s) =>
          Math.min(
            c.code.length - 1,
            Math.max(0, s + (e.key === "ArrowDown" ? 1 : -1)),
          ),
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const shown = useMemo(() => {
    if (!c) return [];
    return c.code.map((l, i) =>
      stage === "result" && i === c.bug ? c.fix[0] : l,
    );
  }, [c, stage]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-5 sm:px-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
          <span className="inline-flex size-10 items-center justify-center rounded-[14px] bg-[#00b533]/10 text-[#00b533] ring-1 ring-inset ring-white/10">
            <Bug className="size-5" />
          </span>
          Debug Detektiv
        </h1>
        <div className="grid w-full grid-cols-4 gap-2 sm:flex sm:w-auto">
          <Stat l="ball" hl>
            <NumberFlow value={score} />
          </Stat>
          <Stat l="soniya">
            <NumberFlow value={Math.ceil(left)} />
          </Stat>
          <Stat l="kombo">
            ×<NumberFlow value={combo} />
          </Stat>
          <Stat l="tuzatildi">
            <NumberFlow value={fixed} />/{target || CHALLENGES[level].length}
          </Stat>
        </div>
      </header>

      <div className="rounded-3xl border border-[#2d2368] bg-[#110c2e]/90 p-3 sm:p-5">
        <div
          className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-valuenow={Math.ceil(left)}
          aria-valuemax={START}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-100 ${left < 10 ? "bg-[#ff3d6a]" : "bg-gradient-to-r from-[#22c55e] to-[#22e3ff]"}`}
            style={{ width: `${Math.min(100, (left / START) * 100)}%` }}
          />
        </div>

        {phase === "play" && c ? (
          <>
            <motion.div
              key={shake}
              animate={shake ? { x: [0, -6, 6, -3, 3, 0] } : undefined}
              transition={{ duration: 0.3 }}
              className="overflow-hidden rounded-2xl border border-[#2d2368] bg-[#07041a]"
            >
              <div className="flex items-center gap-1.5 border-b border-[#2d2368] px-4 py-2.5">
                <i className="size-2.5 rounded-full bg-[#ff5f57]" />
                <i className="size-2.5 rounded-full bg-[#febc2e]" />
                <i className="size-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-2 font-mono text-xs text-[#7d78b5]">
                  bug_{qi + 1}.py
                </span>
                <span className="ml-auto rounded-md bg-[#22c55e]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4ade80]">
                  {DEBUG_LEVELS[level].label.toUpperCase()}
                </span>
              </div>
              <ol className="m-0 list-none overflow-x-auto p-0 py-2 font-mono text-[13px] leading-8 sm:text-[15px]">
                {shown.map((line, i) => {
                  const isBug = i === c.bug && stage !== "pick";
                  const fixedLine = stage === "result" && i === c.bug;
                  const cls =
                    fixedLine && verdict?.ok
                      ? "bg-[#22c55e]/15 border-[#22c55e]"
                      : isBug
                        ? "bg-[#ffc933]/10 border-[#ffc933]"
                        : wrongLines.includes(i)
                          ? "bg-[#ff3d6a]/10 border-transparent"
                          : stage === "pick" && sel === i
                            ? "bg-[#22e3ff]/10 border-[#22e3ff]"
                            : "border-transparent hover:bg-white/5";
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        disabled={stage !== "pick"}
                        onClick={() => pick(i)}
                        onMouseEnter={() => stage === "pick" && setSel(i)}
                        className={`flex w-full cursor-pointer items-center gap-4 whitespace-pre border-l-[3px] px-3 text-left disabled:cursor-default ${cls}`}
                      >
                        <span className="w-5 shrink-0 text-right text-xs text-[#6a6ea6]">
                          {i + 1}
                        </span>
                        <code>{hl(line)}</code>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </motion.div>

            {stage === "pick" && (
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[#cfcaff]">
                <Search size={16} className="text-[#22e3ff]" /> Xatoli qatorni
                bosing
                <kbd className="tr-kbd">↑</kbd>
                <kbd className="tr-kbd">↓</kbd>
                <kbd className="tr-kbd">Enter</kbd>
                {msg && <span className="text-[#ff7a8c]">· {msg}</span>}
              </p>
            )}

            {stage === "fix" && (
              <div className="mt-3">
                <p className="mb-2 flex flex-wrap items-center gap-2 text-sm text-[#cfcaff]">
                  <Pencil size={16} className="text-[#ffc933]" /> {msg}
                  {indent(c.fix[0]) > 0 && (
                    <span className="rounded-md border border-[#2d2368] bg-[#1c1442] px-2 py-0.5 font-mono text-[11px]">
                      chekinish muhim
                    </span>
                  )}
                </p>
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        submit();
                      }
                    }}
                    aria-label="To‘g‘ri qator"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="min-w-0 flex-1 rounded-2xl border-2 border-[#ffc933]/60 bg-[#07041a] px-4 py-3 font-mono text-base text-white outline-none focus:border-[#ffc933] focus:ring-4 focus:ring-[#ffc933]/15"
                  />
                  <button
                    type="button"
                    onClick={submit}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#ffc933] px-5 font-extrabold text-[#2a1d00] transition hover:brightness-110 active:scale-95"
                  >
                    <CheckCircle2 size={18} /> Tekshirish
                  </button>
                </div>
              </div>
            )}

            <AnimatePresence>
              {stage === "result" && verdict && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-4 rounded-2xl border p-4 ${verdict.ok ? "border-[#22c55e]/50 bg-[#22c55e]/10" : "border-[#ff3d6a]/40 bg-[#ff3d6a]/10"}`}
                >
                  <h3 className="m-0 flex items-center gap-2 font-extrabold">
                    {verdict.ok ? (
                      <CheckCircle2 size={18} className="text-[#4ade80]" />
                    ) : (
                      <XCircle size={18} className="text-[#ff7a8c]" />
                    )}{" "}
                    {verdict.title}
                  </h3>
                  <p className="mb-4 mt-1 text-sm text-[#dcd7ff]">
                    {verdict.why}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-[#7d78b5]">
                      Avtomatik: {Math.max(0, auto)}s · Enter
                    </span>
                    <button
                      type="button"
                      onClick={next}
                      autoFocus
                      className="rounded-xl bg-[#6d5cff] px-5 py-2.5 text-sm font-extrabold text-white transition hover:brightness-110 active:scale-95"
                    >
                      Keyingisi →
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {stage !== "result" && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={skip}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2d2368] bg-white/5 px-5 py-2.5 text-sm font-bold transition hover:border-[#22e3ff]"
                >
                  <FastForward size={16} /> O‘tkazish (−8s)
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <div>
              {dead && (
                <h2 className="mb-2 text-2xl font-extrabold">
                  {phase === "won"
                    ? "🏆 Barcha xatolar topildi!"
                    : "⏱ Vaqt tugadi"}
                </h2>
              )}
              <p className="mb-4 max-w-[62ch] leading-relaxed text-[#cfcaff]">
                Har bir Python kodida bitta xato yashiringan. Xatoli qatorni
                toping (bosing yoki ↑/↓ + Enter), so‘ng uni to‘g‘ri yozing.
                To‘g‘ri tuzatish vaqt qo‘shadi, kombo ballni oshiradi!
              </p>
              <div
                role="radiogroup"
                aria-label="Qiyinlik"
                className="mb-5 grid grid-cols-3 gap-2"
              >
                {(Object.keys(DEBUG_LEVELS) as Level[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={level === k}
                    onClick={() => handleSelectLevel(k)}
                    className={`rounded-2xl border p-3 text-left transition ${level === k ? "border-[#ff3d9a] bg-[#ff3d9a]/15" : "border-[#2d2368] bg-white/5 hover:border-[#22e3ff]"}`}
                  >
                    <b className="block">{DEBUG_LEVELS[k].label}</b>
                    <span className="text-xs text-[#7d78b5]">
                      {DEBUG_LEVELS[k].tag}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={start}
                  autoFocus
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#ff3d9a] px-7 py-3 font-extrabold text-white transition hover:brightness-110 active:scale-95"
                >
                  {dead ? <RotateCcw size={18} /> : null}{" "}
                  {dead ? "Qayta o‘ynash" : "Boshlash"}
                </button>
                <span className="text-sm text-[#7d78b5]">
                  yoki <kbd className="tr-kbd">Enter</kbd> bosing
                </span>
                <span className="rounded-full bg-[#00b533]/10 px-2.5 py-1 text-xs font-bold text-[#4ade80] ring-1 ring-[#00b533]/30">
                  G‘alaba: +3 tanga · +3 ball · Yutqazsa: 0
                </span>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-[#ffc933]">
                  <Trophy size={15} /> Rekord: {best}
                </span>
              </div>
              {dead && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-[#cfcaff]">
                    Natija: <b>{score}</b> ball · {fixed} ta tuzatildi
                  </p>
                  <p
                    className={`inline-flex rounded-full px-3.5 py-1.5 text-xs font-extrabold ring-1 ${
                      rewardState && rewardState.earned > 0
                        ? "bg-[#00b533]/15 text-[#4ade80] ring-[#00b533]/40"
                        : "bg-white/10 text-[#cfcaff] ring-white/20"
                    }`}
                  >
                    {rewardState
                      ? rewardState.earned > 0
                        ? `🪙 +${rewardState.earned} tanga · +${rewardState.earned} ball qo‘shildi!${rewardState.balance !== null ? ` · Jami: ${rewardState.balance}` : ""}`
                        : `🪙 ${rewardState.message}`
                      : phase === "won"
                        ? "🪙 +3 tanga hisoblanmoqda..."
                        : "🪙 0 tanga — hech qanday tanga ayrilmadi"}
                  </p>
                </div>
              )}
            </div>
            <aside className="rounded-2xl border border-[#2d2368] bg-[#07041a]/70 p-4">
              <h3 className="m-0 mb-2 font-extrabold">Qanday o‘ynaladi?</h3>
              <ul className="m-0 grid list-disc gap-1.5 pl-5 text-sm leading-relaxed text-[#cfcaff]">
                <li>Kodda aynan bitta xato bor — sintaktik yoki mantiqiy</li>
                <li>Noto‘g‘ri qator: −5s (javob ochilmaydi)</li>
                <li>
                  Keyin shu qatorning to‘g‘ri variantini yozing. Chekinish muhim
                  bo‘lsa, probellar bilan yozing
                </li>
                <li>To‘g‘ri tuzatish: +vaqt va ball (20 + kombo×5 + tezlik)</li>
                <li>
                  Noto‘g‘ri tuzatish −4s, o‘tkazish −8s va kombo nolga tushadi
                </li>
                <li>Barcha topshiriqlar tuzatilsa — g‘alaba!</li>
              </ul>
              <p className="mb-0 mt-3 text-sm text-[#7d78b5]">
                <b className="text-[#22e3ff]">Maslahat:</b> izohlardagi (#)
                kutilgan natijaga qarang — mantiqiy xatolar ko‘pincha shu yerda
                ko‘rinadi.
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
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
  <div
    className={`min-w-[84px] rounded-2xl border px-3 py-2 text-center ${hl ? "border-[#ffc933]/50" : "border-[#2d2368]"} bg-white/5`}
  >
    <strong
      className={`block text-xl font-extrabold tabular-nums leading-tight ${hl ? "text-[#ffc933]" : ""}`}
    >
      {children}
    </strong>
    <span className="text-[11px] text-[#7d78b5]">{l}</span>
  </div>
);
