import { useEffect, useCallback, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "../../widgets/sidebar/Sidebar";
import { Header } from "../../widgets/header/Header";
import { useSupportStore } from "../../shared/store/supportModal/useSupportModal";
import { SupportModal } from "../../components/support/SupportModal";
import { useSidebarStore } from "../../shared/store/sidebar/useSidebarStore";
import "../styles/themeTokens.css";

export function DashboardLayout() {
  const {
    mobileOpen,
    desktopCollapsed,
    setMobileOpen,
    toggleDesktopCollapsed,
  } = useSidebarStore();

  const innerContentRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const { isSupportOpen, closeSupport } = useSupportStore();

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, [setMobileOpen]);

  const handleOpenMobile = useCallback(() => {
    setMobileOpen(true);
  }, [setMobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileOpen]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) setMobileOpen(false);
    },
    [mobileOpen, setMobileOpen],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="pdp-app-bg relative h-dvh w-screen flex overflow-hidden">
      <div
        aria-hidden="true"
        className="pdp-app-bg-glow pointer-events-none fixed inset-0 -z-10 transform-gpu"
      />
      {mobileOpen && (
        <div
          onClick={handleCloseMobile}
          className="pdp-mobile-overlay fixed inset-0 z-40 lg:hidden pdp-fade-in"
          aria-hidden="true"
        />
      )}

      <Sidebar
        isMobileOpen={mobileOpen}
        onCloseMobile={handleCloseMobile}
        isDesktopCollapsed={desktopCollapsed}
        onToggleDesktop={toggleDesktopCollapsed}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <Header onOpenMobileMenu={handleOpenMobile} isMobileOpen={mobileOpen} />

        <main
          className="flex-1 h-0 min-h-0 overflow-y-auto overflow-x-hidden
                     will-change-scroll transform-gpu
                     pdp-scroll-thin pdp-overscroll
                     px-3 sm:px-5 lg:px-8 xl:px-10 2xl:px-12
                     py-4 sm:py-6 lg:py-8 xl:py-10"
        >
          <div
            ref={innerContentRef}
            key={location.pathname}
            className="max-w-[1600px] w-full mx-auto pb-10 pdp-fade-in"
          >
            <Outlet />
          </div>
        </main>
      </div>

      {/* MODAL EKRAN MARKAZIDA OCHILADI */}
      <SupportModal isOpen={isSupportOpen} onClose={closeSupport} />
    </div>
  );
}
