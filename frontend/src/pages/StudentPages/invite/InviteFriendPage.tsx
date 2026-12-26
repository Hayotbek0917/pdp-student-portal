// InviteFriendPage.tsx
import {
  useState,
  useId,
  useMemo,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { isAxiosError } from "axios";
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
  UserCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import {
  useCreateReferralMutation,
  useReferralsQuery,
} from "../../../shared/api/queries/student.queries";
import type { ReferralTierDto } from "../../../shared/api/student.api";

import {
  maskUzPhone,
  normalizeUzPhoneDigits,
  toE164UzPhone,
  uzPhoneDigitsSchema,
} from "../../../shared/utils/phoneValidator";
import {
  maskName,
  nameSchema,
  normalizeName,
} from "../../../shared/utils/nameValidator";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const DEFAULT_REWARD_TIERS: ReferralTierDto[] = [
  { id: 1, count: 1, reward_amount: 100000, reward: "100 000", is_completed: false },
  { id: 2, count: 2, reward_amount: 200000, reward: "200 000", is_completed: false },
  { id: 3, count: 3, reward_amount: 300000, reward: "300 000", is_completed: false },
  { id: 4, count: 4, reward_amount: 400000, reward: "400 000", is_completed: false },
  { id: 5, count: 5, reward_amount: 500000, reward: "500 000", is_completed: false },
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
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string | null;
}) {
  const id = useId();
  return (
    <div className={`group min-w-0 ${className}`}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-[var(--settings-text-muted)]
                   transition-colors group-focus-within:text-[#00b533]"
      >
        {label}
      </label>
      <input
        id={id}
        {...props}
        aria-invalid={error ? true : undefined}
        className={`w-full rounded-[14px] border border-[var(--settings-border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                   bg-[var(--settings-bg)] px-4 py-3 text-base
                   outline-none transition-all
                   focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15
                   sm:text-sm
                   ${error ? "border-red-500/50" : ""}`}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>
      )}
    </div>
  );
}

