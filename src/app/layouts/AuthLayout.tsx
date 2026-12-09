import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { AuthLeftBanner } from "../../features/auth/component/AuthLeftBanner";
import { LanguageSwitcher } from "../../shared/ui/LanguageSwitcher";
import { ThemeToggle } from "../../shared/ui/Theme/ThemeToggle";
import { Link } from "react-router-dom";

// ✅ ИМПОРТ ВИДЕО КАК МОДУЛЯ
import pdpVideo from "../../shared/assets/videos/pdp-view-video.mp4";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation();
  const mainWrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const root = mainWrapRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          root,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power2.out",
            onComplete: () => {
              root.style.willChange = "auto";
            },
          },
        );
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (reduce.matches) v.pause();
      else v.play().catch(() => {});
    };
    apply();
    reduce.addEventListener("change", apply);
    return () => reduce.removeEventListener("change", apply);
  }, []);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[var(--background)] lg:flex-row">
      <div data-pdp-video aria-hidden className="pdp-video-bg">
        <video
          ref={videoRef}
          className="pdp-video-main"
          src={pdpVideo} // ✅
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
        <video
          className="pdp-video-blur"
          src={pdpVideo} // ✅
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
        <div className="pdp-video-scrim" />
      </div>

      <aside className="relative z-10 sticky top-0 hidden h-dvh w-full flex-col lg:flex lg:w-[46%] xl:w-[48%]">
        <AuthLeftBanner />
        <Link
          to="/dashboard"
          className=" text-white text-[25px] font-medium px-6 py-3 rounded-lg transition-colors"
        >
          PEREXOD PO DASHBOARD NAJMI NA MENYA (POTOM UBERU)
        </Link>
      </aside>

      <div className="relative z-10 flex flex-1 flex-col justify-between overflow-y-auto overflow-x-hidden p-4 pb-safe sm:p-8 lg:h-dvh lg:p-12">
        <div className="pdp-form-glow" aria-hidden />

        <header className="relative flex w-full items-center justify-between lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div
              role="img"
              aria-label={t("logoAlt")}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/[0.08] bg-[var(--primary)] text-[12px] font-semibold tracking-[0.08em] text-white"
            >
              PDP
            </div>
            <span className="font-heading text-[15px] font-medium tracking-tight">
              {t("Academy")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </header>

        <main className="relative mx-auto my-auto w-full max-w-md py-6 sm:py-10">
          <div ref={mainWrapRef}>{children}</div>
        </main>
      </div>
    </div>
  );
}
