import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { ArrowLeft, Loader2, Phone, ShieldCheck } from "lucide-react";
import {
  formatUzPhone,
  normalizeUzPhoneDigits,
  uzPhoneDigitsSchema,
} from "../../../shared/utils/phoneValidator";

interface Props {
  onSendCode: () => void;
  onBackToLogin: () => void;
}

export function ForgotPasswordStep({ onSendCode, onBackToLogin }: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const rippleLayerRef = useRef<HTMLSpanElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  // Храним ТОЛЬКО 9 цифр — без "+998" и без пробелов
  const [phoneDigits, setPhoneDigits] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /* ---------- Анимации входа ---------- */
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".fp-item", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.07,
          ease: "power3.out",
          delay: 0.1,
        });
        const titleEl = root.querySelector<HTMLElement>(".fp-title");
        if (titleEl) {
          const words = titleEl.textContent?.trim().split(/\s+/) ?? [];
          titleEl.innerHTML = words
            .map(
              (w) =>
                `<span class="fp-word inline-block will-change-transform">${w}</span>`,
            )
            .join(" ");
          gsap.from(".fp-word", {
            yPercent: 120,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "expo.out",
            delay: 0.12,
            onComplete: () => gsap.set(".fp-word", { willChange: "auto" }),
          });
        }
        const underline =
          root.querySelector<SVGPathElement>(".fp-underline path");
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
      gsap.set(".fp-item, .fp-word", { clearProps: "all" });
      const underline =
        root.querySelector<SVGPathElement>(".fp-underline path");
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

  const shakePhone = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = phoneRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { x: 0 },
      { x: -6, duration: 0.06, repeat: 3, yoyo: true, ease: "power1.inOut" },
    );
  }, []);

  /* ---------- Обработчик ввода телефона ---------- */
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = normalizeUzPhoneDigits(e.target.value);
    setPhoneDigits(digits);
    if (error) setError(null);
  };

  /* ---------- Submit ---------- */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const parsed = uzPhoneDigitsSchema.safeParse(phoneDigits);
    if (!parsed.success) {
      setError(t("errors.phoneInvalid"));
      shakePhone();
      phoneRef.current?.focus();
      return;
    }

    setError(null);
    setSubmitting(true);
    // TODO: отправить SMS на toE164UzPhone(phoneDigits)
    window.setTimeout(() => {
      setSubmitting(false);
      onSendCode();
    }, 500);
  };

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      <div className="fp-item space-y-1.5">
        <div className="relative inline-block">
          <h1
            data-shared="title"
            className="fp-title font-heading text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)]"
          >
            {t("forgotTitle")}
          </h1>
          <svg
            className="fp-underline absolute -bottom-1 left-0 h-2 w-full"
            viewBox="0 0 160 8"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M2 6 C 45 1, 110 1, 158 5"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <p className="text-sm text-[var(--muted-foreground)]">
          {t("forgotSubtitle")}
        </p>
      </div>

      <div className="fp-item">
        <div className="group relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-3.5">
            <Phone className="h-4 w-4 text-[var(--muted-foreground)] transition-colors group-focus-within:text-[var(--primary)]" />
          </div>
          <div
            className={`flex w-full items-stretch overflow-hidden rounded-xl border bg-[var(--card)] transition-[border-color,box-shadow] focus-within:ring-2 focus-within:ring-[var(--primary)]/20 ${
              error
                ? "border-red-500 focus-within:border-red-500"
                : "border-[var(--border)] focus-within:border-[var(--primary)]"
            }`}
          >
            {/* Статичный префикс +998 — удалить нельзя */}
            <span
              aria-hidden="true"
              className="flex select-none items-center pl-10 pr-1.5 text-sm font-medium text-[var(--muted-foreground)]"
            >
              +998
            </span>
            <input
              ref={phoneRef}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder={t("phonePlaceholder")}
              value={formatUzPhone(phoneDigits)}
              onChange={handlePhoneChange}
              maxLength={12} // 9 цифр + 3 пробела
              aria-invalid={!!error}
              aria-describedby="fp-error"
              className="pdp-focus w-full flex-1 bg-transparent py-3.5 pr-4 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)]"
            />
          </div>
        </div>
        {error && (
          <p
            id="fp-error"
            className="mt-1.5 text-xs font-medium text-red-500"
            role="alert"
            aria-live="polite"
          >
            {error}
          </p>
        )}
      </div>

      <div className="fp-item pt-1">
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
              <span>{t("sendingCode")}</span>
            </>
          ) : (
            <span>{t("sendCode")}</span>
          )}
        </button>
      </div>

      <div className="fp-item">
        <button
          type="button"
          onClick={onBackToLogin}
          className="pdp-focus text-[15px] inline-flex w-full items-center justify-center gap-1.5 rounded text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t("backToLogin")}
        </button>
      </div>

      <div
        className="fp-item flex gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-3 text-xs text-[var(--muted-foreground)]"
        role="note"
      >
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"
          aria-hidden="true"
        />
        <p>{t("forgotNote")}</p>
      </div>

      <p className="sr-only" aria-live="polite">
        {submitting ? t("forgotSendingA11y") : ""}
      </p>
    </form>
  );
}
