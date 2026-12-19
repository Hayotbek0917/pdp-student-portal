import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import {
  ArrowLeft,
  Loader2,
  Phone,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  formatUzPhone,
  normalizeUzPhoneDigits,
} from "../../../shared/utils/phoneValidator";

interface Props {
  onVerify: () => void;
  onBackToLogin: () => void;
  /** Полный номер в E.164 (+998XXXXXXXXX) или 9 цифр — нормализуем внутри */
  phone?: string;
}

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

/**
 * Маскирует номер: оставляет код страны и первые 2 цифры,
 * остальное заменяет на •.
 * +998901234567 → "+998 90 ••• •• 67"
 */
function maskPhone(phone?: string): string | null {
  if (!phone) return null;
  const digits = normalizeUzPhoneDigits(phone);
  if (digits.length !== 9) return null;
  const d = formatUzPhone(digits); // "90 123 45 67"
  const [p1, p2, p3, p4] = d.split(" ");
  // Оставляем первую группу (90) и последнюю (67), середину скрываем
  return `+998 ${p1} ••• •• ${p4}`;
}

export function VerifyCodeStep({ onVerify, onBackToLogin, phone }: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const rippleLayerRef = useRef<HTMLSpanElement>(null);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: CODE_LENGTH }, () => ""),
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);
  const [resentTick, setResentTick] = useState(0);

  const filled = useMemo(() => digits.join(""), [digits]);
  const isComplete = filled.length === CODE_LENGTH;
  const masked = maskPhone(phone);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(
      () => setCooldown((c) => (c <= 1 ? 0 : c - 1)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [cooldown]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".vc-item", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.07,
          ease: "power3.out",
          delay: 0.1,
        });
        const titleEl = root.querySelector<HTMLElement>(".vc-title");
        if (titleEl) {
          const words = titleEl.textContent?.trim().split(/\s+/) ?? [];
          titleEl.innerHTML = words
            .map(
              (w) =>
                `<span class="vc-word inline-block will-change-transform">${w}</span>`,
            )
            .join(" ");
          gsap.from(".vc-word", {
            yPercent: 120,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "expo.out",
            delay: 0.15,
            onComplete: () => gsap.set(".vc-word", { willChange: "auto" }),
          });
        }
        const underline =
          root.querySelector<SVGPathElement>(".vc-underline path");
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
        gsap.from(".vc-otp-cell", {
          y: 10,
          opacity: 0,
          duration: 0.4,
          stagger: 0.05,
          ease: "power2.out",
          delay: 0.3,
        });
      }, root);
      return () => ctx.revert();
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(".vc-item, .vc-word, .vc-otp-cell", { clearProps: "all" });
      const underline =
        root.querySelector<SVGPathElement>(".vc-underline path");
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

  const shakeOtp = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const group = containerRef.current?.querySelector<HTMLElement>(".vc-otp");
    if (!group) return;
    gsap.fromTo(
      group,
      { x: 0 },
      { x: -6, duration: 0.06, repeat: 3, yoyo: true, ease: "power1.inOut" },
    );
  }, []);

  const setAt = (i: number, v: string) =>
    setDigits((prev) => {
      const next = prev.slice();
      next[i] = v;
      return next;
    });
  const focusCell = (i: number) => {
    const el = inputsRef.current[i];
    if (el) {
      el.focus();
      el.select();
    }
  };

  const handleChange = (i: number, raw: string) => {
    const ch = raw.replace(/\D/g, "").slice(-1);
    if (!ch) {
      setAt(i, "");
      return;
    }
    setAt(i, ch);
    if (i < CODE_LENGTH - 1) focusCell(i + 1);
  };

  const handleKeyDown = (
    i: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace") {
      if (digits[i]) setAt(i, "");
      else if (i > 0) {
        e.preventDefault();
        setAt(i - 1, "");
        focusCell(i - 1);
      }
      return;
    }
    if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      focusCell(i - 1);
    }
    if (e.key === "ArrowRight" && i < CODE_LENGTH - 1) {
      e.preventDefault();
      focusCell(i + 1);
    }
    if (e.key === "Home") {
      e.preventDefault();
      focusCell(0);
    }
    if (e.key === "End") {
      e.preventDefault();
      focusCell(CODE_LENGTH - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    const only = text.replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!only) return;
    e.preventDefault();
    setDigits(() => {
      const next = Array.from({ length: CODE_LENGTH }, () => "");
      for (let k = 0; k < only.length; k++) next[k] = only[k];
      return next;
    });
    focusCell(Math.min(only.length, CODE_LENGTH) - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!isComplete) {
      setError(t("errorsVerify.incomplete"));
      shakeOtp();
      const firstEmpty = digits.findIndex((d) => !d);
      focusCell(firstEmpty === -1 ? 0 : firstEmpty);
      return;
    }
    setError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      onVerify();
    }, 550);
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    setCooldown(RESEND_SECONDS);
    setResentTick((t) => t + 1);
    setDigits(Array.from({ length: CODE_LENGTH }, () => ""));
    focusCell(0);
  };

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      <div className="vc-item space-y-1.5">
        <div className="relative inline-block">
          <h1
            data-shared="title"
            className="login-title font-heading text-2xl font-bold leading-tight tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-[2rem]"
          >
            {t("verifyTitle")}
          </h1>

          <svg
            className="vc-underline absolute -bottom-1 left-0 h-2 w-full"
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

        <p className="text-white/80 text-sm ">
          {masked
            ? t("verifySubtitleWithPhone", { phone: masked })
            : t("verifySubtitle")}
        </p>
      </div>

      <div className="vc-item">
        <div
          className="vc-otp flex items-center justify-between gap-2 sm:gap-3"
          role="group"
          aria-label={t("codeGroupLabel")}
        >
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="\d*"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              onFocus={(e) => e.currentTarget.select()}
              aria-label={t("digitLabel", {
                current: i + 1,
                total: CODE_LENGTH,
              })}
              aria-invalid={!!error}
              className={`vc-otp-cell pdp-focus h-12 w-full min-w-0 rounded-xl border bg-[var(--card)] text-center font-heading text-lg font-bold tabular-nums text-[var(--foreground)] outline-none transition-[border-color,box-shadow] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 ${error ? "border-red-500 focus:border-red-500" : "border-[var(--border)]"}`}
              style={{ maxWidth: 56 }}
            />
          ))}
        </div>
        {error && (
          <p
            className="mt-2 text-xs font-medium text-red-500"
            role="alert"
            aria-live="polite"
          >
            {error}
          </p>
        )}
      </div>

      <div className="vc-item pt-1">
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
              <span>{t("verifyLoading")}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t("verifyCta")}</span>
            </>
          )}
        </button>
      </div>

      <div className="vc-item flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0}
          aria-live="polite"
          className="pdp-focus text-[15px] inline-flex items-center gap-1.5 rounded font-medium text-[var(--primary)] transition-colors hover:text-[var(--primary-hover)] hover:underline disabled:cursor-not-allowed disabled:text-[var(--muted-foreground)] disabled:no-underline"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${cooldown > 0 ? "" : " transition-transform duration-500 hover:rotate-180"}`}
            aria-hidden="true"
          />
          {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resend")}
        </button>
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-[15px] pdp-focus inline-flex items-center gap-1.5 rounded text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t("backToLogin")}
        </button>
      </div>

      <div
        className="vc-item flex gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-3 text-xs text-[var(--muted-foreground)]"
        role="note"
      >
        <Phone
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"
          aria-hidden="true"
        />
        <p>{t("mailHint")}</p>
      </div>

      <p className="sr-only" aria-live="polite">
        {submitting
          ? t("srVerifying")
          : resentTick > 0 && cooldown > 0
            ? t("srResent", { seconds: cooldown })
            : ""}
      </p>
    </form>
  );
}
