import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { ArrowLeft } from "lucide-react";

interface Props {
  onBackToLogin: () => void;
}

export function PasswordUpdatedStep({ onBackToLogin }: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const checkRef = useRef<SVGPathElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const rippleLayerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".success-item", {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power3.out",
        });
        if (circleRef.current)
          gsap.from(circleRef.current, {
            scale: 0,
            rotation: -45,
            opacity: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.5)",
            delay: 0.1,
            onComplete: () =>
              gsap.set(circleRef.current, { willChange: "auto" }),
          });
        if (checkRef.current) {
          const len = checkRef.current.getTotalLength();
          gsap.set(checkRef.current, {
            strokeDasharray: len,
            strokeDashoffset: len,
          });
          gsap.to(checkRef.current, {
            strokeDashoffset: 0,
            duration: 0.6,
            delay: 0.45,
            ease: "power2.out",
          });
        }
        const rings = root.querySelectorAll<HTMLElement>(".success-ring");
        rings.forEach((ring, i) => {
          gsap.set(ring, { willChange: "transform, opacity" });
          gsap.fromTo(
            ring,
            { scale: 0.6, opacity: 0.55 },
            {
              scale: 1.8,
              opacity: 0,
              duration: 2.2,
              repeat: -1,
              ease: "power2.out",
              delay: 0.6 + i * 0.5,
            },
          );
        });
        const titleEl = root.querySelector<HTMLElement>(".success-title");
        if (titleEl) {
          const words = titleEl.textContent?.trim().split(/\s+/) ?? [];
          titleEl.innerHTML = words
            .map(
              (w) =>
                `<span class="success-word inline-block will-change-transform">${w}</span>`,
            )
            .join(" ");
          gsap.from(".success-word", {
            yPercent: 120,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "expo.out",
            delay: 0.35,
            onComplete: () => gsap.set(".success-word", { willChange: "auto" }),
          });
        }
        const underline = root.querySelector<SVGPathElement>(
          ".success-underline path",
        );
        if (underline) {
          const len = underline.getTotalLength();
          gsap.set(underline, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(underline, {
            strokeDashoffset: 0,
            duration: 1,
            ease: "power2.inOut",
            delay: 0.75,
          });
        }
        window.setTimeout(() => ctaRef.current?.focus(), 900);
      }, root);
      return () => {
        ctx.revert();
        gsap.set(".success-ring", { willChange: "auto" });
      };
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(".success-item, .success-word, .success-ring", {
        clearProps: "all",
      });
      if (circleRef.current) gsap.set(circleRef.current, { clearProps: "all" });
      if (checkRef.current) checkRef.current.style.strokeDashoffset = "0";
      const underline = root.querySelector<SVGPathElement>(
        ".success-underline path",
      );
      if (underline) underline.style.strokeDashoffset = "0";
      ctaRef.current?.focus();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const btn = ctaRef.current;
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
    const btn = ctaRef.current;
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

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="space-y-8 py-6 text-center"
    >
      <div className="success-item relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="success-ring pointer-events-none absolute h-16 w-16 rounded-full bg-[var(--primary)]/20"
        />
        <span
          aria-hidden="true"
          className="success-ring pointer-events-none absolute h-16 w-16 rounded-full bg-[var(--primary)]/15"
        />
        <div
          ref={circleRef}
          className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-[0_12px_32px_-8px_rgba(0,181,51,0.6)]"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-8 w-8"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={checkRef}
              d="M4.5 12.5 L10 18 L19.5 7"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="success-item space-y-2">
        <div className="relative inline-block">
          {/* text-white OLIB TASHLANDI */}
          <h1
            data-shared="title"
            className="success-title font-heading text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-[1.75rem]"
          >
            {t("passUpdatedTitle")}
          </h1>
          <svg
            className="success-underline absolute -bottom-1 left-0 h-2 w-full"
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
        {/* text-white OLIB TASHLANDI */}
        <p className="mx-auto max-w-xs text-sm text-[var(--muted-foreground)]">
          {t("passUpdatedSubtitle")}
        </p>
      </div>

      <div className="success-item pt-2">
        <button
          ref={ctaRef}
          type="button"
          onClick={onBackToLogin}
          onPointerDown={(e) => spawnRipple(e.clientX, e.clientY)}
          className="pdp-focus group relative isolate flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[var(--primary)] px-5 py-3.5 text-sm font-semibold text-[var(--primary-foreground)] shadow-[0_10px_24px_-12px_rgba(0,181,51,0.7)] transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)]"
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
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>{t("backToLoginCta")}</span>
        </button>
      </div>
    </div>
  );
}
