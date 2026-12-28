// src/widgets/sidebar/roles/SupportSidebar.tsx
import { useTranslation } from "react-i18next";
import { MessageSquareMore } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import { useSupportStore } from "../../../shared/store/supportModal/useSupportModal";
import { supportSidebarConfig } from "../config/support.sidebar";
import { Sidebar, type SidebarShellProps } from "../Sidebar";

type Props = Omit<SidebarShellProps, "items" | "homePath" | "footer">;

export function SupportSidebar(props: Props) {
  const { t } = useTranslation("sidebar");
  const openSupport = useSupportStore((s) => s.openSupport);

  const footer = (
    <>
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
      items={supportSidebarConfig}
      homePath="/support/dashboard"
      brandBadge="SUPPORT" // ← добавил, как у DirectorSidebar
      ns="sidebar"
      footer={footer}
    />
  );
}

export default SupportSidebar;
