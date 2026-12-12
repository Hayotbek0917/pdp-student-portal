import {
  useState,
  useId,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { motion, MotionConfig, type Variants } from "framer-motion";
import NumberFlow from "@number-flow/react";
import {
  Users,
  Send,
  CheckCircle2,
  Lock,
  Wallet,
  ArrowRight,
  UserPlus,
} from "lucide-react";
import { Button } from "../../shared/ui/Button/Button";

// ─── Namuna ma'lumotlar ───
const REWARD_TIERS = [
  { id: 1, count: 1, reward: "100 000", isCompleted: true },
  { id: 2, count: 2, reward: "200 000", isCompleted: true },
  { id: 3, count: 3, reward: "300 000", isCompleted: true }, // Joriy holat
  { id: 4, count: 4, reward: "400 000", isCompleted: false },
  { id: 5, count: 5, reward: "500 000", isCompleted: false },
];

const INVITED_FRIENDS = [
  {
    id: 1,
    name: "Abbos Rahimov",
    role: "Python Backend",
    status: "Qo'shildi",
    reward: "+ 100 000 so'm",
    date: "12-dek, 2026",
    statusColor: "bg-[#00b533]/10 text-[#00b533]",
  },
  {
    id: 2,
    name: "Jasur Aliyev",
    role: "Frontend",
    status: "Qo'shildi",
    reward: "+ 100 000 so'm",
    date: "28-noy, 2026",
    statusColor: "bg-[#00b533]/10 text-[#00b533]",
  },
  {
    id: 3,
    name: "Madina Ergasheva",
    role: "UI/UX Design",
    status: "Admin bilan bog'lanmoqda",
    reward: "Kutilmoqda",
    date: "Bugun",
    statusColor: "bg-yellow-500/10 text-yellow-500",
  },
];

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

// Muvaffaqiyatli yuborilgach konfetti (reduced motion yoqilgan bo'lsa chiqmaydi)
const celebrate = async () => {
  const { default: confetti } = await import("canvas-confetti");
  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.7 },
    colors: ["#00b533", "#00992b", "#ffffff"],
    disableForReducedMotion: true,
  });
};

