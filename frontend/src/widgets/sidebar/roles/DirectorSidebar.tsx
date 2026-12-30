import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { LifeBuoy } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import { useSupportStore } from "../../../shared/store/supportModal/useSupportModal";
import { directorSidebarConfig } from "../config/director.sidebar";
import { Sidebar, type SidebarShellProps } from "../Sidebar";
import { SupportPromo } from "../ui/SupportPromo";
import { authApi } from "../../../features/auth/api/auth.api";

type Props = Omit<
  SidebarShellProps,
  "items" | "homePath" | "brandBadge" | "footer"
>;

export function DirectorSidebar(props: Props) {
  const { t, ready } = useLazyTranslation("sidebar");
  const openSupport = useSupportStore((s) => s.openSupport);

  const handleLogout = async () => {
    await authApi.logout();
    window.location.href = "/auth";
  };

  const footer = (
    <>
      <SupportPromo
        openSupport={openSupport}
        collapsed={props.isDesktopCollapsed}
      />

      <button type="button" onClick={handleLogout} className="bg-red-800">
        {t("logout", { defaultValue: "Chiqish" })}
      </button>

      <Button
        onClick={openSupport}
        variant="primary"
        className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl shadow-lg"
      >
        <LifeBuoy className="h-5 w-5 shrink-0" />
        <span className={props.isDesktopCollapsed ? "lg:hidden" : "block"}>
          {t("support", "Yordam")}
        </span>
      </Button>
    </>
  );

  return (
    <Sidebar
      {...props}
      items={directorSidebarConfig}
      homePath="/director/dashboard"
      brandBadge="DIRECTOR"
      ns="sidebar"
      footer={footer}
    />
  );
}
