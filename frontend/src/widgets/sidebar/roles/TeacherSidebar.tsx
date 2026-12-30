import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { MessageSquareMore } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import { useSupportStore } from "../../../shared/store/supportModal/useSupportModal";
import { teacherSidebarConfig } from "../config/teacher.sidebar";
import { Sidebar, type SidebarShellProps } from "../Sidebar";
import { SupportPromo } from "../ui/SupportPromo";

type Props = Omit<SidebarShellProps, "items" | "homePath" | "footer">;

export function TeacherSidebar(props: Props) {
  const { t, ready } = useLazyTranslation("teacherSidebar");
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
        <MessageSquareMore className="h-5 w-5 shrink-0" />
        <span className={props.isDesktopCollapsed ? "lg:hidden" : "block"}>
          {t("support")}
        </span>
      </Button>
    </>
  );

  return (
    <Sidebar
      {...props}
      items={teacherSidebarConfig}
      homePath="/teacher/dashboard"
      ns="teacherSidebar"
      footer={footer}
      className="[&_nav]:py-2 [&_nav_ul]:flex [&_nav_ul]:flex-col [&_nav_ul]:gap-0.5
                 [&_nav_li]:m-0 [&_nav_a]:py-2 [&_nav_a]:my-0"
    />
  );
}
