// src/pages/parent/Settings.tsx
import { useState } from "react";
import { KeyRound, Loader2, LogOut, Save, Shield, User } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { authApi } from "../../../features/auth/api/auth.api";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { useChangePasswordMutation } from "../../../features/auth/model/auth.queries";

/* ---------------- CARD class ---------------- */
const CARD =
  "relative overflow-hidden rounded-[32px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const ParentSettingsPage = () => {
  const reduced = useReducedMotion() ?? false;
  const authUser = useAuthStore((s) => s.user);
  const changePasswordMutation = useChangePasswordMutation();

  const [fullName, setFullName] = useState(authUser?.full_name ?? "");
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleChangePassword = async () => {
    setPwdError(null);
    setPwdSuccess(null);

    if (!currentPwd) {
      setPwdError("Joriy parolni kiriting.");
      return;
    }
    if (newPwd.length < 8) {
      setPwdError("Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError("Yangi parollar bir xil emas.");
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        current_password: currentPwd,
        new_password: newPwd,
        confirm_password: confirmPwd,
      });
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      setPwdSuccess("Parol muvaffaqiyatli yangilandi.");
    } catch {
      setPwdError("Parolni o'zgartirishda xatolik yuz berdi.");
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      window.location.href = "/auth";
    }
  };

  return (
    <div className="pdp-app-bg relative isolate min-h-screen overflow-x-clip px-3 py-6 tabular-nums text-[var(--foreground)] sm:px-6 sm:py-8 lg:px-8">
      {/* фоновые свечения */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          className="absolute -top-40 -left-32 size-[560px] rounded-full opacity-30 blur-[120px]"
          style={{
            background:
              "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
          }}
          animate={reduced ? undefined : { x: [0, 28, 0], y: [0, 18, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-48 -right-32 size-[600px] rounded-full opacity-25 blur-[120px]"
          style={{
            background:
              "radial-gradient(closest-side, var(--pdp-card-glow-b), transparent)",
          }}
          animate={reduced ? undefined : { x: [0, -24, 0], y: [0, -16, 0] }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1600px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING}
          className="flex flex-wrap items-end justify-between gap-5 px-1 sm:px-2"
        >
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              Sozlamalar
            </span>
            <h1 className="mt-3 font-heading text-4xl font-black leading-[1.05] tracking-[-0.02em] text-[var(--foreground)] sm:text-5xl lg:text-6xl">
              Sozlamalar
            </h1>
            <p className="mt-3 max-w-xl text-base text-[var(--muted-foreground)] sm:text-lg">
              Shaxsiy profil va xavfsizlik sozlamalari
            </p>
          </div>

          <motion.button
            type="button"
            onClick={handleSave}
            whileHover={reduced ? undefined : { y: -2, scale: 1.02 }}
            whileTap={reduced ? undefined : { scale: 0.97 }}
            transition={SPRING}
            className="inline-flex h-12 shrink-0 items-center gap-2.5 rounded-2xl bg-[var(--primary)] px-6 text-base font-semibold text-[var(--primary-foreground)] shadow-[0_10px_30px_-8px_var(--pdp-card-hover-br)] ring-1 ring-white/15 transition-shadow hover:shadow-[0_16px_40px_-10px_var(--pdp-card-hover-br)]"
          >
            <Save className="size-5" />
            {saved ? "Saqlandi" : "O‘zgarishlarni saqlash"}
          </motion.button>
        </motion.div>

        {/* white line */}
        <span
          aria-hidden
          className="mb-6 relative top-[10px]  block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
        {/* Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-7">
          {/* LEFT column */}
          <div className="space-y-6">
            {/* Profile */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.04 }}
              className={`${CARD} p-6 sm:p-8`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[var(--pdp-stat-accent-soft)] opacity-40 blur-3xl"
              />

              <div className="relative z-20 flex items-center gap-5">
                <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[var(--pdp-stat-accent-soft)] text-lg font-bold text-[var(--pdp-stat-accent-fg)] ring-1 ring-[var(--pdp-stat-accent-fg)]/30">
                  {fullName
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")
                    .toUpperCase() || "U"}
                </div>
                <div className="min-w-0">
                  <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                    Profil ma’lumotlari
                  </h2>
                  <p className="text-base text-[var(--muted-foreground)]">
                    Ota-ona hisobi
                  </p>
                </div>
              </div>

              <div className="relative z-20 mt-7 grid gap-5">
                <label className="block">
                  <span className="mb-2.5 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                    <User className="size-5" />
                    Ism va familiya
                  </span>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-12 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-5 text-base text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted-foreground)] focus:border-[var(--pdp-card-hover-br)]"
                  />
                </label>
              </div>
            </motion.section>

            {/* Logout */}
            <motion.button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              whileHover={reduced ? undefined : { y: -2 }}
              whileTap={reduced ? undefined : { scale: 0.98 }}
              transition={SPRING}
              className="flex w-full items-center justify-center gap-3.5 rounded-[28px] border-2 border-red-500/60 bg-[var(--pdp-card-bg)] px-7 py-5 text-lg font-bold text-red-500 ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)] transition-colors hover:border-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:ring-white/[0.06]"
            >
              {loggingOut ? (
                <Loader2 className="size-6 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="size-6" aria-hidden="true" />
              )}
              <span>{loggingOut ? "Chiqilmoqda..." : "Chiqish"}</span>
            </motion.button>
          </div>

          {/* RIGHT column */}
          <div className="space-y-6">
            {/* Change password */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.08 }}
              className={`${CARD} p-6 sm:p-8`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 -bottom-16 size-48 rounded-full bg-[var(--pdp-stat-accent-soft)] opacity-30 blur-3xl"
              />

              <div className="relative z-20 flex items-center gap-4">
                <span className="grid size-12 place-items-center rounded-xl bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)] ring-1 ring-[var(--pdp-stat-accent-fg)]/25">
                  <KeyRound className="size-6" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                    Parolni o‘zgartirish
                  </h2>
                  <p className="text-base text-[var(--muted-foreground)]">
                    Hisob xavfsizligi uchun parolni muntazam yangilab turing
                  </p>
                </div>
              </div>

              <div className="relative z-20 mt-7 space-y-5">
                <label className="block">
                  <span className="mb-2.5 block text-sm font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                    Joriy parol
                  </span>
                  <input
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-5 text-base text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted-foreground)] focus:border-[var(--pdp-card-hover-br)]"
                  />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2.5 block text-sm font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                      Yangi parol
                    </span>
                    <input
                      type="password"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      placeholder="Kamida 8 belgi"
                      className="h-12 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-5 text-base text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted-foreground)] focus:border-[var(--pdp-card-hover-br)]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2.5 block text-sm font-semibold uppercase tracking-[0.12em] text-[var(--pdp-stat-fg-muted)]">
                      Yangi parolni tasdiqlang
                    </span>
                    <input
                      type="password"
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      placeholder="Parolni qayta kiriting"
                      className="h-12 w-full rounded-xl border border-[var(--pdp-card-border)] bg-transparent px-5 text-base text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted-foreground)] focus:border-[var(--pdp-card-hover-br)]"
                    />
                  </label>
                </div>

                {pwdError && (
                  <motion.p
                    initial={reduced ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SPRING}
                    className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500"
                    role="alert"
                  >
                    <Shield className="mt-0.5 size-4 shrink-0" />
                    {pwdError}
                  </motion.p>
                )}
                {pwdSuccess && (
                  <motion.p
                    initial={reduced ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SPRING}
                    className="flex items-start gap-2 rounded-xl border border-[#22c55e]/30 bg-[#22c55e]/10 px-4 py-3 text-sm font-medium text-[#22c55e]"
                    role="status"
                  >
                    <Shield className="mt-0.5 size-4 shrink-0" />
                    {pwdSuccess}
                  </motion.p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Kamida 8 belgi, katta harf va raqam bo‘lishi tavsiya etiladi
                  </p>
                  <motion.button
                    type="button"
                    onClick={handleChangePassword}
                    whileHover={reduced ? undefined : { y: -2, scale: 1.02 }}
                    whileTap={reduced ? undefined : { scale: 0.97 }}
                    transition={SPRING}
                    className="inline-flex h-12 items-center gap-2.5 rounded-2xl bg-[var(--primary)] px-6 text-base font-semibold text-[var(--primary-foreground)] shadow-[0_10px_30px_-8px_var(--pdp-card-hover-br)] ring-1 ring-white/15 transition-shadow hover:shadow-[0_16px_40px_-10px_var(--pdp-card-hover-br)]"
                  >
                    <Save className="size-5" />
                    Parolni yangilash
                  </motion.button>
                </div>
              </div>
            </motion.section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentSettingsPage;
