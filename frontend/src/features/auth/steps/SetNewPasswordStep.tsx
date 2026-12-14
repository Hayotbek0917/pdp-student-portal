import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { Lock, Eye, EyeOff, Loader2, Check, X } from "lucide-react";

interface Props {
  onUpdate: () => void;
}

export function SetNewPasswordStep({ onUpdate }: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const rippleLayerRef = useRef<HTMLSpanElement>(null);
  const newRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    newPass?: string;
    confirmPass?: string;
  }>({});

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".np-item", {
          y: 16,
          opacity: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: "power3.out",
          delay: 0.1,
        });
        const titleEl = root.querySelector<HTMLElement>(".np-title");
        if (titleEl) {
          const words = titleEl.textContent?.trim().split(/\s+/) ?? [];
          titleEl.innerHTML = words
            .map(
              (w) =>
                `<span class="np-word inline-block will-change-transform">${w}</span>`,
            )
            .join(" ");
          gsap.from(".np-word", {
            yPercent: 120,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "expo.out",
            delay: 0.12,
            onComplete: () => gsap.set(".np-word", { willChange: "auto" }),
          });
        }
        const underline =
          root.querySelector<SVGPathElement>(".np-underline path");
        if (underline) {
          const len = underline.getTotalLength();
          gsap.set(underline, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(underline, {
            strokeDashoffset: 0,
            duration: 1.1,
            ease: "power2.inOut",
            delay: 0.5,
          });
        }
      }, root);
      return () => ctx.revert();
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(".np-item, .np-word", { clearProps: "all" });
      const underline =
        root.querySelector<SVGPathElement>(".np-underline path");
      if (underline) underline.style.strokeDashoffset = "0";
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const btn = submitRef.current;
    if (!btn) return;
    const mq = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!mq.matches) return;
    const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
    const onMove = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      const relX = (e.clientX - r.left) / r.width - 0.5;
      const relY = (e.clientY - r.top) / r.height - 0.5;
      xTo(relX * 8);
      yTo(relY * 6);
      btn.style.setProperty("--mx", `${(relX + 0.5) * 100}%`);
      btn.style.setProperty("--my", `${(relY + 0.5) * 100}%`);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };
    btn.addEventListener("pointermove", onMove);
    btn.addEventListener("pointerleave", onLeave);
    return () => {
      btn.removeEventListener("pointermove", onMove);
      btn.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(btn);
      gsap.set(btn, { x: 0, y: 0 });
    };
  }, []);

  const spawnRipple = useCallback((clientX: number, clientY: number) => {
    const layer = rippleLayerRef.current;
    const btn = submitRef.current;
    if (!layer || !btn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 1.6;
    const dot = document.createElement("span");
    dot.className =
      "pointer-events-none absolute rounded-full bg-white/30 will-change-transform";
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.left = `${clientX - r.left - size / 2}px`;
    dot.style.top = `${clientY - r.top - size / 2}px`;
    layer.appendChild(dot);
    gsap.fromTo(
      dot,
      { scale: 0, opacity: 0.7 },
      {
        scale: 1,
        opacity: 0,
        duration: 0.65,
        ease: "power2.out",
        onComplete: () => dot.remove(),
      },
    );
  }, []);

  const shakeField = useCallback((which: "newPass" | "confirmPass") => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = which === "newPass" ? newRef.current : confirmRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { x: 0 },
      { x: -6, duration: 0.06, repeat: 3, yoyo: true, ease: "power1.inOut" },
    );
  }, []);

  const strength = useMemo(() => {
    let s = 0;
    if (newPass.length >= 8) s++;
    if (/[A-ZА-Я]/.test(newPass) && /[a-zа-я]/.test(newPass)) s++;
    if (/\d/.test(newPass) && /[^\w\s]/.test(newPass)) s++;
    return s;
  }, [newPass]);
  const strengthLabel = [
    "",
    t("passwordStrength.weak"),
    t("passwordStrength.medium"),
    t("passwordStrength.strong"),
  ][strength];

  const passwordsMatch = confirmPass.length > 0 && newPass === confirmPass;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const next: { newPass?: string; confirmPass?: string } = {};
    if (newPass.length < 8) next.newPass = t("errorsNewPass.tooShort");
    if (!confirmPass) next.confirmPass = t("errorsNewPass.confirmRequired");
    else if (confirmPass !== newPass)
      next.confirmPass = t("errorsNewPass.mismatch");
    setErrors(next);
    if (next.newPass) {
      shakeField("newPass");
      newRef.current?.focus();
      return;
    }
    if (next.confirmPass) {
      shakeField("confirmPass");
      confirmRef.current?.focus();
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      onUpdate();
    }, 450);
  };

  const inputBase =
    "pdp-focus w-full rounded-xl border bg-[var(--card)] py-3.5 pl-10 pr-11 text-sm text-[var(--foreground)] outline-none transition-[border-color,box-shadow] placeholder:text-[var(--muted-foreground)] focus:ring-2 focus:ring-[var(--primary)]/20";
  const borderCls = (has: boolean) =>
    has
      ? "border-red-500 focus:border-red-500"
      : "border-[var(--border)] focus:border-[var(--primary)]";
  const iconCls =
    "pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5";

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      <div className="np-item">
        <div className="relative inline-block">
          {/* text-white OLIB TASHLANDI */}
          <h1
            data-shared="title"
            className="np-title font-heading text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)]"
          >
            {t("newPassTitle")}
          </h1>
          <svg
            className="np-underline absolute -bottom-1 left-0 h-2 w-full"
            viewBox="0 0 140 8"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M2 6 C 40 1, 90 1, 138 5"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        {/* text-white OLIB TASHLANDI */}
        <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
          {t("newPassSubtitle")}
        </p>
      </div>

      <div className="np-item">
        <div className="group relative">
          <div className={iconCls}>
            <Lock className="h-4 w-4 text-[var(--muted-foreground)] transition-colors group-focus-within:text-[var(--primary)]" />
          </div>
          <input
            ref={newRef}
            type={showNew ? "text" : "password"}
            autoComplete="new-password"
            placeholder={t("newPassPlaceholder")}
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            aria-invalid={!!errors.newPass}
            aria-describedby="np-strength"
            className={`${inputBase} ${borderCls(!!errors.newPass)}`}
          />
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            aria-pressed={showNew}
            aria-label={showNew ? t("hidePassword") : t("showPassword")}
            className="pdp-focus absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            {showNew ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <div
          id="np-strength"
          className="mt-1.5 flex items-center gap-1.5"
          aria-live="polite"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1 flex-1 rounded-full transition-colors"
              style={{
                backgroundColor:
                  newPass.length === 0
                    ? "var(--border)"
                    : i < strength
                      ? strength === 1
                        ? "#ef4444"
                        : strength === 2
                          ? "#f59e0b"
                          : "var(--primary)"
                      : "var(--border)",
              }}
            />
          ))}
          {newPass.length > 0 && (
            // text-white OLIB TASHLANDI
            <span className="ml-2 text-[15px] text-[var(--muted-foreground)]">
              {strengthLabel}
            </span>
          )}
        </div>
        {errors.newPass && (
          <p
            className="np-field-error mt-1 text-xs font-medium text-red-500"
            role="alert"
            aria-live="polite"
          >
            {errors.newPass}
          </p>
        )}
      </div>

      <div className="np-item">
        <div className="group relative">
          <div className={iconCls}>
            <Lock className="h-4 w-4 text-[var(--muted-foreground)] transition-colors group-focus-within:text-[var(--primary)]" />
          </div>
          <input
            ref={confirmRef}
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            placeholder={t("confirmPassPlaceholder")}
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            aria-invalid={!!errors.confirmPass}
            aria-describedby="np-match"
            className={`${inputBase} ${borderCls(!!errors.confirmPass)}`}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            aria-pressed={showConfirm}
            aria-label={showConfirm ? t("hidePassword") : t("showPassword")}
            className="pdp-focus absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <div
          id="np-match"
          className="mt-1.5 flex items-center gap-1.5 text-[11px]"
          aria-live="polite"
        >
          {confirmPass.length > 0 &&
            (passwordsMatch ? (
              // text-white OLIB TASHLANDI
              <span className="inline-flex text-[14px] items-center gap-1 text-[var(--primary)]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {t("passwordsMatch")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-red-500">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                {t("passwordsMismatch")}
              </span>
            ))}
        </div>
        {errors.confirmPass && (
          <p
            className="np-field-error mt-1 text-xs font-medium text-red-500"
            role="alert"
            aria-live="polite"
          >
            {errors.confirmPass}
          </p>
        )}
      </div>

      <div className="np-item pt-1">
        <button
          ref={submitRef}
          type="submit"
          disabled={submitting}
          onPointerDown={(e) => spawnRipple(e.clientX, e.clientY)}
          className="pdp-focus group relative isolate flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[var(--primary)] px-5 py-3.5 text-sm font-semibold text-[var(--primary-foreground)] shadow-[0_10px_24px_-12px_rgba(0,181,51,0.7)] transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)] disabled:cursor-not-allowed disabled:opacity-80"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(180px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.35), transparent 60%)",
            }}
          />
          <span
            ref={rippleLayerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
          />
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t("updatingPassword")}</span>
            </>
          ) : (
            <span>{t("updatePassword")}</span>
          )}
        </button>
      </div>

      {/* text-[white] OLIB TASHLANDI */}
      <p className="np-item text-center text-[15px] text-[var(--muted-foreground)]">
        {t("newPassSessionsNote")}
      </p>
    </form>
  );
}
