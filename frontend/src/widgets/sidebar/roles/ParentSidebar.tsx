import { useTranslation } from "react-i18next";
import { MessageSquareMore } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import { useSupportStore } from "../../../shared/store/supportModal/useSupportModal";
import { parentSidebarConfig } from "../config/parent.sidebar";
import { Sidebar, type SidebarShellProps } from "../Sidebar";
import { SupportPromo } from "../ui/SupportPromo";
import { authApi } from "../../../features/auth/api/auth.api";

type Props = Omit<
  SidebarShellProps,
  "items" | "homePath" | "brandBadge" | "footer"
>;
const handleLogout = async () => {
  await authApi.logout();
  window.location.href = "/auth";
};

export function ParentSidebar(props: Props) {
  const { t } = useTranslation("sidebar");
  const openSupport = useSupportStore((s) => s.openSupport);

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
        <MessageSquareMore className="h-5 w-5 shrink-0" />
        <span className={props.isDesktopCollapsed ? "lg:hidden" : "block"}>
          {t("support", "Bizga yozing")}
        </span>
      </Button>
    </>
  );

  return (
    <Sidebar
      {...props}
      items={parentSidebarConfig}
      homePath="/parent/dashboard"
      ns="sidebar"
      footer={footer}
    />
  );
}

export default ParentSidebar;
