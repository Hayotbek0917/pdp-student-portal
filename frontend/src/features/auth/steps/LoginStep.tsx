import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { Phone, Lock, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import {
  formatUzPhone,
  loginSchema,
  normalizeUzPhoneDigits,
  toE164UzPhone,
} from "../../../shared/utils/phoneValidator";
import { authApi } from "../api/auth.api";

interface Props {
  onSuccess: () => void;
  onForgotPassword: () => void;
}

export function LoginStep({ onSuccess, onForgotPassword }: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLFormElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const rippleLayerRef = useRef<HTMLSpanElement>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [phoneDigits, setPhoneDigits] = useState("");
  const [passwordValue, setPasswordValue] = useState("");

  /* ---------- Анимации входа ---------- */
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".login-item", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.07,
          ease: "power3.out",
          delay: 0.1,
        });

        const titleEl = root.querySelector<HTMLElement>(".login-title");
        if (titleEl) {
          const words = titleEl.textContent?.trim().split(/\s+/) ?? [];
          titleEl.innerHTML = words
            .map(
              (w) =>
                `<span class="login-word inline-block will-change-transform">${w}</span>`,
            )
            .join(" ");
          gsap.from(".login-word", {
            yPercent: 120,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "expo.out",
            delay: 0.15,
            onComplete: () => gsap.set(".login-word", { willChange: "auto" }),
          });
        }

        const underline = root.querySelector<SVGPathElement>(
          ".login-underline path",
        );
        if (underline) {
          const len = underline.getTotalLength();
          gsap.set(underline, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(underline, {
            strokeDashoffset: 0,
            duration: 1.1,
            ease: "power2.inOut",
            delay: 0.55,
          });
        }

        gsap.to(".pdp-logo-mobile", {
          y: -4,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }, root);
      return () => ctx.revert();
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(".login-item, .login-word", { clearProps: "all" });
      const underline = root.querySelector<SVGPathElement>(
        ".login-underline path",
      );
      if (underline) underline.style.strokeDashoffset = "0";
    });

    return () => mm.revert();
  }, []);

  /* ---------- Magnetic hover на кнопке ---------- */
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

  /* ---------- Ripple ---------- */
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

  const shakeInvalid = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    requestAnimationFrame(() => {
      const target =
        containerRef.current?.querySelector<HTMLElement>(".login-field-error");
      if (!target) return;
      gsap.fromTo(
        target,
        { x: 0 },
        { x: -6, duration: 0.06, repeat: 3, yoyo: true, ease: "power1.inOut" },
      );
    });
  }, []);

  /* ---------- Обработчик ввода телефона ---------- */
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = normalizeUzPhoneDigits(e.target.value);
    setPhoneDigits(digits);
  };

  /* ---------- Submit ---------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const effectivePhoneDigits = normalizeUzPhoneDigits(
      phoneDigits || phoneRef.current?.value || "",
    );
    const effectivePassword = passwordValue || passwordRef.current?.value || "";

    const parsed = loginSchema.safeParse({
      phone: effectivePhoneDigits,
      password: effectivePassword,
    });

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const key = first?.message ?? "errors.formInvalid";
      setFormError(t(key));
      if (first?.path[0] === "phone") {
        phoneRef.current?.focus();
      } else if (first?.path[0] === "password") {
        passwordRef.current?.focus();
      }
      shakeInvalid();
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      await authApi.login(
        toE164UzPhone(effectivePhoneDigits),
        effectivePassword,
      );
      onSuccess();
    } catch (err: unknown) {
      const apiMsg = isAxiosError<{ error?: { message?: string }; detail?: string }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      const msg =
        apiMsg ||
        t("errors.formInvalid", {
          defaultValue: "Telefon raqam yoki parol noto'g'ri.",
        });
      setFormError(msg);
      shakeInvalid();
    } finally {
      setSubmitting(false);
    }
  };

  const phoneInvalid =
    !!formError && normalizeUzPhoneDigits(phoneDigits).length !== 9;
  const passwordInvalid = !!formError && passwordValue.length < 8;

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-md space-y-6"
    >
      <div className="login-item space-y-2">
        <div className="mb-2 flex items-center gap-3 lg:hidden">
          <div
            data-shared="logo"
            aria-label={t("logoAlt")}
            role="img"
            className="pdp-logo-mobile flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--primary)] font-heading text-sm font-extrabold text-white shadow-[0_8px_24px_-8px_rgba(0,181,51,0.6)]"
          >
            PDP
          </div>
        </div>

        <div className="relative inline-block">
          <h1
            data-shared="title"
            className="login-title font-heading text-2xl font-bold leading-tight tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-[2rem]"
          >
            {t("loginTitle")}
          </h1>
          <svg
            className="login-underline absolute -bottom-1 left-0 h-2 w-full"
            viewBox="0 0 120 8"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M2 6 C 30 1, 60 1, 118 5"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-sm text-white/80">{t("loginSubtitle")}</p>
        </div>
      </div>

      <div className="login-item space-y-3.5">
        {/* ---------- Телефон ---------- */}
        <div className="group relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
            <Phone className="h-4 w-4 text-[var(--settings-text-muted)] transition-colors group-focus-within:text-[var(--primary)]" />
          </div>
          <div className="flex w-full items-stretch overflow-hidden rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/20">
            <span
              aria-hidden="true"
              className="flex select-none items-center pl-10 pr-1.5 text-sm font-medium text-[var(--settings-text-muted)]"
            >
              +998
            </span>
            <input
              ref={phoneRef}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="90 123 45 67"
              value={formatUzPhone(phoneDigits)}
              onChange={handlePhoneChange}
              aria-invalid={phoneInvalid}
              className="pdp-focus w-full flex-1 bg-transparent py-3.5 pr-4 text-sm text-[var(--settings-text)] outline-none placeholder:text-[var(--settings-text-muted)]"
            />
          </div>
        </div>

        {/* ---------- Пароль ---------- */}
        <div className="group relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
            <Lock className="h-4 w-4 text-[var(--settings-text-muted)] transition-colors group-focus-within:text-[var(--primary)]" />
          </div>
          <input
            ref={passwordRef}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder={t("passwordPlaceholder")}
            value={passwordValue}
            onChange={(e) => setPasswordValue(e.target.value)}
            aria-invalid={passwordInvalid}
            className="pdp-focus w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] py-3.5 pl-10 pr-11 text-sm text-[var(--settings-text)] outline-none shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.06)] transition-[border-color,box-shadow] placeholder:text-[var(--settings-text-muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-pressed={showPassword}
            aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            className="pdp-focus absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[var(--settings-text-muted)] transition-colors hover:text-[var(--settings-text)]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>

        {formError && (
          <p
            className="login-field-error text-xs font-medium text-red-500"
            role="alert"
            aria-live="polite"
          >
            {formError}
          </p>
        )}
      </div>

      <div className="login-item flex justify-end">
        <button
          type="button"
          onClick={onForgotPassword}
          className="pdp-focus rounded text-[16px] font-medium text-[var(--primary)] transition-colors hover:text-[var(--primary-hover)] hover:underline"
        >
          {t("forgotPassword")}
        </button>
      </div>

      <div className="login-item">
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
              <span>{t("loginLoading")}</span>
            </>
          ) : (
            <>
              <span>{t("loginCta")}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
