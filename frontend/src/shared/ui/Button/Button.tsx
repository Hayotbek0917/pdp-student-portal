import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../../utils/cn"; // Yo'lni loyihangizga qarab to'g'rilang

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", children, ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          // Umumiy asosiy stillar
          "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--pdp-btn-light-fg)] dark:focus-visible:ring-[var(--pdp-lib-play-fg)]",
          // O'lchamlar (Sizes)
          {
            "px-3 py-1.5 text-sm": size === "sm",
            "px-4 py-2.5 text-sm sm:text-base": size === "md",
            "px-6 py-3 text-base": size === "lg",
          },
          // Variantlar (Dizaynlar)
          {
            // Asosiy tugma (Siz yuborgan "Darsga yozilish" uslubi)
            "bg-[var(--pdp-btn-light-bg)] text-[var(--pdp-btn-light-fg)] hover:bg-[var(--pdp-btn-light-hover)] dark:bg-[var(--pdp-lib-play-bg)] dark:text-[var(--pdp-lib-play-fg)] dark:hover:bg-[var(--pdp-lib-accent-soft)]":
              variant === "primary",

            // Ikkilamchi tugma (Shaffof, chegara bilan)
            "border border-[var(--border)] bg-transparent text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)] dark:hover:bg-white/5":
              variant === "secondary",

            // Matnli (shaffof) tugma
            "bg-transparent text-[var(--pdp-sidebar-fg)] hover:bg-[var(--pdp-nav-hover-bg)] hover:text-[var(--pdp-hover-fg)]":
              variant === "ghost",

            // Xatolik yoki o'chirish uchun qizil tugma
            "bg-red-500/10 text-red-500 hover:bg-red-500/20":
              variant === "danger",
          },
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
