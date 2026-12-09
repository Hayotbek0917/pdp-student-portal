import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { X } from "lucide-react";
import { useReducedMotion } from "../hooks/ui/useReducerMotion";
import { useTranslation } from "react-i18next";

export type LegalTab = "terms" | "privacy";

const DOC_KEYS: Record<
  LegalTab,
  { labelKey: string; titleKey: string; sections: string[] }
> = {
  terms: {
    labelKey: "tabs.terms",
    titleKey: "terms.title",
    sections: ["general", "account", "rules", "materials", "changes"],
  },
  privacy: {
    labelKey: "tabs.privacy",
    titleKey: "privacy.title",
    sections: ["collect", "why", "thirdParties", "storage", "rights"],
  },
};

interface Props {
  open: boolean;
  tab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
  onAccept: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

const ENTER_EASE = "power3.out";
const EXIT_EASE = "power2.in";

export function LegalModal({
  open,
  tab,
  onTabChange,
  onClose,
  onAccept,
}: Props) {
  const { t } = useTranslation("legal");
  const [mounted, setMounted] = useState(open);
  const backRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const tabPanelRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useLayoutEffect(() => {
    if (!mounted) return;
    const back = backRef.current;
    const panel = panelRef.current;
    if (!back || !panel) return;

    if (open) {
      lastFocus.current = document.activeElement as HTMLElement | null;
      if (!reduced) {
        gsap.fromTo(
          back,
          { opacity: 0 },
          { opacity: 1, duration: 0.32, ease: ENTER_EASE },
        );
        gsap.fromTo(
          panel,
          { y: 14, scale: 0.985, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.46, ease: ENTER_EASE },
        );
      }
      panel.focus({ preventScroll: true });
      return;
    }

    const finish = () => {
      setMounted(false);
      lastFocus.current?.focus?.();
    };
    if (reduced) {
      finish();
      return;
    }
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(
      panel,
      { y: 10, scale: 0.99, opacity: 0, duration: 0.22, ease: EXIT_EASE },
      0,
    ).to(back, { opacity: 0, duration: 0.22, ease: EXIT_EASE }, 0);
    return () => {
      tl.kill();
    };
  }, [open, mounted, reduced]);

  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollbar = window.innerWidth - html.clientWidth;
    const prevOverflow = body.style.overflow;

    html.style.setProperty("--pdp-scrollbar-gutter", `${scrollbar}px`);
    html.classList.add("pdp-scroll-locked");
    body.style.overflow = "hidden";

    return () => {
      body.style.overflow = prevOverflow;
      html.classList.remove("pdp-scroll-locked");
      html.style.removeProperty("--pdp-scrollbar-gutter");
    };
  }, [mounted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const nodes = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((n) => n.offsetParent !== null && !n.hasAttribute("disabled"));
      if (nodes.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  useEffect(() => {
    const panel = tabPanelRef.current;
    if (!open || reduced || !panel) return;
    bodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
    const tween = gsap.fromTo(
      panel,
      { y: 8, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.36,
        ease: ENTER_EASE,
        clearProps: "transform,opacity",
      },
    );
    return () => {
      tween.kill();
    };
  }, [tab, open, reduced]);

  useLayoutEffect(() => {
    if (!mounted) return;
    const list = tablistRef.current;
    const ind = indicatorRef.current;
    if (!list || !ind) return;
    const active = list.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    if (!active) return;

    const measure = () => {
      const listRect = list.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      const x = aRect.left - listRect.left;
      const scaleX = aRect.width / Math.max(ind.offsetWidth || 1, 1);

      if (reduced) {
        gsap.set(ind, { x, scaleX, opacity: 1 });
      } else {
        gsap.to(ind, {
          x,
          scaleX,
          opacity: 1,
          duration: 0.35,
          ease: ENTER_EASE,
          overwrite: "auto",
        });
      }
    };
    measure();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(list);
      return () => ro.disconnect();
    }
  }, [tab, mounted, reduced]);

  const handleAccept = () => {
    const btn = acceptRef.current;
    if (btn && !reduced) {
      gsap.fromTo(
        btn,
        { scale: 1 },
        {
          scale: 1.03,
          duration: 0.16,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
          clearProps: "transform",
        },
      );
    }
    onAccept();
  };

  if (!mounted || typeof document === "undefined") return null;

  const doc = DOC_KEYS[tab];

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
    >
      <div
        ref={backRef}
        onClick={onClose}
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/55 to-black/65 backdrop-blur-md backdrop-saturate-150"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-title"
        tabIndex={-1}
        className="relative flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] outline-none shadow-[0_30px_80px_-30px_rgba(0,0,0,0.55),0_8px_24px_-12px_rgba(0,0,0,0.35)] ring-1 ring-white/[0.03] backdrop-blur-xl sm:max-w-xl sm:rounded-3xl"
      >
        <div className="flex justify-center pt-2 sm:hidden">
          <span
            className="h-1 w-10 rounded-full bg-[var(--border)]"
            aria-hidden
          />
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-24"
          style={{
            background:
              "linear-gradient(180deg, color-mix(in srgb, var(--foreground) 5%, transparent) 0%, transparent 100%)",
          }}
        />

        <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-4 sm:px-7 sm:pt-7">
          <h2
            id="legal-title"
            className="font-heading text-xl font-bold tracking-tight text-balance sm:text-2xl"
          >
            {t(doc.titleKey)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="pdp-focus flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          ref={tablistRef}
          role="tablist"
          aria-label={t("tabsLabel")}
          className="relative mx-5 mb-1 inline-flex w-fit rounded-full border border-[var(--border)] bg-[var(--primary-soft)]/0 p-1 sm:mx-7"
        >
          <span
            ref={indicatorRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-1 h-[calc(100%-8px)] w-px origin-left rounded-full bg-[var(--primary)] opacity-0"
            style={{ willChange: "transform, opacity" }}
          />
          {(Object.keys(DOC_KEYS) as LegalTab[]).map((key) => {
            const active = key === tab;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                id={`legal-tab-${key}`}
                aria-selected={active}
                aria-controls={`legal-panel-${key}`}
                data-tab={key}
                onClick={() => onTabChange(key)}
                className={`pdp-focus relative z-10 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "text-white"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {t(DOC_KEYS[key].labelKey)}
              </button>
            );
          })}
        </div>

        <div
          id={`legal-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`legal-tab-${tab}`}
          ref={bodyRef}
          className="pdp-scroll flex-1 overflow-y-auto overscroll-contain px-5 py-5 [scrollbar-gutter:stable] sm:px-7"
        >
          <div ref={tabPanelRef} className="space-y-5">
            {doc.sections.map((key) => (
              <section key={key}>
                <h3 className="text-[13.5px] font-semibold tracking-tight">
                  {t(`${tab}.sections.${key}.h`)}
                </h3>
                <p className="mt-1.5 max-w-prose text-[14.5px] leading-[1.7] text-[var(--muted-foreground)]">
                  {t(`${tab}.sections.${key}.p`)}
                </p>
              </section>
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--border)] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="pdp-focus rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold transition-colors hover:bg-[var(--primary-soft)]"
          >
            {t("closeCta")}
          </button>
          <button
            ref={acceptRef}
            type="button"
            onClick={handleAccept}
            className="pdp-focus rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(0,181,51,0.8)] transition-colors hover:bg-[var(--primary-hover)] active:bg-[var(--primary-active)]"
          >
            {t("accept")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
