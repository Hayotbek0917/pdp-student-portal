import { useCallback, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "../../widgets/sidebar";
import { Header } from "../../widgets/header/Header";
import { useSupportStore } from "../../shared/store/supportModal/useSupportModal";
import { SupportModal } from "../../components/support/SupportModal";
import { useSidebarStore } from "../../shared/store/sidebar/useSidebarStore";
import { useStudyActivityTracker } from "../../shared/hooks/useStudyActivityTracker";
import { useNotificationsWs } from "../../shared/hooks/useNotificationsWs";
import "../styles/themeTokens.css";

export function DashboardLayout() {
  useStudyActivityTracker();
  useNotificationsWs();
  const {
    mobileOpen,
    desktopCollapsed,
    setMobileOpen,
    toggleDesktopCollapsed,
  } = useSidebarStore();

  const location = useLocation();
  const { isSupportOpen, closeSupport } = useSupportStore();

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, [setMobileOpen]);

  const handleOpenMobile = useCallback(() => {
    setMobileOpen(true);
  }, [setMobileOpen]);

  // Закрываем мобильное меню при смене маршрута
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, setMobileOpen]);

  return (
    <div className="pdp-app-bg relative h-dvh w-screen flex overflow-hidden">
      <div
        aria-hidden="true"
        className="pdp-app-bg-glow pointer-events-none fixed inset-0 -z-10 transform-gpu"
      />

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
            key={location.pathname}
            className="max-w-[1920px] w-full mx-auto pb-10 pdp-fade-in"
          >
            <Outlet />
          </div>
        </main>
      </div>

      <SupportModal isOpen={isSupportOpen} onClose={closeSupport} />
    </div>
  );
}
