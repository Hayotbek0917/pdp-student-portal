import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
const PRESET_AMOUNTS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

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
    <div className="mx-auto w-full max-w-[1400px] space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={reduce ? undefined : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.18)]">
            <Coins className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--pdp-text)]">
              Tangalar
            </h1>
            <p className="text-sm text-[var(--pdp-muted)]">
              O&apos;quvchilarga sovg&apos;a sifatida tanga va ball berish
            </p>
          </div>
        </div>

        {/* Selected group badge */}
        {selectedGroup && (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--pdp-border)] bg-[var(--pdp-surface)]/80 px-3.5 py-2 text-xs font-medium text-[var(--pdp-muted)] backdrop-blur-md">
            <Users className="h-3.5 w-3.5 text-[#00b533]" />
            <span>
              <strong className="text-[var(--pdp-text)]">
                {selectedGroup.name}
              </strong>{" "}
              · {students.length} ta o&apos;quvchi
            </span>
          </div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Gift Form */}
        <motion.section
          initial={reduce ? undefined : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="relative rounded-3xl border border-[var(--pdp-border)] bg-[var(--pdp-surface)]/85 p-5 shadow-xl backdrop-blur-xl sm:p-6 xl:col-span-7"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00b533]/25 bg-[#00b533]/10 text-[#00b533]">
                <Gift className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--pdp-text)]">
                  Tanga va ball sovg&apos;a qilish
                </h2>
                <p className="text-xs text-[var(--pdp-muted)]">
                  Avval guruh va o&apos;quvchini tanlang
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Step 1 & 2: Group & Student selectors */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Group selector */}
              <div ref={groupMenuRef} className="relative">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--pdp-muted)]">
                  <Users className="h-3.5 w-3.5 text-[#00b533]" />
                  Guruh
                </label>
                <button
                  type="button"
                  disabled={groupsLoading || groups.length === 0}
                  onClick={() => {
                    setGroupMenuOpen((v) => !v);
                    setStudentMenuOpen(false);
                  }}
                  className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--pdp-border)] bg-[var(--pdp-card)] px-3.5 text-sm font-medium text-[var(--pdp-text)] transition hover:border-[#00b533]/50 focus:border-[#00b533] focus:outline-none disabled:opacity-60"
                >
                  <span className="truncate">
                    {groupsLoading
                      ? "Yuklanmoqda..."
                      : selectedGroup
                        ? `${selectedGroup.name} · ${selectedGroup.category}`
                        : "Guruh topilmadi"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--pdp-muted)] transition-transform ${
                      groupMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {groupMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: EASE }}
                      className="absolute left-0 right-0 z-30 mt-2 max-h-60 overflow-y-auto rounded-2xl border border-[var(--pdp-border)] bg-[var(--pdp-surface)] p-1.5 shadow-2xl backdrop-blur-xl"
                    >
                      {groups.map((g) => {
                        const active = g.id === effectiveGroupId;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => {
                              setSelectedGroupId(g.id);
                              setSelectedStudentId(null);
                              setGroupMenuOpen(false);
                              setFeedback(null);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                              active
                                ? "bg-[#00b533]/12 text-[#00b533]"
                                : "text-[var(--pdp-text)] hover:bg-[var(--pdp-card)]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="truncate font-medium">
                                {g.name}
                              </div>
                              <div className="truncate text-[11px] text-[var(--pdp-muted)]">
                                {g.category} · {g.students_count} ta
                              </div>
                            </div>
                            {active && <Check className="h-4 w-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Student selector */}
              <div ref={studentMenuRef} className="relative">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--pdp-muted)]">
                  <UserCheck className="h-3.5 w-3.5 text-[#00b533]" />
                  O&apos;quvchi
                </label>
                <button
                  type="button"
                  disabled={studentsLoading || students.length === 0}
                  onClick={() => {
                    setStudentMenuOpen((v) => !v);
                    setGroupMenuOpen(false);
                  }}
                  className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--pdp-border)] bg-[var(--pdp-card)] px-3.5 text-sm font-medium text-[var(--pdp-text)] transition hover:border-[#00b533]/50 focus:border-[#00b533] focus:outline-none disabled:opacity-60"
                >
                  <span className="truncate">
                    {studentsLoading
                      ? "Yuklanmoqda..."
                      : effectiveStudent
                        ? effectiveStudent.full_name
                        : "O'quvchi topilmadi"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--pdp-muted)] transition-transform ${
                      studentMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {studentMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: EASE }}
                      className="absolute left-0 right-0 z-30 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-[var(--pdp-border)] bg-[var(--pdp-surface)] p-1.5 shadow-2xl backdrop-blur-xl"
                    >
                      {students.map((s) => {
                        const active = s.id === effectiveStudent?.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setSelectedStudentId(s.id);
                              setStudentMenuOpen(false);
                              setFeedback(null);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                              active
                                ? "bg-[#00b533]/12 text-[#00b533]"
                                : "text-[var(--pdp-text)] hover:bg-[var(--pdp-card)]"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--pdp-border)] bg-[var(--pdp-surface)] text-[11px] font-semibold">
                                {s.initials}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate font-medium">
                                  {s.full_name}
                                </div>
                                <div className="text-[11px] text-[var(--pdp-muted)]">
                                  {s.coins} tanga · {s.points} ball
                                </div>
                              </div>
                            </div>
                            {active && <Check className="h-4 w-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Step 3: Coin & Point inputs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="teacher-gift-coins"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--pdp-muted)]"
                >
                  <Coins className="h-3.5 w-3.5 text-amber-400" />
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
                    className="h-12 w-full rounded-xl border border-[var(--pdp-border)] bg-[var(--pdp-card)] pl-4 pr-16 text-base font-semibold text-[var(--pdp-text)] transition focus:border-amber-400/70 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-amber-400">
                    tanga
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="teacher-gift-points"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--pdp-muted)]"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#00b533]" />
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
                    className="h-12 w-full rounded-xl border border-[var(--pdp-border)] bg-[var(--pdp-card)] pl-4 pr-14 text-base font-semibold text-[var(--pdp-text)] transition focus:border-[#00b533]/70 focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#00b533]">
                    ball
                  </span>
                </div>
              </div>
            </div>

            {/* Preset quick-add pills directly below the coin amount */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--pdp-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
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
                      whileTap={reduce ? undefined : { scale: 0.96 }}
                      onClick={() => handlePresetClick(amount)}
                      className={`flex items-center justify-center gap-1 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition ${
                        isActive
                          ? "border-amber-400/70 bg-amber-500/15 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.2)]"
                          : "border-[var(--pdp-border)] bg-[var(--pdp-card)] text-[var(--pdp-text)] hover:border-amber-400/40 hover:bg-amber-500/10 hover:text-amber-300"
                      }`}
                    >
                      +{amount} tanga/ball
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Optional Reason */}
            <div>
              <label
                htmlFor="teacher-gift-reason"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--pdp-muted)]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[var(--pdp-muted)]" />
                Izoh (ixtiyoriy)
              </label>
              <input
                id="teacher-gift-reason"
                type="text"
                maxLength={120}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Masalan: Darsda faol qatnashgani uchun"
                className="h-11 w-full rounded-xl border border-[var(--pdp-border)] bg-[var(--pdp-card)] px-3.5 text-sm text-[var(--pdp-text)] placeholder:text-[var(--pdp-muted)]/70 transition focus:border-[#00b533]/60 focus:outline-none"
              />
            </div>

            {/* Selected student live balance preview */}
            {effectiveStudent && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--pdp-border)] bg-[var(--pdp-card)]/70 px-4 py-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#00b533]/30 bg-[#00b533]/10 font-bold text-[#00b533]">
                    {effectiveStudent.initials}
                  </span>
                  <div>
                    <div className="font-semibold text-[var(--pdp-text)]">
                      {effectiveStudent.full_name}
                    </div>
                    <div className="text-[var(--pdp-muted)]">
                      Hozirgi balans: {effectiveStudent.coins} tanga ·{" "}
                      {effectiveStudent.points} ball
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 font-semibold">
                  <span className="text-amber-400">
                    {effectiveStudent.coins + parsedCoins} tanga
                  </span>
                  <span className="text-[var(--pdp-muted)]">·</span>
                  <span className="text-[#00b533]">
                    {effectiveStudent.points + parsedPoints} ball
                  </span>
                </div>
              </div>
            )}

            {/* Feedback message */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                    feedback.type === "success"
                      ? "border-[#00b533]/35 bg-[#00b533]/12 text-[#26ae4d]"
                      : "border-red-500/35 bg-red-500/12 text-red-400"
                  }`}
                >
                  {feedback.type === "success" && <Check className="h-4 w-4" />}
                  <span>{feedback.text}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit button */}
            <div className="flex justify-end pt-1">
              <motion.button
                type="submit"
                disabled={!canSubmit}
                whileTap={reduce || !canSubmit ? undefined : { scale: 0.98 }}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#00b533] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,181,51,0.3)] transition hover:bg-[#00a12d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {giftMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Yuborilmoqda...
                  </>
                ) : (
                  <>
                    <Gift className="h-4 w-4" />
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
          transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
          className="rounded-3xl border border-[var(--pdp-border)] bg-[var(--pdp-surface)]/85 p-5 shadow-xl backdrop-blur-xl sm:p-6 xl:col-span-5"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-400">
                <History className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--pdp-text)]">
                  So&apos;nggi sovg&apos;alar
                </h2>
                <p className="text-xs text-[var(--pdp-muted)]">
                  {selectedGroup
                    ? `${selectedGroup.name} guruhi bo'yicha`
                    : "Barcha guruhlar bo'yicha"}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-[var(--pdp-border)] bg-[var(--pdp-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--pdp-muted)]">
              {gifts.length} ta
            </span>
          </div>

          {giftsLoading ? (
            <div className="flex h-44 items-center justify-center text-sm text-[var(--pdp-muted)]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#00b533]" />
              Yuklanmoqda...
            </div>
          ) : gifts.length === 0 ? (
            <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--pdp-border)] bg-[var(--pdp-card)]/40 px-4 text-center">
              <Coins className="h-8 w-8 text-[var(--pdp-muted)]/60" />
              <p className="text-sm font-medium text-[var(--pdp-text)]">
                Hali sovg&apos;alar berilmagan
              </p>
              <p className="text-xs text-[var(--pdp-muted)]">
                O&apos;quvchini tanlab, birinchi tanga va ball sovg&apos;asini
                yuboring
              </p>
            </div>
          ) : (
            <div className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
              {gifts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--pdp-border)] bg-[var(--pdp-card)]/80 p-3.5"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--pdp-border)] bg-[var(--pdp-surface)] text-[11px] font-semibold text-[var(--pdp-text)]">
                      {item.student_initials}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--pdp-text)]">
                        {item.student_name}
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-xs text-[var(--pdp-muted)]">
                        {item.reason}
                      </div>
                      <div className="mt-1 text-[11px] text-[var(--pdp-muted)]/80">
                        {formatDateTime(item.created_at)}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/12 px-2 py-1 text-xs font-semibold text-amber-400">
                      +{item.amount}
                      <Coins className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}
