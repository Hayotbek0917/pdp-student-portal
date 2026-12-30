// src/widgets/sidebar/roles/SupportSidebar.tsx
import { LifeBuoy } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import { useSupportStore } from "../../../shared/store/supportModal/useSupportModal";
import { supportSidebarConfig } from "../config/support.sidebar";
import { Sidebar, type SidebarShellProps } from "../Sidebar";
import { SupportPromo } from "../ui/SupportPromo";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

type Props = Omit<SidebarShellProps, "items" | "homePath" | "footer">;

export function SupportSidebar(props: Props) {
  const { t, ready } = useLazyTranslation("supportSidebar");
  const openSupport = useSupportStore((s) => s.openSupport);

  const footer = (
    <>
      <SupportPromo
        openSupport={openSupport}
        collapsed={props.isDesktopCollapsed}
      />

      <Button
        onClick={openSupport}
        variant="primary"
        className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl shadow-lg"
      >
        <LifeBuoy className="h-5 w-5 shrink-0" />
        <span className={props.isDesktopCollapsed ? "lg:hidden" : "block"}>
          {t("support", { defaultValue: "Yordam" })}
        </span>
      </Button>
    </>
  );

  return (
    <Sidebar
      {...props}
      items={supportSidebarConfig}
      homePath="/support/dashboard"
      brandBadge="SUPPORT"
      ns="supportSidebar"
      footer={footer}
    />
  );
}

export default SupportSidebar;
