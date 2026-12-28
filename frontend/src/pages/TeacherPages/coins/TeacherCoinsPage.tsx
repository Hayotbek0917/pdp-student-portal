import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  spring,
  useReducedMotion,
} from "framer-motion";
import {
  Check,
  ChevronDown,
  Coins,
  Gift,
  History,
  Loader2,
  MessageSquare,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
} from "lucide-react";

import {
  useGiftCoinsMutation,
  useTeacherCoinGiftsQuery,
  useTeacherGroupDetailQuery,
  useTeacherGroups,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";
import type { TeacherGroupDetailStudent } from "../../../features/teacher-dashboard/types/teacherDashboard-types";

const EASE = [0.22, 1, 0.36, 1] as const;
const SMOOTH = { duration: 0.7, ease: EASE } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;
const SPRING = { type: "spring", stiffness: 300, damping: 28 } as const;
const PRESET_AMOUNTS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";
const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FIELD =
  "h-11 w-full rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 text-sm font-medium text-[var(--foreground)] transition-colors placeholder:text-[var(--pdp-stat-fg-muted)]/70 focus:border-[var(--pdp-lib-accent-fg)]/60 focus:outline-none";

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("uz-UZ", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function TeacherCoinsPage() {
  const reduce = Boolean(useReducedMotion());

  const { data: groups = [], isLoading: groupsLoading } = useTeacherGroups();
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null,
  );
  const [coinsInput, setCoinsInput] = useState<string>("10");
  const [pointsInput, setPointsInput] = useState<string>("10");
  const [reason, setReason] = useState<string>("");

  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const [studentMenuOpen, setStudentMenuOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const groupMenuRef = useRef<HTMLDivElement | null>(null);
  const studentMenuRef = useRef<HTMLDivElement | null>(null);

  const effectiveGroupId = useMemo(() => {
    if (
      selectedGroupId !== null &&
      groups.some((g) => g.id === selectedGroupId)
    ) {
      return selectedGroupId;
    }
    return groups[0]?.id ?? null;
  }, [groups, selectedGroupId]);

  const { data: groupDetail, isLoading: studentsLoading } =
    useTeacherGroupDetailQuery(effectiveGroupId);
  const students = useMemo(
    () => groupDetail?.students ?? [],
    [groupDetail?.students],
  );

  const REASON_PRESETS = [
    "Darsda faol qatnashgani uchun",
    "Uy vazifasini a'lo bajargani uchun",
    "Imtihonda yuqori natija ko'rsatgan",
  ] as const;

  const effectiveStudent: TeacherGroupDetailStudent | null = useMemo(() => {
    if (selectedStudentId) {
      const found = students.find((s) => s.id === selectedStudentId);
      if (found) return found;
    }
    return students[0] ?? null;
  }, [students, selectedStudentId]);

  const { data: gifts = [], isLoading: giftsLoading } =
    useTeacherCoinGiftsQuery(effectiveGroupId);
  const giftMutation = useGiftCoinsMutation();

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        groupMenuRef.current &&
        !groupMenuRef.current.contains(e.target as Node)
      ) {
        setGroupMenuOpen(false);
      }
      if (
        studentMenuRef.current &&
        !studentMenuRef.current.contains(e.target as Node)
      ) {
        setStudentMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const selectedGroup = groups.find((g) => g.id === effectiveGroupId) ?? null;

  const parsedCoins = Math.max(0, Math.min(1000, Number(coinsInput) || 0));
  const parsedPoints = Math.max(0, Math.min(1000, Number(pointsInput) || 0));
  const canSubmit =
    Boolean(effectiveGroupId) &&
    Boolean(effectiveStudent) &&
    (parsedCoins > 0 || parsedPoints > 0) &&
    !giftMutation.isPending;

  const handlePresetClick = (amount: number) => {
    const val = String(amount);
    setCoinsInput(val);
    setPointsInput(val);
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !effectiveGroupId || !effectiveStudent) return;
    setFeedback(null);
    try {
      const res = await giftMutation.mutateAsync({
        group_id: effectiveGroupId,
        student_id: effectiveStudent.id,
        coins: parsedCoins,
        points: parsedPoints,
        reason: reason.trim(),
      });
      const parts: string[] = [];
      if (res.coins_awarded > 0) parts.push(`+${res.coins_awarded} tanga`);
      if (res.points_awarded > 0) parts.push(`+${res.points_awarded} ball`);
      setFeedback({
        type: "success",
        text: `${res.student_name} ga ${parts.join(" va ")} sovg'a qilindi!`,
      });
      setReason("");
    } catch {
      setFeedback({
        type: "error",
        text: "Sovg'a berishda xatolik yuz berdi. Qayta urinib ko'ring.",
      });
    }
  };

  return (
    <motion.main
      initial={reduce ? undefined : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6"
    >
      {/* Animated background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {[
          {
            pos: "-left-32 -top-40",
            color: "var(--pdp-card-glow-a)",
            x: 80,
            y: 50,
          },
          {
            pos: "-bottom-48 -right-32",
            color: "var(--pdp-card-glow-b)",
            x: -70,
            y: -45,
          },
        ].map((b) => (
          <motion.div
            key={b.pos}
            className={`absolute size-[540px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
            style={{
              background: `radial-gradient(closest-side, ${b.color}, transparent)`,
            }}
            animate={
              reduce
                ? undefined
                : { x: [0, b.x, 0], y: [0, b.y, 0], scale: [1, 1.15, 1] }
            }
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        {/* Header */}
        <motion.header
          initial={reduce ? undefined : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SMOOTH}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <motion.span
              initial={{ rotate: -180, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring" }}
              className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
            >
              <Coins className="size-5" aria-hidden="true" />
            </motion.span>
            <div>
              <h1 className="font-heading text-[26px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[32px]">
                Tangalar
              </h1>
              <p
                className={`mt-1 flex items-center gap-1.5 text-[13px] ${MUTED}`}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                O&apos;quvchilarga sovg&apos;a sifatida tanga va ball berish
              </p>
            </div>
          </div>

          {selectedGroup && (
            <motion.div
              initial={reduce ? undefined : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={GLIDE}
              className={`inline-flex w-fit items-center gap-2 rounded-[12px] border px-3.5 py-2 text-[12px] font-semibold ${ACCENT}`}
            >
              <Users className="size-3.5" aria-hidden="true" />
              <span className="text-[var(--foreground)]">
                {selectedGroup.name}
              </span>
              <span className={MUTED}>
                · {students.length} ta o&apos;quvchi
              </span>
            </motion.div>
          )}
        </motion.header>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Gift Form */}
          <motion.section
            initial={reduce ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SMOOTH, delay: 0.05 }}
            className={`${CARD} relative overflow-hidden rounded-[22px] p-5 sm:p-6 xl:col-span-7`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full opacity-45 blur-2xl"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
            />

            <div className="relative z-10 mb-5 flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-[12px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                <Gift className="size-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-[17px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                  Tanga va ball sovg&apos;a qilish
                </h2>
                <p className={`text-[12px] ${MUTED}`}>
                  Avval guruh va o&apos;quvchini tanlang
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
              {/* Group & Student selectors */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Group selector */}
                <div ref={groupMenuRef} className="relative">
                  <label
                    className={`mb-1.5 flex items-center gap-1.5 text-[12px] font-medium ${MUTED}`}
                  >
                    <Users
                      className="size-3.5 text-[var(--pdp-lib-accent-fg)]"
                      aria-hidden="true"
                    />
                    Guruh
                  </label>
                  <button
                    type="button"
                    disabled={groupsLoading || groups.length === 0}
                    onClick={() => {
                      setGroupMenuOpen((v) => !v);
                      setStudentMenuOpen(false);
                    }}
                    className={`${FOCUS} flex h-11 w-full items-center justify-between gap-2 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--pdp-card-hover-br)] disabled:opacity-60`}
                  >
                    <span className="truncate">
                      {groupsLoading
                        ? "Yuklanmoqda..."
                        : selectedGroup
                          ? `${selectedGroup.name} · ${selectedGroup.category}`
                          : "Guruh topilmadi"}
                    </span>
                    <motion.span
                      animate={{ rotate: groupMenuOpen ? 180 : 0 }}
                      transition={SPRING}
                    >
                      <ChevronDown
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    </motion.span>
                  </button>

                  <AnimatePresence>
                    {groupMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                          opacity: 0,
                          y: -8,
                          scale: 0.96,
                          transition: { duration: 0.14 },
                        }}
                        transition={SPRING}
                        className="absolute left-0 right-0 z-30 mt-2 max-h-60 origin-top overflow-y-auto rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]"
                      >
                        {groups.map((g) => {
                          const active = g.id === effectiveGroupId;
                          return (
                            <motion.button
                              key={g.id}
                              type="button"
                              whileHover={reduce ? undefined : { x: 3 }}
                              whileTap={reduce ? undefined : { scale: 0.97 }}
                              onClick={() => {
                                setSelectedGroupId(g.id);
                                setSelectedStudentId(null);
                                setGroupMenuOpen(false);
                                setFeedback(null);
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded-[9px] px-3 py-2.5 text-left text-sm transition-colors ${
                                active
                                  ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                                  : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="truncate font-medium">
                                  {g.name}
                                </div>
                                <div
                                  className={`truncate text-[11px] ${MUTED}`}
                                >
                                  {g.category} · {g.students_count} ta
                                </div>
                              </div>
                              {active && (
                                <Check
                                  className="size-4 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </motion.button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Student selector */}
                <div ref={studentMenuRef} className="relative">
                  <label
                    className={`mb-1.5 flex items-center gap-1.5 text-[12px] font-medium ${MUTED}`}
                  >
                    <UserCheck
                      className="size-3.5 text-[var(--pdp-lib-accent-fg)]"
                      aria-hidden="true"
                    />
                    O&apos;quvchi
                  </label>
                  <button
                    type="button"
                    disabled={studentsLoading || students.length === 0}
                    onClick={() => {
                      setStudentMenuOpen((v) => !v);
                      setGroupMenuOpen(false);
                    }}
                    className={`${FOCUS} flex h-11 w-full items-center justify-between gap-2 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--pdp-card-hover-br)] disabled:opacity-60`}
                  >
                    <span className="truncate">
                      {studentsLoading
                        ? "Yuklanmoqda..."
                        : effectiveStudent
                          ? effectiveStudent.full_name
                          : "O'quvchi topilmadi"}
                    </span>
                    <motion.span
                      animate={{ rotate: studentMenuOpen ? 180 : 0 }}
                      transition={SPRING}
                    >
                      <ChevronDown
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    </motion.span>
                  </button>

                  <AnimatePresence>
                    {studentMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                          opacity: 0,
                          y: -8,
                          scale: 0.96,
                          transition: { duration: 0.14 },
                        }}
                        transition={SPRING}
                        className="absolute left-0 right-0 z-30 mt-2 max-h-64 origin-top overflow-y-auto rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]"
                      >
                        {students.map((s) => {
                          const active = s.id === effectiveStudent?.id;
                          return (
                            <motion.button
                              key={s.id}
                              type="button"
                              whileHover={reduce ? undefined : { x: 3 }}
                              whileTap={reduce ? undefined : { scale: 0.97 }}
                              onClick={() => {
                                setSelectedStudentId(s.id);
                                setStudentMenuOpen(false);
                                setFeedback(null);
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left text-sm transition-colors ${
                                active
                                  ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                                  : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[11px] font-semibold text-[var(--foreground)]">
                                  {s.initials}
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate font-medium">
                                    {s.full_name}
                                  </div>
                                  <div className={`text-[11px] ${MUTED}`}>
                                    {s.coins} tanga · {s.points} ball
                                  </div>
                                </div>
                              </div>
                              {active && (
                                <Check
                                  className="size-4 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </motion.button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Coin & Point inputs */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="teacher-gift-coins"
                    className={`mb-1.5 flex items-center gap-1.5 text-[12px] font-medium ${MUTED}`}
                  >
                    <Coins
                      className="size-3.5 text-amber-400"
                      aria-hidden="true"
                    />
                    Tanga miqdori
                  </label>
                  <div className="relative">
                    <input
                      id="teacher-gift-coins"
                      type="number"
                      min={0}
                      max={1000}
                      value={coinsInput}
                      onChange={(e) => setCoinsInput(e.target.value)}
                      placeholder="Masalan: 30"
                      className={`${FIELD} h-12 pl-4 pr-16 text-base font-semibold focus:border-amber-400/70`}
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-amber-400">
                      tanga
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="teacher-gift-points"
                    className={`mb-1.5 flex items-center gap-1.5 text-[12px] font-medium ${MUTED}`}
                  >
                    <Trophy
                      className="size-3.5 text-[var(--pdp-lib-accent-fg)]"
                      aria-hidden="true"
                    />
                    Ball miqdori
                  </label>
                  <div className="relative">
                    <input
                      id="teacher-gift-points"
                      type="number"
                      min={0}
                      max={1000}
                      value={pointsInput}
                      onChange={(e) => setPointsInput(e.target.value)}
                      placeholder="Masalan: 30"
                      className={`${FIELD} h-12 pl-4 pr-14 text-base font-semibold focus:border-[var(--pdp-lib-accent-fg)]/70`}
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[var(--pdp-lib-accent-fg)]">
                      ball
                    </span>
                  </div>
                </div>
              </div>

              {/* Preset quick-add pills */}
              <div>
                <div
                  className={`mb-2 flex items-center gap-1.5 text-[12px] font-medium ${MUTED}`}
                >
                  <Sparkles
                    className="size-3.5 text-amber-400"
                    aria-hidden="true"
                  />
                  Tezkor tanlash (tanga / ball)
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {PRESET_AMOUNTS.map((amount) => {
                    const isActive =
                      parsedCoins === amount && parsedPoints === amount;
                    return (
                      <motion.button
                        key={amount}
                        type="button"
                        whileHover={reduce ? undefined : { y: -2 }}
                        whileTap={reduce ? undefined : { scale: 0.96 }}
                        transition={GLIDE}
                        onClick={() => handlePresetClick(amount)}
                        className={`${FOCUS} flex items-center justify-center gap-1 rounded-[12px] border px-2.5 py-2.5 text-xs font-semibold transition-colors ${
                          isActive
                            ? "border-amber-400/70 bg-amber-500/15 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.2)]"
                            : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--foreground)] hover:border-amber-400/40 hover:bg-amber-500/10 hover:text-amber-300"
                        }`}
                      >
                        +{amount} tanga/ball
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="teacher-gift-reason"
                    className={`flex items-center gap-2 text-[13px] font-semibold ${MUTED}`}
                  >
                    <span className="grid size-7 place-items-center rounded-[9px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)]">
                      <MessageSquare className="size-3.5" aria-hidden="true" />
                    </span>
                    Izoh (ixtiyoriy)
                  </label>
                  {reason && (
                    <motion.button
                      type="button"
                      initial={reduce ? undefined : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={reduce ? undefined : { y: -2 }}
                      whileTap={reduce ? undefined : { scale: 0.96 }}
                      transition={GLIDE}
                      onClick={() => setReason("")}
                      className={`${FOCUS} rounded-[9px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2.5 py-1 text-[11px] font-semibold ${MUTED} transition-colors hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--foreground)]`}
                    >
                      Tozalash
                    </motion.button>
                  )}
                </div>

                <input
                  id="teacher-gift-reason"
                  type="text"
                  maxLength={120}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Masalan: Darsda faol qatnashgani uchun"
                  className={`${FIELD} h-12 pl-4 text-[15px]`}
                />

                {/* Quick-pick reason presets */}
                <div className="mt-3">
                  <div
                    className={`mb-2 flex items-center gap-1.5 text-[11px] font-medium ${MUTED}`}
                  >
                    <Sparkles
                      className="size-3.5 text-amber-400"
                      aria-hidden="true"
                    />
                    Tezkor izohlar
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {REASON_PRESETS.map((preset) => {
                      const active = reason === preset;
                      return (
                        <motion.button
                          key={preset}
                          type="button"
                          whileHover={reduce ? undefined : { y: -2 }}
                          whileTap={reduce ? undefined : { scale: 0.96 }}
                          transition={GLIDE}
                          onClick={() => setReason(active ? "" : preset)}
                          className={`${FOCUS} flex h-full items-center justify-center gap-1.5 rounded-[11px] border px-2.5 py-2.5 text-center text-[12px] font-semibold leading-tight transition-colors ${
                            active
                              ? "border-[var(--pdp-lib-accent-fg)]/45 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[0_0_16px_-4px_var(--pdp-lib-accent-fg)]"
                              : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--foreground)] hover:border-[var(--pdp-card-hover-br)] hover:bg-[var(--pdp-nav-hover-bg)]"
                          }`}
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            {active ? (
                              <motion.span
                                key="check"
                                initial={
                                  reduce ? undefined : { scale: 0, rotate: -90 }
                                }
                                animate={{ scale: 1, rotate: 0 }}
                                exit={reduce ? undefined : { scale: 0 }}
                                transition={SPRING}
                                className="grid shrink-0 place-items-center"
                              >
                                <Check
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </motion.span>
                            ) : (
                              <motion.span
                                key="dot"
                                initial={reduce ? undefined : { scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={reduce ? undefined : { scale: 0 }}
                                transition={SPRING}
                                className="size-1.5 shrink-0 rounded-full bg-current opacity-40"
                              />
                            )}
                          </AnimatePresence>
                          <span className="line-clamp-2">{preset}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
              {effectiveStudent && (
                <motion.div
                  initial={reduce ? undefined : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SMOOTH}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-full border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] font-bold text-[var(--pdp-lib-accent-fg)]">
                      {effectiveStudent.initials}
                    </span>
                    <div>
                      <div className="font-semibold text-[var(--foreground)]">
                        {effectiveStudent.full_name}
                      </div>
                      <div className={MUTED}>
                        Hozirgi balans: {effectiveStudent.coins} tanga ·{" "}
                        {effectiveStudent.points} ball
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 font-semibold">
                    <span className="text-amber-400">
                      {effectiveStudent.coins + parsedCoins} tanga
                    </span>
                    <span className={MUTED}>·</span>
                    <span className="text-[var(--pdp-lib-accent-fg)]">
                      {effectiveStudent.points + parsedPoints} ball
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Feedback message */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className={`flex items-center gap-2 rounded-[12px] border px-4 py-2.5 text-sm font-medium ${
                      feedback.type === "success"
                        ? "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                        : "border-red-500/35 bg-red-500/12 text-red-400"
                    }`}
                  >
                    {feedback.type === "success" && (
                      <Check className="size-4" aria-hidden="true" />
                    )}
                    <span>{feedback.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit button */}
              <div className="flex justify-end pt-1">
                <motion.button
                  type="submit"
                  disabled={!canSubmit}
                  whileHover={reduce || !canSubmit ? undefined : { y: -2 }}
                  whileTap={reduce || !canSubmit ? undefined : { scale: 0.98 }}
                  transition={GLIDE}
                  className={`${FOCUS} inline-flex h-11 items-center justify-center gap-2 rounded-[12px] border px-6 text-sm font-semibold ${ACCENT} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {giftMutation.isPending ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Yuborilmoqda...
                    </>
                  ) : (
                    <>
                      <Gift className="size-4" aria-hidden="true" />
                      Sovg&apos;a berish
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.section>

          {/* Right: Recent Gifts History */}
          <motion.section
            initial={reduce ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SMOOTH, delay: 0.1 }}
            className={`${CARD} relative overflow-hidden rounded-[22px] p-5 sm:p-6 xl:col-span-5`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full opacity-45 blur-2xl"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(245,158,11,0.22), transparent)",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
            />

            <div className="relative z-10 mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-[12px] border border-amber-500/25 bg-amber-500/10 text-amber-400">
                  <History className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-heading text-[17px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                    So&apos;nggi sovg&apos;alar
                  </h2>
                  <p className={`text-[12px] ${MUTED}`}>
                    {selectedGroup
                      ? `${selectedGroup.name} guruhi bo'yicha`
                      : "Barcha guruhlar bo'yicha"}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2.5 py-1 text-[11px] font-medium ${MUTED}`}
              >
                {gifts.length} ta
              </span>
            </div>

            {giftsLoading ? (
              <div
                className={`flex h-44 items-center justify-center text-sm ${MUTED}`}
              >
                <Loader2
                  className="mr-2 size-4 animate-spin text-[var(--pdp-lib-accent-fg)]"
                  aria-hidden="true"
                />
                Yuklanmoqda...
              </div>
            ) : gifts.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-[16px] border border-dashed border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)]/50 px-4 text-center">
                <Coins
                  className={`size-8 ${MUTED} opacity-60`}
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-[var(--foreground)]">
                  Hali sovg&apos;alar berilmagan
                </p>
                <p className={`text-xs ${MUTED}`}>
                  O&apos;quvchini tanlab, birinchi tanga va ball sovg&apos;asini
                  yuboring
                </p>
              </div>
            ) : (
              <div className="relative z-10 max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
                {gifts.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={reduce ? undefined : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...SMOOTH, delay: i * 0.05 }}
                    className="flex items-start justify-between gap-3 rounded-[16px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-3.5 transition-colors hover:border-[var(--pdp-card-hover-br)]"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[11px] font-semibold text-[var(--foreground)]">
                        {item.student_initials}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--foreground)]">
                          {item.student_name}
                        </div>
                        <div className={`mt-0.5 line-clamp-2 text-xs ${MUTED}`}>
                          {item.reason}
                        </div>
                        <div className={`mt-1 text-[11px] ${MUTED} opacity-80`}>
                          {formatDateTime(item.created_at)}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="inline-flex items-center gap-1 rounded-[9px] border border-amber-500/25 bg-amber-500/12 px-2 py-1 text-xs font-semibold text-amber-400">
                        +{item.amount}
                        <Coins className="size-3" aria-hidden="true" />
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </motion.main>
  );
}