function Field({
  label,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <div className={`group min-w-0 ${className}`}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-[var(--settings-text-muted)] transition-colors group-focus-within:text-[#00b533]"
      >
        {label}
      </label>
      <input
        id={id}
        {...props}
        className="w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-bg)] px-4 py-3 text-base outline-none transition-all focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15 sm:text-sm"
      />
    </div>
  );
}

// ─── Mukofot bosqichlari ───
function RewardProgress() {
  const completed = REWARD_TIERS.filter((t) => t.isCompleted).length;
  const fill = Math.max(completed - 1, 0) / (REWARD_TIERS.length - 1);

  return (
    <div className="relative mx-4 mb-14 mt-2 sm:mx-6 sm:mb-11">
      <div className="absolute inset-x-0 top-4 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-[var(--settings-bg)]">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: fill }}
          transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
          className="h-full origin-left rounded-full bg-[#00b533]"
        />
      </div>

      <div className="relative flex justify-between">
        {REWARD_TIERS.map((tier, i) => {
          const isCurrent = i === completed - 1;
          return (
            <motion.div
              key={tier.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 20,
                delay: 0.15 + i * 0.12,
              }}
              className="relative size-8"
            >
              {isCurrent && (
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  className="absolute inset-0 rounded-full border-2 border-[#00b533]"
                />
              )}
              <div
                className={`relative flex size-8 items-center justify-center rounded-full border-2 ${
                  tier.isCompleted
                    ? "border-[#00b533] bg-[#00b533] text-white"
                    : "border-[var(--settings-border)] bg-[var(--settings-bg)] text-[var(--settings-text-muted)]"
                }`}
              >
                {tier.isCompleted ? (
                  <CheckCircle2 className="size-5" />
                ) : (
                  <Lock className="size-4" />
                )}
              </div>
              <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap text-center">
                <p className="text-xs font-bold">{tier.count} do'st</p>
                <p
                  className={`text-[10px] font-semibold leading-tight sm:text-[11px] ${
                    tier.isCompleted
                      ? "text-[#00b533]"
                      : "text-[var(--settings-text-muted)]"
                  }`}
                >
                  {tier.reward} <span className="block sm:inline">so'm</span>
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function InviteFriendPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [direction, setDirection] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // API ga yuborish logikasi shu yerda bo'ladi
    alert("Taklif muvaffaqiyatli yuborildi!");
    setFirstName("");
    setLastName("");
    setPhone("+998 ");
    setDirection("");
    celebrate();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto max-w-6xl space-y-6"
        >
          {/* Sarlavha */}
          <motion.div variants={rise}>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Do'stni taklif qilish
            </h1>
            <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
              Do'stlaringizni taklif qiling, birgalikda o'qing va pul
              mukofotlariga ega bo'ling!
            </p>
          </motion.div>

          {/* ─── YUQORI QISM: asosiy blok ─── */}
          <motion.section
            variants={rise}
            className="relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6 shadow-lg sm:p-8"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#00b533]/10 blur-3xl" />

            <div className="relative mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <h2 className="text-xl font-bold md:max-w-md">
                Do'stni taklif qiling va pul mukofotiga ega bo'ling!
              </h2>
              <motion.div
                whileHover={{ y: -3 }}
                className="flex shrink-0 items-center gap-4 rounded-2xl border border-[#00b533]/30 bg-[var(--settings-bg)] p-4"
              >
                <div className="rounded-xl bg-[#00b533]/10 p-3">
                  <Wallet className="size-7 text-[#00b533]" />
                </div>
                <div>
                  <p className="text-xs text-[var(--settings-text-muted)]">
                    Sizning mukofotingiz:
                  </p>
                  <p className="text-3xl font-extrabold tabular-nums text-[#00b533] sm:text-4xl">
                    <NumberFlow value={200000} locales="ru-RU" suffix=" so'm" />
                  </p>
                </div>
              </motion.div>
            </div>

            <RewardProgress />
          </motion.section>

          {/* ─── PASTKI QISM ─── */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            {/* Forma */}
            <motion.section
              variants={rise}
              className="rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6 shadow-sm sm:p-8"
            >
              <h3 className="mb-1 flex items-center gap-2 text-lg font-bold">
                <UserPlus className="size-5 shrink-0 text-[#00b533]" /> Yangi
                do'stni taklif qilish
              </h3>
              <p className="mb-6 text-xs text-[var(--settings-text-muted)]">
                Do'stingiz haqida ma'lumotlarni kiriting
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="Do'stingiz ismi"
                    required
                    autoComplete="off"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Abbos"
                  />
                  <Field
                    label="Familiyasi"
                    required
                    autoComplete="off"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Rahimov"
                  />
                </div>
                <Field
                  label="Telefon raqami"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="off"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    className="w-full gap-2 rounded-xl py-3.5 font-bold"
                  >
                    <Send className="size-4" /> Taklifni yuborish
                  </Button>
                </motion.div>
              </form>
            </motion.section>

            {/* Taklif qilinganlar (sokinroq) */}
            <motion.section
              variants={rise}
              className="flex flex-col rounded-3xl border border-[var(--settings-border)] p-6 sm:p-8"
            >
              <h3 className="mb-6 flex items-center gap-2 text-lg font-bold">
                <Users className="size-5 shrink-0 text-[#00b533]" /> Taklif
                qilgan do'stlarim
              </h3>

              <div className="mb-4 flex items-center justify-between rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-3">
                <span className="text-xs font-semibold text-[var(--settings-text-muted)]">
                  Jami takliflar:
                </span>
                <span className="text-sm font-bold text-[#00b533]">
                  <NumberFlow value={INVITED_FRIENDS.length} suffix=" ta" />
                </span>
              </div>

              <ul className="flex-1 divide-y divide-[var(--settings-border)]">
                {INVITED_FRIENDS.map((friend, i) => (
                  <motion.li
                    key={friend.id}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--settings-border)] bg-[var(--settings-card)] text-sm font-bold text-[var(--settings-text-muted)]">
                      {friend.name.charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-bold">
                        {friend.name}
                      </p>
                      <p className="text-xs text-[var(--settings-text-muted)]">
                        {friend.role}
                      </p>
                    </div>
                    <div className="max-w-[50%] shrink-0 text-right">
                      <span
                        className={`mb-1 inline-block rounded-md px-2.5 py-1 text-[11px] font-bold ${friend.statusColor}`}
                      >
                        {friend.status === "Qo'shildi"
                          ? `Qo'shildi • ${friend.reward}`
                          : friend.status}
                      </span>
                      <p className="text-[11px] text-[var(--settings-text-muted)]">
                        {friend.date}
                      </p>
                    </div>
                  </motion.li>
                ))}
              </ul>

              <motion.div whileTap={{ scale: 0.98 }} className="mt-6">
                <Button
                  variant="secondary"
                  className="w-full gap-2 rounded-xl py-3 font-bold"
                >
                  Barcha takliflarni ko'rish <ArrowRight className="size-4" />
                </Button>
              </motion.div>
            </motion.section>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
