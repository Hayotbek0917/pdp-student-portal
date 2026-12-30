// src/pages/parent/Settings.tsx
import { useState } from "react";
import { KeyRound, Loader2, LogOut, Save, Shield, User } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { authApi } from "../../../features/auth/api/auth.api";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { useChangePasswordMutation } from "../../../features/auth/model/auth.queries";

/* ---------------- CARD class ---------------- */
const CARD =
  "relative overflow-hidden rounded-[36px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]";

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
    <div className="pdp-app-bg min-h-screen px-4 py-7 tabular-nums text-[var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING}
          className="flex flex-wrap items-start justify-between gap-5"
        >
          <div>
            <h1 className="font-heading text-4xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-5xl">
              Sozlamalar
            </h1>
            <p className="mt-3 text-base text-[var(--muted-foreground)] sm:text-lg">
              Shaxsiy profil va xavfsizlik sozlamalari
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[var(--primary)] px-6 text-base font-semibold text-[var(--primary-foreground)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <Save className="size-6" />
            {saved ? "Saqlandi" : "O‘zgarishlarni saqlash"}
          </button>
        </motion.div>

        {/* Grid */}
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
          {/* LEFT column */}
          <div className="space-y-6">
            {/* Profile */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.04 }}
              className={`${CARD} p-6 sm:p-8`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <div className="relative z-20 flex items-center gap-5">
                <div className="grid size-16 shrink-0 place-items-center rounded-full bg-[var(--pdp-stat-accent-soft)] text-lg font-bold text-[var(--pdp-stat-accent-fg)] ring-1 ring-[var(--pdp-stat-accent-fg)]/30">
                  {fullName
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")
                    .toUpperCase() || "U"}
                </div>
                <div>
                  <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                    Profil ma’lumotlari
                  </h2>
                  <p className="text-base text-[var(--muted-foreground)]">
                    Ota-ona hisobi
                  </p>
                </div>
              </div>

              <div className="relative z-20 mt-6 grid gap-5">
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

            {/* Change password */}
            <motion.section
              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.08 }}
              className={`${CARD} p-6 sm:p-8`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-white/20"
              />
              <div className="relative z-20 flex items-center gap-4">
                <span className="grid size-12 place-items-center rounded-xl bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]">
                  <KeyRound className="size-6" />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                    Parolni o‘zgartirish
                  </h2>
                  <p className="text-base text-[var(--muted-foreground)]">
                    Hisob xavfsizligi uchun parolni muntazam yangilab turing
                  </p>
                </div>
              </div>

              <div className="relative z-20 mt-6 space-y-5">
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
                  <p
                    className="text-base font-medium text-red-500"
                    role="alert"
                  >
                    {pwdError}
                  </p>
                )}
                {pwdSuccess && (
                  <p
                    className="text-base font-medium text-[#22c55e]"
                    role="status"
                  >
                    {pwdSuccess}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Kamida 8 belgi, katta harf va raqam bo‘lishi tavsiya etiladi
                  </p>
                  <button
                    type="button"
                    onClick={handleChangePassword}
                    className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[var(--primary)] px-6 text-base font-semibold text-[var(--primary-foreground)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
                  >
                    <Save className="size-5" />
                    Parolni yangilash
                  </button>
                </div>
              </div>
            </motion.section>
          </div>

          {/* RIGHT column */}
          <div className="space-y-6">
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
        </div>
      </div>
    </div>
  );
};

export default ParentSettingsPage;
