import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { MessageSquareMore } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import { useSupportStore } from "../../../shared/store/supportModal/useSupportModal";
import { teacherSidebarConfig } from "../config/teacher.sidebar";
import { Sidebar, type SidebarShellProps } from "../Sidebar";
import { TypewriterText } from "../ui/TypewriterText";
import { Link } from "react-router-dom";

type Props = Omit<SidebarShellProps, "items" | "homePath" | "footer">;

export function TeacherSidebar(props: Props) {
  const { t } = useTranslation("teacherSidebar");
  const openSupport = useSupportStore((s) => s.openSupport);
  const [showFirst, setShowFirst] = useState(true);
  const [showSecond, setShowSecond] = useState(false);
  const handleLogout = () => {
    localStorage.removeItem("pdp_access_token");
    localStorage.removeItem("pdp_refresh_token");
    localStorage.removeItem("pdp-user-role");

    window.location.href = "/auth";
  };

  // Inside your JSX:

  const footer = (
    <>
      {!props.isDesktopCollapsed && (
        <motion.div
          className="absolute -top-20 left-22 -translate-x-1/2 pointer-events-none select-none z-20 flex flex-col items-center justify-center w-[200px]"
          animate={{ y: [0, -6, 0], rotate: [-1, 1, -1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div
            className="text-center text-[#26ae4d] text-[15px] font-bold tracking-wide leading-tight drop-shadow-[0_0_5px_rgba(0,181,51,0.3)]"
            style={{ height: "30px" }}
          >
            {showFirst && (
              <TypewriterText
                text={t("supportPrompt1")}
                delay={500}
                onComplete={() => {
                  setShowFirst(false);
                  setShowSecond(true);
                }}
              />
            )}
            {showSecond && (
              <TypewriterText text={t("supportPrompt2")} delay={300} />
            )}
          </div>
          <svg
            width="40"
            height="35"
            viewBox="0 0 40 40"
            fill="none"
            className="text-[#00b533] mt-1 ml-8 drop-shadow-[0_0_3px_rgba(0,181,51,0.4)]"
          >
            <path
              d="M5 5C15 5 25 15 25 30M25 30L16 25M25 30L34 22"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      )}

      <button type="button" onClick={handleLogout} className="bg-red-800">
        CHIQISH NAXUY
      </button>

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
      ns="teacherSidebar" // ← ДОБАВИТЬ
      footer={footer}
      className="[&_nav]:py-2 [&_nav_ul]:flex [&_nav_ul]:flex-col [&_nav_ul]:gap-0.5
                 [&_nav_li]:m-0 [&_nav_a]:py-2 [&_nav_a]:my-0"
    />
  );
}