function RewardProgress({ tiers }: { tiers: ReferralTierDto[] }) {
  const completed = tiers.filter((t) => t.is_completed).length;
  const fill =
    tiers.length > 1
      ? Math.max(completed - 1, 0) / (tiers.length - 1)
      : 0;

  return (
    <div className="relative mx-4 mb-14 mt-2 sm:mx-6 sm:mb-11">
      <div
        className="absolute inset-x-0 top-4 h-2 -translate-y-1/2 overflow-hidden rounded-full
                      bg-[var(--settings-bg)]
                      shadow-[inset_0_1px_2px_rgba(0,0,0,0.25),inset_0_-1px_0_rgba(255,255,255,0.08)]"
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: fill }}
          transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
          className="h-full origin-left rounded-full bg-[#00b533]
                     shadow-[0_0_12px_#00b533,inset_0_1px_0_rgba(255,255,255,0.35)]"
        />
      </div>

      <div className="relative flex justify-between">
        {tiers.map((tier, i) => {
          const isCurrent = completed > 0 && i === completed - 1;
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
                className={`relative flex size-8 items-center justify-center rounded-full border-2
                            shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_rgba(0,0,0,0.12)]
                            ${
                              tier.is_completed
                                ? "border-[#00b533] bg-[#00b533] text-white"
                                : "border-[var(--settings-border)] bg-[var(--settings-bg)] text-[var(--settings-text-muted)]"
                            }`}
              >
                {tier.is_completed ? (
                  <CheckCircle2 className="size-5" />
                ) : (
                  <Lock className="size-4" />
                )}
              </div>
              <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap text-center">
                <p className="text-xs font-bold">{tier.count} do'st</p>
                <p
                  className={`text-[10px] font-semibold leading-tight sm:text-[11px] ${
                    tier.is_completed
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
  const { data: overview, isLoading } = useReferralsQuery();
  const createReferralMutation = useCreateReferralMutation();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [errors, setErrors] = useState<{
    firstName?: string;
    lastName?: string;
    phone?: string;
  }>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const phoneMasked = useMemo(() => maskUzPhone(phoneDigits), [phoneDigits]);

  const validate = () => {
    const next: typeof errors = {};
    if (!nameSchema.safeParse(firstName).success)
      next.firstName = "Ism noto'g'ri";
    if (!nameSchema.safeParse(lastName).success)
      next.lastName = "Familiya noto'g'ri";
    if (!uzPhoneDigitsSchema.safeParse(phoneDigits).success)
      next.phone = "Telefon raqami noto'g'ri";
    return next;
  };

  const tiers = overview?.tiers?.length ? overview.tiers : DEFAULT_REWARD_TIERS;
  const invitedFriends = overview?.invited_friends ?? [];
  const totalReward = overview?.total_reward_uzs ?? 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await createReferralMutation.mutateAsync({
        first_name: normalizeName(maskName(firstName)),
        last_name: normalizeName(maskName(lastName)),
        phone: toE164UzPhone(phoneDigits),
      });
      setFirstName("");
      setLastName("");
      setPhoneDigits("");
      setErrors({});
      setSuccessMsg("Taklif muvaffaqiyatli yuborildi!");
      void celebrate();
    } catch (err: unknown) {
      const msg = isAxiosError<{ error?: { message?: string }; detail?: string }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setErrorMsg(msg || "Taklif yuborishda xatolik yuz berdi.");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)]
                      transition-colors duration-300 sm:p-8"
      >
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto max-w-6xl space-y-6"
        >
          <motion.div
            variants={rise}
            className="mb-6 border-b border-white/20 pb-4"
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <UserCircle className="size-5" />
              </span>
              <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                Do'stni taklif qilish
              </h1>
            </div>
            <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
              Do'stlaringizni taklif qiling, birgalikda o'qing va pul
              mukofotlariga ega bo'ling!
            </p>
          </motion.div>
          <motion.section
            variants={rise}
            className="relative overflow-hidden rounded-[28px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-card)] p-6 sm:p-8
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                       before:pointer-events-none before:absolute before:inset-0
                       before:rounded-[inherit]
                       before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                       after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                       after:h-px after:bg-gradient-to-r after:from-transparent
                       after:via-white/25 after:to-transparent"
          >
            <div
              className="pointer-events-none absolute -right-20 -top-20 size-64
                            rounded-full bg-[#00b533]/10 blur-[64px]"
            />

            <div className="relative mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <h2 className="text-xl font-bold tracking-[-0.01em] md:max-w-md">
                Do'stni taklif qiling va pul mukofotiga ega bo'ling!
              </h2>
              <motion.div
                whileHover={{ y: -3 }}
                transition={SPRING}
                className="flex shrink-0 items-center gap-4 rounded-[20px]
                           border border-[#00b533]/30 bg-[var(--settings-bg)] p-4
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]"
              >
                <div
                  className="rounded-[14px] bg-[#00b533]/10 p-3
                                shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                >
                  <Wallet className="size-7 text-[#00b533]" />
                </div>
                <div>
                  <p className="text-xs text-[var(--settings-text-muted)]">
                    Sizning mukofotingiz:
                  </p>
                  <p
                    className="text-3xl font-bold tracking-[-0.03em] tabular-nums text-[#00b533] sm:text-4xl
                                [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_6px_18px_rgba(0,0,0,0.16)]"
                  >
                    <NumberFlow value={totalReward} locales="ru-RU" suffix=" so'm" />
                  </p>
                </div>
              </motion.div>
            </div>

            <RewardProgress tiers={tiers} />
          </motion.section>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <motion.section
              variants={rise}
              className="rounded-[28px]
                         border border-[var(--settings-border)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                         bg-[var(--settings-card)] p-6 sm:p-8
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                         before:pointer-events-none before:absolute before:inset-0
                         before:rounded-[inherit]
                         before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                         after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                         after:h-px after:bg-gradient-to-r after:from-transparent
                         after:via-white/25 after:to-transparent
                         relative overflow-hidden"
            >
              <h3 className="mb-1 flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
                <span
                  className="rounded-[12px] bg-[#00b533]/10 p-1.5
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                >
                  <UserPlus className="size-4 shrink-0 text-[#00b533]" />
                </span>
                Yangi do'stni taklif qilish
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
                    error={errors.firstName}
                    onChange={(e) => {
                      setFirstName(maskName(e.target.value));
                      setErrors((p) => ({ ...p, firstName: undefined }));
                    }}
                    placeholder="Abbos"
                  />
                  <Field
                    label="Familiyasi"
                    required
                    autoComplete="off"
                    value={lastName}
                    error={errors.lastName}
                    onChange={(e) => {
                      setLastName(maskName(e.target.value));
                      setErrors((p) => ({ ...p, lastName: undefined }));
                    }}
                    placeholder="Rahimov"
                  />
                </div>
                <Field
                  label="Telefon raqami"
                  type="tel"
                  inputMode="numeric"
                  required
                  autoComplete="off"
                  value={phoneMasked}
                  error={errors.phone}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    setPhoneDigits(normalizeUzPhoneDigits(e.target.value));
                    setErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  placeholder="+998 90 123 45 67"
                />
                {errorMsg && (
                  <p
                    role="alert"
                    className="flex items-center gap-2 rounded-[14px] border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500"
                  >
                    <AlertCircle className="size-4 shrink-0" />
                    {errorMsg}
                  </p>
                )}
                {successMsg && (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-[14px] border border-[#00b533]/30 bg-[#00b533]/10 px-3.5 py-2.5 text-xs font-medium text-[#00b533]"
                  >
                    <CheckCircle2 className="size-4 shrink-0" />
                    {successMsg}
                  </p>
                )}
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING}
                >
                  <Button
                    type="submit"
                    disabled={createReferralMutation.isPending}
                    className="w-full gap-2 rounded-[16px] py-3.5 font-bold
                               shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]"
                  >
                    {createReferralMutation.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                    Taklifni yuborish
                  </Button>
                </motion.div>
              </form>
            </motion.section>

            <motion.section
              variants={rise}
              className="flex flex-col rounded-[28px]
                         border border-[var(--settings-border)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                         bg-[var(--settings-card)] p-6 sm:p-8
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                         before:pointer-events-none before:absolute before:inset-0
                         before:rounded-[inherit]
                         before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                         after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                         after:h-px after:bg-gradient-to-r after:from-transparent
                         after:via-white/25 after:to-transparent
                         relative overflow-hidden"
            >
              <h3 className="mb-6 flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
                <span
                  className="rounded-[12px] bg-[#00b533]/10 p-1.5
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                >
                  <Users className="size-4 shrink-0 text-[#00b533]" />
                </span>
                Taklif qilgan do'stlarim
              </h3>

              <div
                className="mb-4 flex items-center justify-between rounded-[14px]
                              border border-[var(--settings-border)]
                              ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                              bg-[var(--settings-card)] p-3
                              shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]"
              >
                <span className="text-xs font-semibold text-[var(--settings-text-muted)]">
                  Jami takliflar:
                </span>
                <span className="text-sm font-bold text-[#00b533]">
                  <NumberFlow value={invitedFriends.length} suffix=" ta" />
                </span>
              </div>

              <ul className="flex-1 divide-y divide-[var(--settings-border)]">
                {isLoading ? (
                  <li className="py-6 text-center text-sm text-[var(--settings-text-muted)]">
                    Yuklanmoqda...
                  </li>
                ) : invitedFriends.length === 0 ? (
                  <li className="py-6 text-center text-sm text-[var(--settings-text-muted)]">
                    Hali taklif qilingan do'stlar yo'q.
                  </li>
                ) : (
                  invitedFriends.map((friend, i) => {
                    const statusBadge =
                      friend.status_color === "green"
                        ? "bg-[#00b533]/10 text-[#00b533]"
                        : "bg-yellow-500/10 text-yellow-500";
                    return (
                      <motion.li
                        key={friend.id}
                        initial={{ opacity: 0, x: -12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                      >
                        <span
                          className="flex size-10 shrink-0 items-center justify-center rounded-full
                                         border border-[var(--settings-border)]
                                         bg-[var(--settings-card)]
                                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                         shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                                         text-sm font-bold text-[var(--settings-text-muted)]"
                        >
                          {friend.name.charAt(0)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-bold tracking-[-0.01em]">
                            {friend.name}
                          </p>
                          <p className="text-xs text-[var(--settings-text-muted)]">
                            {friend.role}
                          </p>
                        </div>
                        <div className="max-w-[50%] shrink-0 text-right">
                          <span
                            className={`mb-1 inline-block rounded-full px-2.5 py-1
                                        text-[11px] font-semibold ${statusBadge}
                                        shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]`}
                          >
                            {friend.status_color === "green"
                              ? `${friend.status_display} • ${friend.reward}`
                              : friend.status_display}
                          </span>
                          <p className="text-[11px] text-[var(--settings-text-muted)]">
                            {friend.date}
                          </p>
                        </div>
                      </motion.li>
                    );
                  })
                )}
              </ul>

              <motion.div
                whileTap={{ scale: 0.98 }}
                transition={SPRING}
                className="mt-6"
              >
                <Button
                  variant="secondary"
                  className="w-full gap-2 rounded-[16px] py-3 font-bold
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]"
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
