import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

interface Props {
  label?: string;
  description?: string;
}

export function WorkspaceLoadingStep({ label, description }: Props = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const role = useAuthStore((state) => state.role);

  const labelText = label ?? t("workspaceLabel");
  const descText = description ?? t("workspaceDescription");

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (role === "teacher") {
        navigate("/teacher/dashboard", { replace: true });
      } else if (role === "director") {
        navigate("/director/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }, 600);

    return () => window.clearTimeout(id);
  }, [navigate, role]);

  return (
    <div
      className="space-y-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="pdp-loading-dot inline-flex shrink-0 overflow-hidden rounded-full"
            style={{ width: 12, height: 12 }}
          >
            <Skeleton
              circle
              width={12}
              height={12}
              baseColor="var(--primary)"
              highlightColor="var(--primary-hover)"
              inline
              containerClassName="!block"
              style={{ display: "block" }}
            />
          </span>
          <h1 className="font-heading text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)]">
            {labelText}
          </h1>
        </div>
        <p className="text-sm text-[var(--muted-foreground)]">{descText}</p>
      </div>

      <div
        className="space-y-3 pt-2"
        style={{ contentVisibility: "auto", containIntrinsicSize: "220px" }}
      >
        <SkeletonTheme
          baseColor="var(--card)"
          highlightColor="color-mix(in srgb, var(--foreground) 8%, var(--card))"
          borderRadius={12}
          duration={1.6}
        >
          <Skeleton height={64} width="100%" aria-hidden="true" />
          <div className="grid grid-cols-2 gap-3 pt-3">
            <Skeleton height={96} width="100%" aria-hidden="true" />
            <Skeleton height={96} width="100%" aria-hidden="true" />
          </div>
          <div className="pt-3">
            <Skeleton height={48} width="75%" aria-hidden="true" />
          </div>
        </SkeletonTheme>
      </div>

      <p className="sr-only">{t("workspaceSrHint")}</p>
    </div>
  );
}
